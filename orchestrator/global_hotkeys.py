import ctypes
import os
import shutil
import subprocess
import struct
import threading
import time
import zlib
from typing import Any, Callable, Optional

_IS_WIN = os.name == "nt"

MOD_ALT = 0x0001
MOD_CONTROL = 0x0002
MOD_SHIFT = 0x0004
MOD_NOREPEAT = 0x4000
WM_HOTKEY = 0x0312
WM_QUIT = 0x0012

_SPECIAL_VKS = {
    "ENTER": 0x0D, "RETURN": 0x0D, "BACKSPACE": 0x08, "SPACE": 0x20,
    "TAB": 0x09, "ESCAPE": 0x1B, "ESC": 0x1B, "DELETE": 0x2E, "DEL": 0x2E,
    "INSERT": 0x2D, "HOME": 0x24, "END": 0x23, "PAGEUP": 0x21, "PAGEDOWN": 0x22,
    "UP": 0x26, "ARROWUP": 0x26, "DOWN": 0x28, "ARROWDOWN": 0x28,
    "LEFT": 0x25, "ARROWLEFT": 0x25, "RIGHT": 0x27, "ARROWRIGHT": 0x27,
    "PAUSE": 0x13, "BACK": 0x08, "CONTROL": 0x11, "CTRL": 0x11,
}
for _fi in range(1, 13):
    _SPECIAL_VKS[f"F{_fi}"] = 0x6F + _fi


def parse_hotkey_combo(combo: str) -> Optional[tuple[int, int]]:
    if not combo or not combo.strip():
        return None
    parts = [p.strip() for p in combo.split("+") if p.strip()]
    if not parts:
        return None
    mods = MOD_NOREPEAT
    vk = 0
    for p in parts:
        up = p.upper()
        if up in ("CTRL", "CONTROL"):
            mods |= MOD_CONTROL
        elif up == "ALT":
            mods |= MOD_ALT
        elif up == "SHIFT":
            mods |= MOD_SHIFT
        elif len(up) == 1 and ("A" <= up <= "Z" or "0" <= up <= "9"):
            vk = ord(up)
        elif up in _SPECIAL_VKS:
            vk = _SPECIAL_VKS[up]
        else:
            return None
    if not vk or mods == MOD_NOREPEAT:
        return None
    return mods, vk


def release_cursor_and_focus_omnibox() -> bool:
    """Kilitlenmiş fareyi serbest bırakır ve OmniBox Studio penceresini öne getirir."""
    if not _IS_WIN:
        return False
    try:
        u32 = ctypes.windll.user32
        k32 = ctypes.windll.kernel32
        u32.ClipCursor(None)

        target_hwnd = [0]
        WNDENUMPROC = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)

        def _cb(hwnd, _lp):
            if not u32.IsWindowVisible(hwnd):
                return True
            ln = u32.GetWindowTextLengthW(hwnd)
            if ln > 0:
                buf = ctypes.create_unicode_buffer(ln + 1)
                u32.GetWindowTextW(hwnd, buf, ln + 1)
                if "OmniBox Studio" in buf.value:
                    target_hwnd[0] = int(hwnd)
                    return False
            return True

        u32.EnumWindows(WNDENUMPROC(_cb), 0)
        hwnd = target_hwnd[0]
        if not hwnd:
            return False

        fg = u32.GetForegroundWindow()
        fg_tid = u32.GetWindowThreadProcessId(fg, None) if fg else 0
        cur_tid = k32.GetCurrentThreadId()
        if fg_tid and fg_tid != cur_tid:
            u32.AttachThreadInput(cur_tid, fg_tid, True)
        try:
            u32.ShowWindow(hwnd, 9)  # SW_RESTORE
            u32.SetForegroundWindow(hwnd)
            u32.BringWindowToTop(hwnd)
        finally:
            if fg_tid and fg_tid != cur_tid:
                u32.AttachThreadInput(cur_tid, fg_tid, False)
        return True
    except Exception:
        return False


class _RECT(ctypes.Structure):
    _fields_ = [("left", ctypes.c_long), ("top", ctypes.c_long), ("right", ctypes.c_long), ("bottom", ctypes.c_long)]


