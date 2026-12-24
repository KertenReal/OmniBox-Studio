import ctypes
import json
import os
import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE_DIR = (HERE / "orchestrator") if (HERE / "orchestrator" / "app.py").is_file() else HERE
STATIC_DIR = BASE_DIR / "static"
SESSIONS_DIR = BASE_DIR / "sessions"
SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
DEFAULT_PORT = 8080
SERVER_URL = f"http://127.0.0.1:{DEFAULT_PORT}"

try:
    if str(BASE_DIR) not in sys.path:
        sys.path.insert(0, str(BASE_DIR))
    from settings_store import SettingsStore
    _SETTINGS_STORE = SettingsStore(SESSIONS_DIR)
except Exception:
    _SETTINGS_STORE = None


class _WIN_RECT(ctypes.Structure):
    _fields_ = [
        ("left", ctypes.c_long),
        ("top", ctypes.c_long),
        ("right", ctypes.c_long),
        ("bottom", ctypes.c_long),
    ]


class _WIN_POINT(ctypes.Structure):
    _fields_ = [
        ("x", ctypes.c_long),
        ("y", ctypes.c_long),
    ]


class _WIN_MONITORINFO(ctypes.Structure):
    _fields_ = [
        ("cbSize", ctypes.c_ulong),
        ("rcMonitor", _WIN_RECT),
        ("rcWork", _WIN_RECT),
        ("dwFlags", ctypes.c_ulong),
    ]


def _load_window_prefs() -> dict:
    if _SETTINGS_STORE is not None:
        try:
            return _SETTINGS_STORE.get_window()
        except Exception:
            pass
    return {"width": 1380, "height": 870, "x": None, "y": None, "maximized": False, "pinned": False}


def _save_window_prefs(data: dict) -> None:
    if _SETTINGS_STORE is not None:
        try:
            _SETTINGS_STORE.update_window(**data)
        except Exception:
            pass


