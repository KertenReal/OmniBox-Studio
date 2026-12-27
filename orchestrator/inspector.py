import json
import os
import re
import shutil
import stat
import struct
import subprocess
import tarfile
import zipfile
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Callable, Optional

try:
    import py7zr
except ImportError:
    py7zr = None

MAX_EXTRACTED_BYTES = 2 * 1024 * 1024 * 1024
MAX_FILE_COUNT = 25_000
IO_CHUNK_SIZE = 1024 * 1024

BAD_EXE_PATTERNS = (
    "unitycrashhandler",
    "crashreport",
    "unins",
    "uninstall",
    "vc_redist",
    "vcredist",
    "dxsetup",
    "directx",
    "dotnetfx",
    "ndp4",
    "oalinst",
    "physx",
    "notification_helper",
    "updater",
    "easyanticheat_setup",
    "battleye_install",
)

LAUNCHER_NAME_PATTERNS = (
    "launcher",
    "bootstrap",
    "bootstrapper",
    "patcher",
    "baslatici",
    "play_",
    "_launcher",
    "-launcher",
)

INSTALLER_NAME_PATTERNS = (
    "setup",
    "installer",
    "install_",
    "_setup",
    "-setup",
)

SINGLE_FILE_EXTENSIONS = (
    ".apk", ".xapk", ".apkm", ".apks",
    ".jar", ".love", ".jsdos", ".swf", ".p8.png", ".p8", ".tic", ".nx", ".wad",
    ".py", ".pyw", ".js", ".mjs", ".lua", ".ps1",
    ".iso", ".img", ".ima", ".flp", ".vhd", ".cdi", ".gdi",
    ".nes", ".fds", ".sfc", ".smc", ".gb", ".gbc", ".gba", ".nds",
    ".n64", ".z64", ".v64", ".vb", ".vboy", ".sms", ".gg", ".gen", ".smd", ".32x",
    ".a26", ".a52", ".a78", ".lnx", ".j64", ".jag", ".pce", ".ngp", ".ngc",
    ".ws", ".wsc", ".col", ".d64", ".t64", ".prg", ".adf", ".cso", ".pbp",
    ".chd", ".m3u", ".3ds", ".cci", ".ch8", ".vec", ".mx1", ".mx2", ".mgw",
    ".pdf", ".mp4", ".webm", ".mkv", ".mp3", ".wav", ".ogg", ".flac",
    ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".json", ".md", ".txt",
)

MEDIA_VIEWER_EXTS = {
    ".pdf", ".mp4", ".webm", ".mkv", ".ogg", ".mp3", ".wav", ".flac",
    ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".json", ".xml", ".csv",
    ".js", ".mjs", ".lua", ".md", ".txt",
}

ROM_CORE_MAP = {
    ".nes": "nes", ".fds": "nes", ".unf": "nes",
    ".sfc": "snes", ".smc": "snes", ".fig": "snes", ".swc": "snes",
    ".gb": "gb", ".gbc": "gb", ".gba": "gba", ".nds": "nds",
    ".n64": "n64", ".z64": "n64", ".v64": "n64",
    ".vb": "vb", ".vboy": "vb",
    ".gen": "segaMD", ".smd": "segaMD", ".32x": "sega32x",
    ".sms": "segaMS", ".gg": "segaGG",
    ".cdi": "dreamcast", ".gdi": "dreamcast",
    ".a26": "atari2600", ".a52": "atari5200", ".a78": "atari7800",
    ".lnx": "lynx", ".j64": "jaguar", ".jag": "jaguar",
    ".pce": "pce", ".ngp": "ngp", ".ngc": "ngp",
    ".ws": "ws", ".wsc": "ws", ".col": "coleco",
    ".d64": "vice_x64sc", ".t64": "vice_x64sc", ".prg": "vice_x64sc",
    ".adf": "amiga",
    ".cso": "psp", ".pbp": "psp",
    ".chd": "psx", ".m3u": "psx",
    ".3ds": "3ds", ".cci": "3ds",
}

NOSTALGIST_EXT_MAP = {
    ".p8": "retro8", ".tic": "tic80", ".nx": "lowresnx",
    ".ch8": "jaxe", ".sc8": "jaxe", ".vec": "vecx",
    ".mx1": "bluemsx", ".mx2": "bluemsx", ".mgw": "gw",
    ".lutro": "lutro", ".wl6": "ecwolf",
}

EMU_TO_NOSTALGIST = {
    "nes": "fceumm", "snes": "snes9x", "gb": "gambatte", "gba": "mgba",
    "segaMD": "genesis_plus_gx", "segaMS": "genesis_plus_gx", "segaGG": "genesis_plus_gx",
    "psx": "pcsx_rearmed", "lynx": "handy", "ngp": "mednafen_ngp",
    "pce": "mednafen_pce_fast", "vb": "mednafen_vb", "ws": "mednafen_wswan",
    "arcade": "mame2003_plus", "mame2003": "mame2003_plus",
}

BIOS_FILENAMES = {
    "scph1001.bin", "scph5501.bin", "scph7001.bin", "gba_bios.bin",
    "bios7.bin", "bios9.bin", "firmware.bin", "sega_101.bin",
    "mpr-17933.bin", "kick31.rom", "kick13.rom", "lynxboot.img",
    "syscard3.pce", "neogeo.zip", "dc_boot.bin", "dc_flash.bin",
}


def find_7z_executable() -> Optional[str]:
    """Locate 7z/7za reliably across ENV, PATH, Windows Registry, and standard installation folders."""
    env_p = os.environ.get("SEVENZIP_PATH", "").strip()
    if env_p and Path(env_p).is_file():
        return env_p

    for name in ("7z", "7za", "7zz", "7z.exe", "7za.exe"):
        found = shutil.which(name)
        if found:
            return found

    if os.name == "nt":
        candidates = [
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "7-Zip" / "7z.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "7-Zip" / "7z.exe",
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "7-Zip" / "7za.exe",
            Path(os.environ.get("LocalAppData", "")) / "Programs" / "7-Zip" / "7z.exe",
            Path(os.environ.get("USERPROFILE", "")) / "scoop" / "shims" / "7z.exe",
            Path(r"C:\ProgramData\chocolatey\bin\7z.exe"),
        ]
        try:
            import winreg
            for root_key in (winreg.HKEY_LOCAL_MACHINE, winreg.HKEY_CURRENT_USER):
                for sub in (r"SOFTWARE\7-Zip", r"SOFTWARE\WOW6432Node\7-Zip"):
                    try:
                        with winreg.OpenKey(root_key, sub) as k:
                            val, _ = winreg.QueryValueEx(k, "Path")
                            if val:
                                candidates.insert(0, Path(val) / "7z.exe")
                    except OSError:
                        pass
        except Exception:
            pass

        for c in candidates:
            if c.is_file():
                return str(c)
    else:
        for p in ("/usr/bin/7z", "/usr/local/bin/7z", "/usr/bin/7za", "/opt/homebrew/bin/7z"):
            if Path(p).is_file():
                return p
    return None


def find_rar_executable() -> Optional[str]:
    for name in ("unrar", "rar", "bsdtar", "UnRAR.exe"):
        found = shutil.which(name)
        if found:
            return found
    if os.name == "nt":
        for p in (
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "WinRAR" / "UnRAR.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "WinRAR" / "UnRAR.exe",
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "WinRAR" / "WinRAR.exe",
        ):
            if p.is_file():
                return str(p)
    return None


class UnsafeArchiveError(ValueError):
    pass


@dataclass
class EntryCandidate:
    path: str
    kind: str
    score: float
    role: str = "game"


@dataclass
class InspectionResult:
    runtime: str
    entrypoint: str
    web_root_rel: str = "."
    emulator_core: str = ""
    engine: str = ""
    bios_path: str = ""
    auto_coop: bool = False
    has_launcher: bool = False
    is_installer: bool = False
    extra_meta: dict = field(default_factory=dict)
    readme_text: str = ""
    file_count: int = 0
    total_size_bytes: int = 0
    candidates: list[EntryCandidate] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return asdict(self)