class _BITMAPINFOHEADER(ctypes.Structure):
    _fields_ = [
        ("biSize", ctypes.c_uint32),
        ("biWidth", ctypes.c_int32),
        ("biHeight", ctypes.c_int32),
        ("biPlanes", ctypes.c_uint16),
        ("biBitCount", ctypes.c_uint16),
        ("biCompression", ctypes.c_uint32),
        ("biSizeImage", ctypes.c_uint32),
        ("biXPelsPerMeter", ctypes.c_int32),
        ("biYPelsPerMeter", ctypes.c_int32),
        ("biClrUsed", ctypes.c_uint32),
        ("biClrImportant", ctypes.c_uint32),
    ]


def capture_hwnd_bmp(hwnd: int, max_w: int = 860, max_h: int = 520, compress_zlib: bool = True, fast_scale: bool = False) -> Optional[tuple[bytes, int, int, int, int]]:
    """Win32 PrintWindow + StretchBlt ile hedef pencereden (arka planda olsa bile) hızlı BMP üretir."""
    if not _IS_WIN or not hwnd:
        return None
    u32 = ctypes.windll.user32
    g32 = ctypes.windll.gdi32
    u32.GetWindowDC.argtypes = [ctypes.c_void_p]
    u32.GetWindowDC.restype = ctypes.c_void_p
    u32.ReleaseDC.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    u32.IsWindow.argtypes = [ctypes.c_void_p]
    u32.GetWindowRect.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    u32.PrintWindow.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_uint]
    g32.CreateCompatibleDC.argtypes = [ctypes.c_void_p]
    g32.CreateCompatibleDC.restype = ctypes.c_void_p
    g32.CreateCompatibleBitmap.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int]
    g32.CreateCompatibleBitmap.restype = ctypes.c_void_p
    g32.SelectObject.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    g32.SelectObject.restype = ctypes.c_void_p
    g32.DeleteObject.argtypes = [ctypes.c_void_p]
    g32.DeleteDC.argtypes = [ctypes.c_void_p]
    g32.SetStretchBltMode.argtypes = [ctypes.c_void_p, ctypes.c_int]
    g32.BitBlt.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_uint]
    g32.StretchBlt.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint]
    g32.GetDIBits.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_uint, ctypes.c_uint, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_uint]
    if not u32.IsWindow(ctypes.c_void_p(hwnd)):
        return None
    rc = _RECT()
    if not u32.GetWindowRect(ctypes.c_void_p(hwnd), ctypes.byref(rc)):
        return None
    src_w = rc.right - rc.left
    src_h = rc.bottom - rc.top
    if src_w < 32 or src_h < 32:
        return None

    scale = min(1.0, max_w / src_w, max_h / src_h)
    dst_w = max(64, int(src_w * scale) & ~3)
    dst_h = max(64, int(src_h * scale))

    wnd_dc = u32.GetWindowDC(ctypes.c_void_p(hwnd))
    if not wnd_dc:
        return None

    src_dc = dst_dc = src_bmp = dst_bmp = old_src = old_dst = None
    try:
        src_dc = g32.CreateCompatibleDC(wnd_dc)
        src_bmp = g32.CreateCompatibleBitmap(wnd_dc, src_w, src_h)
        old_src = g32.SelectObject(src_dc, src_bmp)

        # PW_RENDERFULLCONTENT = 2 (DirectX/ANGLE/Chromium içeriklerini de yakalar)
        ok = u32.PrintWindow(ctypes.c_void_p(hwnd), src_dc, 2)
        if not ok:
            ok = u32.PrintWindow(ctypes.c_void_p(hwnd), src_dc, 0)
        if not ok:
            g32.BitBlt(src_dc, 0, 0, src_w, src_h, wnd_dc, 0, 0, 0x00CC0020)

        dst_dc = g32.CreateCompatibleDC(wnd_dc)
        dst_bmp = g32.CreateCompatibleBitmap(wnd_dc, dst_w, dst_h)
        old_dst = g32.SelectObject(dst_dc, dst_bmp)
        g32.SetStretchBltMode(dst_dc, 3 if fast_scale else 4)  # COLORONCOLOR / HALFTONE
        g32.StretchBlt(dst_dc, 0, 0, dst_w, dst_h, src_dc, 0, 0, src_w, src_h, 0x00CC0020)

        stride = (dst_w * 3 + 3) & ~3
        img_sz = stride * dst_h
        bmi = _BITMAPINFOHEADER()
        bmi.biSize = 40
        bmi.biWidth = dst_w
        bmi.biHeight = -dst_h  # top-down DIB
        bmi.biPlanes = 1
        bmi.biBitCount = 24
        bmi.biCompression = 0
        bmi.biSizeImage = img_sz

        pix_buf = ctypes.create_string_buffer(img_sz)
        lines = g32.GetDIBits(dst_dc, dst_bmp, 0, dst_h, pix_buf, ctypes.byref(bmi), 0)
        if not lines:
            return None

        file_hdr = struct.pack("<2sIHHI", b"BM", 14 + 40 + img_sz, 0, 0, 54)
        info_hdr = bytes(bmi)
        bmp_bytes = file_hdr + info_hdr + pix_buf.raw
        payload = zlib.compress(bmp_bytes, level=1) if compress_zlib else bmp_bytes
        return payload, dst_w, dst_h, src_w, src_h
    except Exception:
        return None
    finally:
        try:
            if old_dst and dst_dc:
                g32.SelectObject(dst_dc, old_dst)
            if old_src and src_dc:
                g32.SelectObject(src_dc, old_src)
            if dst_bmp:
                g32.DeleteObject(dst_bmp)
            if src_bmp:
                g32.DeleteObject(src_bmp)
            if dst_dc:
                g32.DeleteDC(dst_dc)
            if src_dc:
                g32.DeleteDC(src_dc)
            u32.ReleaseDC(ctypes.c_void_p(hwnd), wnd_dc)
        except Exception:
            pass



