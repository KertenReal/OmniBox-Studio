import asyncio
import ctypes
import hashlib
import json
import os
import re
import shlex
import shutil
import socket
import subprocess
import tarfile
import time
import uuid
import zipfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

try:
    import psutil
except ImportError:
    psutil = None

docker = None
NotFound = Exception

from diagnostics import DiagnosticsRecorder
from inspector import EntryCandidate, InspectionResult, create_jsdos_bundle, create_love_bundle
from security_scanner import SecurityScanner
from settings_store import SecretStore, SettingsStore

SAVE_FILE_EXTS = (".sav", ".save", ".msav", ".srm", ".state", ".ini", ".cfg", ".dat", ".json", ".bin")


class Win32JobGroup:
    """Tracks an entire launcher -> child -> grandchild process tree on Windows, even after the launcher exits."""

    def __init__(self) -> None:
        self.handle = None
        if os.name == "nt":
            try:
                k32 = ctypes.windll.kernel32
                k32.CreateJobObjectW.restype = ctypes.c_void_p
                self.handle = k32.CreateJobObjectW(None, None)
            except Exception:
                self.handle = None

    def assign(self, pid: int) -> bool:
        if os.name != "nt" or not self.handle:
            return False
        try:
            k32 = ctypes.windll.kernel32
            PROCESS_ALL_ACCESS = 0x1F0FFF
            k32.OpenProcess.argtypes = [ctypes.c_uint32, ctypes.c_bool, ctypes.c_uint32]
            k32.OpenProcess.restype = ctypes.c_void_p
            k32.AssignProcessToJobObject.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
            k32.CloseHandle.argtypes = [ctypes.c_void_p]
            ph = k32.OpenProcess(PROCESS_ALL_ACCESS, False, int(pid))
            if not ph:
                return False
            try:
                return bool(k32.AssignProcessToJobObject(ctypes.c_void_p(self.handle), ph))
            finally:
                k32.CloseHandle(ph)
        except Exception:
            return False

    def get_pids(self) -> list[int]:
        if os.name != "nt" or not self.handle:
            return []
        try:
            k32 = ctypes.windll.kernel32
            ptr_sz = ctypes.sizeof(ctypes.c_size_t)
            max_pids = 256
            buf = ctypes.create_string_buffer(8 + max_pids * ptr_sz)
            ok = k32.QueryInformationJobObject(
                ctypes.c_void_p(self.handle), 3, buf, ctypes.sizeof(buf), None
            )
            if not ok:
                return []
            _, n_in_list = ctypes.c_uint32.from_buffer(buf, 0).value, ctypes.c_uint32.from_buffer(buf, 4).value
            pids: list[int] = []
            for i in range(min(n_in_list, max_pids)):
                pid = ctypes.c_size_t.from_buffer(buf, 8 + i * ptr_sz).value
                if pid:
                    pids.append(int(pid))
            return pids
        except Exception:
            return []

    def terminate(self) -> None:
        if os.name == "nt" and self.handle:
            try:
                ctypes.windll.kernel32.TerminateJobObject(ctypes.c_void_p(self.handle), 1)
            except Exception:
                pass

    def close(self) -> None:
        if os.name == "nt" and self.handle:
            try:
                ctypes.windll.kernel32.CloseHandle(ctypes.c_void_p(self.handle))
            except Exception:
                pass
            self.handle = None


def _win32_suspend_resume(pid: int, suspend: bool) -> bool:
    if os.name != "nt":
        return False
    try:
        PROCESS_SUSPEND_RESUME = 0x0800
        kernel32 = ctypes.windll.kernel32
        ntdll = ctypes.windll.ntdll
        kernel32.OpenProcess.argtypes = [ctypes.c_uint32, ctypes.c_bool, ctypes.c_uint32]
        kernel32.OpenProcess.restype = ctypes.c_void_p
        kernel32.CloseHandle.argtypes = [ctypes.c_void_p]
        ntdll.NtSuspendProcess.argtypes = [ctypes.c_void_p]
        ntdll.NtResumeProcess.argtypes = [ctypes.c_void_p]
        handle = kernel32.OpenProcess(PROCESS_SUSPEND_RESUME, False, int(pid))
        if not handle:
            return False
        try:
            status = ntdll.NtSuspendProcess(handle) if suspend else ntdll.NtResumeProcess(handle)
            return status == 0
        finally:
            kernel32.CloseHandle(handle)
    except Exception:
        return False


def _win32_is_pid_hung(pids: set[int]) -> bool:
    if os.name != "nt" or not pids:
        return False
    try:
        user32 = ctypes.windll.user32
        hung_found = [False]
        WNDENUMPROC = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)

        def _cb(hwnd, lparam):
            if not user32.IsWindowVisible(hwnd):
                return True
            pid_val = ctypes.c_ulong(0)
            user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid_val))
            if pid_val.value in pids:
                if user32.IsHungAppWindow(hwnd):
                    hung_found[0] = True
                    return False
            return True

        user32.EnumWindows(WNDENUMPROC(_cb), 0)
        return hung_found[0]
    except Exception:
        return False


def _win32_window_titles(pids: set[int]) -> list[tuple[int, str]]:
    if os.name != "nt" or not pids:
        return []
    out: list[tuple[int, str]] = []
    try:
        user32 = ctypes.windll.user32
        WNDENUMPROC = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)

        def _cb(hwnd, lparam):
            if not user32.IsWindowVisible(hwnd):
                return True
            pid_val = ctypes.c_ulong(0)
            user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid_val))
            if pid_val.value in pids:
                length = user32.GetWindowTextLengthW(hwnd)
                if length > 0:
                    buf = ctypes.create_unicode_buffer(length + 1)
                    user32.GetWindowTextW(hwnd, buf, length + 1)
                    if buf.value.strip():
                        out.append((int(hwnd), buf.value.strip()))
            return True

        user32.EnumWindows(WNDENUMPROC(_cb), 0)
    except Exception:
        pass
    return out


def _win32_focus_pids(pids: set[int]) -> bool:
    wins = _win32_window_titles(pids)
    if not wins or os.name != "nt":
        return False
    try:
        user32 = ctypes.windll.user32
        hwnd = wins[0][0]
        user32.ShowWindow(hwnd, 9)  # SW_RESTORE
        user32.SetForegroundWindow(hwnd)
        return True
    except Exception:
        return False


def _find_chromium_app_browser() -> Optional[Path]:
    if os.name == "nt":
        candidates = [
            Path(os.environ.get("ProgramFiles(x86)", "")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", "")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", "")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("LocalAppData", "")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("LocalAppData", "")) / "BraveSoftware/Brave-Browser/Application/brave.exe",
        ]
        for c in candidates:
            if c.is_file():
                return c
    else:
        for cmd in ("google-chrome", "chromium", "chromium-browser", "microsoft-edge"):
            found = shutil.which(cmd)
            if found:
                return Path(found)
    return None


@dataclass
class SandboxSession:
    session_id: str
    title: str
    kind: str
    inspection: InspectionResult
    session_dir: Path
    game_dir: Path
    app_key: str = ""
    cache_key: str = ""
    from_cache: bool = False
    is_external_game_dir: bool = False
    is_shared_parent: bool = False
    container_id: Optional[str] = None
    container_ip: Optional[str] = None
    local_pid: Optional[int] = None
    local_started_at: Optional[float] = None
    launcher_adopted: bool = False
    adopted_pids: list[int] = field(default_factory=list)
    is_frozen: bool = False
    frozen_at: Optional[float] = None
    stop_requested: bool = False
    crashed: bool = False
    crash_code: Optional[int] = None
    crash_summary: str = ""
    hang_guard: bool = True
    isolate_appdata: bool = True
    extra_args: str = ""
    was_frozen: bool = False
    crash_diagnosis: str = ""
    hang_detected: bool = False
    hang_streak: int = 0
    security_report: Optional[dict] = None
    last_autosave_at: float = field(default_factory=time.monotonic)
    created_at: float = field(default_factory=time.monotonic)
    last_activity: float = field(default_factory=time.monotonic)


def fast_clone_dir(src: Path, dst: Path) -> None:
    dst.mkdir(parents=True, exist_ok=True)
    for root, _, files in os.walk(src):
        rel_root = Path(root).relative_to(src)
        target_root = dst / rel_root
        target_root.mkdir(parents=True, exist_ok=True)
        for fname in files:
            sfile = Path(root) / fname
            if sfile.is_symlink():
                continue
            dfile = target_root / fname
            ext = sfile.suffix.lower()
            size = sfile.stat().st_size
            if size < 512 * 1024 and ext in (".ini", ".cfg", ".json", ".txt", ".sav", ".msav", ".dat", ".xml"):
                shutil.copy2(sfile, dfile)
            else:
                try:
                    os.link(sfile, dfile)
                except OSError:
                    shutil.copy2(sfile, dfile)