class OmniWindowAPI:
    def __init__(self, initial_prefs: dict | None = None) -> None:
        prefs = initial_prefs or _load_window_prefs()
        self._win = None
        self._maximized = bool(prefs.get("maximized", False))
        self._pinned = bool(prefs.get("pinned", False))
        w = max(960, int(prefs.get("width") or 1380))
        h = max(620, int(prefs.get("height") or 870))
        x = prefs.get("x")
        y = prefs.get("y")
        self._restore_rect = (int(x), int(y), w, h) if (isinstance(x, int) and isinstance(y, int)) else None
        self._resize_ctx = None
        self._u32 = ctypes.WinDLL("user32") if os.name == "nt" else None

    def bind(self, win) -> None:
        self._win = win

    def _get_hwnd(self) -> int:
        if os.name != "nt" or not self._u32:
            return 0
        try:
            if self._win and getattr(self._win, "native", None) is not None:
                h = getattr(self._win.native, "Handle", None)
                if h is not None:
                    try:
                        return int(h.ToInt64())
                    except Exception:
                        return int(h.ToInt32())
        except Exception:
            pass
        try:
            self._u32.GetActiveWindow.restype = ctypes.c_void_p
            self._u32.GetForegroundWindow.restype = ctypes.c_void_p
            return int(self._u32.GetActiveWindow() or self._u32.GetForegroundWindow() or 0)
        except Exception:
            return 0

    def _dispatch_ui(self, fn) -> bool:
        try:
            form = getattr(self._win, "native", None)
            begin_invoke = getattr(form, "BeginInvoke", None)
            if begin_invoke is not None:
                for mod_path, cls_name in (
                    ("System", "Action"),
                    ("System.Windows.Forms", "MethodInvoker"),
                ):
                    try:
                        mod = __import__(mod_path, fromlist=[cls_name])
                        delegate_cls = getattr(mod, cls_name)
                        begin_invoke(delegate_cls(fn))
                        return True
                    except Exception:
                        pass
                try:
                    from System import Func, Type
                    begin_invoke(Func[Type](fn))
                    return True
                except Exception:
                    pass
        except Exception:
            pass
        return False

    def _get_dpi_scale(self, hwnd: int) -> float:
        if os.name != "nt" or not self._u32 or not hwnd:
            return 1.0
        try:
            fn = getattr(self._u32, "GetDpiForWindow", None)
            if fn:
                fn.argtypes = [ctypes.c_void_p]
                fn.restype = ctypes.c_uint
                dpi = int(fn(ctypes.c_void_p(hwnd)))
                if dpi >= 96:
                    return dpi / 96.0
        except Exception:
            pass
        return 1.0

    def _get_work_area(self, hwnd: int) -> tuple[int, int, int, int]:
        if os.name != "nt" or not self._u32:
            return (0, 0, 1380, 870)
        try:
            self._u32.MonitorFromWindow.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
            self._u32.MonitorFromWindow.restype = ctypes.c_void_p
            self._u32.GetMonitorInfoW.argtypes = [ctypes.c_void_p, ctypes.POINTER(_WIN_MONITORINFO)]
            self._u32.GetMonitorInfoW.restype = ctypes.c_bool
            hmon = self._u32.MonitorFromWindow(ctypes.c_void_p(hwnd), 2)
            if hmon:
                mi = _WIN_MONITORINFO()
                mi.cbSize = ctypes.sizeof(_WIN_MONITORINFO)
                if self._u32.GetMonitorInfoW(ctypes.c_void_p(hmon), ctypes.byref(mi)):
                    rc = mi.rcWork
                    return (rc.left, rc.top, rc.right - rc.left, rc.bottom - rc.top)
        except Exception:
            pass
        return (0, 0, 1380, 870)

    def _win_rect(self, hwnd: int) -> tuple[int, int, int, int]:
        rc = _WIN_RECT()
        self._u32.GetWindowRect.argtypes = [ctypes.c_void_p, ctypes.POINTER(_WIN_RECT)]
        self._u32.GetWindowRect(ctypes.c_void_p(hwnd), ctypes.byref(rc))
        return (rc.left, rc.top, rc.right, rc.bottom)

    def _set_pos(self, hwnd: int, x: int, y: int, w: int, h: int) -> None:
        self._u32.SetWindowPos.argtypes = [
            ctypes.c_void_p, ctypes.c_void_p,
            ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint,
        ]
        self._u32.SetWindowPos(ctypes.c_void_p(hwnd), None, int(x), int(y), int(w), int(h), 0x0004 | 0x0010 | 0x4000)

    def _persist_state(self) -> None:
        try:
            if not self._win:
                return
            if os.name == "nt" and self._u32:
                hwnd = self._get_hwnd()
                if hwnd:
                    sc = self._get_dpi_scale(hwnd) or 1.0
                    if self._maximized and self._restore_rect:
                        rx, ry, rw, rh = self._restore_rect
                        _save_window_prefs({
                            "width": max(960, round(rw / sc)),
                            "height": max(620, round(rh / sc)),
                            "x": int(rx),
                            "y": int(ry),
                            "maximized": True,
                            "pinned": self._pinned,
                        })
                        return
                    l, t, r, b = self._win_rect(hwnd)
                    if (r - l) >= 400 and (b - t) >= 300:
                        _save_window_prefs({
                            "width": max(960, round((r - l) / sc)),
                            "height": max(620, round((b - t) / sc)),
                            "x": int(l),
                            "y": int(t),
                            "maximized": self._maximized,
                            "pinned": self._pinned,
                        })
                        return
            st = self.get_window_state()
            _save_window_prefs(st)
        except Exception:
            pass

    def _apply_pin_native(self, target_pin: bool) -> None:
        def _apply():
            try:
                form = getattr(self._win, "native", None)
                if form is not None and hasattr(form, "TopMost"):
                    form.TopMost = target_pin
                    return
            except Exception:
                pass
            try:
                self._win.on_top = target_pin
            except Exception:
                pass

        if os.name == "nt" and self._dispatch_ui(_apply):
            return
        if os.name == "nt" and self._u32:
            hwnd = self._get_hwnd()
            if hwnd:
                try:
                    self._u32.SetWindowPos.argtypes = [
                        ctypes.c_void_p, ctypes.c_void_p,
                        ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint,
                    ]
                    insert_after = ctypes.c_void_p(-1 if target_pin else -2)
                    self._u32.SetWindowPos(
                        ctypes.c_void_p(hwnd), insert_after, 0, 0, 0, 0,
                        0x0002 | 0x0001 | 0x0010 | 0x4000,
                    )
                    return
                except Exception:
                    pass
        try:
            self._win.on_top = target_pin
        except Exception:
            pass

    def restore_saved_state(self) -> None:
        if not self._win:
            return
        prefs = _load_window_prefs()
        if prefs.get("pinned"):
            self._pinned = True
            self._apply_pin_native(True)
        if prefs.get("maximized"):
            if os.name == "nt" and self._u32:
                hwnd = self._get_hwnd()
                if hwnd:
                    l, t, r, b = self._win_rect(hwnd)
                    if (r - l) >= 300 and (b - t) >= 200:
                        self._restore_rect = (l, t, r - l, b - t)
                    wx, wy, ww, wh = self._get_work_area(hwnd)
                    self._set_pos(hwnd, wx, wy, ww, wh)
                    self._maximized = True
                    return
            try:
                self._win.maximize()
                self._maximized = True
            except Exception:
                pass

    def minimize(self) -> None:
        if self._win:
            self._win.minimize()

    def toggle_pin(self) -> bool:
        if not self._win:
            return False
        self._pinned = not self._pinned
        self._apply_pin_native(self._pinned)
        self._persist_state()
        return self._pinned

    def toggle_maximize(self) -> bool:
        if not self._win:
            return False
        if os.name == "nt" and self._u32:
            hwnd = self._get_hwnd()
            if hwnd:
                try:
                    if self._maximized:
                        rx, ry, rw, rh = self._restore_rect or (100, 70, 1380, 870)
                        wx, wy, ww, wh = self._get_work_area(hwnd)
                        rw = min(ww, max(640, rw))
                        rh = min(wh, max(480, rh))
                        rx = max(wx, min(rx, wx + ww - rw))
                        ry = max(wy, min(ry, wy + wh - rh))
                        self._set_pos(hwnd, rx, ry, rw, rh)
                        self._maximized = False
                    else:
                        l, t, r, b = self._win_rect(hwnd)
                        if (r - l) >= 300 and (b - t) >= 200:
                            self._restore_rect = (l, t, r - l, b - t)
                        wx, wy, ww, wh = self._get_work_area(hwnd)
                        self._set_pos(hwnd, wx, wy, ww, wh)
                        self._maximized = True
                    self._persist_state()
                    return self._maximized
                except Exception:
                    pass
        if self._maximized:
            self._win.restore()
            self._maximized = False
        else:
            self._win.maximize()
            self._maximized = True
        self._persist_state()
        return self._maximized

    def begin_resize(self, edge: str) -> bool:
        if not self._win or self._maximized:
            return False
        if os.name == "nt" and self._u32:
            hwnd = self._get_hwnd()
            if not hwnd:
                return False
            pt = _WIN_POINT()
            self._u32.GetCursorPos.argtypes = [ctypes.POINTER(_WIN_POINT)]
            self._u32.GetCursorPos(ctypes.byref(pt))
            l, t, r, b = self._win_rect(hwnd)
            scale = self._get_dpi_scale(hwnd)
            self._resize_ctx = {
                "edge": edge,
                "hwnd": hwnd,
                "cx": pt.x,
                "cy": pt.y,
                "l": l, "t": t, "r": r, "b": b,
                "min_w": max(640, int(960 * scale)),
                "min_h": max(480, int(620 * scale)),
                "scale": scale,
            }
            return True
        return False

    def step_resize(self, dx_css: int = 0, dy_css: int = 0) -> dict:
        ctx = self._resize_ctx
        if not ctx or not self._win:
            return {}
        edge = ctx["edge"]
        if os.name == "nt" and self._u32 and "hwnd" in ctx:
            pt = _WIN_POINT()
            self._u32.GetCursorPos(ctypes.byref(pt))
            dx = pt.x - ctx["cx"]
            dy = pt.y - ctx["cy"]
            l, t, r, b = ctx["l"], ctx["t"], ctx["r"], ctx["b"]
            min_w, min_h = ctx["min_w"], ctx["min_h"]
            if "w" in edge:
                l = min(r - min_w, l + dx)
            if "e" in edge:
                r = max(l + min_w, r + dx)
            if "n" in edge:
                t = min(b - min_h, t + dy)
            if "s" in edge:
                b = max(t + min_h, b + dy)
            self._set_pos(ctx["hwnd"], l, t, r - l, b - t)
            sc = ctx.get("scale", 1.0) or 1.0
            return {"width": round((r - l) / sc), "height": round((b - t) / sc)}
        return {}

    def end_resize(self) -> None:
        self._resize_ctx = None
        self._persist_state()

    def set_window_size(self, width: int, height: int, center: bool = True) -> dict:
        if not self._win:
            return {}
        w_log = max(960, int(width))
        h_log = max(620, int(height))
        self._maximized = False
        if os.name == "nt" and self._u32:
            hwnd = self._get_hwnd()
            if hwnd:
                sc = self._get_dpi_scale(hwnd)
                wx, wy, ww, wh = self._get_work_area(hwnd)
                pw = min(ww, max(640, int(w_log * sc)))
                ph = min(wh, max(480, int(h_log * sc)))
                if center:
                    px = wx + max(0, (ww - pw) // 2)
                    py = wy + max(0, (wh - ph) // 2)
                else:
                    l, t, _, _ = self._win_rect(hwnd)
                    px = max(wx, min(l, wx + ww - pw))
                    py = max(wy, min(t, wy + wh - ph))
                self._set_pos(hwnd, px, py, pw, ph)
                self._restore_rect = (px, py, pw, ph)
                st = {"width": round(pw / sc), "height": round(ph / sc), "maximized": False, "pinned": self._pinned}
                _save_window_prefs({**st, "x": int(px), "y": int(py)})
                return st
        self._win.resize(w_log, h_log)
        st = {"width": w_log, "height": h_log, "maximized": False, "pinned": self._pinned}
        _save_window_prefs(st)
        return st

    def get_window_state(self) -> dict:
        w, h = 1380, 870
        if os.name == "nt" and self._u32:
            hwnd = self._get_hwnd()
            if hwnd:
                try:
                    l, t, r, b = self._win_rect(hwnd)
                    sc = self._get_dpi_scale(hwnd) or 1.0
                    w, h = round((r - l) / sc), round((b - t) / sc)
                except Exception:
                    pass
        elif self._win:
            w = int(getattr(self._win, "width", 1380) or 1380)
            h = int(getattr(self._win, "height", 870) or 870)
        return {"width": w, "height": h, "maximized": self._maximized, "pinned": self._pinned}

    def close(self) -> None:
        self._persist_state()
        if self._win:
            self._win.destroy()

    def open_external(self, url: str) -> None:
        if url and url.startswith(("http://", "https://")):
            webbrowser.open(url, new=2)


def _has_webview2_runtime() -> bool:
    if os.name != "nt":
        return True
    try:
        import winreg
        guid = r"{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
        for root in (winreg.HKEY_LOCAL_MACHINE, winreg.HKEY_CURRENT_USER):
            for sub in (
                rf"SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{guid}",
                rf"SOFTWARE\Microsoft\EdgeUpdate\Clients\{guid}",
            ):
                try:
                    with winreg.OpenKey(root, sub) as k:
                        ver, _ = winreg.QueryValueEx(k, "pv")
                        if ver and str(ver) != "0.0.0.0":
                            return True
                except OSError:
                    continue
    except Exception:
        pass
    return False


def find_python() -> str:
    for rel in (
        BASE_DIR / ".venv" / "Scripts" / "python.exe",
        HERE / ".venv" / "Scripts" / "python.exe",
        BASE_DIR / ".venv" / "bin" / "python",
        HERE / ".venv" / "bin" / "python",
    ):
        if rel.is_file():
            return str(rel)
    return sys.executable.replace("pythonw.exe", "python.exe")


def is_omnibox_up(server_url: str) -> bool:
    try:
        with urllib.request.urlopen(f"{server_url}/api/health", timeout=0.6) as r:
            if r.status != 200:
                return False
            data = json.loads(r.read().decode("utf-8", errors="replace"))
            return bool(data.get("ok")) and ("docker_available" in data or data.get("app") == "OmniBoxStudio")
    except Exception:
        return False


def _is_port_in_use(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.25)
        return s.connect_ex(("127.0.0.1", port)) == 0


def pick_server_port() -> tuple[int, bool]:
    default_url = f"http://127.0.0.1:{DEFAULT_PORT}"
    if is_omnibox_up(default_url):
        return DEFAULT_PORT, True
    if not _is_port_in_use(DEFAULT_PORT):
        return DEFAULT_PORT, False
    for p in range(DEFAULT_PORT + 2, DEFAULT_PORT + 40):
        candidate_url = f"http://127.0.0.1:{p}"
        if is_omnibox_up(candidate_url):
            return p, True
        if not _is_port_in_use(p):
            return p, False
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1]), False