def _find_linux_window_id(hint: str = "") -> str:
    if _IS_WIN or not shutil.which("xdotool"):
        return ""
    try:
        if hint:
            r = subprocess.run(["xdotool", "search", "--onlyvisible", "--name", hint], capture_output=True, text=True, timeout=2)
            ids = [ln.strip() for ln in (r.stdout or "").splitlines() if ln.strip().isdigit()]
            if ids:
                return ids[0]
        r2 = subprocess.run(["xdotool", "getactivewindow"], capture_output=True, text=True, timeout=2)
        return (r2.stdout or "").strip()
    except Exception:
        return ""


def _win32_make_key_lparam(vk: int, down: bool) -> int:
    u32 = ctypes.windll.user32
    sc = int(u32.MapVirtualKeyW(vk, 0)) & 0xFF
    ext = 1 if vk in (0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28, 0x2D, 0x2E) else 0
    lp = 1 | (sc << 16) | (ext << 24)
    if not down:
        lp |= (1 << 30) | (1 << 31)
    return lp


def send_mouse_to_hwnd(
    hwnd: int,
    action: str = "click",
    rel_x: float = 0.5,
    rel_y: float = 0.5,
    button: str = "left",
    delta_y: float = 0.0,
) -> bool:
    rx = max(0.0, min(1.0, float(rel_x)))
    ry = max(0.0, min(1.0, float(rel_y)))
    btn = (button or "left").lower()
    act = (action or "click").lower()

    if not _IS_WIN:
        if not shutil.which("xdotool"):
            return False
        try:
            wid = str(hwnd) if hwnd else _find_linux_window_id("")
            if not wid:
                return False
            geo = subprocess.run(["xdotool", "getwindowgeometry", "--shell", wid], capture_output=True, text=True, timeout=2)
            vals = {}
            for ln in (geo.stdout or "").splitlines():
                if "=" in ln:
                    k, v = ln.split("=", 1)
                    vals[k.strip()] = int(v.strip()) if v.strip().lstrip("-").isdigit() else 0
            gw = max(1, vals.get("WIDTH", 1280))
            gh = max(1, vals.get("HEIGHT", 720))
            x = max(0, min(gw - 1, int(rx * gw)))
            y = max(0, min(gh - 1, int(ry * gh)))
            xb = "3" if btn == "right" else ("2" if btn == "middle" else "1")
            subprocess.run(["xdotool", "mousemove", "--window", wid, str(x), str(y)], capture_output=True, timeout=2)
            if act == "move":
                return True
            if act == "down":
                subprocess.run(["xdotool", "mousedown", "--window", wid, xb], capture_output=True, timeout=2)
            elif act == "up":
                subprocess.run(["xdotool", "mouseup", "--window", wid, xb], capture_output=True, timeout=2)
            elif act == "wheel":
                wb = "4" if delta_y < 0 else "5"
                subprocess.run(["xdotool", "click", "--window", wid, wb], capture_output=True, timeout=2)
            elif act == "right_click":
                subprocess.run(["xdotool", "click", "--window", wid, "3"], capture_output=True, timeout=2)
            else:
                subprocess.run(["xdotool", "click", "--window", wid, xb], capture_output=True, timeout=2)
            return True
        except Exception:
            return False

    if not hwnd:
        return False
    try:
        u32 = ctypes.windll.user32
        rc = _RECT()
        if not u32.GetClientRect(ctypes.c_void_p(hwnd), ctypes.byref(rc)):
            if not u32.GetWindowRect(ctypes.c_void_p(hwnd), ctypes.byref(rc)):
                return False
        w = max(1, rc.right - rc.left)
        h = max(1, rc.bottom - rc.top)
        x = max(0, min(w - 1, int(rx * w)))
        y = max(0, min(h - 1, int(ry * h)))
        lp = ((y & 0xFFFF) << 16) | (x & 0xFFFF)
        h_ptr = ctypes.c_void_p(hwnd)

        if act == "move":
            wparam = 0x0001 if btn == "left" else (0x0002 if btn == "right" else 0)
            u32.PostMessageW(h_ptr, 0x0200, wparam, lp)  # WM_MOUSEMOVE
            return True
        if act == "wheel":
            wheel_delta = (-120 if delta_y > 0 else 120)
            wp = ((wheel_delta & 0xFFFF) << 16)
            u32.PostMessageW(h_ptr, 0x020A, wp, lp)  # WM_MOUSEWHEEL
            return True
        if act == "right_click":
            btn = "right"
            act = "click"

        down_msg, up_msg, wp_down = (
            (0x0204, 0x0205, 0x0002) if btn == "right"
            else ((0x0207, 0x0208, 0x0010) if btn == "middle" else (0x0201, 0x0202, 0x0001))
        )
        u32.PostMessageW(h_ptr, 0x0200, 0, lp)
        if act == "down":
            u32.PostMessageW(h_ptr, down_msg, wp_down, lp)
        elif act == "up":
            u32.PostMessageW(h_ptr, up_msg, 0, lp)
        else:
            u32.PostMessageW(h_ptr, down_msg, wp_down, lp)
            time.sleep(0.025)
            u32.PostMessageW(h_ptr, up_msg, 0, lp)
        return True
    except Exception:
        return False


