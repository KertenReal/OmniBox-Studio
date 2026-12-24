#!/bin/bash
set -e
RES="${RESOLUTION:-1280x720}"
export DISPLAY=:99
export HOME=/home/sandbox
export WINEPREFIX=/home/sandbox/.wine
export XDG_RUNTIME_DIR=/tmp/xdg-sandbox
mkdir -p "$XDG_RUNTIME_DIR" && chmod 700 "$XDG_RUNTIME_DIR"
pulseaudio --start --exit-idle-time=-1 || true
pactl load-module module-null-sink sink_name=sandbox_audio sink_properties=device.description=SandboxAudio || true
pactl set-default-sink sandbox_audio || true
python3 /audio_server.py >/tmp/audio.log 2>&1 &
Xvfb :99 -screen 0 "${RES}x24" -ac +extension GLX +render -noreset >/tmp/xvfb.log 2>&1 &
sleep 1
fluxbox >/tmp/fluxbox.log 2>&1 &
x11vnc -display :99 -forever -shared -nopw -rfbport 5900 -listen 0.0.0.0 >/tmp/x11vnc.log 2>&1 &
websockify --web=/usr/share/novnc/ 6080 127.0.0.1:5900 >/tmp/novnc.log 2>&1 &
cd /game
ENTRY="${GAME_ENTRY}"
DIR="$(dirname "$ENTRY")"
BASE="$(basename "$ENTRY")"
cd "/game/$DIR"
if [ "$SANDBOX_MODE" = "wine" ]; then wine "$BASE" >/tmp/game.log 2>&1 &
else chmod +x "$BASE" 2>/dev/null || true; "./$BASE" >/tmp/game.log 2>&1 & fi
wait -n || tail -f /tmp/game.log