def _safe_target(dest_resolved: Path, member_name: str) -> Path:
    target = (dest_resolved / member_name).resolve()
    if target != dest_resolved and dest_resolved not in target.parents:
        raise UnsafeArchiveError(f"ZipSlip / yol aşımı engellendi: {member_name}")
    return target


def _safe_basename(raw_name: str, fallback: str = "game.bin") -> str:
    clean = (raw_name or "").replace("\\", "/").strip()
    name = Path(clean).name
    return name or fallback


def is_shared_user_folder(path: Path) -> bool:
    """Detect user-wide folders (Downloads, Desktop, Documents, Home, drive roots) so we never crawl them."""
    try:
        resolved = path.resolve()
        if resolved == resolved.parent:
            return True
        home = Path.home().resolve()
        if resolved == home:
            return True
        shared_names = {"downloads", "desktop", "documents", "belgeler", "indirilenler", "masaustu", "masaüstü", "music", "pictures", "videos", "temp", "tmp"}
        if resolved.parent == home and resolved.name.lower() in shared_names:
            return True
        if resolved.parent == Path(resolved.anchor) and resolved.name.lower() in {"users", "windows", "program files", "program files (x86)", "tmp", "var"}:
            return True
    except Exception:
        pass
    return False


def _is_single_file_package(name_low: str) -> bool:
    return any(name_low.endswith(ext) for ext in SINGLE_FILE_EXTENSIONS)


def resolve_windows_shortcut(lnk_path: Path) -> Optional[Path]:
    if os.name == "nt":
        try:
            ps_cmd = (
                f"$s=(New-Object -ComObject WScript.Shell).CreateShortcut('{str(lnk_path).replace(chr(39), chr(39)*2)}');"
                "Write-Output $s.TargetPath"
            )
            r = subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], capture_output=True, text=True, timeout=6)
            tp = (r.stdout or "").strip()
            if tp and Path(tp).exists():
                return Path(tp)
        except Exception:
            pass
    return None


def unpack_exe_installer(exe_path: Path, out_dir: Path) -> bool:
    sevenz = find_7z_executable()
    if not sevenz:
        return False
    out_dir.mkdir(parents=True, exist_ok=True)
    try:
        proc = subprocess.run(
            [sevenz, "x", "-y", f"-o{out_dir.resolve()}", str(exe_path.resolve())],
            capture_output=True, text=True, timeout=180,
        )
        return proc.returncode == 0 and any(out_dir.iterdir())
    except Exception:
        return False


def _unpack_asar(asar_path: Path, out_dir: Path) -> bool:
    try:
        with asar_path.open("rb") as f:
            hdr = f.read(16)
            if len(hdr) < 16:
                return False
            f.seek(12)
            raw_json_len = struct.unpack("<I", f.read(4))[0]
            json_bytes = f.read(min(raw_json_len, 20 * 1024 * 1024)).rstrip(b"\x00")
            meta = json.loads(json_bytes.decode("utf-8", errors="replace"))
            data_base = 16 + ((raw_json_len + 3) & ~3)

            out_resolved = out_dir.resolve()
            out_resolved.mkdir(parents=True, exist_ok=True)

            def _walk(node: dict, rel: Path):
                files = node.get("files")
                if not isinstance(files, dict):
                    return
                for name, info in files.items():
                    if not isinstance(info, dict):
                        continue
                    target = _safe_target(out_resolved, str(rel / name))
                    if "files" in info:
                        target.mkdir(parents=True, exist_ok=True)
                        _walk(info, rel / name)
                    elif "offset" in info and "size" in info:
                        off = int(info["offset"]) + data_base
                        sz = int(info["size"])
                        if sz > 100 * 1024 * 1024:
                            continue
                        target.parent.mkdir(parents=True, exist_ok=True)
                        f.seek(off)
                        target.write_bytes(f.read(sz))

            _walk(meta, Path("."))
            return (out_resolved / "package.json").is_file() or (out_resolved / "index.html").is_file()
    except Exception:
        return False


def _try_extract_apk_assets(apk_path: Path, dest_resolved: Path) -> bool:
    try:
        with zipfile.ZipFile(apk_path, "r") as zf:
            names = zf.namelist()
            has_web = any(n.lower().startswith("assets/www/") and n.lower().endswith(".html") for n in names)
            has_love = any(n.lower() in ("assets/game.love", "assets/main.lua") for n in names)
            has_swf = any(n.lower().endswith(".swf") for n in names)
            if not (has_web or has_love or has_swf):
                return False
            for info in zf.infolist():
                low = info.filename.lower()
                if low.startswith(("assets/www/", "assets/")) and not info.is_dir():
                    rel_out = info.filename[len("assets/www/"):] if low.startswith("assets/www/") else info.filename
                    target = _safe_target(dest_resolved, rel_out)
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with zf.open(info, "r") as src, target.open("wb") as dst:
                        shutil.copyfileobj(src, dst)
            return True
    except Exception:
        return False


def _sniff_android_zip_ext(archive_path: Path) -> str:
    try:
        if not zipfile.is_zipfile(archive_path):
            return ""
        with zipfile.ZipFile(archive_path, "r") as zf:
            lows = {n.lower() for n in zf.namelist()}
            if "index.html" in lows:
                return ""
            if any(n.endswith(".apk") for n in lows):
                if "manifest.json" in lows:
                    return ".xapk"
                if "info.json" in lows:
                    return ".apkm"
                if "meta.sai_v2.json" in lows or "toc.pb" in lows:
                    return ".apks"
            if "androidmanifest.xml" in lows and (any(n.endswith(".dex") for n in lows) or "resources.arsc" in lows):
                return ".apk"
    except Exception:
        pass
    return ""