def build_game_tar(source_dir: Path, out_tar: Path) -> Path:
    with tarfile.open(out_tar, "w") as tf:
        for item in sorted(source_dir.rglob("*")):
            if item.is_symlink():
                continue
            rel = item.relative_to(source_dir).as_posix()
            tinfo = tf.gettarinfo(str(item), arcname=rel)
            tinfo.uid = 1000
            tinfo.gid = 1000
            tinfo.uname = "sandbox"
            tinfo.gname = "sandbox"
            if item.is_dir():
                tinfo.mode = 0o755
                tf.addfile(tinfo)
            elif item.is_file():
                tinfo.mode = 0o755 if (os.stat(item).st_mode & 0o111) else 0o644
                with item.open("rb") as f:
                    tf.addfile(tinfo, f)
    return out_tar


def _describe_win_exit(code: int, was_frozen: bool = False) -> tuple[str, bool]:
    u = int(code) & 0xFFFFFFFF
    if u == 0xC0000005:
        return "Bellek Erişim İhlali (0xC0000005) — Bazı oyunlar AppData izolasyonu veya DirectX/VC++ uyumsuzluğu nedeniyle çökebilir; 'Uyumluluk Modunda Aç'ı deneyin.", True
    if u == 0xCFFFFFFF:
        msg = "Dondurulmuş pencere Windows tarafından kapatıldı (0xCFFFFFFF)." if was_frozen else "Pencere Windows tarafından zorla kapatıldı (0xCFFFFFFF)."
        return msg, False
    if u == 0xC0000135:
        return "Eksik DLL Hatası (0xC0000135) — Arşiv eksik çıkarılmış veya Visual C++ Runtime eksik olabilir.", True
    if u == 0xC0000142:
        return "DLL Başlatma Hatası (0xC0000142) — Uyumluluk Modunda (İzolasyonsuz) açmayı deneyin.", True
    return f"Süreç çıkış kodu {code} ({hex(u)}) ile sonlandı.", False


