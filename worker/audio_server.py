import asyncio, os, signal, websockets

SINK_SOURCE = os.environ.get("AUDIO_SOURCE", "sandbox_audio.monitor")

async def handle_client(websocket, *args):
    proc = await asyncio.create_subprocess_exec(
        "parec", "--format=s16le", "--rate=44100", "--channels=2", "--latency-msec=30", "-d", SINK_SOURCE,
        stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.DEVNULL,
    )
    async def stream_audio():
        while True:
            data = await proc.stdout.read(4096)
            if not data: break
            await websocket.send(data)
    async def wait_close():
        try: await websocket.wait_closed()
        except Exception: pass
    t1, t2 = asyncio.create_task(stream_audio()), asyncio.create_task(wait_close())
    try: await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
    except Exception: pass
    finally:
        t1.cancel(); t2.cancel()
        if proc.returncode is None:
            proc.terminate()
            try: await asyncio.wait_for(proc.wait(), timeout=2.0)
            except asyncio.TimeoutError: proc.kill()

async def main():
    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for s in (signal.SIGTERM, signal.SIGINT): loop.add_signal_handler(s, stop.set)
    async with websockets.serve(handle_client, "0.0.0.0", 6090, max_size=None): await stop.wait()

if __name__ == "__main__": asyncio.run(main())