def safe_extract(
    archive_path: Path,
    dest_dir: Path,
    original_filename: str = "",
    progress_cb: Optional[Callable[[int, int, int], None]] = None,
) -> None:
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_resolved = dest_dir.resolve()
    name_low = (original_filename or archive_path.name).lower()
    sevenz_bin = find_7z_executable()

    android_exts = (".apk", ".xapk", ".apkm", ".apks", ".aab")
    sniffed_android_ext = ""
    if not name_low.endswith(android_exts):
        sniffed_android_ext = _sniff_android_zip_ext(archive_path)
    if name_low.endswith(android_exts) or sniffed_android_ext:
        safe_name = _safe_basename(original_filename or archive_path.name)
        if sniffed_android_ext and not safe_name.lower().endswith(android_exts):
            safe_name = (Path(safe_name).stem or "android_app") + sniffed_android_ext
        out_p = _safe_target(dest_resolved, safe_name)
        shutil.copy2(archive_path, out_p)
        if progress_cb:
            progress_cb(1, 1, out_p.stat().st_size)
        return

    if name_low.endswith((".dmg", ".pkg")):
        if sevenz_bin:
            proc = subprocess.run([sevenz_bin, "x", "-y", f"-o{dest_resolved}", str(archive_path)], capture_output=True, text=True, timeout=180)
            if proc.returncode == 0 and any(dest_resolved.iterdir()):
                if progress_cb:
                    progress_cb(1, 1, 0)
                return
        raise UnsafeArchiveError("macOS paketleri (.dmg / .pkg) Windows veya Linux sandbox ortamında çalıştırılamaz.")

    if name_low.endswith(".msi"):
        extracted = False
        if os.name == "nt" and shutil.which("msiexec"):
            proc = subprocess.run(
                ["msiexec", "/a", str(archive_path.resolve()), "/qn", f"TARGETDIR={dest_resolved}"],
                capture_output=True, text=True, timeout=180
            )
            if proc.returncode == 0 and any(dest_resolved.iterdir()):
                extracted = True
        if not extracted and sevenz_bin:
            proc = subprocess.run([sevenz_bin, "x", "-y", f"-o{dest_resolved}", str(archive_path)], capture_output=True, text=True, timeout=180)
            if proc.returncode == 0:
                extracted = True
        if not extracted:
            shutil.copy2(archive_path, _safe_target(dest_resolved, _safe_basename(original_filename or archive_path.name)))
        if progress_cb:
            progress_cb(1, 1, 0)
        return

    if _is_single_file_package(name_low):
        safe_name = _safe_basename(original_filename or archive_path.name)
        out_path = _safe_target(dest_resolved, safe_name)
        shutil.copy2(archive_path, out_path)
        if progress_cb:
            progress_cb(1, 1, out_path.stat().st_size)
        return

    if name_low.endswith((".zip", ".cbz")) or (not name_low.endswith(".rar") and zipfile.is_zipfile(archive_path)):
        actual_total = 0
        with zipfile.ZipFile(archive_path, "r") as zf:
            infos = zf.infolist()
            total_items = len(infos)
            if total_items > MAX_FILE_COUNT:
                raise UnsafeArchiveError("Arşiv çok fazla dosya içeriyor.")
            for idx, info in enumerate(infos, 1):
                if info.filename.startswith("__MACOSX/"):
                    continue
                target = _safe_target(dest_resolved, info.filename)
                unix_mode = (info.external_attr >> 16) & 0xFFFF
                if stat.S_ISLNK(unix_mode):
                    continue
                if info.is_dir():
                    target.mkdir(parents=True, exist_ok=True)
                    continue
                if actual_total + info.file_size > MAX_EXTRACTED_BYTES:
                    raise UnsafeArchiveError("Arşiv açılmış boyut sınırını aşıyor.")
                target.parent.mkdir(parents=True, exist_ok=True)
                with zf.open(info, "r") as src, target.open("wb") as dst:
                    while True:
                        chunk = src.read(IO_CHUNK_SIZE)
                        if not chunk:
                            break
                        actual_total += len(chunk)
                        if actual_total > MAX_EXTRACTED_BYTES:
                            raise UnsafeArchiveError("Arşiv sıkıştırma bombası sınırını aştı.")
                        dst.write(chunk)
                if unix_mode & 0o111:
                    try:
                        os.chmod(target, 0o755)
                    except OSError:
                        pass
                if progress_cb and (idx % 20 == 0 or idx == total_items):
                    progress_cb(idx, total_items, actual_total)
        return

    if any(name_low.endswith(ext) for ext in (".tar.gz", ".tgz", ".tar.xz", ".txz", ".tar.bz2", ".tar")):
        actual_total = 0
        count = 0
        with tarfile.open(archive_path, "r:*") as tf:
            for member in tf:
                count += 1
                if count > MAX_FILE_COUNT:
                    raise UnsafeArchiveError("Tar arşivi çok fazla dosya içeriyor.")
                if member.issym() or member.islnk() or member.ischr() or member.isblk() or member.isfifo():
                    continue
                target = _safe_target(dest_resolved, member.name)
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                    continue
                if not member.isfile():
                    continue
                actual_total += member.size
                if actual_total > MAX_EXTRACTED_BYTES:
                    raise UnsafeArchiveError("Tar arşivi boyut sınırını aşıyor.")
                target.parent.mkdir(parents=True, exist_ok=True)
                src = tf.extractfile(member)
                if src is not None:
                    with src, target.open("wb") as dst:
                        while True:
                            chunk = src.read(IO_CHUNK_SIZE)
                            if not chunk:
                                break
                            dst.write(chunk)
                    if member.mode & 0o111:
                        try:
                            os.chmod(target, 0o755)
                        except OSError:
                            pass
                if progress_cb and count % 20 == 0:
                    progress_cb(count, count, actual_total)
        return

    if name_low.endswith(".7z"):
        try:
            if py7zr is None:
                raise RuntimeError("py7zr not installed")
            with py7zr.SevenZipFile(archive_path, mode="r") as sz:
                entries = sz.list()
                if len(entries) > MAX_FILE_COUNT:
                    raise UnsafeArchiveError("7z arşivi çok fazla dosya içeriyor.")
                total = 0
                for entry in entries:
                    if getattr(entry, "is_symlink", False):
                        raise UnsafeArchiveError(f"Sembolik link reddedildi: {entry.filename}")
                    _safe_target(dest_resolved, entry.filename)
                    total += entry.uncompressed or 0
                    if total > MAX_EXTRACTED_BYTES:
                        raise UnsafeArchiveError("7z arşivi boyut sınırını aşıyor.")
                sz.extractall(path=dest_resolved)
                if progress_cb:
                    progress_cb(len(entries), len(entries), total)
                return
        except UnsafeArchiveError:
            raise
        except Exception:
            if sevenz_bin:
                proc = subprocess.run([sevenz_bin, "x", "-y", f"-o{dest_resolved}", str(archive_path)], capture_output=True, text=True, timeout=180)
                if proc.returncode == 0:
                    if progress_cb:
                        progress_cb(1, 1, 0)
                    return
            raise

    if name_low.endswith(".rar"):
        extracted = False
        rar_bin = find_rar_executable()
        tools = []
        if sevenz_bin:
            tools.append((sevenz_bin, ["x", "-y", f"-o{dest_resolved}", str(archive_path)]))
        if rar_bin:
            tools.append((rar_bin, ["x", "-o+", "-y", str(archive_path), str(dest_resolved)]))
        for tool, args in tools:
            proc = subprocess.run([tool, *args], capture_output=True, text=True, timeout=180)
            if proc.returncode == 0:
                extracted = True
                break
        if not extracted:
            raise UnsafeArchiveError(".rar arşivi açılamadı (7-Zip / UnRAR bulunamadı veya arşiv şifreli). .zip sürümünü deneyin.")
        for root, _, files in os.walk(dest_resolved):
            for fname in files:
                p = Path(root) / fname
                if p.is_symlink():
                    p.unlink(missing_ok=True)
        if progress_cb:
            progress_cb(1, 1, 0)
        return

    safe_name = _safe_basename(original_filename or archive_path.name)
    out_p = _safe_target(dest_resolved, safe_name)
    shutil.copy2(archive_path, out_p)
    if progress_cb:
        progress_cb(1, 1, out_p.stat().st_size)


def _is_mostly_text(path: Path, sample_size: int = 2048) -> bool:
    try:
        with path.open("rb") as f:
            chunk = f.read(sample_size)
        if not chunk:
            return True
        if b"\x00" in chunk:
            return False
        try:
            chunk.decode("utf-8")
            return True
        except UnicodeDecodeError:
            return False
    except OSError:
        return False


def _is_sega_md_rom(path: Path) -> bool:
    low = path.name.lower()
    if low in ("readme.md", "license.md", "changelog.md", "credits.md", "contributing.md", "public_suffix.md", "omnibox_diagnostics_report.md"):
        return False
    if _is_mostly_text(path):
        return False
    try:
        size = path.stat().st_size
        if size < 16 * 1024:
            return False
        with path.open("rb") as f:
            f.seek(0x100)
            hdr = f.read(32)
            if b"SEGA" in hdr:
                return True
        return size >= 64 * 1024 and not _is_mostly_text(path)
    except OSError:
        return False


def _detect_iso_kind(path: Path) -> tuple[str, str]:
    try:
        size = path.stat().st_size
        with path.open("rb") as f:
            head64 = f.read(65536)
            if b"SEGADISCSYSTEM" in head64 or b"SEGAKATANA" in head64:
                return "emulatorjs", "segaCD"
            if b"SEGA SEGASATURN" in head64:
                return "emulatorjs", "segaSaturn"
            if b"PSP GAME" in head64 or b"UMD_VIDEO" in head64:
                return "emulatorjs", "psp"
            if b"PLAYSTATION" in head64:
                return "emulatorjs", "psx"
            if b"EL TORITO SPECIFICATION" in head64:
                return "v86", ""
            if size > 0x9000:
                f.seek(0x8000)
                pvd = f.read(256)
                if b"PSP" in pvd:
                    return "emulatorjs", "psp"
                if b"PLAYSTATION" in pvd:
                    return "emulatorjs", "psx"
    except OSError:
        pass
    return "v86", ""