def send_click_to_hwnd(hwnd: int, rel_x: float, rel_y: float, button: str = "left") -> bool:
    return send_mouse_to_hwnd(hwnd, "click", rel_x, rel_y, button=button)



def send_key_to_hwnd(hwnd: int, key_name: str, down: bool = True) -> bool:
    raw_k = (key_name or "").strip()
    if key_name == " ":
        raw_k = "SPACE"
    up = raw_k.upper()
    if not _IS_WIN:
        if not shutil.which("xdotool"):
            return False
        xmap = {
            "ARROWUP": "Up", "UP": "Up", "ARROWDOWN": "Down", "DOWN": "Down",
            "ARROWLEFT": "Left", "LEFT": "Left", "ARROWRIGHT": "Right", "RIGHT": "Right",
            "ENTER": "Return", "RETURN": "Return", "SHIFT": "Shift_L",
            "CTRL": "Control_L", "CONTROL": "Control_L", "ALT": "Alt_L",
            "SPACE": "space", "ESCAPE": "Escape", "ESC": "Escape", "BACK": "BackSpace",
        }
        xk = xmap.get(up) or (raw_k.lower() if len(raw_k) == 1 else raw_k)
        try:
            wid = str(hwnd) if hwnd else _find_linux_window_id("")
            act = "keydown" if down else "keyup"
            cmd = ["xdotool", act, "--window", wid, xk] if wid else ["xdotool", act, xk]
            subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
        except Exception:
            return False

    if not hwnd:
        return False
    vk = _SPECIAL_VKS.get(up)
    if not vk and len(up) == 1:
        vk = ord(up)
    if not vk:
        return False
    try:
        u32 = ctypes.windll.user32
        msg = 0x0100 if down else 0x0101  # WM_KEYDOWN / WM_KEYUP
        lp = _win32_make_key_lparam(vk, down)
        u32.PostMessageW(ctypes.c_void_p(hwnd), msg, vk, lp)
        return True
    except Exception:
        return False



