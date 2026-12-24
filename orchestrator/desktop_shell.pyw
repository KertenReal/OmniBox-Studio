import ctypes, os, subprocess, sys, time, urllib.request, webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE_DIR = (HERE / "orchestrator") if (HERE / "orchestrator" / "app.py").is_file() else HERE
STATIC_DIR = BASE_DIR / "static"
SERVER_URL = "http://127.0.0.1:8080"


def _apply_dark_and_icon(hwnd: int, ico: Path, form=None) -> None:
    if os.name != "nt":
        return
    if form is not None and ico.is_file():
        try:
            import System.Drawing  # type: ignore
            form.Icon = System.Drawing.Icon(str(ico))
        except Exception:
            pass
    if not hwnd:
        return
    try:
        dwm = ctypes.WinDLL("dwmapi")
        dwm.DwmSetWindowAttribute.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_void_p, ctypes.c_ulong]
        dark = ctypes.c_int(1)
        for attr in (20, 19):
            dwm.DwmSetWindowAttribute(ctypes.c_void_p(hwnd), attr, ctypes.byref(dark), ctypes.sizeof(dark))
    except Exception:
        pass
    if ico.is_file():
        try:
            u32 = ctypes.WinDLL("user32")
            u32.LoadImageW.restype = ctypes.c_void_p
            h_sm = u32.LoadImageW(None, str(ico), 1, 16, 16, 0x0010)
            h_lg = u32.LoadImageW(None, str(ico), 1, 256, 256, 0x0010)
            if h_sm:
                u32.SendMessageW(ctypes.c_void_p(hwnd), 0x0080, 0, h_sm)
            if h_lg:
                u32.SendMessageW(ctypes.c_void_p(hwnd), 0x0080, 1, h_lg)
        except Exception:
            pass


def _is_up() -> bool:
    try:
        with urllib.request.urlopen(f"{SERVER_URL}/api/health", timeout=0.6) as r:
            return r.status == 200
    except Exception:
        return False


def _ensure_backend():
    if _is_up():
        return None
    py = sys.executable.replace("pythonw.exe", "python.exe")
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    proc = subprocess.Popen([py, str(BASE_DIR / "app.py"), "--port", "8080", "--no-browser"], cwd=str(BASE_DIR), creationflags=flags)
    for _ in range(80):
        if _is_up():
            return proc
        time.sleep(0.2)
    return proc


class _WinApi:
    def __init__(self):
        self._win = None
        self._pin = False

    def bind(self, w):
        self._win = w

    def toggle_pin(self) -> bool:
        if not self._win:
            return False
        self._pin = not self._pin
        try:
            form = getattr(self._win, "native", None)
            if form is not None:
                form.TopMost = self._pin
                return self._pin
        except Exception:
            pass
        try:
            self._win.on_top = self._pin
        except Exception:
            pass
        return self._pin

    def set_window_size(self, w: int, h: int, center: bool = True):
        if self._win:
            self._win.resize(max(960, int(w)), max(620, int(h)))
        return {"width": w, "height": h}


def main():
    if os.name == "nt":
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("OmniBox.Studio.1.3.0")
        except Exception:
            pass
    proc = _ensure_backend()
    ico = STATIC_DIR / "logo.ico"
    try:
        import webview
        api = _WinApi()
        win = webview.create_window(
            "OmniBox Studio", SERVER_URL,
            width=1380, height=870, min_size=(960, 620),
            resizable=True, frameless=False, background_color="#050507", js_api=api,
        )
        api.bind(win)

        def _on_shown():
            try:
                form = getattr(win, "native", None)
                hwnd = int(form.Handle.ToInt64()) if form is not None else 0
                _apply_dark_and_icon(hwnd, ico, form)
            except Exception:
                pass

        win.events.shown += _on_shown
        webview.start(_on_shown, icon=str(ico) if ico.is_file() else None)
    except Exception:
        webbrowser.open(SERVER_URL)
    finally:
        if proc and proc.poll() is None:
            proc.terminate()


if __name__ == "__main__":
    main()