class SandboxManager:
    def __init__(self) -> None:
        default_dir = Path(__file__).resolve().parent / "sessions"
        self.data_dir = Path(os.environ.get("SANDBOX_DATA_DIR") or default_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.cache_dir = self.data_dir / "_cache"
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.saves_dir = self.data_dir / "_saves"
        self.saves_dir.mkdir(parents=True, exist_ok=True)
        self.snapshots_dir = self.data_dir / "_snapshots"
        self.snapshots_dir.mkdir(parents=True, exist_ok=True)
        self.vendor_dir = self.data_dir / "_vendor"
        self.vendor_dir.mkdir(parents=True, exist_ok=True)
        self.live_log_path = self.data_dir / "_live.log"
        if not self.live_log_path.exists():
            self.live_log_path.write_text("", encoding="utf-8")

        self.secrets = SecretStore(self.data_dir)
        self.settings = SettingsStore(self.data_dir)
        self.scanner = SecurityScanner(self.data_dir)
        self.diagnostics = DiagnosticsRecorder(self.data_dir)

        self.worker_image = os.environ.get("SANDBOX_WORKER_IMAGE", "itch-sandbox-worker:latest")
        self.sandbox_network = os.environ.get("SANDBOX_NETWORK", "itch_sandbox_internal")
        self.mem_limit = os.environ.get("SANDBOX_MEM_LIMIT", "2g")
        self.cpus = float(os.environ.get("SANDBOX_CPUS", "2.0"))
        self.enable_gpu_dri = os.environ.get("ENABLE_GPU_DRI", "0") == "1"
        self.idle_ttl = int(os.environ.get("SESSION_IDLE_TTL", "14400"))
        self.max_ttl = int(os.environ.get("SESSION_MAX_TTL", "86400"))

        self.docker_client = None
        _pipe_ok = True
        if os.name == "nt":
            try:
                _pipe_ok = "docker_engine" in os.listdir(r"\\.\pipe")
            except Exception:
                _pipe_ok = False
        if _pipe_ok:
            try:
                import docker as _d
                from docker.errors import NotFound as _NF
                globals()["docker"] = _d
                globals()["NotFound"] = _NF
                client = _d.from_env()
                client.ping()
                self.docker_client = client
            except Exception:
                self.docker_client = None

        self.sessions: dict[str, SandboxSession] = {}
        self.app_key_to_sid: dict[str, str] = {}
        self.local_procs: dict[str, subprocess.Popen] = {}
        self.local_jobs: dict[str, Win32JobGroup] = {}
        self.known_tree_pids: dict[str, set[int]] = {}
        self.local_log_files: dict[str, object] = {}
        self._psutil_procs: dict[int, Any] = {}
        self.live_log_proc: Optional[subprocess.Popen] = None
        self.sandbox_origin_port: Optional[int] = None
        self.android_vm = None
        self.active_session_id: Optional[str] = None
        self.pending_hotkey_events: list[dict[str, Any]] = []

    def log_live(self, msg: str) -> None:
        try:
            ts = time.strftime("%H:%M:%S")
            with self.live_log_path.open("a", encoding="utf-8", errors="replace") as f:
                f.write(f"[{ts}] {msg}\n")
        except Exception:
            pass

    def is_live_log_open(self) -> bool:
        return self.live_log_proc is not None and self.live_log_proc.poll() is None

    def toggle_live_log_console(self) -> bool:
        """Open/Close dedicated CMD log tail window while keeping background logging alive."""
        if self.is_live_log_open():
            try:
                self.live_log_proc.terminate()
            except Exception:
                pass
            if os.name == "nt":
                try:
                    subprocess.run(["taskkill", "/F", "/T", "/PID", str(self.live_log_proc.pid)], capture_output=True)
                except Exception:
                    pass
            self.live_log_proc = None
            self.log_live("Canlı log penceresi gizlendi (arka plan log kaydı devam ediyor).")
            return False

        self.log_live("=== OmniBox Studio 1.3.0 Canlı Log Konsolu Açıldı ===")
        if os.name == "nt":
            ps_cmd = (
                f"$host.UI.RawUI.WindowTitle='OmniBox Studio — Canlı Log Konsolu';"
                f"Get-Content -Path '{str(self.live_log_path)}' -Wait -Tail 60 -Encoding UTF8"
            )
            flags = getattr(subprocess, "CREATE_NEW_CONSOLE", 0)
            self.live_log_proc = subprocess.Popen(
                ["powershell", "-NoLogo", "-NoProfile", "-Command", ps_cmd],
                creationflags=flags,
            )
            return True

        # Linux/macOS terminal fallback
        for term, args in (
            ("x-terminal-emulator", ["-e", "tail", "-f", str(self.live_log_path)]),
            ("gnome-terminal", ["--", "tail", "-f", str(self.live_log_path)]),
        ):
            if shutil.which(term):
                self.live_log_proc = subprocess.Popen([term, *args])
                return True
        raise RuntimeError("Sistemde harici terminal penceresi açılamadı.")

    @property
    def docker_available(self) -> bool:
        return self.docker_client is not None

    def make_cache_key(self, url: str, upload_id: str) -> str:
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", url.lower()).strip("_")[-40:]
        uid = re.sub(r"[^a-zA-Z0-9_-]+", "", str(upload_id))
        return f"{slug}_{uid}" if uid else slug

    def make_app_key(self, title: str, cache_key: str = "", source_hint: str = "") -> str:
        if cache_key:
            return re.sub(r"[^a-zA-Z0-9_-]+", "_", cache_key)[:64]
        base = re.sub(r"[^a-zA-Z0-9_-]+", "_", (title or "app").lower()).strip("_")[:36] or "app"
        digest = hashlib.sha1((source_hint or title).encode("utf-8", errors="ignore")).hexdigest()[:10]
        return f"{base}_{digest}"

    def get_save_root(self, app_key: str) -> Path:
        root = self.saves_dir / (app_key or "default")
        (root / "home" / "AppData" / "Roaming").mkdir(parents=True, exist_ok=True)
        (root / "home" / "AppData" / "Local").mkdir(parents=True, exist_ok=True)
        (root / "home" / "Documents").mkdir(parents=True, exist_ok=True)
        (root / "home" / "AppData" / "LocalLow").mkdir(parents=True, exist_ok=True)
        (root / "home" / "Saved Games").mkdir(parents=True, exist_ok=True)
        (root / "game_saves").mkdir(parents=True, exist_ok=True)
        return root

    def _save_session_manifest(self, sess: SandboxSession) -> None:
        try:
            manifest = {
                "session_id": sess.session_id,
                "title": sess.title,
                "kind": sess.kind,
                "app_key": sess.app_key,
                "cache_key": sess.cache_key,
                "from_cache": sess.from_cache,
                "is_external_game_dir": sess.is_external_game_dir,
                "is_shared_parent": sess.is_shared_parent,
                "game_dir": str(sess.game_dir),
                "inspection": sess.inspection.to_dict(),
                "saved_at": time.time(),
            }
            (sess.session_dir / "session.json").write_text(
                json.dumps(manifest, ensure_ascii=False), encoding="utf-8"
            )
        except Exception:
            pass

    def _restore_session_from_disk(self, session_id: str) -> Optional[SandboxSession]:
        sdir = self.data_dir / session_id
        manifest_file = sdir / "session.json"
        if not manifest_file.is_file():
            return None
        try:
            data = json.loads(manifest_file.read_text(encoding="utf-8"))
            ins_raw = data.get("inspection") or {}
            cands = [EntryCandidate(**c) for c in ins_raw.get("candidates", [])]
            ins = InspectionResult(
                runtime=ins_raw.get("runtime", "web-html"),
                entrypoint=ins_raw.get("entrypoint", ""),
                web_root_rel=ins_raw.get("web_root_rel", "."),
                emulator_core=ins_raw.get("emulator_core", ""),
                engine=ins_raw.get("engine", ""),
                bios_path=ins_raw.get("bios_path", ""),
                auto_coop=bool(ins_raw.get("auto_coop", False)),
                has_launcher=bool(ins_raw.get("has_launcher", False)),
                is_installer=bool(ins_raw.get("is_installer", False)),
                extra_meta=ins_raw.get("extra_meta", {}),
                readme_text=ins_raw.get("readme_text", ""),
                file_count=ins_raw.get("file_count", 0),
                total_size_bytes=ins_raw.get("total_size_bytes", 0),
                candidates=cands,
                warnings=ins_raw.get("warnings", []),
            )
            game_dir = Path(data.get("game_dir") or (sdir / "game"))
            if not game_dir.is_dir():
                return None
            sess = SandboxSession(
                session_id=session_id,
                title=data.get("title", session_id),
                kind=data.get("kind", "browser"),
                inspection=ins,
                session_dir=sdir,
                game_dir=game_dir,
                app_key=data.get("app_key") or self.make_app_key(data.get("title", session_id)),
                cache_key=data.get("cache_key", ""),
                from_cache=bool(data.get("from_cache", False)),
                is_external_game_dir=bool(data.get("is_external_game_dir", False)),
                is_shared_parent=bool(data.get("is_shared_parent", False)),
            )
            self.sessions[session_id] = sess
            if sess.app_key:
                self.app_key_to_sid[sess.app_key] = session_id
            return sess
        except Exception:
            return None

    def has_cache(self, cache_key: str) -> bool:
        cdir = self.cache_dir / cache_key
        return (cdir / "game").is_dir() and (cdir / "meta.json").is_file()

    def save_to_cache(self, cache_key: str, game_dir: Path, meta: dict) -> None:
        if not cache_key:
            return
        cdir = self.cache_dir / cache_key
        tmp_dir = self.cache_dir / f".tmp_{uuid.uuid4().hex[:8]}"
        try:
            fast_clone_dir(game_dir, tmp_dir / "game")
            (tmp_dir / "meta.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
            if cdir.exists():
                shutil.rmtree(cdir, ignore_errors=True)
            tmp_dir.rename(cdir)
        except Exception:
            shutil.rmtree(tmp_dir, ignore_errors=True)

    def load_from_cache(self, cache_key: str, dest_game_dir: Path) -> Optional[dict]:
        cdir = self.cache_dir / cache_key
        if not (cdir / "game").is_dir() or not (cdir / "meta.json").is_file():
            return None
        fast_clone_dir(cdir / "game", dest_game_dir)
        try:
            meta = json.loads((cdir / "meta.json").read_text(encoding="utf-8"))
            meta["last_used"] = time.time()
            (cdir / "meta.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
            return meta
        except Exception:
            return {}

    def list_cache(self) -> dict:
        items = []
        total_bytes = 0
        if self.cache_dir.is_dir():
            for entry in self.cache_dir.iterdir():
                if not entry.is_dir() or entry.name.startswith(".tmp_"):
                    continue
                meta_file = entry / "meta.json"
                if not meta_file.is_file():
                    continue
                try:
                    meta = json.loads(meta_file.read_text(encoding="utf-8"))
                    size_b = int(meta.get("total_size_bytes") or 0)
                    total_bytes += size_b
                    ak = self.make_app_key(meta.get("title", entry.name), cache_key=entry.name)
                    snaps = self.list_snapshots_by_key(ak)
                    items.append({
                        "cache_key": entry.name,
                        "app_key": ak,
                        "title": meta.get("title", entry.name),
                        "engine": meta.get("engine", ""),
                        "runtime": meta.get("runtime", ""),
                        "url": meta.get("url", ""),
                        "total_size_bytes": size_b,
                        "snapshot_count": len(snaps),
                        "last_used": meta.get("last_used", meta.get("created_at", 0)),
                    })
                except Exception:
                    continue
        items.sort(key=lambda x: x.get("last_used", 0), reverse=True)
        return {"items": items, "total_bytes": total_bytes}

    def clear_cache(self, cache_key: Optional[str] = None) -> int:
        removed = 0
        if cache_key:
            target = (self.cache_dir / cache_key).resolve()
            if self.cache_dir.resolve() in target.parents and target.is_dir():
                shutil.rmtree(target, ignore_errors=True)
                removed = 1
        else:
            for entry in self.cache_dir.iterdir():
                if entry.is_dir():
                    shutil.rmtree(entry, ignore_errors=True)
                    removed += 1
        return removed

    def new_session_paths(self) -> tuple[str, Path, Path]:
        sid = uuid.uuid4().hex[:12]
        sdir = self.data_dir / sid
        gdir = sdir / "game"
        gdir.mkdir(parents=True, exist_ok=True)
        return sid, sdir, gdir

    def get_session(self, session_id: str) -> Optional[SandboxSession]:
        s = self.sessions.get(session_id)
        if not s:
            s = self._restore_session_from_disk(session_id)
        if s:
            s.last_activity = time.monotonic()
        return s

    def get_session_by_app_key(self, app_key_or_sid: str) -> Optional[SandboxSession]:
        s = self.get_session(app_key_or_sid)
        if s:
            return s
        sid = self.app_key_to_sid.get(app_key_or_sid)
        if sid:
            return self.get_session(sid)
        return None

    async def cleanup_orphans(self) -> None:
        def _reconcile_dirs():
            if not self.data_dir.is_dir():
                return
            for entry in self.data_dir.iterdir():
                if not entry.is_dir() or entry.name.startswith("_") or entry.name.endswith(".md") or entry.name.endswith(".json"):
                    continue
                if (entry / "session.json").is_file():
                    self._restore_session_from_disk(entry.name)
                else:
                    shutil.rmtree(entry, ignore_errors=True)

        await asyncio.to_thread(_reconcile_dirs)

        if not self.docker_client:
            return

        def _clean_containers():
            for c in self.docker_client.containers.list(all=True, filters={"name": "itch-sbx-"}):
                try:
                    c.remove(force=True)
                except Exception:
                    pass

        await asyncio.to_thread(_clean_containers)

    async def start_session(
        self,
        session_id: str,
        title: str,
        session_dir: Path,
        game_dir: Path,
        inspection: InspectionResult,
        resolution: str = "1280x720",
        cache_key: str = "",
        from_cache: bool = False,
        app_key: str = "",
        is_external_game_dir: bool = False,
        is_shared_parent: bool = False,
    ) -> SandboxSession:
        existing = self.sessions.get(session_id)
        if existing and existing.container_id:
            await self._remove_container(existing.container_id)
        if existing and (existing.local_pid or self.is_local_alive(session_id)):
            self.stop_local_app(session_id)

        s_defs = self.settings.get_session_defaults()
        def_hg = bool(s_defs.get('hang_guard', True))
        def_iso = bool(s_defs.get('isolate_appdata', True))
        def_args = str(s_defs.get('extra_args', '') or '')
        resolved_app_key = app_key or self.make_app_key(title, cache_key=cache_key, source_hint=str(game_dir))
        self.get_save_root(resolved_app_key)
        for old_sid, old_sess in list(self.sessions.items()):
            if old_sid != session_id and old_sess.app_key == resolved_app_key and self.is_local_alive(old_sid):
                self.log_live(f"Önceki aktif kopya kapatıldı: {old_sess.title} (session={old_sid})")
                self.stop_local_app(old_sid)
        self.active_session_id = session_id
        self.log_live(f"Oturum hazırlandı: {title} | runtime={inspection.runtime} | entry={inspection.entrypoint}")

        if inspection.runtime == "local-webapp":
            sess = SandboxSession(
                session_id=session_id,
                title=title,
                kind="local-webapp",
                inspection=inspection,
                session_dir=session_dir,
                game_dir=game_dir,
                app_key=resolved_app_key,
                cache_key=cache_key,
                from_cache=from_cache,
                is_external_game_dir=is_external_game_dir,
                is_shared_parent=is_shared_parent,
                hang_guard=def_hg,
                isolate_appdata=def_iso,
                extra_args=def_args,
            )
            self.sessions[session_id] = sess
            self.app_key_to_sid[resolved_app_key] = session_id
            self._save_session_manifest(sess)
            return sess

        if inspection.runtime in ("docker-wine", "docker-linux"):
            if not self.docker_client:
                if inspection.runtime == "docker-linux" and os.name != "nt":
                    sess = SandboxSession(
                        session_id=session_id,
                        title=title,
                        kind="local-linux",
                        inspection=inspection,
                        session_dir=session_dir,
                        game_dir=game_dir,
                        app_key=resolved_app_key,
                        cache_key=cache_key,
                        from_cache=from_cache,
                        is_external_game_dir=is_external_game_dir,
                    )
                    self.sessions[session_id] = sess
                    self.app_key_to_sid[resolved_app_key] = session_id
                    self._save_session_manifest(sess)
                    return sess
                if inspection.runtime == "docker-linux":
                    self.diagnostics.record(
                        "CAPABILITY_GAP",
                        "Linux paketi için Docker eksik",
                        f"'{title}' Linux ikili dosyası ({inspection.entrypoint}) Docker olmadan çalıştırılamadı.",
                        severity="warn",
                        context={"runtime": inspection.runtime, "entrypoint": inspection.entrypoint},
                        suggestion="Windows üzerinde Linux oyunları çalıştırmak için Docker Desktop gereklidir.",
                    )
                    raise RuntimeError("Linux çalıştırılabilir uygulamaları Docker olmadan Windows'ta açılamaz.")
                if os.name == "nt":
                    sess = SandboxSession(
                        session_id=session_id,
                        title=title,
                        kind="local-windows",
                        inspection=inspection,
                        session_dir=session_dir,
                        game_dir=game_dir,
                        app_key=resolved_app_key,
                        cache_key=cache_key,
                        from_cache=from_cache,
                        is_external_game_dir=is_external_game_dir,
                    )
                    self.sessions[session_id] = sess
                    self.app_key_to_sid[resolved_app_key] = session_id
                    self._save_session_manifest(sess)
                    return sess
                raise RuntimeError("Docker bağlantısı yok; Windows .exe için Docker gereklidir.")

            mode = "wine" if inspection.runtime == "docker-wine" else "linux"
            container_id, container_ip = await asyncio.to_thread(
                self._spawn_worker_container,
                session_id,
                session_dir,
                game_dir,
                mode,
                inspection.entrypoint,
                resolution,
            )
            sess = SandboxSession(
                session_id=session_id,
                title=title,
                kind="container",
                inspection=inspection,
                session_dir=session_dir,
                game_dir=game_dir,
                app_key=resolved_app_key,
                cache_key=cache_key,
                from_cache=from_cache,
                is_external_game_dir=is_external_game_dir,
                hang_guard=def_hg,
                isolate_appdata=def_iso,
                extra_args=def_args,
                container_id=container_id,
                container_ip=container_ip,
            )
            self.sessions[session_id] = sess
            self.app_key_to_sid[resolved_app_key] = session_id
            self._save_session_manifest(sess)
            return sess

        if inspection.runtime == "local-android":
            from android_bridge import prepare_android_bundle
            pkg_path = (game_dir / inspection.entrypoint).resolve()
            if pkg_path.is_file():
                bmeta = await asyncio.to_thread(prepare_android_bundle, pkg_path, session_dir / "_android_bundle")
                inspection.extra_meta = {**(inspection.extra_meta or {}), **bmeta}
                if bmeta.get("engine"):
                    inspection.engine = bmeta["engine"]

        if inspection.runtime in ("local-java", "local-python", "local-android"):
            sess = SandboxSession(
                session_id=session_id,
                title=title,
                kind=inspection.runtime,
                inspection=inspection,
                session_dir=session_dir,
                game_dir=game_dir,
                app_key=resolved_app_key,
                cache_key=cache_key,
                from_cache=from_cache,
                is_external_game_dir=is_external_game_dir,
                is_shared_parent=is_shared_parent,
                hang_guard=def_hg,
                isolate_appdata=def_iso,
                extra_args=def_args,
            )
            self.sessions[session_id] = sess
            self.app_key_to_sid[resolved_app_key] = session_id
            self._save_session_manifest(sess)
            return sess

        if inspection.runtime == "jsdos":
            bundle_path = session_dir / "bundle.jsdos"
            await asyncio.to_thread(create_jsdos_bundle, game_dir, inspection.entrypoint, bundle_path)
        elif inspection.runtime == "lovejs":
            love_path = session_dir / "bundle.love"
            await asyncio.to_thread(create_love_bundle, game_dir, inspection.entrypoint, love_path)

        sess = SandboxSession(
            session_id=session_id,
            title=title,
            kind="browser",
            inspection=inspection,
            session_dir=session_dir,
            game_dir=game_dir,
            app_key=resolved_app_key,
            cache_key=cache_key,
            from_cache=from_cache,
            is_external_game_dir=is_external_game_dir,
        )
        self.sessions[session_id] = sess
        self.app_key_to_sid[resolved_app_key] = session_id
        self._save_session_manifest(sess)
        return sess

    def get_target_executable_path(self, session_id: str) -> Optional[Path]:
        sess = self.get_session(session_id)
        if not sess:
            return None
        if sess.inspection.runtime == "web-html":
            p = (sess.game_dir / sess.inspection.web_root_rel / sess.inspection.entrypoint).resolve()
        else:
            p = (sess.game_dir / sess.inspection.entrypoint).resolve()
        return p if p.is_file() else None

    def _sync_game_saves(self, sess: SandboxSession) -> None:
        if sess.is_shared_parent:
            return
        try:
            save_root = self.get_save_root(sess.app_key) / "game_saves"
            for f in sess.game_dir.rglob("*"):
                if f.is_file() and f.suffix.lower() in SAVE_FILE_EXTS and f.stat().st_size < 8 * 1024 * 1024 and not any(sk in f.parts for sk in ('_data', 'MonoBleedingEdge', 'StreamingAssets', 'node_modules', '.git', 'ShaderCache', 'Cache')):
                    rel = f.relative_to(sess.game_dir)
                    dst = save_root / rel
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    if not dst.exists() or f.stat().st_mtime > dst.stat().st_mtime:
                        shutil.copy2(f, dst)
        except Exception:
            pass

    def _restore_game_saves_if_newer(self, sess: SandboxSession) -> None:
        if sess.is_shared_parent:
            return
        try:
            save_root = self.get_save_root(sess.app_key) / "game_saves"
            if not save_root.is_dir():
                return
            for f in save_root.rglob("*"):
                if f.is_file():
                    rel = f.relative_to(save_root)
                    dst = sess.game_dir / rel
                    if not dst.exists():
                        dst.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copy2(f, dst)
        except Exception:
            pass

    def _collect_alive_pids(self, session_id: str) -> list[int]:
        alive: list[int] = []
        seen: set[int] = set()

        job = self.local_jobs.get(session_id)
        if job:
            for pid in job.get_pids():
                if pid not in seen:
                    seen.add(pid)
                    alive.append(pid)

        proc = self.local_procs.get(session_id)
        if proc and proc.poll() is None and proc.pid not in seen:
            seen.add(proc.pid)
            alive.append(proc.pid)

        if psutil is not None:
            seeds = list(alive) + list(self.known_tree_pids.get(session_id, set()))
            for pid in seeds:
                try:
                    p = psutil.Process(pid)
                    if p.is_running() and p.status() != psutil.STATUS_ZOMBIE:
                        if pid not in seen:
                            seen.add(pid)
                            alive.append(pid)
                        for ch in p.children(recursive=True):
                            if ch.is_running() and ch.status() != psutil.STATUS_ZOMBIE and ch.pid not in seen:
                                seen.add(ch.pid)
                                alive.append(ch.pid)
                except Exception:
                    pass

            sess = self.sessions.get(session_id)
            if sess and (sess.local_started_at is not None) and (not alive or sess.inspection.has_launcher or sess.launcher_adopted):
                gdir_res = str(sess.game_dir.resolve()).lower()
                known_set = self.known_tree_pids.get(session_id, set())
                for p in psutil.process_iter(["pid", "ppid", "exe", "cwd", "cmdline"]):
                    try:
                        pid = p.info["pid"]
                        if pid in seen:
                            continue
                        ppid = p.info.get("ppid")
                        exe_s = (p.info.get("exe") or "").lower()
                        cwd_s = (p.info.get("cwd") or "").lower()
                        cmd_s = " ".join(p.info.get("cmdline") or []).lower()
                        in_tree = (ppid in known_set) or (gdir_res and (gdir_res in exe_s or gdir_res in cwd_s or gdir_res in cmd_s))
                        if in_tree and p.status() != psutil.STATUS_ZOMBIE:
                            seen.add(pid)
                            alive.append(pid)
                    except Exception:
                        pass

        if psutil is None and os.name == "posix" and Path("/proc").is_dir():
            sess = self.sessions.get(session_id)
            if sess and sess.local_started_at is not None:
                gdir_res = str(sess.game_dir.resolve()).lower()
                known_set = self.known_tree_pids.get(session_id, set())
                for pdir in Path("/proc").iterdir():
                    if not pdir.name.isdigit():
                        continue
                    pid = int(pdir.name)
                    if pid in seen:
                        continue
                    try:
                        stat_txt = (pdir / "stat").read_text(errors="ignore")
                        rp = stat_txt.rfind(")")
                        ppid = int(stat_txt[rp + 2:].split()[1]) if rp > 0 else -1
                        cmd_s = (pdir / "cmdline").read_bytes().replace(b"\x00", b" ").decode(errors="ignore").lower()
                        cwd_s = ""
                        try:
                            cwd_s = os.readlink(pdir / "cwd").lower()
                        except OSError:
                            pass
                        if (ppid in known_set) or (gdir_res and (gdir_res in cmd_s or gdir_res in cwd_s)):
                            seen.add(pid)
                            alive.append(pid)
                    except Exception:
                        pass

        self.known_tree_pids[session_id] = set(alive)
        return alive

    def _webapp_window_size(self) -> str:
        res = str(self.settings.get_launch_defaults().get("resolution") or "1280x720")
        m = re.match(r"^(\d+)x(\d+)$", res)
        if m:
            w = max(800, min(3840, int(m.group(1))))
            h = max(600, min(2160, int(m.group(2)) + 60))
            return f"{w},{h}"
        return "1280,820"

    def launch_local_app(
        self,
        session_id: str,
        extra_args: str = "",
        isolate_appdata: bool = True,
        hang_guard: bool = True,
    ) -> int:
        sess = self.get_session(session_id)
        if not sess or sess.kind not in ("local-windows", "local-linux", "local-java", "local-python", "local-webapp"):
            raise RuntimeError("Yerel masaüstü oturumu bulunamadı (lütfen yeniden açın).")
        self.stop_local_app(session_id)

        sess.crashed = False
        sess.crash_code = None
        sess.crash_summary = ""
        sess.hang_detected = False
        sess.hang_streak = 0
        sess.stop_requested = False
        sess.is_frozen = False
        sess.frozen_at = None
        sess.hang_guard = hang_guard
        sess.isolate_appdata = isolate_appdata
        sess.extra_args = extra_args
        sess.was_frozen = False
        sess.crash_diagnosis = ""
        sess.launcher_adopted = False
        sess.adopted_pids = []

        if sess.kind == "local-webapp":
            browser = _find_chromium_app_browser()
            if not browser:
                raise RuntimeError("İzole uygulama penceresi için Edge, Chrome veya Brave tarayıcısı bulunamadı.")
            url = (sess.inspection.extra_meta or {}).get("webapp_url") or sess.inspection.entrypoint
            profile_dir = self.get_save_root(sess.app_key) / "web_profile"
            profile_dir.mkdir(parents=True, exist_ok=True)
            cmd = [
                str(browser),
                f"--app={url}",
                f"--user-data-dir={profile_dir}",
                "--no-first-run",
                f"--window-size={self._webapp_window_size()}",
            ]
            cwd_dir = str(profile_dir)
            env = os.environ.copy()
        else:
            target = (sess.game_dir / sess.inspection.entrypoint).resolve()
            if sess.game_dir.resolve() not in target.parents and target != sess.game_dir.resolve():
                raise RuntimeError("Geçersiz dosya yolu.")
            if not target.is_file():
                raise RuntimeError("Çalıştırılabilir dosya bulunamadı.")
            self._restore_game_saves_if_newer(sess)
            env = os.environ.copy()
            if isolate_appdata:
                save_root = self.get_save_root(sess.app_key)
                sb_home = save_root / "home"
                sb_roaming = sb_home / "AppData" / "Roaming"
                sb_local = sb_home / "AppData" / "Local"
                sb_docs = sb_home / "Documents"
                sb_roaming.mkdir(parents=True, exist_ok=True)
                sb_local.mkdir(parents=True, exist_ok=True)
                sb_docs.mkdir(parents=True, exist_ok=True)
                (sb_home / "AppData" / "LocalLow").mkdir(parents=True, exist_ok=True)
                (sb_home / "Saved Games").mkdir(parents=True, exist_ok=True)
                sb_tmp = sb_home / "Temp"
                sb_tmp.mkdir(parents=True, exist_ok=True)
                env["TEMP"] = str(sb_tmp)
                env["TMP"] = str(sb_tmp)
                env["APPDATA"] = str(sb_roaming)
                env["LOCALAPPDATA"] = str(sb_local)
                env["HOME"] = str(sb_home)
                env["XDG_DATA_HOME"] = str(sb_local)
                env["XDG_CONFIG_HOME"] = str(sb_roaming)
                if sess.kind == "local-java":
                    prev_opts = env.get("JAVA_TOOL_OPTIONS", "")
                    env["JAVA_TOOL_OPTIONS"] = f'{prev_opts} -Duser.home="{sb_home}"'.strip()

            parsed_args = shlex.split(extra_args.strip(), posix=(os.name != "nt")) if extra_args.strip() else []
            parsed_args = [a.strip('"') for a in parsed_args]
            ext = target.suffix.lower()
            if sess.kind == "local-java" or ext == ".jar":
                java_bin = shutil.which("javaw") or shutil.which("java")
                if not java_bin:
                    raise RuntimeError("Sistemde Java (javaw/java) bulunamadı.")
                cmd = [java_bin, "-jar", str(target), *parsed_args]
            elif sess.kind == "local-python" or ext in (".py", ".pyw"):
                py_bin = shutil.which("python") or shutil.which("python3") or "python"
                env["PYTHONUNBUFFERED"] = "1"
                env["PYTHONIOENCODING"] = "utf-8"
                cmd = [py_bin, "-u", str(target), *parsed_args]
            elif ext in (".bat", ".cmd") and os.name == "nt":
                cmd = ["cmd.exe", "/c", str(target), *parsed_args]
            elif ext == ".ps1" and os.name == "nt":
                cmd = ["powershell.exe", "-ExecutionPolicy", "Bypass", "-File", str(target), *parsed_args]
            elif ext == ".msi" and os.name == "nt":
                cmd = ["msiexec.exe", "/i", str(target), *parsed_args]
            else:
                cmd = [str(target), *parsed_args]
            cwd_dir = str(target.parent)

        log_path = sess.session_dir / "local_process.log"
        log_fh = log_path.open("w", encoding="utf-8", errors="replace")
        log_fh.write(f"[OmniBox] Başlatılıyor: {' '.join(cmd)}\n[OmniBox] Klasör: {cwd_dir}\n")
        log_fh.flush()
        self.log_live(f"Başlatılıyor ({sess.kind}): {' '.join(cmd)}")

        proc = subprocess.Popen(
            cmd,
            cwd=cwd_dir,
            env=env,
            stdin=subprocess.DEVNULL,
            stdout=log_fh,
            stderr=subprocess.STDOUT,
        )
        job = Win32JobGroup()
        job.assign(proc.pid)
        self.local_jobs[session_id] = job
        self.known_tree_pids[session_id] = {proc.pid}

        sess.local_pid = proc.pid
        sess.local_started_at = time.monotonic()
        sess.last_autosave_at = time.monotonic()
        self.local_procs[session_id] = proc
        self.local_log_files[session_id] = log_fh
        return proc.pid

    def get_session_hwnd(self, session_id: str) -> int:
        sess = self.sessions.get(session_id)
        if not sess:
            return 0
        if sess.kind == "local-android" and self.android_vm:
            hwnds = self.android_vm.get_active_hwnds()
            return hwnds[0] if hwnds else 0
        pids = set(self._collect_alive_pids(session_id))
        wins = _win32_window_titles(pids)
        return wins[0][0] if wins else 0

    def focus_session_window(self, session_id: str) -> bool:
        hwnd = self.get_session_hwnd(session_id)
        if hwnd and os.name == "nt":
            try:
                user32 = ctypes.windll.user32
                user32.ShowWindow(hwnd, 9)
                user32.SetForegroundWindow(hwnd)
                return True
            except Exception:
                pass
        pids = set(self._collect_alive_pids(session_id))
        return _win32_focus_pids(pids)

    def stop_local_app(self, session_id: str) -> bool:
        alive_pids = self._collect_alive_pids(session_id)
        proc = self.local_procs.pop(session_id, None)
        job = self.local_jobs.pop(session_id, None)
        self.known_tree_pids.pop(session_id, None)
        for _p in alive_pids:
            self._psutil_procs.pop(_p, None)
        log_fh = self.local_log_files.pop(session_id, None)

        sess = self.sessions.get(session_id)
        if sess:
            sess.stop_requested = True
            sess.is_frozen = False
            sess.frozen_at = None
            sess.local_pid = None
            sess.local_started_at = None
            sess.launcher_adopted = False
            sess.adopted_pids = []

        if proc is None and not alive_pids and job is None:
            if log_fh:
                try:
                    log_fh.close()
                except Exception:
                    pass
            return False

        self.log_live(f"Durduruluyor: session={session_id} pids={alive_pids}")
        if psutil is not None:
            for pid in alive_pids:
                try:
                    p = psutil.Process(pid)
                    p.resume()
                    p.kill()
                except Exception:
                    pass
        if job:
            job.terminate()
            job.close()
        if psutil is None and os.name == "posix":
            import signal as _sig
            for pid in alive_pids:
                try:
                    os.kill(pid, _sig.SIGKILL)
                except Exception:
                    pass
        if proc and proc.poll() is None:
            try:
                proc.kill()
            except Exception:
                pass

        if log_fh:
            try:
                log_fh.close()
            except Exception:
                pass
        if sess:
            self._sync_game_saves(sess)
        return True

    def freeze_session(self, session_id: str, label: str = "Freeze Durumu") -> dict:
        sess = self.get_session(session_id)
        if not sess:
            raise RuntimeError("Oturum bulunamadı.")

        snap = self.create_snapshot(session_id, label=label, kind="freeze")

        if sess.kind in ("local-windows", "local-linux", "local-java", "local-python", "local-webapp"):
            alive_pids = self._collect_alive_pids(session_id)
            if not alive_pids:
                raise RuntimeError("Dondurulacak aktif çalışan bir uygulama yok.")
            any_suspended = False
            for pid in alive_pids:
                ok = False
                if psutil is not None:
                    try:
                        psutil.Process(pid).suspend()
                        ok = True
                    except Exception:
                        ok = False
                if not ok:
                    ok = _win32_suspend_resume(pid, True)
                if ok:
                    any_suspended = True
            if not any_suspended:
                raise RuntimeError("Uygulama süreci dondurulamadı.")
            sess.is_frozen = True
            sess.was_frozen = True
            sess.frozen_at = time.monotonic()
            self.log_live(f"FREEZE: {sess.title} (PIDs={alive_pids})")
            return {"frozen": True, "kind": sess.kind, "pids": alive_pids, "snapshot": snap}

        if sess.kind == "container" and sess.container_id and self.docker_client:
            c = self.docker_client.containers.get(sess.container_id)
            c.pause()
            sess.is_frozen = True
            sess.was_frozen = True
            sess.frozen_at = time.monotonic()
            return {"frozen": True, "kind": "container", "snapshot": snap}

        if sess.kind == "local-android" and self.android_vm and self.android_vm.is_vm_running():
            self.android_vm.pause_vm()
            sess.is_frozen = True
            sess.was_frozen = True
            sess.frozen_at = time.monotonic()
            return {"frozen": True, "kind": "local-android-vm", "snapshot": snap}

        sess.is_frozen = True
        sess.frozen_at = time.monotonic()
        return {"frozen": True, "kind": sess.kind, "snapshot": snap}

    def unfreeze_session(self, session_id: str) -> dict:
        sess = self.get_session(session_id)
        if not sess:
            raise RuntimeError("Oturum bulunamadı.")

        if sess.kind in ("local-windows", "local-linux", "local-java", "local-python", "local-webapp"):
            alive_pids = self._collect_alive_pids(session_id)
            for pid in alive_pids:
                ok = False
                if psutil is not None:
                    try:
                        psutil.Process(pid).resume()
                        ok = True
                    except Exception:
                        ok = False
                if not ok:
                    _win32_suspend_resume(pid, False)
            self.log_live(f"UNFREEZE: {sess.title} (PIDs={alive_pids})")

        elif sess.kind == "container" and sess.container_id and self.docker_client:
            try:
                c = self.docker_client.containers.get(sess.container_id)
                c.unpause()
            except Exception:
                pass

        elif sess.kind == "local-android" and self.android_vm:
            try:
                self.android_vm.resume_vm()
            except Exception:
                pass

        sess.is_frozen = False
        sess.frozen_at = None
        sess.hang_detected = False
        sess.hang_streak = 0
        return {"frozen": False}

    def _snapshot_dir_for_key(self, app_key: str) -> Path:
        d = self.snapshots_dir / (app_key or "default")
        d.mkdir(parents=True, exist_ok=True)
        return d

    def create_snapshot(
        self,
        session_id: str,
        label: str = "Anlık Görüntü",
        kind: str = "manual",
        emulator_state: Optional[bytes] = None,
    ) -> dict:
        sess = self.get_session(session_id)
        if not sess:
            raise RuntimeError("Oturum bulunamadı.")
        self._sync_game_saves(sess)
        save_root = self.get_save_root(sess.app_key)
        snap_root = self._snapshot_dir_for_key(sess.app_key)
        snap_id = f"snap_{int(time.time())}_{uuid.uuid4().hex[:5]}"
        if kind == "autosave":
            snap_id = "autosave_latest"
        elif kind == "pre_crash":
            snap_id = "pre_crash_safe"

        dest = snap_root / snap_id
        if dest.exists():
            shutil.rmtree(dest, ignore_errors=True)
        dest.mkdir(parents=True, exist_ok=True)

        if (save_root / "home").is_dir():
            shutil.copytree(
                save_root / "home",
                dest / "home",
                dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("Temp", "Cache", "GPUCache", "Code Cache", "ShaderCache", "DawnCache", "GrShaderCache", "Service Worker", "blob_storage", "IndexedDB", "CacheStorage", "CrashDumps", "*.tmp", "*.log", "*.dmp"),
            )
        if (save_root / "game_saves").is_dir():
            shutil.copytree(save_root / "game_saves", dest / "game_saves", dirs_exist_ok=True)
        if emulator_state:
            (dest / "emu_state.bin").write_bytes(emulator_state)
        has_vm_snap = False
        if sess.kind == "local-android" and self.android_vm and self.android_vm.is_vm_running():
            has_vm_snap = self.android_vm.save_vm_snapshot(snap_id)

        size_bytes = sum(f.stat().st_size for f in dest.rglob("*") if f.is_file())
        meta = {
            "snapshot_id": snap_id,
            "label": label,
            "kind": kind,
            "runtime": sess.inspection.runtime,
            "has_emu_state": bool(emulator_state),
            "has_vm_snapshot": has_vm_snap,
            "size_bytes": size_bytes,
            "created_at": time.time(),
        }
        (dest / "snap_meta.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")

        freeze_snaps = [s for s in self.list_snapshots_by_key(sess.app_key) if s.get("kind") == "freeze"]
        for old in freeze_snaps[20:]:
            shutil.rmtree(snap_root / old["snapshot_id"], ignore_errors=True)

        return meta

    def list_snapshots_by_key(self, app_key: str) -> list[dict]:
        snap_root = self.snapshots_dir / (app_key or "default")
        if not snap_root.is_dir():
            return []
        items = []
        for d in snap_root.iterdir():
            if not d.is_dir():
                continue
            mf = d / "snap_meta.json"
            if mf.is_file():
                try:
                    items.append(json.loads(mf.read_text(encoding="utf-8")))
                except Exception:
                    pass
        items.sort(key=lambda x: x.get("created_at", 0), reverse=True)
        return items

    def restore_snapshot(self, session_id: str, snapshot_id: str) -> dict:
        sess = self.get_session(session_id)
        if not sess:
            raise RuntimeError("Oturum bulunamadı.")
        snap_dir = (self._snapshot_dir_for_key(sess.app_key) / snapshot_id).resolve()
        if self._snapshot_dir_for_key(sess.app_key).resolve() not in snap_dir.parents or not snap_dir.is_dir():
            raise RuntimeError("Snapshot bulunamadı.")

        was_running = self.is_local_alive(session_id)
        if was_running:
            self.stop_local_app(session_id)

        save_root = self.get_save_root(sess.app_key)
        if (snap_dir / "home").is_dir():
            shutil.rmtree(save_root / "home", ignore_errors=True)
            shutil.copytree(snap_dir / "home", save_root / "home", dirs_exist_ok=True)
        if (snap_dir / "game_saves").is_dir():
            shutil.rmtree(save_root / "game_saves", ignore_errors=True)
            shutil.copytree(snap_dir / "game_saves", save_root / "game_saves", dirs_exist_ok=True)
            for f in (save_root / "game_saves").rglob("*"):
                if f.is_file():
                    rel = f.relative_to(save_root / "game_saves")
                    dst = sess.game_dir / rel
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(f, dst)

        has_emu_state = (snap_dir / "emu_state.bin").is_file()
        vm_restored = False
        if sess.kind == "local-android" and self.android_vm and self.android_vm.is_vm_running():
            mf = snap_dir / "snap_meta.json"
            if mf.is_file():
                try:
                    m_obj = json.loads(mf.read_text(encoding="utf-8"))
                    if m_obj.get("has_vm_snapshot"):
                        vm_restored = self.android_vm.load_vm_snapshot(snapshot_id)
                except Exception:
                    pass
        return {"restored": True, "snapshot_id": snapshot_id, "has_emu_state": has_emu_state, "vm_restored": vm_restored}

    def get_snapshot_emu_state(self, session_id: str, snapshot_id: str) -> Optional[Path]:
        sess = self.get_session(session_id)
        if not sess:
            return None
        p = (self._snapshot_dir_for_key(sess.app_key) / snapshot_id / "emu_state.bin").resolve()
        return p if p.is_file() else None

    def is_local_alive(self, session_id: str) -> bool:
        return bool(self._collect_alive_pids(session_id))

    def _read_local_log_tail(self, sess: SandboxSession, max_lines: int = 35) -> str:
        lp = sess.session_dir / "local_process.log"
        if not lp.is_file():
            return ""
        try:
            sz = lp.stat().st_size
            with lp.open("rb") as f:
                if sz > 65536:
                    f.seek(sz - 65536)
                raw = f.read()
            lines = raw.decode("utf-8", errors="replace").splitlines()
            return "\n".join(lines[-max_lines:])
        except Exception:
            return ""


    def list_active_sessions(self) -> list[dict]:
        items: list[dict] = []
        for sid, s in list(self.sessions.items()):
            alive = False
            cpu = 0.0
            mem_mb = 0.0
            uptime = 0.0
            pids: list[int] = []
            win_titles: list[str] = []
            if s.kind in ("local-windows", "local-linux", "local-java", "local-python", "local-webapp"):
                st = self.get_local_stats(sid)
                alive = bool(st.get("running"))
                cpu = float(st.get("cpu_percent") or 0.0)
                mem_mb = float(st.get("memory_mb") or 0.0)
                uptime = float(st.get("uptime_sec") or 0.0)
                pids = st.get("pids") or []
                win_titles = st.get("window_titles") or []
            elif s.kind == "local-android":
                alive = bool(self.android_vm and self.android_vm.is_vm_running())
                if alive:
                    win_titles = [f"Android VM ({self.android_vm.get_running_serial()})"]
            elif s.kind == "container":
                alive = bool(s.container_id)
            else:
                # Tarayıcı / WASM oturumları da Çalışanlar'da yönetilebilir
                alive = (time.monotonic() - s.last_activity) < 3600

            items.append({
                "session_id": sid,
                "title": s.title,
                "kind": s.kind,
                "runtime": s.inspection.runtime,
                "engine": s.inspection.engine,
                "entrypoint": s.inspection.entrypoint,
                "running": alive,
                "is_frozen": s.is_frozen,
                "cpu_percent": cpu,
                "memory_mb": mem_mb,
                "uptime_sec": uptime,
                "pids": pids,
                "window_titles": win_titles,
                "hang_guard": s.hang_guard,
                "isolate_appdata": s.isolate_appdata,
                "extra_args": s.extra_args,
                "is_active_focus": (sid == self.active_session_id),
            })
        items.sort(key=lambda x: (0 if x["running"] else 1, 0 if x["is_active_focus"] else 1))
        return items

    def update_session_settings(
        self,
        session_id: str,
        hang_guard: Optional[bool] = None,
        isolate_appdata: Optional[bool] = None,
        extra_args: Optional[str] = None,
    ) -> dict:
        sess = self.get_session(session_id)
        if not sess:
            raise RuntimeError("Oturum bulunamadı.")
        if hang_guard is not None:
            sess.hang_guard = bool(hang_guard)
        if isolate_appdata is not None:
            sess.isolate_appdata = bool(isolate_appdata)
        if extra_args is not None:
            sess.extra_args = str(extra_args)
        self.settings.update({
            "session_defaults": {
                "hang_guard": sess.hang_guard,
                "isolate_appdata": sess.isolate_appdata,
                "extra_args": sess.extra_args,
            }
        })
        return {
            "session_id": session_id,
            "hang_guard": sess.hang_guard,
            "isolate_appdata": sess.isolate_appdata,
            "extra_args": sess.extra_args,
        }

    def get_local_stats(self, session_id: str) -> dict:
        sess = self.get_session(session_id)
        if not sess:
            return {"running": False, "session_missing": True}

        alive_pids = self._collect_alive_pids(session_id)
        proc = self.local_procs.get(session_id)

        if alive_pids:
            if proc and proc.poll() is not None and not sess.launcher_adopted:
                sess.launcher_adopted = True
                sess.adopted_pids = alive_pids
                self.log_live(f"Başlatıcı alt süreçleri devralındı: {sess.title} -> PIDs={alive_pids}")
                self.diagnostics.record(
                    "LAUNCHER_TRACE",
                    f"Başlatıcı alt süreçleri devralındı: {sess.title}",
                    f"Ana başlatıcı (PID {proc.pid}) kapandı ancak alt oyun süreçleri aktif kaldı: PIDs={alive_pids}",
                    severity="info",
                    context={"runtime": sess.inspection.runtime, "entrypoint": sess.inspection.entrypoint},
                )

            uptime = round(time.monotonic() - (sess.local_started_at or time.monotonic()), 1)
            cpu = 0.0
            mem_bytes = 0
            names: list[str] = []
            if psutil is not None:
                for pid in alive_pids:
                    try:
                        p = self._psutil_procs.get(pid)
                        if p is None:
                            p = psutil.Process(pid)
                            p.cpu_percent(interval=None)
                            self._psutil_procs[pid] = p
                        cpu += p.cpu_percent(interval=None)
                        mem_bytes += p.memory_info().rss
                        names.append(p.name())
                    except Exception:
                        self._psutil_procs.pop(pid, None)
            win_titles = [t for _, t in _win32_window_titles(set(alive_pids))]
            log_tail = self._read_local_log_tail(sess, 18)
            detected_urls = sorted(set(re.findall(r"https?://(?:localhost|127\.0\.0\.1):\d+[^\s\"'<>]*", log_tail)))
            return {
                "log_tail": log_tail,
                "detected_urls": detected_urls,
                "running": True,
                "frozen": sess.is_frozen,
                "pid": alive_pids[0],
                "pids": alive_pids,
                "process_names": names[:5],
                "window_titles": win_titles[:3],
                "launcher_adopted": sess.launcher_adopted,
                "cpu_percent": round(cpu, 1),
                "memory_mb": round(mem_bytes / (1024 * 1024), 1),
                "children": max(0, len(alive_pids) - 1),
                "uptime_sec": uptime,
                "hang_detected": sess.hang_detected,
                "app_key": sess.app_key,
            }

        if proc is not None and proc.poll() is not None:
            ret = proc.poll()
            self._handle_process_exit(sess, ret)
            return {
                "running": False,
                "frozen": False,
                "exit_code": ret,
                "pid": proc.pid,
                "crashed": sess.crashed,
                "crash_code": sess.crash_code,
                "crash_summary": sess.crash_summary,
                "crash_diagnosis": sess.crash_diagnosis,
                "suggest_compat": _describe_win_exit(sess.crash_code or 0, sess.was_frozen)[1] if sess.crashed else False,
                "app_key": sess.app_key,
            }

        tail_stopped = self._read_local_log_tail(sess, 20)
        return {
            "log_tail": tail_stopped,
            "running": False,
            "frozen": sess.is_frozen,
            "crashed": sess.crashed,
            "crash_code": sess.crash_code,
            "crash_summary": sess.crash_summary,
                "crash_diagnosis": sess.crash_diagnosis,
                "suggest_compat": _describe_win_exit(sess.crash_code or 0, sess.was_frozen)[1] if sess.crashed else False,
            "hang_detected": sess.hang_detected,
            "app_key": sess.app_key,
        }

    def _handle_process_exit(self, sess: SandboxSession, exit_code: int) -> None:
        if self.local_procs.pop(sess.session_id, None) is None:
            return
        job = self.local_jobs.pop(sess.session_id, None)
        if job:
            job.close()
        self.known_tree_pids.pop(sess.session_id, None)
        log_fh = self.local_log_files.pop(sess.session_id, None)
        if log_fh:
            try:
                log_fh.close()
            except Exception:
                pass
        sess.local_pid = None
        sess.is_frozen = False
        sess.frozen_at = None
        sess.launcher_adopted = False
        sess.adopted_pids = []
        self.log_live(f"Süreç kapandı: {sess.title} (exit_code={exit_code})")

        if exit_code != 0 and not sess.stop_requested:
            diag_msg, _ = _describe_win_exit(exit_code, sess.was_frozen)
            sess.crashed = True
            sess.crash_code = exit_code
            sess.crash_diagnosis = diag_msg
            tail_txt = self._read_local_log_tail(sess, 35)
            sess.crash_summary = f"{diag_msg}\n\n{tail_txt}".strip() if tail_txt else diag_msg
            self.diagnostics.record(
                "RUNTIME_ERROR",
                f"Uygulama Çöktü: {sess.title} (Çıkış Kodu: {exit_code})",
                sess.crash_summary or f"Süreç çıkış kodu {exit_code} ile beklenmedik şekilde sonlandı.",
                severity="critical",
                context={"runtime": sess.inspection.runtime, "entrypoint": sess.inspection.entrypoint, "engine": sess.inspection.engine},
                suggestion="Uyumluluk Modunda Aç (İzolasyonsuz) veya Çökme Öncesi Kayda Dön seçeneklerini deneyin.",
            )
            snap_root = self._snapshot_dir_for_key(sess.app_key)
            auto_dir = snap_root / "autosave_latest"
            safe_dir = snap_root / "pre_crash_safe"
            if auto_dir.is_dir():
                shutil.rmtree(safe_dir, ignore_errors=True)
                shutil.copytree(auto_dir, safe_dir, dirs_exist_ok=True)
                mf = safe_dir / "snap_meta.json"
                if mf.is_file():
                    try:
                        m = json.loads(mf.read_text(encoding="utf-8"))
                        m["snapshot_id"] = "pre_crash_safe"
                        m["label"] = "Çökme Öncesi Güvenli Kayıt"
                        m["kind"] = "pre_crash"
                        mf.write_text(json.dumps(m, ensure_ascii=False), encoding="utf-8")
                    except Exception:
                        pass
        else:
            self._sync_game_saves(sess)

    async def watchdog_tick(self) -> None:
        now = time.monotonic()
        active_all: set[int] = set()
        for _s_pids in self.known_tree_pids.values():
            active_all.update(_s_pids)
        dead_ps = set(self._psutil_procs) - active_all
        for _dp in dead_ps:
            self._psutil_procs.pop(_dp, None)
        for sid in list(self.local_procs.keys()):
            sess = self.sessions.get(sid)
            if not sess:
                continue
            alive_pids = self._collect_alive_pids(sid)
            if not alive_pids:
                proc = self.local_procs.get(sid)
                ret = proc.poll() if proc else 0
                await asyncio.to_thread(self._handle_process_exit, sess, ret if ret is not None else 0)
                continue

            sess.last_activity = now
            if sess.is_frozen:
                continue

            if now - sess.last_autosave_at >= 120.0:
                sess.last_autosave_at = now
                await asyncio.to_thread(self.create_snapshot, sid, "Otomatik Kayıt Yedeği", "autosave")

            if sess.hang_guard and os.name == "nt":
                is_hung = await asyncio.to_thread(_win32_is_pid_hung, set(alive_pids))
                if is_hung:
                    sess.hang_streak += 1
                    if sess.hang_streak >= 3 and not sess.hang_detected:
                        sess.hang_detected = True
                        self.diagnostics.record(
                            "RUNTIME_ERROR",
                            f"Uygulama Yanıt Vermiyor (Auto-Freeze): {sess.title}",
                            f"Pencere 6+ saniye yanıt vermediği için süreçler {alive_pids} otomatik donduruldu.",
                            severity="warn",
                            context={"runtime": sess.inspection.runtime, "entrypoint": sess.inspection.entrypoint},
                        )
                        try:
                            await asyncio.to_thread(self.freeze_session, sid, "Donma Koruması (Auto-Freeze)")
                        except Exception:
                            pass
                else:
                    sess.hang_streak = 0

    def build_saves_zip(self, session_id: str) -> Path:
        sess = self.get_session(session_id)
        if not sess:
            raise RuntimeError("Oturum bulunamadı.")
        self._sync_game_saves(sess)
        out_zip = sess.session_dir / "saves_export.zip"
        added = 0
        save_root = self.get_save_root(sess.app_key)
        with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for sub in ("home", "game_saves"):
                sdir = save_root / sub
                if sdir.is_dir():
                    for f in sdir.rglob("*"):
                        if f.is_file():
                            zf.write(f, arcname=f"{sub}/{f.relative_to(sdir).as_posix()}")
                            added += 1
            snap_dir = self._snapshot_dir_for_key(sess.app_key)
            for f in snap_dir.rglob("emu_state.bin"):
                zf.write(f, arcname=f"snapshots/{f.relative_to(snap_dir).as_posix()}")
                added += 1
        if added == 0:
            with zipfile.ZipFile(out_zip, "w") as zf:
                zf.writestr("BILGI.txt", "Henuz kayit veya ayar dosyasi olusmamis.\n")
        return out_zip

    def _spawn_worker_container(
        self,
        session_id: str,
        session_dir: Path,
        game_dir: Path,
        mode: str,
        entrypoint: str,
        resolution: str,
    ) -> tuple[str, str]:
        tar_path = session_dir / "game.tar"
        build_game_tar(game_dir, tar_path)

        devices = ["/dev/dri:/dev/dri:rwm"] if (self.enable_gpu_dri and Path("/dev/dri").exists()) else None

        container = self.docker_client.containers.create(
            image=self.worker_image,
            name=f"itch-sbx-{session_id}",
            detach=True,
            network=self.sandbox_network,
            cap_drop=["ALL"],
            security_opt=["no-new-privileges:true"],
            mem_limit=self.mem_limit,
            nano_cpus=int(self.cpus * 1_000_000_000),
            pids_limit=256,
            shm_size="512m",
            tmpfs={"/tmp": "size=512m,exec,uid=1000,gid=1000"},
            devices=devices,
            environment={
                "SANDBOX_MODE": mode,
                "GAME_ENTRY": entrypoint,
                "RESOLUTION": resolution,
            },
        )

        with tar_path.open("rb") as f:
            container.put_archive("/game", f)
        try:
            tar_path.unlink(missing_ok=True)
        except OSError:
            pass

        container.start()
        container.reload()

        networks = container.attrs.get("NetworkSettings", {}).get("Networks", {})
        net_info = networks.get(self.sandbox_network)
        if not net_info or not net_info.get("IPAddress"):
            container.remove(force=True)
            raise RuntimeError("Konteyner sandbox ağına bağlanamadı.")
        container_ip = net_info["IPAddress"]

        ready = False
        for _ in range(50):
            try:
                with socket.create_connection((container_ip, 6080), timeout=0.5):
                    ready = True
                    break
            except OSError:
                time.sleep(0.3)

        if not ready:
            logs = container.logs(tail=50).decode(errors="replace")
            container.remove(force=True)
            raise RuntimeError(f"Sandbox VNC sunucusu başlatılamadı.\n{logs}")

        return container.id, container_ip

    async def _remove_container(self, container_id: str) -> None:
        if not self.docker_client:
            return

        def _rm():
            try:
                c = self.docker_client.containers.get(container_id)
                c.remove(force=True)
            except NotFound:
                pass

        await asyncio.to_thread(_rm)

    async def get_logs(self, session_id: str) -> str:
        sess = self.get_session(session_id)
        if not sess:
            return "Oturum bulunamadı."
        if sess.kind in ("local-windows", "local-linux", "local-java", "local-python", "local-webapp"):
            txt = await asyncio.to_thread(self._read_local_log_tail, sess, 200)
            return txt or "Henüz süreç log çıktısı oluşmadı."
        if not sess.container_id or not self.docker_client:
            return "Bu oturum konteyner/yerel süreç tabanlı değil."

        def _read():
            try:
                c = self.docker_client.containers.get(sess.container_id)
                res = c.exec_run("cat /tmp/game.log")
                game_log = res.output.decode(errors="replace") if res.output else ""
                c_log = c.logs(tail=60).decode(errors="replace")
                return f"=== Oyun Çıktısı ===\n{game_log}\n=== Konteyner ===\n{c_log}"
            except Exception as exc:
                return f"Log okunamadı: {exc}"

        return await asyncio.to_thread(_read)

    async def destroy_session(self, session_id: str) -> bool:
        self.stop_local_app(session_id)
        sess = self.sessions.pop(session_id, None)
        if not sess:
            return False
        if self.app_key_to_sid.get(sess.app_key) == session_id:
            self.app_key_to_sid.pop(sess.app_key, None)
        if sess.kind == "local-android" and self.android_vm:
            pkg = (sess.inspection.extra_meta or {}).get("package_name", "")
            await asyncio.to_thread(self.android_vm.stop_app, pkg)
        if sess.container_id:
            await self._remove_container(sess.container_id)
        await asyncio.to_thread(shutil.rmtree, sess.session_dir, True)
        return True

    async def reap_expired(self) -> None:
        now = time.monotonic()
        expired = []
        for sid, s in list(self.sessions.items()):
            if s.is_frozen or self.is_local_alive(sid) or s.container_id:
                continue
            if (now - s.last_activity > self.idle_ttl) or (now - s.created_at > self.max_ttl):
                expired.append(sid)
        for sid in expired:
            await self.destroy_session(sid)