def _inspect_jar(path: Path) -> tuple[int, bool]:
    java_ver = 8
    has_native = False
    try:
        with zipfile.ZipFile(path, "r") as zf:
            max_major = 52
            checked_classes = 0
            for name in zf.namelist():
                low = name.lower()
                if low.endswith((".dll", ".so", ".dylib", ".jnilib")) or any(
                    k in low for k in ("lwjgl", "arc/", "com/badlogic/gdx", "jogamp", "jogl")
                ):
                    has_native = True
                if low.endswith(".class") and checked_classes < 25 and not low.startswith("meta-inf/"):
                    try:
                        hdr = zf.read(name)[:8]
                        if len(hdr) >= 8 and hdr[:4] == b"\xCA\xFE\xBA\xBE":
                            major = struct.unpack(">H", hdr[6:8])[0]
                            if major > max_major:
                                max_major = major
                            checked_classes += 1
                    except Exception:
                        pass
            if max_major >= 65:
                java_ver = 21
            elif max_major >= 61:
                java_ver = 17
            elif max_major >= 55:
                java_ver = 11
            else:
                java_ver = 8
    except Exception:
        pass
    return java_ver, has_native


def _has_embedded_love_zip(path: Path) -> bool:
    try:
        if path.stat().st_size > 120 * 1024 * 1024:
            return False
        with zipfile.ZipFile(path, "r") as zf:
            names = {n.lower() for n in zf.namelist()}
            return "main.lua" in names
    except Exception:
        return False


def _is_wasm4_cart(path: Path) -> bool:
    try:
        size = path.stat().st_size
        if size > 256 * 1024:
            return False
        data = path.read_bytes()
        if data[:4] != b"\x00asm":
            return False
        return b"framebuffer" in data or b"w4_" in data or size <= 65536
    except OSError:
        return False


def _html_needs_coop(html_path: Path) -> bool:
    try:
        txt = html_path.read_text(encoding="utf-8", errors="replace")[:32000]
        if any(tok in txt for tok in ("SharedArrayBuffer", "pthread", "crossOriginIsolated", "godot.engine.wasm")):
            return True
        for sib in html_path.parent.glob("*.js"):
            if sib.stat().st_size < 4 * 1024 * 1024:
                stxt = sib.read_text(encoding="utf-8", errors="replace")[:32000]
                if "SharedArrayBuffer" in stxt:
                    return True
    except Exception:
        pass
    return False


def detect_binary_kind(path: Path) -> str:
    try:
        with path.open("rb") as f:
            head = f.read(64)
            if len(head) >= 4 and head[:4] == b"\x7fELF":
                return "elf"
            if len(head) >= 3 and head[:3] in (b"FWS", b"CWS", b"ZWS"):
                return "swf"
            if len(head) >= 4 and head[:4] in (b"IWAD", b"PWAD"):
                return "wad"
            if len(head) >= 8 and head[:8] == b"\x89PNG\r\n\x1a\n" and path.name.lower().endswith(".p8.png"):
                return "pico8"
            if len(head) >= 64 and head[:2] == b"MZ":
                e_lfanew = struct.unpack_from("<I", head, 0x3C)[0]
                if 64 <= e_lfanew < 4 * 1024 * 1024:
                    f.seek(e_lfanew)
                    sig = f.read(6)
                    if len(sig) >= 6 and sig[:4] == b"PE\x00\x00":
                        machine = struct.unpack_from("<H", sig, 4)[0]
                        if machine == 0x8664:
                            return "win64"
                        if machine == 0x014C:
                            return "win32"
                        return "win-pe"
                return "dos"
    except OSError:
        pass
    return "other"


def _classify_exe_role(rel_path: Path, size: int) -> str:
    low = rel_path.name.lower()
    if any(b in low for b in BAD_EXE_PATTERNS):
        return "tool"
    if any(l in low for l in LAUNCHER_NAME_PATTERNS) or (rel_path.suffix.lower() in (".bat", ".cmd") and size < 100_000):
        return "launcher"
    return "game"


def _score_candidate(rel_path: Path, size: int, kind: str, game_hint: str = "", role: str = "game") -> float:
    name_low = rel_path.name.lower()
    score = 100.0 - (len(rel_path.parts) - 1) * 18.0
    for bad in BAD_EXE_PATTERNS:
        if bad in name_low:
            score -= 220.0
    if any(p.lower().endswith(".app") for p in rel_path.parts):
        score -= 140.0
    if role == "launcher":
        score -= 14.0
    if "shipping" in name_low:
        score += 18.0
    if kind in ("win64", "win32", "elf", "appimage"):
        score += 20.0
    hint_tokens = [t for t in re.split(r"[^a-z0-9]+", game_hint.lower()) if len(t) >= 3]
    for tok in hint_tokens:
        if tok in rel_path.stem.lower():
            score += 35.0
    score += min(size / (1024 * 1024), 40.0) * 0.5
    return score