def start_backend(port: int, already_up: bool):
    server_url = f"http://127.0.0.1:{port}"
    if already_up or is_omnibox_up(server_url):
        return None
    py = find_python()
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    log_path = SESSIONS_DIR / "_backend_boot.log"
    err_log = log_path.open("w", encoding="utf-8", errors="replace")
    try:
        proc = subprocess.Popen(
            [py, str(BASE_DIR / "app.py"), "--port", str(port), "--no-browser"],
            cwd=str(BASE_DIR),
            stdin=subprocess.DEVNULL,
            stdout=err_log,
            stderr=subprocess.STDOUT,
            creationflags=flags,
        )
    finally:
        try:
            err_log.close()
        except Exception:
            pass

    for _ in range(120):
        if is_omnibox_up(server_url):
            return proc
        if proc.poll() is not None:
            tail = log_path.read_text(encoding="utf-8", errors="replace")[-1800:] if log_path.is_file() else ""
            raise RuntimeError("Arka plan sunucusu baslatilamadi:\n\n" + tail)
        time.sleep(0.15)
    raise RuntimeError(f"Sunucu zaman asimina ugradi ({server_url} yanit vermedi).")


def stop_backend(proc) -> None:
    if proc and proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()


def open_native_window(server_url: str) -> bool:
    if os.name == "nt" and not _has_webview2_runtime():
        return False
    try:
        import webview
        prefs = _load_window_prefs()
        init_w = max(960, int(prefs.get("width") or 1380))
        init_h = max(620, int(prefs.get("height") or 870))
        init_x = prefs.get("x")
        init_y = prefs.get("y")
        init_pinned = bool(prefs.get("pinned", False))

        # Clamp initial coordinates on Windows so window never spawns off-screen
        if os.name == "nt" and isinstance(init_x, int) and isinstance(init_y, int):
            try:
                u32 = ctypes.WinDLL("user32")
                sw = int(u32.GetSystemMetrics(78)) or 1920  # SM_CXVIRTUALSCREEN
                sh = int(u32.GetSystemMetrics(79)) or 1080  # SM_CYVIRTUALSCREEN
                vx = int(u32.GetSystemMetrics(76))
                vy = int(u32.GetSystemMetrics(77))
                if init_x < vx - 100 or init_y < vy - 50 or init_x > vx + sw - 200 or init_y > vy + sh - 150:
                    init_x = None
                    init_y = None
            except Exception:
                init_x = None
                init_y = None

        api = OmniWindowAPI(prefs)
        kwargs = {
            "width": init_w,
            "height": init_h,
            "min_size": (960, 620),
            "resizable": True,
            "frameless": True,
            "easy_drag": False,
            "on_top": init_pinned,
            "background_color": "#06080f",
            "js_api": api,
        }
        if isinstance(init_x, int) and isinstance(init_y, int):
            kwargs["x"] = init_x
            kwargs["y"] = init_y

        win = webview.create_window(
            "OmniBox Studio 1.3.0",
            server_url,
            **kwargs,
        )
        api.bind(win)
        try:
            win.events.loaded += lambda: api.restore_saved_state()
            win.events.closing += lambda: api._persist_state()
            win.events.resized += lambda *_: api._persist_state()
            win.events.moved += lambda *_: api._persist_state()
        except Exception:
            pass
        ico = STATIC_DIR / "logo.ico"
        webview.start(icon=str(ico) if ico.is_file() else None)
        return True
    except Exception:
        return False


