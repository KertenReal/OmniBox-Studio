import asyncio
import hashlib
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.parse
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Any, Callable, Optional

import httpx

from android_bridge import _select_apks_for_device, detect_android_tools, prepare_android_bundle

try:
    import psutil
except ImportError:
    psutil = None

_WIN_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0

SDK_REPO_XML = "https://dl.google.com/android/repository/repository2-3.xml"
SYSIMG_XMLS = (
    "https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-4.xml",
    "https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-3.xml",
)
ADDON_XML = "https://dl.google.com/android/repository/addon2-3.xml"
SCRCPY_RELEASES_API = "https://api.github.com/repos/Genymobile/scrcpy/releases/latest"

TARGET_SYSIMG_PATHS = (
    ("30", "system-images;android-30;google_apis;x86_64"),
    ("33", "system-images;android-33;google_apis;x86_64"),
    ("34", "system-images;android-34;google_apis;x86_64"),
    ("31", "system-images;android-31;google_apis;x86_64"),
)
AVD_NAME = "omnibox_android"
EMU_PORT = 5564
EMU_SERIAL = f"emulator-{EMU_PORT}"


class InstallCancelledError(RuntimeError):
    pass


def _host_os_name() -> str:
    if os.name == "nt":
        return "windows"
    if sys.platform == "darwin":
        return "macosx"
    return "linux"


def _local_tag(el: ET.Element) -> str:
    return el.tag.split("}", 1)[-1]


def _find_child(parent: ET.Element, name: str) -> Optional[ET.Element]:
    for ch in parent:
        if _local_tag(ch) == name:
            return ch
    return None


def _parse_google_repo_packages(
    xml_bytes: bytes,
    base_url: str,
    target_paths: tuple[str, ...],
    host_os: str,
    require_host_os: bool = True,
) -> Optional[dict[str, Any]]:
    root = ET.fromstring(xml_bytes)
    candidates: list[dict[str, Any]] = []

    for pkg in root.iter():
        if _local_tag(pkg) != "remotePackage":
            continue
        ppath = pkg.attrib.get("path", "")
        if ppath not in target_paths:
            continue

        ch_ref = _find_child(pkg, "channelRef")
        chan = ch_ref.attrib.get("ref", "channel-0") if ch_ref is not None else "channel-0"

        rev_el = _find_child(pkg, "revision")
        rev_nums = [0, 0, 0, 999]
        if rev_el is not None:
            for idx, rname in enumerate(("major", "minor", "micro")):
                re_c = _find_child(rev_el, rname)
                if re_c is not None and re_c.text and re_c.text.strip().isdigit():
                    rev_nums[idx] = int(re_c.text.strip())
            prev_c = _find_child(rev_el, "preview")
            rev_nums[3] = int(prev_c.text.strip()) if (prev_c is not None and prev_c.text and prev_c.text.strip().isdigit()) else 0

        archives_el = _find_child(pkg, "archives")
        if archives_el is None:
            continue
        for arch in archives_el:
            if _local_tag(arch) != "archive":
                continue
            hos_el = _find_child(arch, "host-os")
            harch_el = _find_child(arch, "host-arch")
            hos = (hos_el.text or "").strip().lower() if hos_el is not None else ""
            harch = (harch_el.text or "").strip().lower() if harch_el is not None else ""
            if require_host_os:
                if hos != host_os or (harch and harch not in ("x64", "x86_64")):
                    continue
            else:
                if hos and hos != host_os:
                    continue
                if harch and harch not in ("x64", "x86_64"):
                    continue

            comp = _find_child(arch, "complete")
            if comp is None:
                continue
            url_el = _find_child(comp, "url")
            sz_el = _find_child(comp, "size")
            chk_el = _find_child(comp, "checksum")
            if url_el is None or not url_el.text:
                continue
            rel_u = url_el.text.strip()
            full_u = urllib.parse.urljoin(base_url, rel_u)
            sz = int(sz_el.text.strip()) if (sz_el is not None and sz_el.text and sz_el.text.strip().isdigit()) else 0
            sha1 = chk_el.text.strip().lower() if (chk_el is not None and chk_el.text) else ""
            is_stable = 1 if (chan == "channel-0" and rev_nums[3] == 0) else 0
            prio_idx = -target_paths.index(ppath)
            candidates.append({
                "path": ppath,
                "url": full_u,
                "size": sz,
                "sha1": sha1,
                "score": (is_stable, prio_idx, rev_nums[0], rev_nums[1], rev_nums[2]),
            })

    if not candidates:
        return None
    candidates.sort(key=lambda c: c["score"], reverse=True)
    return candidates[0]


def scan_host_environment(managed_sdk_root: Path, docker_available: bool = False) -> dict[str, Any]:
    tools = detect_android_tools()
    sdk_dirs: list[Path] = [managed_sdk_root]
    for env_k in ("ANDROID_HOME", "ANDROID_SDK_ROOT"):
        val = os.environ.get(env_k, "").strip()
        if val:
            sdk_dirs.append(Path(val).expanduser())
    if os.name == "nt":
        sdk_dirs.extend([
            Path(os.environ.get("LocalAppData", "")) / "Android" / "Sdk",
            Path(r"C:\Android\Sdk"),
            Path(r"C:\Android"),
        ])
    else:
        sdk_dirs.extend([Path.home() / "Android" / "Sdk", Path.home() / "Library" / "Android" / "sdk"])

    unique_sdks: list[Path] = []
    seen_s: set[str] = set()
    for d in sdk_dirs:
        try:
            r = d.resolve()
            if r.is_dir() and str(r).lower() not in seen_s:
                seen_s.add(str(r).lower())
                unique_sdks.append(r)
        except Exception:
            pass

    detected_sdks: list[str] = []
    found_sysimgs: list[dict[str, str]] = []
    found_adb = tools.get("adb") or ""
    found_scrcpy = tools.get("scrcpy") or ""
    found_emu = shutil.which("emulator") or shutil.which("emulator.exe") or ""

    for sd in unique_sdks:
        ext_exe = ".exe" if os.name == "nt" else ""
        has_pt = (sd / "platform-tools" / f"adb{ext_exe}").is_file()
        has_em = (sd / "emulator" / f"emulator{ext_exe}").is_file()
        if has_pt or has_em or (sd / "system-images").is_dir():
            detected_sdks.append(str(sd))
        if not found_adb and has_pt:
            found_adb = str(sd / "platform-tools" / f"adb{ext_exe}")
        if not found_emu and has_em:
            found_emu = str(sd / "emulator" / f"emulator{ext_exe}")
        if not found_scrcpy and (sd / "scrcpy" / f"scrcpy{ext_exe}").is_file():
            found_scrcpy = str(sd / "scrcpy" / f"scrcpy{ext_exe}")

        si_root = sd / "system-images"
        if si_root.is_dir():
            for img_f in si_root.rglob("system.img"):
                try:
                    if img_f.stat().st_size < 100 * 1024 * 1024:
                        continue
                except OSError:
                    continue
                parent_d = img_f.parent
                is_complete = (parent_d / ".omni_complete").is_file() or (
                    (parent_d / "ramdisk.img").is_file() and (
                        (parent_d / "kernel-ranchu").is_file() or (parent_d / "kernel-ranchu-64").is_file()
                    )
                )
                if not is_complete:
                    continue
                rel_p = parent_d.relative_to(si_root).as_posix()
                parts = rel_p.split("/")
                api_m = re.search(r"(\d+)", parts[0]) if parts else None
                found_sysimgs.append({
                    "sdk": str(sd),
                    "api": api_m.group(1) if api_m else "",
                    "rel": rel_p,
                    "path": str(img_f.parent),
                })

    avd_dirs = [managed_sdk_root / "avd", Path.home() / ".android" / "avd"]
    if os.environ.get("ANDROID_AVD_HOME"):
        avd_dirs.insert(0, Path(os.environ["ANDROID_AVD_HOME"]))
    found_avds: list[dict[str, str]] = []
    seen_avds: set[str] = set()
    for ad in avd_dirs:
        if not ad.is_dir():
            continue
        for ini in ad.glob("*.ini"):
            name = ini.stem
            if name not in seen_avds and (ad / f"{name}.avd").is_dir():
                seen_avds.add(name)
                found_avds.append({"name": name, "home": str(ad)})

    from inspector import find_7z_executable, find_rar_executable
    return {
        "os": os.name,
        "docker_available": docker_available,
        "has_java": bool(shutil.which("javaw") or shutil.which("java")),
        "has_python": bool(shutil.which("python") or shutil.which("python3") or shutil.which("py")),
        "has_7z": bool(find_7z_executable()),
        "has_unrar": bool(find_rar_executable()),
        "adb": found_adb,
        "emulator": found_emu,
        "scrcpy": found_scrcpy,
        "sdks": detected_sdks,
        "system_images": found_sysimgs,
        "avds": found_avds,
        "emulators": tools.get("emulators") or [],
        "devices": tools.get("devices") or [],
        "wsa": tools.get("wsa") or "",
        "atl": tools.get("atl") or "",
    }