def create_jsdos_bundle(game_dir: Path, entry_rel: str, dest_bundle: Path) -> Path:
    entry_file = (game_dir / entry_rel).resolve()
    if entry_file.suffix.lower() == ".jsdos" and entry_file.is_file():
        shutil.copy2(entry_file, dest_bundle)
        return dest_bundle

    parent_win = str(Path(entry_rel).parent).replace("/", "\\")
    exe_name = Path(entry_rel).name
    autoexec_lines = ["mount c .", "c:"]
    if parent_win and parent_win != ".":
        autoexec_lines.append(f'cd "{parent_win}"')
    autoexec_lines.append(exe_name)

    base_conf = "[sdl]\nautolock=false\n\n[cpu]\ncycles=auto\n\n"
    existing_conf = game_dir / "dosbox.conf"
    if existing_conf.is_file():
        try:
            raw_conf = existing_conf.read_text(encoding="utf-8", errors="replace")
            idx = raw_conf.lower().find("[autoexec]")
            base_conf = (raw_conf[:idx] if idx >= 0 else raw_conf).rstrip() + "\n\n"
        except OSError:
            pass

    dosbox_conf = base_conf + "[autoexec]\n" + "\n".join(autoexec_lines) + "\n"
    with zipfile.ZipFile(dest_bundle, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(".jsdos/dosbox.conf", dosbox_conf)
        for root, _, files in os.walk(game_dir):
            for fname in files:
                fpath = Path(root) / fname
                rel = fpath.relative_to(game_dir).as_posix()
                if rel.startswith(".jsdos/"):
                    continue
                zf.write(fpath, arcname=rel)
    return dest_bundle


def create_love_bundle(game_dir: Path, entry_rel: str, dest_bundle: Path) -> Path:
    entry_file = (game_dir / entry_rel).resolve()
    if entry_file.suffix.lower() == ".love" and entry_file.is_file():
        shutil.copy2(entry_file, dest_bundle)
        return dest_bundle

    if entry_file.suffix.lower() == ".exe" and _has_embedded_love_zip(entry_file):
        with zipfile.ZipFile(entry_file, "r") as src_zf, zipfile.ZipFile(dest_bundle, "w", zipfile.ZIP_DEFLATED) as dst_zf:
            for info in src_zf.infolist():
                if not info.is_dir():
                    with src_zf.open(info, 'r') as _sf, dst_zf.open(info, 'w') as _df: shutil.copyfileobj(_sf, _df, length=131072)
        return dest_bundle

    base_dir = entry_file.parent
    with zipfile.ZipFile(dest_bundle, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for root, _, files in os.walk(base_dir):
            for fname in files:
                fpath = Path(root) / fname
                if fpath.is_symlink():
                    continue
                rel = fpath.relative_to(base_dir).as_posix()
                zf.write(fpath, arcname=rel)
    return dest_bundle


def inspect_file_tree(game_dir: Path, limit: int = 350, single_file_name: Optional[str] = None) -> list[dict]:
    if single_file_name:
        target = (game_dir / single_file_name).resolve()
        if target.is_file():
            return [{"path": target.relative_to(game_dir.resolve()).as_posix(), "size": target.stat().st_size}]
        return []
    items: list[dict] = []
    for root, dirs, files in os.walk(game_dir):
        dirs[:] = sorted(d for d in dirs if d not in ("__MACOSX", ".git"))
        for fname in sorted(files):
            fpath = Path(root) / fname
            if fpath.is_symlink():
                continue
            rel = fpath.relative_to(game_dir).as_posix()
            items.append({"path": rel, "size": fpath.stat().st_size})
            if len(items) >= limit:
                return items
    return items


def _detect_engine(names_lower: set[str], exts_lower: set[str], runtime: str) -> str:
    if runtime == "nostalgist":
        if ".p8" in exts_lower or any(n.endswith(".p8.png") for n in names_lower):
            return "PICO-8"
        if ".tic" in exts_lower:
            return "TIC-80"
        if ".wad" in exts_lower:
            return "DOOM (PrBoom)"
        return "RetroArch (Nostalgist)"
    if runtime == "emulatorjs":
        return "Retro ROM (EmulatorJS)"
    if runtime == "ruffle":
        return "Adobe Flash (Ruffle)"
    if runtime == "jsdos":
        return "MS-DOS (js-dos)"
    if runtime == "lovejs":
        return "LÖVE 2D"
    if runtime in ("cheerpj", "local-java"):
        return "Java JVM (Yerel)" if runtime == "local-java" else "Java (CheerpJ)"
    if runtime == "v86":
        return "x86 VM (v86)"
    if runtime in ("pyodide", "local-python"):
        return "Python (Yerel)" if runtime == "local-python" else "Python (Pyodide)"
    if runtime == "local-web-js":
        return "Medya / Belge / Betik"
    if runtime == "local-android":
        return "Android APK / XAPK (App-Local)"
    if "love.dll" in names_lower or ".love" in exts_lower or "main.lua" in names_lower:
        return "LÖVE 2D"
    if "unityplayer.dll" in names_lower or "gameassembly.dll" in names_lower or ".unityweb" in exts_lower:
        return "Unity"
    if any(n.endswith(".pck") for n in names_lower) or "godot.wasm" in names_lower:
        return "Godot"
    if "data.win" in names_lower:
        return "GameMaker"
    if "rmmz_core.js" in names_lower or "rpg_core.js" in names_lower or any(n.startswith("rgss") and n.endswith(".dll") for n in names_lower):
        return "RPG Maker"
    if any(n.endswith(".rpa") for n in names_lower) or "renpy" in names_lower:
        return "Ren'Py"
    if "electron.exe" in names_lower or "app.asar" in names_lower:
        return "Electron"
    if "nw.dll" in names_lower:
        return "NW.js"
    if any(n.endswith(".pak") for n in names_lower) and "ue4" in " ".join(names_lower):
        return "Unreal Engine"
    if ".jar" in exts_lower:
        return "Java"
    if runtime == "web-html":
        return "HTML5 / WebGL"
    return "Masaüstü Uygulaması"


def _has_system_java() -> bool:
    return bool(shutil.which("javaw") or shutil.which("java"))


def _has_system_python() -> bool:
    return bool(shutil.which("python") or shutil.which("python3") or shutil.which("py"))


def inspect_extracted_dir(
    game_dir: Path,
    game_hint: str = "",
    runtime_override: str = "auto",
    single_target: Optional[Path] = None,
) -> InspectionResult:
    win_candidates: list[EntryCandidate] = []
    dos_candidates: list[EntryCandidate] = []
    linux_candidates: list[EntryCandidate] = []
    html_candidates: list[EntryCandidate] = []
    swf_candidates: list[EntryCandidate] = []
    rom_candidates: list[tuple[EntryCandidate, str]] = []
    nostalgist_candidates: list[tuple[EntryCandidate, str]] = []
    love_candidates: list[EntryCandidate] = []
    jar_candidates: list[tuple[EntryCandidate, int, bool]] = []
    v86_candidates: list[EntryCandidate] = []
    py_candidates: list[EntryCandidate] = []
    script_candidates: list[EntryCandidate] = []
    apk_candidates: list[tuple[EntryCandidate, dict]] = []
    bios_files: list[str] = []
    warnings: list[str] = []

    has_desktop_wrapper_dll = False
    has_macos_app = False
    names_lower: set[str] = set()
    exts_lower: set[str] = set()
    readme_text = ""
    file_count = 0
    total_size_bytes = 0
    has_cue = False
    has_launcher = False
    is_installer = False

    if single_target is not None:
        walk_entries = [(str(single_target.parent), [], [single_target.name])]
    else:
        for root, dirs, files in os.walk(game_dir):
            for d in dirs:
                if d.lower().endswith(".app"):
                    has_macos_app = True
            for f in files:
                low_f = f.lower()
                if low_f.endswith(".cue"):
                    has_cue = True
                if low_f == "app.asar":
                    asar_p = Path(root) / f
                    unpacked_dir = Path(root) / "_unpacked_asar"
                    if not unpacked_dir.exists():
                        _unpack_asar(asar_p, unpacked_dir)
        walk_entries = os.walk(game_dir)

    for root, dirs, files in walk_entries:
        dirs[:] = [d for d in dirs if d not in ("__MACOSX", ".git")]
        for d in dirs:
            names_lower.add(d.lower())
        for fname in files:
            fpath = Path(root) / fname
            if fpath.is_symlink():
                continue
            rel = fpath.relative_to(game_dir)
            rel_posix = rel.as_posix()
            ext = fpath.suffix.lower()
            low_name = fname.lower()
            size = fpath.stat().st_size
            in_macos_app = any(part.lower().endswith(".app") for part in rel.parts)

            file_count += 1
            total_size_bytes += size
            names_lower.add(low_name)
            if ext:
                exts_lower.add(ext)

            if low_name in BIOS_FILENAMES:
                bios_files.append(rel_posix)

            if not readme_text and low_name in ("readme.txt", "readme.md", "controls.txt", "benioku.txt") and len(rel.parts) <= 2:
                try:
                    readme_text = fpath.read_text(encoding="utf-8", errors="replace")[:16000]
                except OSError:
                    pass

            if low_name in ("nw.dll", "electron.exe", "unityplayer.dll", "libgodot_android.so", "love.dll"):
                has_desktop_wrapper_dll = True

            if low_name.endswith(".p8.png") or ext in NOSTALGIST_EXT_MAP:
                core = "retro8" if low_name.endswith(".p8.png") else NOSTALGIST_EXT_MAP[ext]
                sc = _score_candidate(rel, size, "nostalgist", game_hint, "emulator")
                nostalgist_candidates.append((EntryCandidate(rel_posix, core, sc, "emulator"), core))
                continue

            if ext == ".wad" and detect_binary_kind(fpath) == "wad":
                sc = _score_candidate(rel, size, "nostalgist", game_hint, "emulator")
                nostalgist_candidates.append((EntryCandidate(rel_posix, "prboom", sc, "emulator"), "prboom"))
                continue

            if ext == ".wasm" and not in_macos_app and _is_wasm4_cart(fpath):
                sc = _score_candidate(rel, size, "nostalgist", game_hint, "emulator")
                nostalgist_candidates.append((EntryCandidate(rel_posix, "wasm4", sc, "emulator"), "wasm4"))
                continue

            if ext in (".apk", ".xapk", ".apkm", ".apks", ".aab") and not in_macos_app:
                from android_bridge import inspect_apk_metadata
                meta = inspect_apk_metadata(fpath)
                bonus = 28.0 if ext in (".xapk", ".apk") else 22.0
                sc = _score_candidate(rel, size, ext.lstrip("."), game_hint, "emulator") + bonus
                apk_candidates.append((EntryCandidate(rel_posix, ext.lstrip("."), sc, "emulator"), meta))
                continue
            if ext in ROM_CORE_MAP:
                sc = _score_candidate(rel, size, "rom", game_hint, "emulator")
                rom_candidates.append((EntryCandidate(rel_posix, "rom", sc, "emulator"), ROM_CORE_MAP[ext]))
                continue

            if ext == ".md" and not in_macos_app and _is_sega_md_rom(fpath):
                sc = _score_candidate(rel, size, "rom", game_hint, "emulator")
                rom_candidates.append((EntryCandidate(rel_posix, "rom", sc, "emulator"), "segaMD"))
                continue

            if ext == ".cue" and not in_macos_app:
                sc = _score_candidate(rel, size, "rom", game_hint, "emulator") + 30.0
                rom_candidates.append((EntryCandidate(rel_posix, "rom", sc, "emulator"), "psx"))
                continue

            if ext == ".iso" and not in_macos_app:
                iso_rt, iso_core = _detect_iso_kind(fpath)
                sc = _score_candidate(rel, size, iso_rt, game_hint, "emulator")
                if iso_rt == "emulatorjs":
                    rom_candidates.append((EntryCandidate(rel_posix, "rom", sc, "emulator"), iso_core))
                else:
                    v86_candidates.append(EntryCandidate(rel_posix, "v86-iso", sc, "emulator"))
                continue

            if ext in (".img", ".ima", ".flp", ".vhd") and not in_macos_app:
                sc = _score_candidate(rel, size, "v86", game_hint, "emulator")
                v86_candidates.append(EntryCandidate(rel_posix, "v86-disk", sc, "emulator"))
                continue

            if ext == ".swf" or (not in_macos_app and detect_binary_kind(fpath) == "swf"):
                sc = _score_candidate(rel, size, "swf", game_hint, "emulator")
                swf_candidates.append(EntryCandidate(rel_posix, "swf", sc, "emulator"))
                continue

            if ext == ".love" or low_name == "main.lua":
                if not in_macos_app:
                    sc = _score_candidate(rel, size, "love", game_hint, "game")
                    if ext == ".love":
                        sc += 40.0
                    love_candidates.append(EntryCandidate(rel_posix, "love", sc, "game"))
                continue

            if ext == ".jar":
                if "gradle" in low_name or "wrapper" in low_name:
                    continue
                jver, has_nat = _inspect_jar(fpath)
                role = _classify_exe_role(rel, size)
                if role == "launcher":
                    has_launcher = True
                sc = _score_candidate(rel, size, "jar", game_hint, role)
                if in_macos_app and "contents/resources" not in rel_posix.lower():
                    sc -= 80.0
                jar_candidates.append((EntryCandidate(rel_posix, "jar", sc, role), jver, has_nat))
                continue

            if ext == ".jsdos":
                sc = _score_candidate(rel, size, "dos", game_hint, "emulator") + 50.0
                dos_candidates.append(EntryCandidate(rel_posix, "jsdos", sc, "emulator"))
                continue

            if ext in (".html", ".htm") and not in_macos_app:
                if any(b in low_name for b in ("readme", "license", "changelog", "credits", "privacy", "legal")):
                    continue
                sc = 120.0 - (len(rel.parts) - 1) * 25.0
                if low_name == "index.html":
                    sc += 50.0
                if rel_posix.lower() in ("index.html", "www/index.html", "build/index.html", "dist/index.html"):
                    sc += 25.0
                html_candidates.append(EntryCandidate(rel_posix, "html", sc, "game"))
                continue

            if ext in (".exe", ".bat", ".cmd", ".ps1", ".msi") and not in_macos_app:
                bkind = "win-pe" if ext in (".bat", ".cmd", ".ps1", ".msi") else detect_binary_kind(fpath)
                role = _classify_exe_role(rel, size)
                if role == "launcher":
                    has_launcher = True
                if any(ip in low_name for ip in INSTALLER_NAME_PATTERNS) or ext == ".msi":
                    is_installer = True
                if bkind == "dos":
                    sc = _score_candidate(rel, size, "dos", game_hint, role)
                    dos_candidates.append(EntryCandidate(rel_posix, "dos", sc, role))
                elif bkind in ("win64", "win32", "win-pe"):
                    sc = _score_candidate(rel, size, bkind, game_hint, role)
                    if ext == ".msi":
                        sc -= 30.0
                    win_candidates.append(EntryCandidate(rel_posix, bkind, sc, role))
                    if ext == ".exe" and _has_embedded_love_zip(fpath):
                        love_candidates.append(EntryCandidate(rel_posix, "love-fused", sc + 10.0, "game"))
                continue

            if ext == ".appimage" and not in_macos_app:
                role = _classify_exe_role(rel, size)
                if role == "launcher":
                    has_launcher = True
                sc = _score_candidate(rel, size, "appimage", game_hint, role)
                linux_candidates.append(EntryCandidate(rel_posix, "appimage", sc, role))
                continue

            if ext in (".x86_64", ".x86", ".sh", "") and size > 128 and not in_macos_app:
                bkind = detect_binary_kind(fpath)
                role = _classify_exe_role(rel, size)
                if bkind == "elf":
                    if role == "launcher":
                        has_launcher = True
                    sc = _score_candidate(rel, size, "elf", game_hint, role)
                    linux_candidates.append(EntryCandidate(rel_posix, "elf", sc, role))
                elif ext == ".sh" and len(rel.parts) <= 2:
                    sc = _score_candidate(rel, size, "sh", game_hint, role) - 15.0
                    linux_candidates.append(EntryCandidate(rel_posix, "sh", sc, role))
                continue

            if ext in (".py", ".pyw") and not in_macos_app:
                sc = _score_candidate(rel, size, "py", game_hint, "script")
                if low_name in ("main.py", "game.py", "play.py", "run.py", "app.py", "__main__.py"):
                    sc += 45.0
                py_candidates.append(EntryCandidate(rel_posix, "py", sc, "script"))
                continue

            if ext in MEDIA_VIEWER_EXTS and not in_macos_app:
                sc = _score_candidate(rel, size, ext.lstrip("."), game_hint, "script")
                if ext in (".pdf", ".mp4", ".webm", ".mkv"):
                    sc += 25.0
                script_candidates.append(EntryCandidate(rel_posix, ext.lstrip("."), sc, "script"))

    if has_cue:
        rom_candidates = [item for item in rom_candidates if not item[0].path.lower().endswith(".bin")] or rom_candidates

    for lst in (
        win_candidates, dos_candidates, linux_candidates, html_candidates,
        swf_candidates, love_candidates, v86_candidates, py_candidates, script_candidates,
    ):
        lst.sort(key=lambda c: c.score, reverse=True)
    rom_candidates.sort(key=lambda item: item[0].score, reverse=True)
    nostalgist_candidates.sort(key=lambda item: item[0].score, reverse=True)
    jar_candidates.sort(key=lambda item: item[0].score, reverse=True)
    apk_candidates.sort(key=lambda item: item[0].score, reverse=True)

    desktop_present = bool(win_candidates or linux_candidates or has_desktop_wrapper_dll)
    bios_path = bios_files[0] if bios_files else ""

    def _finalize(res: InspectionResult) -> InspectionResult:
        if res.runtime == "local-android" and res.extra_meta.get("engine"):
            res.engine = res.extra_meta["engine"]
        else:
            res.engine = _detect_engine(names_lower, exts_lower, res.runtime)
        res.bios_path = bios_path
        res.readme_text = readme_text
        res.file_count = file_count
        res.total_size_bytes = total_size_bytes
        res.has_launcher = has_launcher
        res.is_installer = is_installer
        if res.runtime == "web-html":
            html_file = (game_dir / res.web_root_rel / res.entrypoint).resolve()
            if html_file.is_file() and _html_needs_coop(html_file):
                res.auto_coop = True
        if has_launcher and res.runtime in ("docker-wine", "docker-linux", "local-java"):
            res.warnings.append(
                "Başlatıcı (Launcher) tespit edildi: Başlatıcının açtığı alt oyun süreçleri Win32 Job Object ile otomatik takip edilir."
            )
        return res

    def _choose_auto() -> InspectionResult:
        if apk_candidates and not (win_candidates or linux_candidates or html_candidates or love_candidates):
            top_apk, meta = apk_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="local-android",
                    entrypoint=top_apk.path,
                    extra_meta=meta,
                    candidates=[c for c, _ in apk_candidates],
                    warnings=warnings + ["App-Local Android Çalıştırıcısı hazır: Cihaz VM'siz uygulama yerelinde veya WSA/ATL/ADB ile açılır."],
                )
            )
        if nostalgist_candidates and not (win_candidates or linux_candidates):
            top_cand, core = nostalgist_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="nostalgist",
                    entrypoint=top_cand.path,
                    emulator_core=core,
                    candidates=[c for c, _ in nostalgist_candidates],
                    warnings=warnings,
                )
            )
        if rom_candidates and not (win_candidates or linux_candidates):
            top_rom, core = rom_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="emulatorjs",
                    entrypoint=top_rom.path,
                    emulator_core=core,
                    candidates=[c for c, _ in rom_candidates],
                    warnings=warnings,
                )
            )
        if swf_candidates:
            return _finalize(
                InspectionResult(
                    runtime="ruffle",
                    entrypoint=swf_candidates[0].path,
                    candidates=swf_candidates,
                    warnings=warnings,
                )
            )
        if html_candidates and not desktop_present:
            top_html = html_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="web-html",
                    entrypoint=Path(top_html.path).name,
                    web_root_rel=str(Path(top_html.path).parent.as_posix()),
                    candidates=html_candidates,
                    warnings=warnings,
                )
            )
        if love_candidates and not desktop_present:
            return _finalize(
                InspectionResult(
                    runtime="lovejs",
                    entrypoint=love_candidates[0].path,
                    candidates=love_candidates,
                    warnings=warnings,
                )
            )
        if dos_candidates and not win_candidates:
            return _finalize(
                InspectionResult(
                    runtime="jsdos",
                    entrypoint=dos_candidates[0].path,
                    candidates=dos_candidates,
                    warnings=warnings,
                )
            )
        if jar_candidates and not (win_candidates or linux_candidates):
            top_jar, jver, has_nat = jar_candidates[0]
            w = list(warnings)
            if has_nat and _has_system_java():
                w.append(
                    "Bu .jar uygulaması donanım OpenGL/yerel kütüphane (LWJGL/Arc vb.) kullandığı için "
                    "yüksek FPS adına Masaüstü JVM Sandbox modunda açılıyor."
                )
                return _finalize(
                    InspectionResult(
                        runtime="local-java",
                        entrypoint=top_jar.path,
                        extra_meta={"java_version": jver, "has_native": has_nat},
                        candidates=[c for c, _, _ in jar_candidates],
                        warnings=w,
                    )
                )
            if has_nat:
                w.append("Bu .jar dosyası yerel OpenGL/LWJGL kütüphanesi içeriyor; CheerpJ'de açılmazsa sisteminize Java kurup Masaüstü JVM modunu seçebilirsiniz.")
            return _finalize(
                InspectionResult(
                    runtime="cheerpj",
                    entrypoint=top_jar.path,
                    extra_meta={"java_version": jver, "has_native": has_nat},
                    candidates=[c for c, _, _ in jar_candidates],
                    warnings=w,
                )
            )
        if v86_candidates and not (win_candidates or linux_candidates):
            return _finalize(
                InspectionResult(
                    runtime="v86",
                    entrypoint=v86_candidates[0].path,
                    candidates=v86_candidates,
                    warnings=warnings,
                )
            )
        if py_candidates and not (win_candidates or linux_candidates):
            entry_p = game_dir / py_candidates[0].path
            needs_desktop_py = False
            try:
                txt = entry_p.read_text(encoding="utf-8", errors="replace")[:8000].lower()
                if any(lib in txt for lib in ("import pygame", "from pygame", "import tkinter", "from tkinter", "pyqt", "pyside", "pyglet", "arcade")):
                    needs_desktop_py = True
            except OSError:
                pass
            if needs_desktop_py and _has_system_python():
                return _finalize(
                    InspectionResult(
                        runtime="local-python",
                        entrypoint=py_candidates[0].path,
                        candidates=py_candidates,
                        warnings=warnings + ["GUI/Pygame kütüphanesi algılandığı için Yerel Python Sandbox seçildi."],
                    )
                )
            return _finalize(
                InspectionResult(
                    runtime="pyodide",
                    entrypoint=py_candidates[0].path,
                    candidates=py_candidates,
                    warnings=warnings,
                )
            )
        if linux_candidates and not win_candidates:
            return _finalize(
                InspectionResult(
                    runtime="docker-linux",
                    entrypoint=linux_candidates[0].path,
                    candidates=linux_candidates + love_candidates,
                    warnings=warnings,
                )
            )
        if win_candidates:
            return _finalize(
                InspectionResult(
                    runtime="docker-wine",
                    entrypoint=win_candidates[0].path,
                    candidates=win_candidates + linux_candidates + [c for c, _ in apk_candidates] + love_candidates + html_candidates,
                    warnings=warnings,
                )
            )
        if html_candidates:
            top_html = html_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="web-html",
                    entrypoint=Path(top_html.path).name,
                    web_root_rel=str(Path(top_html.path).parent.as_posix()),
                    candidates=html_candidates,
                    warnings=warnings + ["HTML5 uygulaması bulundu; izole tarayıcıda açılıyor."],
                )
            )
        if apk_candidates:
            top_apk, meta = apk_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="local-android",
                    entrypoint=top_apk.path,
                    extra_meta=meta,
                    candidates=[c for c, _ in apk_candidates],
                    warnings=warnings + ["App-Local Android Çalıştırıcısı hazır: Cihaz VM'siz uygulama yerelinde veya WSA/ATL/ADB ile açılır."],
                )
            )
        if script_candidates:
            return _finalize(
                InspectionResult(
                    runtime="local-web-js",
                    entrypoint=script_candidates[0].path,
                    candidates=script_candidates,
                    warnings=warnings,
                )
            )
        if has_macos_app:
            raise UnsafeArchiveError("Bu arşiv yalnızca macOS (.app) ikili dosyası içeriyor. Windows, Linux, HTML5 veya .jar/.love sürümünü seçin.")
        raise UnsafeArchiveError("Arşiv içinde çalıştırılabilir bir uygulama/oyun dosyası bulunamadı.")

    if runtime_override == "auto" or not runtime_override:
        return _choose_auto()

    if runtime_override == "web-html" and html_candidates:
        top_html = html_candidates[0]
        return _finalize(
            InspectionResult(
                runtime="web-html",
                entrypoint=Path(top_html.path).name,
                web_root_rel=str(Path(top_html.path).parent.as_posix()),
                candidates=html_candidates,
            )
        )
    if runtime_override == "docker-wine" and (win_candidates or dos_candidates):
        cands = win_candidates or dos_candidates
        return _finalize(InspectionResult(runtime="docker-wine", entrypoint=cands[0].path, candidates=cands))
    if runtime_override == "docker-linux" and linux_candidates:
        return _finalize(InspectionResult(runtime="docker-linux", entrypoint=linux_candidates[0].path, candidates=linux_candidates))
    if runtime_override == "jsdos" and (dos_candidates or win_candidates):
        cands = dos_candidates or win_candidates
        return _finalize(InspectionResult(runtime="jsdos", entrypoint=cands[0].path, candidates=cands))
    if runtime_override == "ruffle" and swf_candidates:
        return _finalize(InspectionResult(runtime="ruffle", entrypoint=swf_candidates[0].path, candidates=swf_candidates))
    if runtime_override == "lovejs" and love_candidates:
        return _finalize(InspectionResult(runtime="lovejs", entrypoint=love_candidates[0].path, candidates=love_candidates))
    if runtime_override in ("cheerpj", "local-java") and jar_candidates:
        top_jar, jver, has_nat = jar_candidates[0]
        return _finalize(
            InspectionResult(
                runtime=runtime_override,
                entrypoint=top_jar.path,
                extra_meta={"java_version": jver, "has_native": has_nat},
                candidates=[c for c, _, _ in jar_candidates],
            )
        )
    if runtime_override == "local-android" and apk_candidates:
        top_apk, meta = apk_candidates[0]
        return _finalize(
            InspectionResult(
                runtime="local-android",
                entrypoint=top_apk.path,
                extra_meta=meta,
                candidates=[c for c, _ in apk_candidates],
                warnings=["App-Local Android Çalıştırıcısı hazır: Cihaz VM'siz uygulama yerelinde veya WSA/ATL/ADB ile açılır."],
            )
        )
    if runtime_override == "v86" and v86_candidates:
        return _finalize(InspectionResult(runtime="v86", entrypoint=v86_candidates[0].path, candidates=v86_candidates))
    if runtime_override in ("pyodide", "local-python") and py_candidates:
        return _finalize(InspectionResult(runtime=runtime_override, entrypoint=py_candidates[0].path, candidates=py_candidates))
    if runtime_override == "local-web-js" and (script_candidates or py_candidates or html_candidates):
        cands = script_candidates or py_candidates or html_candidates
        return _finalize(InspectionResult(runtime="local-web-js", entrypoint=cands[0].path, candidates=cands))
    if runtime_override == "emulatorjs" and rom_candidates:
        top_rom, core = rom_candidates[0]
        return _finalize(
            InspectionResult(
                runtime="emulatorjs",
                entrypoint=top_rom.path,
                emulator_core=core,
                candidates=[c for c, _ in rom_candidates],
            )
        )
    if runtime_override == "nostalgist" and (nostalgist_candidates or rom_candidates):
        if nostalgist_candidates:
            top_n, core = nostalgist_candidates[0]
            return _finalize(
                InspectionResult(
                    runtime="nostalgist",
                    entrypoint=top_n.path,
                    emulator_core=core,
                    candidates=[c for c, _ in nostalgist_candidates],
                )
            )
        top_rom, emu_core = rom_candidates[0]
        return _finalize(
            InspectionResult(
                runtime="nostalgist",
                entrypoint=top_rom.path,
                emulator_core=EMU_TO_NOSTALGIST.get(emu_core, "fceumm"),
                candidates=[c for c, _ in rom_candidates],
            )
        )

    warnings.append(f"Seçilen '{runtime_override}' modu için uygun dosya bulunamadı, otomatik moda geçildi.")
    res = _choose_auto()
    res.warnings.extend(warnings)
    return res