def open_isolated_app_window(server_url: str) -> None:
    profile_dir = SESSIONS_DIR / "_ui_profile"
    profile_dir.mkdir(parents=True, exist_ok=True)
    prefs = _load_window_prefs()
    w = max(960, int(prefs.get("width") or 1380))
    h = max(620, int(prefs.get("height") or 870))
    candidates = [
        Path(os.environ.get("ProgramFiles(x86)", "")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("ProgramFiles", "")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("ProgramFiles", "")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("ProgramFiles(x86)", "")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("LocalAppData", "")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("LocalAppData", "")) / "BraveSoftware/Brave-Browser/Application/brave.exe",
    ]
    for exe in candidates:
        if exe.is_file():
            t0 = time.monotonic()
            p = subprocess.Popen([
                str(exe),
                f"--app={server_url}",
                f"--user-data-dir={profile_dir}",
                "--new-window",
                f"--window-size={w},{h}",
                "--no-first-run",
                "--no-default-browser-check",
            ])
            p.wait()
            if time.monotonic() - t0 < 1.5:
                webbrowser.open(server_url, new=2)
                while is_omnibox_up(server_url):
                    time.sleep(2.0)
            return
    webbrowser.open(server_url, new=2)
    while is_omnibox_up(server_url):
        time.sleep(2.0)


def show_error(msg: str) -> None:
    (SESSIONS_DIR / "_launcher_error.log").write_text(msg, encoding="utf-8")
    if os.name == "nt":
        try:
            ctypes.windll.user32.MessageBoxW(0, msg[:1500], "OmniStudio Baslatma Hatasi", 0x10)
        except Exception:
            pass


if __name__ == "__main__":
    if os.name == "nt":
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("OmniBox.Studio.1.3.0")
        except Exception:
            pass
    proc = None
    try:
        port, already_up = pick_server_port()
        url = f"http://127.0.0.1:{port}"
        proc = start_backend(port, already_up)
        if not open_native_window(url):
            open_isolated_app_window(url)
    except Exception as exc:
        show_error(str(exc))
    finally:
        stop_backend(proc)