def _sha1_file_sync(path: Path, cancel_ev: Optional[threading.Event] = None) -> str:
    h = hashlib.sha1()
    with path.open("rb") as f:
        while True:
            if cancel_ev and cancel_ev.is_set():
                raise InstallCancelledError("Kurulum iptal edildi.")
            b = f.read(2 * 1024 * 1024)
            if not b:
                break
            h.update(b)
    return h.hexdigest().lower()


def _dir_size_bytes_quick(path: Path) -> int:
    total = 0
    try:
        for f in path.rglob("*"):
            if f.is_file():
                try:
                    total += f.stat().st_size
                except OSError:
                    pass
    except Exception:
        pass
    return total


class AndroidVMManager:
    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.sdk_root = (self.data_dir / "_android_sdk").resolve()
        self.avd_root = self.sdk_root / "avd"
        self.emu_proc: Optional[subprocess.Popen] = None
        self.scrcpy_proc: Optional[subprocess.Popen] = None
        self._install_lock = False
        self._install_cancel = threading.Event()
        self._active_extract_proc: Optional[subprocess.Popen] = None
        self.current_install_job_id: str = ""
        self.install_progress: dict[str, Any] = {"stage": "", "message": "", "percent": 0.0, "updated_at": 0.0}
        self.last_install_error: str = ""
        self._cached_scan: Optional[dict[str, Any]] = None
        self._cached_scan_at: float = 0.0
        self.is_paused = False
        self._cached_wm_size: tuple[int, int] = (1280, 720)
        self._cached_wm_at: float = 0.0

    def _auto_resources(self) -> tuple[int, int]:
        logical = os.cpu_count() or 2
        cores = max(2, min(3, logical - 1)) if logical >= 4 else 2
        ram_mb = 1536
        if psutil is not None:
            try:
                avail_mb = psutil.virtual_memory().available // (1024 * 1024)
                if avail_mb >= 5200:
                    ram_mb = 2560
                elif avail_mb >= 3600:
                    ram_mb = 2048
                else:
                    ram_mb = 1536
            except Exception:
                pass
        return ram_mb, cores

    def _scan(self, force: bool = False) -> dict[str, Any]:
        now = time.monotonic()
        if not force and self._cached_scan is not None and (now - self._cached_scan_at) < 4.0:
            return self._cached_scan
        sc = scan_host_environment(self.sdk_root)
        self._cached_scan = sc
        self._cached_scan_at = now
        return sc

    def get_managed_paths(self) -> dict[str, Path]:
        ext_exe = ".exe" if os.name == "nt" else ""
        return {
            "adb": self.sdk_root / "platform-tools" / f"adb{ext_exe}",
            "emulator": self.sdk_root / "emulator" / f"emulator{ext_exe}",
            "emulator_check": self.sdk_root / "emulator" / f"emulator-check{ext_exe}",
            "scrcpy": self.sdk_root / "scrcpy" / f"scrcpy{ext_exe}",
            "avd_ini": self.avd_root / f"{AVD_NAME}.ini",
            "avd_cfg": self.avd_root / f"{AVD_NAME}.avd" / "config.ini",
        }

    def _resolve_best_sysimg(self, scan: Optional[dict[str, Any]] = None) -> Optional[dict[str, str]]:
        sc = scan or self._scan()
        imgs = list(sc.get("system_images") or [])
        if not imgs:
            return None

        def _rank(item: dict[str, str]):
            rel = item.get("rel", "").lower()
            is_x64 = 1 if "x86_64" in rel else 0
            is_gapi = 1 if "google_apis" in rel and "playstore" not in rel else 0
            api_n = int(item["api"]) if (item.get("api") or "").isdigit() else 0
            is_pref = 2 if api_n == 30 else (1 if api_n == 33 else 0)
            return (is_x64, is_pref, is_gapi, api_n)

        imgs.sort(key=_rank, reverse=True)
        return imgs[0]

    def _sdk_env(self, active_sdk: Optional[Path] = None, avd_home: Optional[Path] = None) -> dict[str, str]:
        env = os.environ.copy()
        sr = active_sdk or self.sdk_root
        env["ANDROID_HOME"] = str(sr)
        env["ANDROID_SDK_ROOT"] = str(sr)
        env["ANDROID_AVD_HOME"] = str(avd_home or self.avd_root)
        return env

    def _get_adb(self) -> str:
        mp = self.get_managed_paths()["adb"]
        if mp.is_file():
            return str(mp)
        return self._scan().get("adb") or ""

    def _get_emulator(self) -> str:
        mp = self.get_managed_paths()["emulator"]
        if mp.is_file():
            return str(mp)
        return self._scan().get("emulator") or ""

    def _get_scrcpy(self) -> str:
        mp = self.get_managed_paths()["scrcpy"]
        if mp.is_file():
            return str(mp)
        return self._scan().get("scrcpy") or ""

    def check_acceleration(self) -> dict[str, Any]:
        emu = self._get_emulator()
        if not emu:
            return {"checked": False, "ok": False, "code": -1, "message": "Emülatör henüz kurulu değil."}
        chk = Path(emu).parent / ("emulator-check.exe" if os.name == "nt" else "emulator-check")
        if not chk.is_file():
            return {"checked": False, "ok": False, "code": -1, "message": "emulator-check bulunamadı."}
        try:
            r = subprocess.run([str(chk), "accel"], capture_output=True, text=True, timeout=6, creationflags=_WIN_FLAGS)
            out = ((r.stdout or "") + "\n" + (r.stderr or "")).strip()
            low = out.lower()
            ok = (r.returncode == 0) or ("is installed and usable" in low) or ("kvm" in low and "usable" in low)
            needs_aehd = "hypervisor driver is not installed" in low or "haxm is not installed" in low or "aehd" in low
            needs_whpx = "windows hypervisor platform" in low and not ok
            bios_off = "vt feature disabled" in low or "svm" in low
            return {
                "checked": True,
                "ok": ok,
                "code": r.returncode,
                "needs_aehd": needs_aehd,
                "needs_whpx": needs_whpx,
                "bios_off": bios_off,
                "message": out[:500],
            }
        except Exception as exc:
            return {"checked": True, "ok": False, "code": -1, "message": str(exc)}

    def get_running_serial(self) -> str:
        adb = self._get_adb()
        if not adb:
            return ""
        try:
            r = subprocess.run([adb, "devices"], capture_output=True, text=True, timeout=3, creationflags=_WIN_FLAGS)
            lines = [ln for ln in r.stdout.splitlines()[1:] if "\tdevice" in ln]
            for ln in lines:
                if ln.startswith(EMU_SERIAL):
                    return EMU_SERIAL
            for ln in lines:
                if ln.startswith("emulator-"):
                    return ln.split("\t")[0].strip()
        except Exception:
            pass
        return EMU_SERIAL if (self.emu_proc is not None and self.emu_proc.poll() is None) else ""

    def is_vm_running(self) -> bool:
        return bool(self.get_running_serial())

    def cancel_install(self) -> dict[str, Any]:
        if not self._install_lock:
            return {"cancelled": False, "installing": False}
        self._install_cancel.set()
        proc = self._active_extract_proc
        if proc and proc.poll() is None:
            try:
                proc.terminate()
                proc.wait(timeout=2)
            except Exception:
                try:
                    proc.kill()
                except Exception:
                    pass
        self.last_install_error = "Kurulum kullanıcı tarafından iptal edildi."
        self.install_progress = {"stage": "error", "message": self.last_install_error, "percent": 0.0, "updated_at": time.time()}
        return {"cancelled": True, "installing": self._install_lock}

    def get_status(self) -> dict[str, Any]:
        aehd_installer = self.sdk_root / "extras" / "google" / "Android_Emulator_Hypervisor_Driver" / "silent_install.bat"
        if self._install_lock:
            sc = self._cached_scan or {"adb": "", "emulator": "", "scrcpy": "", "system_images": [], "avds": [], "emulators": [], "devices": []}
            best_img = self._resolve_best_sysimg(sc)
            return {
                "installed": False,
                "installing": True,
                "install_job_id": self.current_install_job_id,
                "install_progress": dict(self.install_progress),
                "install_error": self.last_install_error,
                "reused_external": False,
                "has_adb": bool(sc.get("adb")),
                "has_emulator": bool(sc.get("emulator")),
                "has_system_image": best_img is not None,
                "api_level": best_img["api"] if best_img else "",
                "sysimg_path": best_img["path"] if best_img else "",
                "has_scrcpy": bool(sc.get("scrcpy")),
                "has_avd": self.get_managed_paths()["avd_cfg"].is_file() or bool(sc.get("avds")),
                "vm_running": False,
                "paused": self.is_paused,
                "serial": EMU_SERIAL,
                "sdk_root": str(self.sdk_root),
                "accel": {"checked": False, "ok": False, "message": "Kurulum devam ediyor..."},
                "has_aehd_installer": aehd_installer.is_file(),
                "host_scan": sc,
            }

        sc = self._scan(force=True)
        best_img = self._resolve_best_sysimg(sc)
        has_adb = bool(sc.get("adb"))
        has_emu = bool(sc.get("emulator"))
        has_scrcpy = bool(sc.get("scrcpy"))
        has_avd = self.get_managed_paths()["avd_cfg"].is_file() or bool(sc.get("avds"))
        installed = bool(has_adb and has_emu and best_img is not None)
        accel = self.check_acceleration() if has_emu else {"checked": False, "ok": False, "message": "Emülatör henüz kurulmadı."}
        reused_external = bool(installed and best_img and Path(best_img["sdk"]) != self.sdk_root)
        running_serial = self.get_running_serial()
        return {
            "installed": installed,
            "installing": self._install_lock,
            "install_job_id": self.current_install_job_id,
            "install_progress": dict(self.install_progress),
            "install_error": self.last_install_error,
            "reused_external": reused_external,
            "has_adb": has_adb,
            "has_emulator": has_emu,
            "has_system_image": best_img is not None,
            "api_level": best_img["api"] if best_img else "",
            "sysimg_path": best_img["path"] if best_img else "",
            "has_scrcpy": has_scrcpy,
            "has_avd": has_avd,
            "vm_running": bool(running_serial),
            "paused": self.is_paused,
            "serial": running_serial or EMU_SERIAL,
            "sdk_root": str(self.sdk_root),
            "accel": accel,
            "has_aehd_installer": aehd_installer.is_file(),
            "host_scan": sc,
        }

    def ensure_avd_config(self, api_level: str, sysimg_dir: Path, gpu_mode: str = "host") -> Path:
        self.avd_root.mkdir(parents=True, exist_ok=True)
        avd_dir = self.avd_root / f"{AVD_NAME}.avd"
        avd_dir.mkdir(parents=True, exist_ok=True)

        try:
            sdk_base = sysimg_dir.parents[3]
        except Exception:
            sdk_base = self.sdk_root
        (sdk_base / "platforms" / f"android-{api_level}").mkdir(parents=True, exist_ok=True)

        rel_img = os.path.relpath(sysimg_dir, sdk_base)
        if not rel_img.endswith(("\\", "/")):
            rel_img += "\\" if os.name == "nt" else "/"

        ram_mb, cores = self._auto_resources()
        avd_ini = self.avd_root / f"{AVD_NAME}.ini"
        avd_ini.write_text(
            f"avd.ini.encoding=UTF-8\n"
            f"path={avd_dir}\n"
            f"path.rel=avd/{AVD_NAME}.avd\n"
            f"target=android-{api_level}\n",
            encoding="utf-8",
        )

        tag_id = "google_apis" if "google_apis" in str(sysimg_dir).lower() else "default"
        cfg = "\n".join([
            f"AvdId={AVD_NAME}",
            "PlayStore.enabled=false",
            "abi.type=x86_64",
            "avd.ini.displayname=OmniBox Android",
            "avd.ini.encoding=UTF-8",
            "disk.dataPartition.size=8G",
            "fastboot.forceColdBoot=no",
            "fastboot.forceFastBoot=yes",
            "hw.accelerometer=yes",
            "hw.arc=false",
            "hw.audioInput=yes",
            "hw.battery=yes",
            "hw.camera.back=none",
            "hw.camera.front=none",
            "hw.cpu.arch=x86_64",
            f"hw.cpu.ncore={cores}",
            "hw.dPad=no",
            "hw.device.manufacturer=Generic",
            "hw.device.name=omnibox_device",
            "hw.gps=yes",
            "hw.gpu.enabled=yes",
            f"hw.gpu.mode={gpu_mode}",
            "hw.initialOrientation=landscape",
            "hw.keyboard=yes",
            "hw.lcd.density=240",
            "hw.lcd.height=720",
            "hw.lcd.width=1280",
            "hw.mainKeys=no",
            f"hw.ramSize={ram_mb}",
            "hw.sdCard=yes",
            "sdcard.size=1024M",
            "showDeviceFrame=no",
            "skin.dynamic=yes",
            "tag.display=Google APIs",
            f"tag.id={tag_id}",
            f"target=android-{api_level}",
            "vm.heapSize=256",
            f"image.sysdir.1={rel_img}",
            "",
        ])
        (avd_dir / "config.ini").write_text(cfg, encoding="utf-8")
        return sdk_base

    async def _download_with_progress(
        self,
        url: str,
        dest: Path,
        expected_sha1: str,
        emit_fn: Callable[[str, str, float], None],
        label: str,
        pct_start: float,
        pct_span: float,
        expected_size: int = 0,
    ) -> None:
        if self._install_cancel.is_set():
            raise InstallCancelledError("Kurulum iptal edildi.")

        dest.parent.mkdir(parents=True, exist_ok=True)
        if expected_sha1 and dest.is_file() and dest.stat().st_size > 1024:
            emit_fn("resolving", f"Önbellekteki {label} doğrulanıyor...", pct_start)
            got_sha1 = await asyncio.to_thread(_sha1_file_sync, dest, self._install_cancel)
            if got_sha1 == expected_sha1.lower():
                emit_fn("downloading", f"{label} doğrulandı.", min(99.0, pct_start + pct_span))
                return
            dest.unlink(missing_ok=True)

        part_path = dest.with_name(dest.name + ".part")
        timeout = httpx.Timeout(connect=15.0, read=45.0, write=15.0, pool=15.0)
        last_err: Optional[Exception] = None

        for attempt in range(4):
            if self._install_cancel.is_set():
                raise InstallCancelledError("Kurulum iptal edildi.")
            existing_bytes = part_path.stat().st_size if part_path.is_file() else 0
            req_headers = {"User-Agent": "OmniBoxStudio/1.0"}
            if existing_bytes > 0:
                req_headers["Range"] = f"bytes={existing_bytes}-"
            try:
                async with httpx.AsyncClient(headers=req_headers, follow_redirects=True, timeout=timeout) as client:
                    async with client.stream("GET", url) as resp:
                        if resp.status_code == 416:
                            part_path.unlink(missing_ok=True)
                            existing_bytes = 0
                            continue
                        if resp.status_code not in (200, 206):
                            raise RuntimeError(f"{label} indirilemedi (HTTP {resp.status_code}).")
                        if resp.status_code == 200 and existing_bytes > 0:
                            part_path.unlink(missing_ok=True)
                            existing_bytes = 0

                        cl = resp.headers.get("content-length")
                        cl_int = int(cl) if (cl and cl.isdigit()) else 0
                        total = (existing_bytes + cl_int) if (resp.status_code == 206 and cl_int) else (cl_int or expected_size)
                        got = existing_bytes
                        last_t = time.monotonic()
                        mode = "ab" if (resp.status_code == 206 and existing_bytes > 0) else "wb"

                        with part_path.open(mode) as out:
                            async for ch in resp.aiter_bytes(chunk_size=512 * 1024):
                                if self._install_cancel.is_set():
                                    raise InstallCancelledError("Kurulum iptal edildi.")
                                out.write(ch)
                                got += len(ch)
                                now = time.monotonic()
                                if now - last_t >= 0.12:
                                    frac = min(1.0, got / total) if total else 0.35
                                    mb_got = got / (1024 * 1024)
                                    mb_tot = f" / {total / (1024 * 1024):.0f} MB" if total else " MB"
                                    emit_fn(
                                        "downloading",
                                        f"{label} indiriliyor: {mb_got:.1f}{mb_tot} (%{int(frac * 100)})" if total else f"{label} indiriliyor: {mb_got:.1f} MB",
                                        min(99.0, pct_start + frac * pct_span),
                                    )
                                    last_t = now

                if total > 0 and got < total:
                    raise RuntimeError(f"{label} eksik indi ({got}/{total} bayt).")
                if expected_sha1:
                    emit_fn("resolving", f"{label} SHA-1 doğrulanıyor...", min(99.0, pct_start + pct_span))
                    got_sha1 = await asyncio.to_thread(_sha1_file_sync, part_path, self._install_cancel)
                    if got_sha1 != expected_sha1.lower():
                        part_path.unlink(missing_ok=True)
                        raise RuntimeError(f"{label} SHA-1 doğrulaması başarısız oldu.")

                os.replace(part_path, dest)
                emit_fn("downloading", f"{label} indirildi.", min(99.0, pct_start + pct_span))
                return
            except InstallCancelledError:
                raise
            except Exception as exc:
                last_err = exc
                if attempt < 3:
                    emit_fn("downloading", f"{label} bağlantısı yenileniyor ({attempt + 2}/4)...", pct_start)
                    await asyncio.sleep(1.5 * (attempt + 1))

        raise RuntimeError(f"{label} indirilemedi: {last_err}")

    def _extract_zip_clean(
        self,
        zpath: Path,
        dest_dir: Path,
        strip_top_prefix: str = "",
        progress_cb: Optional[Callable[[int, int, str], None]] = None,
    ) -> None:
        if self._install_cancel.is_set():
            raise InstallCancelledError("Kurulum iptal edildi.")

        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_res = dest_dir.resolve()

        try:
            with zipfile.ZipFile(zpath, "r") as zf:
                infos = zf.infolist()
                total_bytes = max(1, sum(max(0, i.file_size) for i in infos))
                for info in infos:
                    nm = info.filename.replace("\\", "/")
                    if not nm or nm.endswith("/"):
                        continue
                    t = (dest_res / nm).resolve()
                    if t != dest_res and dest_res not in t.parents:
                        raise RuntimeError(f"Güvensiz arşiv yolu: {nm}")
        except zipfile.BadZipFile as exc:
            zpath.unlink(missing_ok=True)
            raise RuntimeError(f"İndirilen arşiv bozuk ({zpath.name}): {exc}.") from exc

        if not strip_top_prefix and zpath.stat().st_size > 20 * 1024 * 1024:
            try:
                from inspector import find_7z_executable
                sevenz = find_7z_executable()
            except Exception:
                sevenz = None

            if sevenz:
                cmd = [sevenz, "x", "-y", "-aoa", "-bsp1", f"-o{dest_res}", str(zpath.resolve())]
                proc = subprocess.Popen(
                    cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, creationflags=_WIN_FLAGS,
                )
                self._active_extract_proc = proc
                state = {"pct": 0, "last_out": time.monotonic(), "tail": ""}
                lock = threading.Lock()

                def _reader():
                    buf = ""
                    try:
                        while proc.stdout:
                            ch = proc.stdout.read(64)
                            if not ch:
                                break
                            txt = ch.decode("utf-8", errors="replace")
                            with lock:
                                state["last_out"] = time.monotonic()
                                buf = (buf + txt)[-1024:]
                                state["tail"] = buf
                                matches = re.findall(r"(\d{1,3})%", buf)
                                if matches:
                                    val = max(0, min(100, int(matches[-1])))
                                    if val > state["pct"]:
                                        state["pct"] = val
                    except Exception:
                        pass

                rt = threading.Thread(target=_reader, daemon=True)
                rt.start()

                last_reported = -1
                last_disk_bytes = _dir_size_bytes_quick(dest_res)
                last_disk_change = time.monotonic()
                start_t = time.monotonic()

                try:
                    while proc.poll() is None:
                        if self._install_cancel.is_set():
                            proc.terminate()
                            try:
                                proc.wait(timeout=2)
                            except Exception:
                                proc.kill()
                            raise InstallCancelledError("Kurulum iptal edildi.")

                        now = time.monotonic()
                        with lock:
                            cur_pct = state["pct"]
                            last_out = state["last_out"]

                        if cur_pct != last_reported or (now - last_disk_change >= 1.0):
                            cur_disk = _dir_size_bytes_quick(dest_res)
                            if cur_disk > last_disk_bytes:
                                last_disk_bytes = cur_disk
                                last_disk_change = now
                            if progress_cb:
                                est_pct = max(cur_pct, min(99, int((cur_disk / total_bytes) * 100))) if total_bytes > 0 else cur_pct
                                progress_cb(est_pct, 100, f"{cur_disk / (1024 * 1024):.0f} / {total_bytes / (1024 * 1024):.0f} MB (%{est_pct})")
                            last_reported = cur_pct

                        if (now - last_out > 120.0) and (now - last_disk_change > 120.0):
                            proc.kill()
                            raise RuntimeError("7-Zip çıkarma işlemi zaman aşımına uğradı.")
                        if now - start_t > 1200.0:
                            proc.kill()
                            raise RuntimeError("7-Zip çıkarma işlemi 20 dakikalık zaman aşımını aştı.")
                        time.sleep(0.15)

                    rt.join(timeout=2.0)
                    if proc.returncode == 0:
                        if progress_cb:
                            mb_tot = total_bytes / (1024 * 1024)
                            progress_cb(100, 100, f"{mb_tot:.0f} / {mb_tot:.0f} MB (%100)")
                        return
                finally:
                    self._active_extract_proc = None

        with zipfile.ZipFile(zpath, "r") as zf:
            infos = zf.infolist()
            total_bytes = max(1, sum(max(0, i.file_size) for i in infos))
            done_bytes = 0
            last_t = time.monotonic()

            for info in infos:
                if self._install_cancel.is_set():
                    raise InstallCancelledError("Kurulum iptal edildi.")
                name = info.filename.replace("\\", "/")
                if strip_top_prefix and name.startswith(strip_top_prefix):
                    name = name[len(strip_top_prefix):]
                elif strip_top_prefix == "__AUTO__":
                    parts = name.split("/", 1)
                    name = parts[1] if len(parts) == 2 else ""
                if not name or name.endswith("/"):
                    continue
                target = (dest_res / name).resolve()
                if target != dest_res and dest_res not in target.parents:
                    continue
                target.parent.mkdir(parents=True, exist_ok=True)
                with zf.open(info, "r") as src, target.open("wb") as dst:
                    while True:
                        if self._install_cancel.is_set():
                            raise InstallCancelledError("Kurulum iptal edildi.")
                        chunk = src.read(4 * 1024 * 1024)
                        if not chunk:
                            break
                        dst.write(chunk)
                        done_bytes += len(chunk)
                        now = time.monotonic()
                        if progress_cb and now - last_t >= 0.12:
                            frac = min(1.0, done_bytes / total_bytes)
                            progress_cb(
                                done_bytes, total_bytes,
                                f"{done_bytes / (1024*1024):.0f} / {total_bytes / (1024*1024):.0f} MB (%{int(frac * 100)})",
                            )
                            last_t = now
                if os.name != "nt" and (target.suffix in ("", ".sh") or "emulator" in target.name or "adb" in target.name):
                    try:
                        os.chmod(target, 0o755)
                    except OSError:
                        pass
            if progress_cb:
                progress_cb(total_bytes, total_bytes, f"{total_bytes / (1024*1024):.0f} / {total_bytes / (1024*1024):.0f} MB (%100)")

    async def install_runtime(self, emit_fn: Callable[[str, str, float], None]) -> dict[str, Any]:
        if self._install_lock:
            raise RuntimeError("Android SDK kurulumu zaten devam ediyor.")
        self._install_lock = True
        self._install_cancel.clear()
        self.last_install_error = ""

        def _track_emit(stage: str, message: str, percent: float) -> None:
            pct = round(max(0.0, min(100.0, float(percent))), 1)
            self.install_progress = {"stage": stage, "message": message, "percent": pct, "updated_at": time.time()}
            emit_fn(stage, message, pct)

        tmp_dir = self.sdk_root / "_dl_cache"
        tmp_dir.mkdir(parents=True, exist_ok=True)
        try:
            self.sdk_root.mkdir(parents=True, exist_ok=True)
            hos = _host_os_name()
            sc = self._scan(force=True)
            existing_img = self._resolve_best_sysimg(sc)

            _track_emit("resolving", "Mevcut araçlar ve SDK deposu kontrol ediliyor...", 2.0)
            async with httpx.AsyncClient(follow_redirects=True, timeout=25.0) as client:
                r_repo = await client.get(SDK_REPO_XML)
                if r_repo.status_code != 200:
                    raise RuntimeError(f"Google SDK deposuna erişilemedi (HTTP {r_repo.status_code}).")
                repo_xml = r_repo.content

                sysimg_xml = b""
                sysimg_base = ""
                if not existing_img:
                    for s_url in SYSIMG_XMLS:
                        r_sys = await client.get(s_url)
                        if r_sys.status_code == 200:
                            sysimg_xml = r_sys.content
                            sysimg_base = s_url.rsplit("/", 1)[0] + "/"
                            break

                addon_xml = b""
                if hos == "windows":
                    try:
                        r_add = await client.get(ADDON_XML)
                        if r_add.status_code == 200:
                            addon_xml = r_add.content
                    except Exception:
                        pass

                scrcpy_url = ""
                if not sc.get("scrcpy"):
                    try:
                        r_sc = await client.get(SCRCPY_RELEASES_API, headers={"Accept": "application/vnd.github+json"})
                        if r_sc.status_code == 200:
                            for asset in r_sc.json().get("assets") or []:
                                nm = (asset.get("name") or "").lower()
                                if hos == "windows" and "win64" in nm and nm.endswith(".zip"):
                                    scrcpy_url = asset.get("browser_download_url") or ""
                                    break
                    except Exception:
                        pass

            if not sc.get("adb"):
                pt_pkg = _parse_google_repo_packages(repo_xml, "https://dl.google.com/android/repository/", ("platform-tools",), hos)
                if pt_pkg:
                    pt_zip = tmp_dir / "platform-tools.zip"
                    await self._download_with_progress(pt_pkg["url"], pt_zip, pt_pkg["sha1"], _track_emit, "Platform-Tools (ADB)", 5.0, 5.0, pt_pkg.get("size", 0))
                    _track_emit("extracting", "ADB çıkarılıyor...", 10.0)
                    await asyncio.to_thread(self._extract_zip_clean, pt_zip, self.sdk_root)
                    pt_zip.unlink(missing_ok=True)
            else:
                _track_emit("resolving", f"Mevcut ADB bulundu: {sc['adb']}", 11.0)

            if not sc.get("emulator"):
                emu_pkg = _parse_google_repo_packages(repo_xml, "https://dl.google.com/android/repository/", ("emulator",), hos)
                if not emu_pkg:
                    raise RuntimeError("Emülatör paketi bulunamadı.")
                emu_zip = tmp_dir / "emulator.zip"
                await self._download_with_progress(emu_pkg["url"], emu_zip, emu_pkg["sha1"], _track_emit, "Android Emulator (QEMU)", 11.0, 20.0, emu_pkg.get("size", 0))
                _track_emit("extracting", "Android Emulator çıkarılıyor...", 31.0)
                await asyncio.to_thread(
                    self._extract_zip_clean, emu_zip, self.sdk_root, "",
                    lambda d, t, txt: _track_emit("extracting", f"Android Emulator çıkarılıyor: {txt}", 31.0 + (d / max(t, 1)) * 4.0),
                )
                emu_zip.unlink(missing_ok=True)
            else:
                _track_emit("resolving", f"Mevcut Emulator bulundu: {sc['emulator']}", 35.0)

            if existing_img:
                api_level = existing_img["api"] or "30"
                sysimg_dir = Path(existing_img["path"])
                _track_emit("resolving", f"Mevcut Android {api_level} imajı kullanılıyor.", 92.0)
            else:
                sys_targets = tuple(p for _, p in TARGET_SYSIMG_PATHS)
                sys_pkg = _parse_google_repo_packages(sysimg_xml, sysimg_base, sys_targets, hos, require_host_os=False) if sysimg_xml else None
                if not sys_pkg:
                    raise RuntimeError("Android Sistem İmajı çözülemedi.")
                api_match = re.search(r"android-(\d+)", sys_pkg["path"])
                api_level = api_match.group(1) if api_match else "30"
                sysimg_dest_parent = self.sdk_root / "system-images" / f"android-{api_level}" / "google_apis"
                sys_zip = tmp_dir / "sysimg.zip"
                await self._download_with_progress(sys_pkg["url"], sys_zip, sys_pkg["sha1"], _track_emit, f"Android {api_level} İmajı", 35.0, 39.0, sys_pkg.get("size", 0))
                _track_emit("extracting", f"Android {api_level} İmajı çıkarılıyor...", 74.0)

                def _has_arch_prefix(zp: Path) -> bool:
                    with zipfile.ZipFile(zp, "r") as zf:
                        return any(n.replace("\\", "/").startswith("x86_64/") for n in zf.namelist()[:25])

                has_prefix = await asyncio.to_thread(_has_arch_prefix, sys_zip)
                dest_t = sysimg_dest_parent if has_prefix else (sysimg_dest_parent / "x86_64")

                def _on_sys_ext(done_v: int, tot_v: int, detail_txt: str):
                    frac = min(1.0, done_v / max(tot_v, 1))
                    _track_emit("extracting", f"Android {api_level} çıkarılıyor: {detail_txt}", 74.0 + frac * 18.0)

                await asyncio.to_thread(self._extract_zip_clean, sys_zip, dest_t, "", _on_sys_ext)
                found_img = next((p for p in sysimg_dest_parent.rglob("system.img") if p.is_file()), None)
                if not found_img:
                    raise RuntimeError("system.img dosyası bulunamadı.")
                sysimg_dir = found_img.parent
                (sysimg_dir / ".omni_complete").write_text("ok", encoding="utf-8")
                sys_zip.unlink(missing_ok=True)

            if not sc.get("scrcpy") and scrcpy_url:
                try:
                    sc_zip = tmp_dir / "scrcpy.zip"
                    await self._download_with_progress(scrcpy_url, sc_zip, "", _track_emit, "scrcpy Motoru", 92.0, 3.0)
                    _track_emit("extracting", "scrcpy hazırlanıyor...", 95.0)
                    await asyncio.to_thread(self._extract_zip_clean, sc_zip, self.sdk_root / "scrcpy", "__AUTO__")
                    sc_zip.unlink(missing_ok=True)
                except InstallCancelledError:
                    raise
                except Exception:
                    pass

            if hos == "windows" and addon_xml:
                aehd_pkg = _parse_google_repo_packages(
                    addon_xml, "https://dl.google.com/android/repository/",
                    ("extras;google;Android_Emulator_Hypervisor_Driver",), "windows",
                )
                aehd_dir = self.sdk_root / "extras" / "google" / "Android_Emulator_Hypervisor_Driver"
                if aehd_pkg and not (aehd_dir / "silent_install.bat").is_file():
                    try:
                        az = tmp_dir / "aehd.zip"
                        await self._download_with_progress(aehd_pkg["url"], az, aehd_pkg["sha1"], _track_emit, "AEHD Sürücüsü", 96.0, 2.0, aehd_pkg.get("size", 0))
                        await asyncio.to_thread(self._extract_zip_clean, az, aehd_dir)
                        az.unlink(missing_ok=True)
                    except InstallCancelledError:
                        raise
                    except Exception:
                        pass

            _track_emit("starting", "AVD profili oluşturuluyor...", 99.0)
            await asyncio.to_thread(self.ensure_avd_config, api_level, sysimg_dir, "host")
            shutil.rmtree(tmp_dir, ignore_errors=True)
            self._install_lock = False
            self.current_install_job_id = ""
            st = self.get_status()
            _track_emit("done", "Gerçek Android Motoru hazır!", 100.0)
            return st
        except Exception as exc:
            self.last_install_error = str(exc)
            self.install_progress = {"stage": "error", "message": str(exc), "percent": 0.0, "updated_at": time.time()}
            raise
        finally:
            self._install_lock = False
            self.current_install_job_id = ""
            self._active_extract_proc = None

    def install_aehd_driver(self) -> dict[str, Any]:
        if os.name != "nt":
            raise RuntimeError("AEHD yalnızca Windows içindir.")
        bat = self.sdk_root / "extras" / "google" / "Android_Emulator_Hypervisor_Driver" / "silent_install.bat"
        if not bat.is_file():
            raise RuntimeError("AEHD kurulum dosyası bulunamadı.")
        ps_cmd = f"Start-Process -FilePath '{str(bat)}' -WorkingDirectory '{str(bat.parent)}' -Verb RunAs -Wait"
        subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], timeout=60)
        return self.check_acceleration()

    def _vm_pids(self) -> list[int]:
        pids: list[int] = []
        for proc in (self.emu_proc, self.scrcpy_proc):
            if proc and proc.poll() is None:
                pids.append(proc.pid)
                if psutil is not None:
                    try:
                        for ch in psutil.Process(proc.pid).children(recursive=True):
                            if ch.is_running() and ch.pid not in pids:
                                pids.append(ch.pid)
                    except Exception:
                        pass
        if psutil is not None and not self.emu_proc:
            for p in psutil.process_iter(["pid", "name", "cmdline"]):
                try:
                    nm = (p.info.get("name") or "").lower()
                    cmd = " ".join(p.info.get("cmdline") or []).lower()
                    if ("qemu-system" in nm or "emulator" in nm) and (AVD_NAME in cmd or str(EMU_PORT) in cmd):
                        if p.info["pid"] not in pids:
                            pids.append(p.info["pid"])
                except Exception:
                    pass
        return pids

    def pause_vm(self) -> bool:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if adb and serial:
            try:
                subprocess.run([adb, "-s", serial, "emu", "avd", "pause"], capture_output=True, timeout=4, creationflags=_WIN_FLAGS)
            except Exception:
                pass
        if psutil is not None:
            for pid in self._vm_pids():
                try:
                    psutil.Process(pid).suspend()
                except Exception:
                    pass
        self.is_paused = True
        return True

    def resume_vm(self) -> bool:
        if psutil is not None:
            for pid in self._vm_pids():
                try:
                    psutil.Process(pid).resume()
                except Exception:
                    pass
        adb = self._get_adb()
        serial = self.get_running_serial()
        if adb and serial:
            try:
                subprocess.run([adb, "-s", serial, "emu", "avd", "resume"], capture_output=True, timeout=4, creationflags=_WIN_FLAGS)
            except Exception:
                pass
        self.is_paused = False
        return True

    def save_vm_snapshot(self, snap_id: str) -> bool:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return False
        try:
            r = subprocess.run([adb, "-s", serial, "emu", "avd", "snapshot", "save", snap_id], capture_output=True, text=True, timeout=25, creationflags=_WIN_FLAGS)
            return r.returncode == 0
        except Exception:
            return False

    def load_vm_snapshot(self, snap_id: str) -> bool:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return False
        self.resume_vm()
        try:
            r = subprocess.run([adb, "-s", serial, "emu", "avd", "snapshot", "load", snap_id], capture_output=True, text=True, timeout=25, creationflags=_WIN_FLAGS)
            return r.returncode == 0
        except Exception:
            return False

    def capture_screenshot(self) -> Optional[bytes]:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return None
        try:
            r = subprocess.run([adb, "-s", serial, "exec-out", "screencap", "-p"], capture_output=True, timeout=8, creationflags=_WIN_FLAGS)
            if r.returncode == 0 and r.stdout.startswith(b"\x89PNG"):
                return r.stdout
        except Exception:
            pass
        return None

    def send_keyevent(self, key: str) -> bool:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return False
        keymap = {
            "ArrowUp": "19", "up": "19", "ArrowDown": "20", "down": "20",
            "ArrowLeft": "21", "left": "21", "ArrowRight": "22", "right": "22",
            "Enter": "66", "start": "108", "Shift": "109", "select": "109",
            "z": "97", "b": "97", "x": "96", "a": "96", " ": "62", "y": "99",
            "Back": "4", "Escape": "4", "Home": "3", "Tab": "61", "a": "29", "b": "30", "w": "51", "s": "47", "d": "32",
        }
        kc = keymap.get(key) or keymap.get(key.lower())
        if not kc:
            return False
        try:
            subprocess.Popen([adb, "-s", serial, "shell", "input", "keyevent", kc], creationflags=_WIN_FLAGS)
            return True
        except Exception:
            return False

    def _get_wm_size(self, adb: str, serial: str) -> tuple[int, int]:
        now = time.monotonic()
        if (now - self._cached_wm_at) < 30.0 and self._cached_wm_size[0] > 0:
            return self._cached_wm_size
        try:
            r = subprocess.run([adb, "-s", serial, "shell", "wm", "size"], capture_output=True, text=True, timeout=2, creationflags=_WIN_FLAGS)
            m = re.search(r"(\d+)x(\d+)", r.stdout or "")
            if m:
                self._cached_wm_size = (int(m.group(1)), int(m.group(2)))
                self._cached_wm_at = now
        except Exception:
            pass
        return self._cached_wm_size

    def send_tap(self, rel_x: float, rel_y: float) -> bool:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return False
        try:
            w, h = self._get_wm_size(adb, serial)
            tx = max(0, min(w - 1, int(max(0.0, min(1.0, rel_x)) * w)))
            ty = max(0, min(h - 1, int(max(0.0, min(1.0, rel_y)) * h)))
            subprocess.Popen([adb, "-s", serial, "shell", "input", "tap", str(tx), str(ty)], creationflags=_WIN_FLAGS)
            return True
        except Exception:
            return False

    def send_swipe(self, x1: float, y1: float, x2: float, y2: float, duration_ms: int = 180) -> bool:
        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return False
        try:
            w, h = self._get_wm_size(adb, serial)
            px1 = max(0, min(w - 1, int(max(0.0, min(1.0, x1)) * w)))
            py1 = max(0, min(h - 1, int(max(0.0, min(1.0, y1)) * h)))
            px2 = max(0, min(w - 1, int(max(0.0, min(1.0, x2)) * w)))
            py2 = max(0, min(h - 1, int(max(0.0, min(1.0, y2)) * h)))
            dur = max(60, min(1500, int(duration_ms or 180)))
            subprocess.Popen([adb, "-s", serial, "shell", "input", "swipe", str(px1), str(py1), str(px2), str(py2), str(dur)], creationflags=_WIN_FLAGS)
            return True
        except Exception:
            return False


    def get_active_hwnds(self) -> list[int]:
        pids = set(self._vm_pids())
        if not pids or os.name != "nt":
            return []
        from sandbox_manager import _win32_window_titles
        wins = _win32_window_titles(pids)
        wins.sort(key=lambda item: (0 if "OmniBox Android" in item[1] else 1))
        return [h for h, _ in wins]

    def _stop_scrcpy(self) -> None:
        if self.scrcpy_proc and self.scrcpy_proc.poll() is None:
            try:
                self.scrcpy_proc.terminate()
                self.scrcpy_proc.wait(timeout=2)
            except Exception:
                try:
                    self.scrcpy_proc.kill()
                except Exception:
                    pass
        self.scrcpy_proc = None

    def stop_vm(self) -> bool:
        self.resume_vm()
        self._stop_scrcpy()
        adb = self._get_adb()
        serial = self.get_running_serial()
        if adb and serial:
            try:
                subprocess.run([adb, "-s", serial, "emu", "kill"], capture_output=True, timeout=8, creationflags=_WIN_FLAGS)
            except Exception:
                pass
        if self.emu_proc and self.emu_proc.poll() is None:
            try:
                self.emu_proc.wait(timeout=20)
            except Exception:
                try:
                    self.emu_proc.terminate()
                    self.emu_proc.wait(timeout=4)
                except Exception:
                    try:
                        self.emu_proc.kill()
                    except Exception:
                        pass
        self.emu_proc = None
        self.is_paused = False
        return True

    def stop_app(self, package_name: str = "") -> bool:
        self.resume_vm()
        self._stop_scrcpy()
        adb = self._get_adb()
        serial = self.get_running_serial()
        if adb and package_name and package_name != "Bilinmiyor" and serial:
            try:
                subprocess.run([adb, "-s", serial, "shell", "am", "force-stop", package_name], capture_output=True, timeout=5, creationflags=_WIN_FLAGS)
                return True
            except Exception:
                pass
        return False

    def get_logcat_tail(self, package_name: str = "", lines: int = 120) -> str:
        boot_log = self.sdk_root / "_emulator_boot.log"
        boot_txt = ""
        if boot_log.is_file():
            try:
                with boot_log.open("rb") as _bf: _bf.seek(max(0, boot_log.stat().st_size - 65536)); boot_txt = "\n".join(_bf.read().decode("utf-8", errors="replace").splitlines()[-30:])
            except Exception:
                pass

        adb = self._get_adb()
        serial = self.get_running_serial()
        if not adb or not serial:
            return boot_txt or "Emülatör henüz çalışmıyor."
        try:
            r = subprocess.run([adb, "-s", serial, "logcat", "-d", "-t", str(lines)], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=5, creationflags=_WIN_FLAGS)
            txt = r.stdout or ""
            if package_name and package_name != "Bilinmiyor":
                filtered = [ln for ln in txt.splitlines() if package_name in ln or "AndroidRuntime" in ln or "ActivityTaskManager" in ln or "OmniBox" in ln]
                if filtered:
                    return "\n".join(filtered[-lines:])
            return "\n".join(txt.splitlines()[-lines:]) or boot_txt
        except Exception as exc:
            return f"Logcat okunamadı: {exc}"

    def _scrcpy_flags(self, scrcpy_bin: str) -> set[str]:
        try:
            r = subprocess.run([scrcpy_bin, "--help"], capture_output=True, text=True, timeout=3, creationflags=_WIN_FLAGS)
            txt = (r.stdout or "") + "\n" + (r.stderr or "")
            return {f for f in ("--new-display", "--flex-display", "--no-vd-system-decorations", "--keep-active", "--start-app") if f in txt}
        except Exception:
            return set()

    def _clean_stale_avd_locks(self) -> None:
        avd_dir = self.avd_root / f"{AVD_NAME}.avd"
        if not avd_dir.is_dir():
            return
        for lk in avd_dir.glob("*.lock"):
            try:
                lk.unlink(missing_ok=True)
            except OSError:
                pass

    def launch_app_in_vm(
        self,
        apk_path: Path,
        bundle_dir: Path,
        package_name: str = "",
        app_label: str = "",
        gpu_mode: str = "host",
        resolution: str = "1280x720",
        emit_fn: Optional[Callable[[str, str, float], None]] = None,
    ) -> dict[str, Any]:
        def _emit(st: str, msg: str, pct: float) -> None:
            if emit_fn:
                emit_fn(st, msg, pct)

        sc = self._scan(force=True)
        best_img = self._resolve_best_sysimg(sc)
        adb = self._get_adb()
        emu = self._get_emulator()
        scrcpy = self._get_scrcpy()
        if not adb or not emu or not best_img:
            raise RuntimeError("Gerçek Android Motoru henüz kurulu değil.")

        accel = self.check_acceleration()
        if accel.get("checked") and not accel.get("ok"):
            if accel.get("bios_off"):
                raise RuntimeError("BIOS'ta Donanım Sanallaştırma (VT-x / SVM) kapalı görünüyor.")
            if accel.get("needs_whpx"):
                raise RuntimeError("Windows Hypervisor Platform'u etkinleştirin veya AEHD kurun.")
            if accel.get("needs_aehd"):
                raise RuntimeError("AEHD veya WHPX etkin değil.")

        api_level = best_img["api"] or "30"
        chosen_gpu = gpu_mode if gpu_mode in ("host", "angle_indirect", "swiftshader_indirect", "auto") else "host"
        sdk_base = self.ensure_avd_config(api_level, Path(best_img["path"]), chosen_gpu)
        env = self._sdk_env(active_sdk=sdk_base, avd_home=self.avd_root)

        serial = self.get_running_serial()
        if not serial:
            serial = EMU_SERIAL
            self._clean_stale_avd_locks()
            _emit("booting", f"Android {api_level} çekirdeği başlatılıyor...", 8.0)
            self.sdk_root.mkdir(parents=True, exist_ok=True)
            boot_log = self.sdk_root / "_emulator_boot.log"
            ram_mb, cores = self._auto_resources()
            snap_ok = (self.avd_root / f"{AVD_NAME}.avd" / "snapshots" / "default_boot" / "snapshot.pb").is_file()
            lfh = boot_log.open("w", encoding="utf-8", errors="replace")
            try:
                cmd_emu = [
                    emu, "-avd", AVD_NAME,
                    "-sysdir", str(best_img["path"]),
                    "-port", str(EMU_PORT),
                    "-no-window", "-no-boot-anim", "-no-audio", "-skip-adb-auth",
                    *([] if snap_ok else ["-no-snapshot-load"]),
                    "-gpu", chosen_gpu, "-feature", "-Vulkan",
                    "-memory", str(ram_mb), "-cores", str(cores),
                ]
                self.emu_proc = subprocess.Popen(
                    cmd_emu, env=env, stdin=subprocess.DEVNULL,
                    stdout=lfh, stderr=subprocess.STDOUT, creationflags=_WIN_FLAGS,
                )
            finally:
                try:
                    lfh.close()
                except Exception:
                    pass

            booted = False
            t0 = time.monotonic()
            for _ in range(450):
                if self.emu_proc.poll() is not None:
                    tail = boot_log.read_text(encoding="utf-8", errors="replace")[-1200:] if boot_log.is_file() else ""
                    raise RuntimeError(f"Android Emülatör başlatılamadı (çıkış {self.emu_proc.returncode}):\n{tail}")
                el = time.monotonic() - t0
                stage_lbl = "Çekirdek ve sanallaştırma başlatılıyor"
                try:
                    r_st = subprocess.run([adb, "-s", serial, "get-state"], env=env, capture_output=True, text=True, timeout=2, creationflags=_WIN_FLAGS)
                    if "device" in (r_st.stdout or ""):
                        stage_lbl = "Zygote & Android servisleri yükleniyor"
                        r_bc = subprocess.run([adb, "-s", serial, "shell", "getprop", "sys.boot_completed"], env=env, capture_output=True, text=True, timeout=2, creationflags=_WIN_FLAGS)
                        if (r_bc.stdout or "").strip() == "1":
                            stage_lbl = "PackageManager doğrulanıyor"
                            r_pm = subprocess.run([adb, "-s", serial, "shell", "pm", "path", "android"], env=env, capture_output=True, text=True, timeout=4, creationflags=_WIN_FLAGS)
                            if "package:" in (r_pm.stdout or ""):
                                booted = True
                                break
                except Exception:
                    pass
                _emit("booting", f"{stage_lbl}... ({int(el)}s)", min(62.0, 10.0 + el * 0.25))
                time.sleep(0.8)

            if not booted:
                self.stop_vm()
                tail = boot_log.read_text(encoding="utf-8", errors="replace")[-600:] if boot_log.is_file() else ""
                raise RuntimeError(f"Android Emülatör açılış zaman aşımına uğradı.\n{tail}")
            try:
                subprocess.Popen([adb, "-s", serial, "shell", "input", "keyevent", "82"], env=env, creationflags=_WIN_FLAGS)
            except Exception:
                pass

        _emit("installing", "Paket analiz ediliyor (Split APK & ABI)...", 66.0)
        meta = prepare_android_bundle(apk_path, bundle_dir)
        pkg = package_name if (package_name and package_name != "Bilinmiyor") else meta.get("package_name", "")
        install_apks, obb_files = _select_apks_for_device(apk_path, bundle_dir, adb, serial)

        _emit("installing", f"Kuruluyor ({len(install_apks)} APK)...", 74.0)
        if len(install_apks) > 1:
            ins_cmd = [adb, "-s", serial, "install-multiple", "-r", *(str(p.resolve()) for p in install_apks)]
        else:
            ins_cmd = [adb, "-s", serial, "install", "-r", str(install_apks[0].resolve())]

        ins = subprocess.run(ins_cmd, env=env, capture_output=True, text=True, timeout=240, creationflags=_WIN_FLAGS)
        if ins.returncode != 0 and "Can't find service: package" in ((ins.stdout or "") + (ins.stderr or "")):
            time.sleep(2.5)
            ins = subprocess.run(ins_cmd, env=env, capture_output=True, text=True, timeout=240, creationflags=_WIN_FLAGS)
        if ins.returncode != 0:
            raise RuntimeError(f"APK kurulumu başarısız:\n{ins.stdout}\n{ins.stderr}")

        if obb_files and pkg and pkg != "Bilinmiyor":
            _emit("installing", f"{len(obb_files)} OBB veri dosyası aktarılıyor...", 84.0)
            remote_obb_dir = f"/sdcard/Android/obb/{pkg}"
            subprocess.run([adb, "-s", serial, "shell", "mkdir", "-p", remote_obb_dir], env=env, capture_output=True, timeout=15, creationflags=_WIN_FLAGS)
            for obb in obb_files:
                subprocess.run([adb, "-s", serial, "push", str(obb.resolve()), f"{remote_obb_dir}/{obb.name}"], env=env, capture_output=True, timeout=240, creationflags=_WIN_FLAGS)

        _emit("launching", "Uygulama penceresi ve canlı ekran açılıyor...", 93.0)
        self._stop_scrcpy()
        title_str = f"OmniBox Android — {app_label or pkg or apk_path.name}"
        res_clean = resolution if re.match(r"^\d+x\d+$", resolution) else "1280x720"

        if scrcpy:
            flags = self._scrcpy_flags(scrcpy)
            sc_cmd = [scrcpy, "-s", serial, "--window-title", title_str]
            if "--new-display" in flags and "--start-app" in flags and pkg and pkg != "Bilinmiyor":
                sc_cmd.append(f"--new-display={res_clean}/160")
                if "--flex-display" in flags:
                    sc_cmd.append("--flex-display")
                if "--no-vd-system-decorations" in flags:
                    sc_cmd.append("--no-vd-system-decorations")
                if "--keep-active" in flags:
                    sc_cmd.append("--keep-active")
                sc_cmd.append(f"--start-app={pkg}")
                self.scrcpy_proc = subprocess.Popen(sc_cmd, env=env, creationflags=_WIN_FLAGS)
                time.sleep(1.2)
                if self.scrcpy_proc.poll() is not None and self.scrcpy_proc.returncode != 0:
                    if pkg and pkg != "Bilinmiyor":
                        subprocess.Popen([adb, "-s", serial, "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"], env=env, creationflags=_WIN_FLAGS)
                    self.scrcpy_proc = subprocess.Popen([scrcpy, "-s", serial, "--window-title", title_str], env=env, creationflags=_WIN_FLAGS)
            else:
                if pkg and pkg != "Bilinmiyor":
                    subprocess.Popen([adb, "-s", serial, "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"], env=env, creationflags=_WIN_FLAGS)
                self.scrcpy_proc = subprocess.Popen(sc_cmd, env=env, creationflags=_WIN_FLAGS)
        elif pkg and pkg != "Bilinmiyor":
            subprocess.Popen([adb, "-s", serial, "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"], env=env, creationflags=_WIN_FLAGS)

        self.is_paused = False
        _emit("done", f"Uygulama Android motorunda başlatıldı ({serial}).", 100.0)
        return {
            "launched": True,
            "serial": serial,
            "package_name": pkg,
            "splits": len(install_apks),
            "obbs": len(obb_files),
            "scrcpy": bool(scrcpy),
            "gpu_mode": chosen_gpu,
        }