def retarget_inspection(
    game_dir: Path,
    entry_rel: str,
    runtime_override: str = "auto",
    game_hint: str = "",
    single_target: Optional[Path] = None,
) -> InspectionResult:
    res = inspect_extracted_dir(game_dir, game_hint, runtime_override, single_target=single_target)
    target = (game_dir / entry_rel).resolve()
    if not target.exists():
        return res

    low = target.name.lower()
    ext = target.suffix.lower()

    if runtime_override in ("auto", "") or runtime_override == res.runtime:
        if ext in (".html", ".htm"):
            res.runtime = "web-html"
            res.web_root_rel = str(Path(entry_rel).parent.as_posix())
            res.entrypoint = target.name
            res.auto_coop = _html_needs_coop(target)
        elif ext == ".swf":
            res.runtime = "ruffle"
            res.entrypoint = entry_rel
        elif ext == ".love" or low == "main.lua":
            res.runtime = "lovejs"
            res.entrypoint = entry_rel
        elif ext == ".jsdos":
            res.runtime = "jsdos"
            res.entrypoint = entry_rel
        elif ext == ".jar":
            jver, has_nat = _inspect_jar(target)
            res.runtime = (
                "local-java"
                if (has_nat and _has_system_java() and runtime_override != "cheerpj")
                else (runtime_override if runtime_override in ("cheerpj", "local-java") else "cheerpj")
            )
            res.entrypoint = entry_rel
            res.extra_meta = {"java_version": jver, "has_native": has_nat}
        elif ext in (".py", ".pyw"):
            if runtime_override in ("pyodide", "local-python"):
                res.runtime = runtime_override
            else:
                needs_desktop = False
                try:
                    txt = target.read_text(encoding="utf-8", errors="replace")[:8000].lower()
                    if any(lib in txt for lib in ("import pygame", "from pygame", "import tkinter", "from tkinter", "pyqt", "pyside", "pyglet", "arcade")):
                        needs_desktop = True
                except OSError:
                    pass
                res.runtime = "local-python" if (needs_desktop and _has_system_python()) else "pyodide"
            res.entrypoint = entry_rel
        elif ext in MEDIA_VIEWER_EXTS:
            res.runtime = "local-web-js"
            res.entrypoint = entry_rel
        elif ext in (".img", ".ima", ".flp", ".vhd"):
            res.runtime = "v86"
            res.entrypoint = entry_rel
        elif ext == ".iso":
            iso_rt, iso_core = _detect_iso_kind(target)
            res.runtime = iso_rt
            res.emulator_core = iso_core
            res.entrypoint = entry_rel
        elif low.endswith(".p8.png") or ext in NOSTALGIST_EXT_MAP:
            res.runtime = "nostalgist"
            res.emulator_core = "retro8" if low.endswith(".p8.png") else NOSTALGIST_EXT_MAP[ext]
            res.entrypoint = entry_rel
        elif ext == ".wad" and detect_binary_kind(target) == "wad":
            res.runtime = "nostalgist"
            res.emulator_core = "prboom"
            res.entrypoint = entry_rel
        elif ext == ".wasm" and _is_wasm4_cart(target):
            res.runtime = "nostalgist"
            res.emulator_core = "wasm4"
            res.entrypoint = entry_rel
        elif ext in (".apk", ".xapk", ".apkm", ".apks", ".aab"):
            from android_bridge import inspect_apk_metadata
            meta = inspect_apk_metadata(target)
            res.runtime = "local-android"
            res.entrypoint = entry_rel
            res.extra_meta = meta
            if not any("Android" in w for w in res.warnings):
                res.warnings.append("App-Local Android Çalıştırıcısı hazır: Cihaz VM'siz uygulama yerelinde veya WSA/ATL/ADB ile açılır.")
        elif ext in ROM_CORE_MAP or (ext == ".md" and _is_sega_md_rom(target)) or ext == ".cue":
            mapped = "segaMD" if ext == ".md" else ("psx" if ext == ".cue" else ROM_CORE_MAP[ext])
            if res.runtime == "nostalgist":
                res.emulator_core = EMU_TO_NOSTALGIST.get(mapped, "fceumm")
            else:
                res.runtime = "emulatorjs"
                res.emulator_core = mapped
            res.entrypoint = entry_rel
        elif ext in (".exe", ".bat", ".cmd", ".ps1", ".msi"):
            bkind = "win-pe" if ext in (".bat", ".cmd", ".ps1", ".msi") else detect_binary_kind(target)
            res.runtime = "jsdos" if bkind == "dos" else "docker-wine"
            res.entrypoint = entry_rel
        elif ext == ".appimage" or (ext in (".x86_64", ".x86", ".sh", "") and detect_binary_kind(target) == "elf") or ext == ".sh":
            res.runtime = "docker-linux"
            res.entrypoint = entry_rel
        else:
            res.entrypoint = entry_rel
    elif res.runtime == "web-html":
        res.web_root_rel = str(Path(entry_rel).parent.as_posix())
        res.entrypoint = target.name
    else:
        res.entrypoint = entry_rel

    if res.runtime == "local-android" and res.extra_meta.get("engine"):
        res.engine = res.extra_meta["engine"]
    else:
        res.engine = _detect_engine({low}, {ext}, res.runtime)
    return res