class _MSG(ctypes.Structure):
    _fields_ = [
        ("hwnd", ctypes.c_void_p),
        ("message", ctypes.c_uint),
        ("wParam", ctypes.c_size_t),
        ("lParam", ctypes.c_ssize_t),
        ("time", ctypes.c_uint32),
        ("pt_x", ctypes.c_long),
        ("pt_y", ctypes.c_long),
    ]


class GlobalHotkeyService:
    """Windows genelinde RegisterHotKey dinleyicisi — tam ekran oyun/VM içindeyken bile çalışır."""

    def __init__(self, on_trigger: Callable[[str], None]) -> None:
        self.on_trigger = on_trigger
        self.bindings: dict[str, str] = {
            "freeze": "Ctrl+Shift+Alt+F",
            "snapshot": "Ctrl+Shift+Alt+S",
            "fullscreen": "Ctrl+Shift+Alt+Enter",
            "vpad": "Ctrl+Shift+Alt+G",
            "livelog": "Ctrl+Shift+Alt+L",
            "panic_stop": "Ctrl+Shift+Alt+X",
            "focus_omnibox": "Ctrl+Shift+Alt+O",
        }
        self.enabled = True
        self._thread: Optional[threading.Thread] = None
        self._tid: int = 0
        self._stop_flag = False
        self._lock = threading.Lock()
        self.registered_actions: list[str] = []

    def start(self) -> None:
        if not _IS_WIN:
            return
        self.stop()
        self._stop_flag = False
        self._thread = threading.Thread(target=self._run_loop, daemon=True, name="OmniGlobalHotkeys")
        self._thread.start()

    def stop(self) -> None:
        self._stop_flag = True
        if _IS_WIN and self._tid:
            try:
                ctypes.windll.user32.PostThreadMessageW(self._tid, WM_QUIT, 0, 0)
            except Exception:
                pass
        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=1.5)
        self._thread = None
        self._tid = 0

    def update(self, enabled: bool, bindings: dict[str, str]) -> list[str]:
        with self._lock:
            self.enabled = bool(enabled)
            for k, v in (bindings or {}).items():
                self.bindings[k] = str(v or "")
        self.start()
        time.sleep(0.08)
        return list(self.registered_actions)

    def _run_loop(self) -> None:
        u32 = ctypes.windll.user32
        k32 = ctypes.windll.kernel32
        self._tid = k32.GetCurrentThreadId()
        id_to_action: dict[int, str] = {}
        reg_ok: list[str] = []

        with self._lock:
            enabled = self.enabled
            items = list(self.bindings.items())

        if enabled:
            for idx, (act, combo) in enumerate(items, 1):
                parsed = parse_hotkey_combo(combo)
                if not parsed:
                    continue
                mods, vk = parsed
                if u32.RegisterHotKey(None, idx, mods, vk):
                    id_to_action[idx] = act
                    reg_ok.append(act)

        self.registered_actions = reg_ok
        msg = _MSG()
        try:
            while not self._stop_flag:
                ret = u32.GetMessageW(ctypes.byref(msg), None, 0, 0)
                if ret <= 0:
                    break
                if msg.message == WM_HOTKEY:
                    act = id_to_action.get(int(msg.wParam))
                    if act:
                        try:
                            threading.Thread(target=self.on_trigger, args=(act,), daemon=True).start()
                        except Exception:
                            pass
                u32.TranslateMessage(ctypes.byref(msg))
                u32.DispatchMessageW(ctypes.byref(msg))
        finally:
            for hk_id in list(id_to_action.keys()):
                try:
                    u32.UnregisterHotKey(None, hk_id)
                except Exception:
                    pass
