import argparse
import asyncio
import ctypes
import html as html_lib
import json
import logging
import mimetypes
import os
import re
import shutil
import socket
import sys
import threading
import time
import urllib.request
import uuid
import webbrowser
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional
from urllib.parse import quote

import httpx
import uvicorn
import websockets
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, Response, StreamingResponse
from pydantic import BaseModel

from inspector import (
    IO_CHUNK_SIZE,
    MAX_EXTRACTED_BYTES,
    InspectionResult,
    UnsafeArchiveError,
    find_7z_executable,
    inspect_extracted_dir,
    is_shared_user_folder,
    inspect_file_tree,
    resolve_windows_shortcut,
    retarget_inspection,
    safe_extract,
    unpack_exe_installer,
)
from itch_client import ItchClientError, inspect_game, resolve_download_url, validate_public_http_url
from sandbox_manager import SandboxManager, SandboxSession, _find_chromium_app_browser

mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("application/manifest+json", ".webmanifest")

BASE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
STATIC_DIR = BASE_DIR / "static"

from android_vm import AndroidVMManager, scan_host_environment

manager = SandboxManager()
android_vm = AndroidVMManager(manager.data_dir)
manager.android_vm = android_vm
from global_hotkeys import (
    GlobalHotkeyService,
    capture_hwnd_bmp,
    release_cursor_and_focus_omnibox,
    send_click_to_hwnd,
    send_mouse_to_hwnd,
    send_key_to_hwnd,
)


def _handle_global_hotkey(action: str) -> None:
    sid = manager.active_session_id
    try:
        if action == "livelog":
            is_open = manager.toggle_live_log_console()
            manager.pending_hotkey_events.append({"action": "livelog", "open": is_open, "ts": time.time()})
            return

        if action == "focus_omnibox":
            release_cursor_and_focus_omnibox()
            manager.pending_hotkey_events.append({"action": "focus_omnibox", "ts": time.time()})
            return

        if not sid:
            release_cursor_and_focus_omnibox()
            return

        sess = manager.get_session(sid)
        if action == "freeze":
            release_cursor_and_focus_omnibox()
            if sess and sess.is_frozen:
                manager.unfreeze_session(sid)
                manager.pending_hotkey_events.append({"action": "unfreeze", "session_id": sid, "ts": time.time()})
            else:
                manager.freeze_session(sid, "Acil Global Freeze")
                manager.pending_hotkey_events.append({"action": "freeze", "session_id": sid, "ts": time.time()})
        elif action == "snapshot":
            snap = manager.create_snapshot(sid, "Global Kısayol Kaydı", "manual")
            manager.pending_hotkey_events.append({"action": "snapshot", "session_id": sid, "label": snap.get("label"), "ts": time.time()})
        elif action == "panic_stop":
            release_cursor_and_focus_omnibox()
            if sess and sess.kind == "local-android":
                pkg = (sess.inspection.extra_meta or {}).get("package_name", "")
                android_vm.stop_app(pkg)
            else:
                manager.stop_local_app(sid)
            manager.pending_hotkey_events.append({"action": "panic_stop", "session_id": sid, "ts": time.time()})
        elif action in ("fullscreen", "vpad"):
            manager.pending_hotkey_events.append({"action": action, "session_id": sid, "ts": time.time()})
    except Exception as exc:
        manager.log_live(f"Global Hotkey ({action}) hatası: {exc}")
    finally:
        if len(manager.pending_hotkey_events) > 50:
            del manager.pending_hotkey_events[:-50]


global_hotkeys = GlobalHotkeyService(_handle_global_hotkey)
jobs: dict[str, dict] = {}

# Stream all backend & uvicorn logs silently into sessions/_live.log!
try:
    _fh = logging.FileHandler(manager.live_log_path, encoding="utf-8")
    _fh.setFormatter(logging.Formatter("[%(asctime)s] %(levelname)s %(name)s: %(message)s", "%H:%M:%S"))
    logging.getLogger().addHandler(_fh)
    logging.getLogger("uvicorn").addHandler(_fh)
    logging.getLogger("uvicorn.error").addHandler(_fh)
except Exception:
    pass


def _prune_old_jobs() -> None:
    now = time.monotonic()
    stale = [jid for jid, j in list(jobs.items()) if (now - j.get("created_at", now) > 600) and j.get("latest", {}).get("stage") in ("done", "error")]
    for jid in stale:
        jobs.pop(jid, None)
    if len(jobs) > 50:
        ordered = sorted(jobs.items(), key=lambda kv: kv[1].get("created_at", 0))
        for jid, _ in ordered[:-50]:
            jobs.pop(jid, None)


def _find_free_port(start_port: int = 8081) -> int:
    for port in range(start_port, start_port + 30):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return 0


def _serve_range_file(
    target: Path,
    request: Request,
    media_type: str = "application/octet-stream",
    extra_headers: Optional[dict[str, str]] = None,
) -> Response:
    file_size = target.stat().st_size
    headers = {
        "Accept-Ranges": "bytes",
        "Content-Length": str(file_size),
    }
    if extra_headers:
        headers.update(extra_headers)

    if request.method == "HEAD":
        return Response(status_code=200, media_type=media_type, headers=headers)

    range_hdr = request.headers.get("range")
    if range_hdr and range_hdr.startswith("bytes="):
        spec = range_hdr[6:].split(",")[0].strip()
        m = re.match(r"^(\d*)-(\d*)$", spec)
        if m:
            start_s, end_s = m.group(1), m.group(2)
            if start_s == "" and end_s != "":
                suffix_len = int(end_s)
                start = max(0, file_size - suffix_len)
                end = file_size - 1
            elif start_s != "":
                start = int(start_s)
                end = int(end_s) if end_s else file_size - 1
            else:
                start, end = 0, file_size - 1

            if start >= file_size or end < start:
                return Response(
                    status_code=416,
                    headers={"Content-Range": f"bytes */{file_size}", **(extra_headers or {})},
                )
            end = min(end, file_size - 1)
            chunk_len = end - start + 1
            headers["Content-Range"] = f"bytes {start}-{end}/{file_size}"
            headers["Content-Length"] = str(chunk_len)

            def _iter_slice():
                with target.open("rb") as f:
                    f.seek(start)
                    rem = chunk_len
                    while rem > 0:
                        data = f.read(min(65536, rem))
                        if not data:
                            break
                        rem -= len(data)
                        yield data

            return StreamingResponse(_iter_slice(), status_code=206, media_type=media_type, headers=headers)

    return FileResponse(target, media_type=media_type, headers=headers)


sandbox_web_app = FastAPI(title="OmniBox Isolated Web Origin")


@sandbox_web_app.api_route("/sandbox-web/{key_or_sid}/{file_path:path}", methods=["GET", "HEAD"])
async def isolated_serve_web_game(key_or_sid: str, file_path: str, request: Request, coop: int = 0):
    return await serve_web_game(key_or_sid, file_path, request, coop=coop)


@sandbox_web_app.get("/favicon.ico")
async def isolated_favicon():
    return await favicon()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await manager.cleanup_orphans()
    try:
        hk_cfg = manager.settings.get_hotkeys()
        global_hotkeys.update(bool(hk_cfg.get("enabled", True)), dict(hk_cfg.get("bindings") or {}))
    except Exception:
        global_hotkeys.start()
    manager.log_live("OmniBox Studio 1.0.3 sunucusu hazır (Global Kısayollar & Kalıcı Ayarlar Aktif).")

    sandbox_server = None
    sandbox_task = None
    sb_port = _find_free_port(int(os.environ.get("SANDBOX_WEB_PORT", "8081")))
    if sb_port:
        manager.sandbox_origin_port = sb_port
        cfg = uvicorn.Config(
            sandbox_web_app,
            host="127.0.0.1",
            port=sb_port,
            log_level="warning",
            access_log=False,
        )
        sandbox_server = uvicorn.Server(cfg)
        sandbox_server.install_signal_handlers = lambda: None
        sandbox_task = asyncio.create_task(sandbox_server.serve())

    async def _reaper_loop():
        while True:
            await asyncio.sleep(60)
            await manager.reap_expired()
            _prune_old_jobs()

    async def _watchdog_loop():
        while True:
            await asyncio.sleep(2.0)
            try:
                await manager.watchdog_tick()
            except Exception:
                pass

    reaper_task = asyncio.create_task(_reaper_loop())
    watchdog_task = asyncio.create_task(_watchdog_loop())
    try:
        yield
    finally:
        reaper_task.cancel()
        watchdog_task.cancel()
        if sandbox_server:
            sandbox_server.should_exit = True
        if sandbox_task:
            try:
                await asyncio.wait_for(sandbox_task, timeout=2.5)
            except Exception:
                sandbox_task.cancel()
        for sid in list(manager.sessions.keys()):
            manager.stop_local_app(sid)
            sess = manager.sessions.get(sid)
            if sess and sess.container_id:
                await manager._remove_container(sess.container_id)
        if manager.is_live_log_open():
            manager.toggle_live_log_console()
        global_hotkeys.stop()
        android_vm.stop_vm()


app = FastAPI(title="OmniBox Studio 1.0.3", lifespan=lifespan)


@app.exception_handler(Exception)
async def _api_unhandled_exception_handler(request: Request, exc: Exception):
    import traceback as _tb
    tb = _tb.format_exc()
    manager.log_live(f"SUNUCU HATASI {request.method} {request.url.path}: {type(exc).__name__}: {exc}")
    manager.diagnostics.record(
        "SERVER_500",
        f"Sunucu Hatası ({request.url.path}): {type(exc).__name__}",
        tb,
        severity="error",
        context={"path": str(request.url.path)},
    )
    if request.url.path.startswith("/api/"):
        return JSONResponse({"detail": f"Sunucu hatası: {type(exc).__name__}: {exc}"}, status_code=500)
    return Response(content=f"Sunucu Hatası: {exc}", status_code=500, media_type="text/plain; charset=utf-8")


class InspectRequest(BaseModel):
    url: str
    api_key: str = ""


class OpenWebAppRequest(BaseModel):
    url: str
    title: str = ""
    mode: str = "window"  # window | iframe


class LaunchRequest(BaseModel):
    url: str
    upload_id: str
    api_key: str = ""
    direct_url: str = ""
    filename: str = ""
    runtime_override: str = "auto"
    resolution: str = "1280x720"
    title: str = ""
    bypass_cache: bool = False


class AndroidLaunchRequest(BaseModel):
    backend: str = "auto"


class AndroidVmLaunchRequest(BaseModel):
    gpu_mode: str = "angle_indirect"
    resolution: str = "1280x720"


class RelaunchRequest(BaseModel):
    entrypoint: str
    runtime: str = "auto"
    resolution: str = "1280x720"


class RunLocalRequest(BaseModel):
    extra_args: str = ""
    isolate_appdata: bool = True
    hang_guard: bool = True


class LocalPathRequest(BaseModel):
    path: str
    runtime_override: str = "auto"
    resolution: str = "1280x720"


class SnapshotRequest(BaseModel):
    label: str = "Manuel Durum Kaydı"


class BrowseRequest(BaseModel):
    mode: str = "file"


class HotkeyConfigRequest(BaseModel):
    enabled: bool = True
    bindings: dict[str, str] = {}


class SessionInputRequest(BaseModel):
    kind: str = "key"  # key | tap | mouse | swipe
    key: str = ""
    down: bool = True
    action: str = "click"  # move | down | up | click | right_click | wheel
    button: str = "left"   # left | right | middle
    delta_y: float = 0.0
    rel_x: float = 0.5
    rel_y: float = 0.5
    rel_x2: float = 0.5
    rel_y2: float = 0.5
    duration_ms: int = 180


class SecurityScanRequest(BaseModel):
    session_id: str
    vt_api_key: str = ""
    mb_api_key: str = ""
    force_rescan: bool = False
    use_defender: bool = True


class DiagnosticEventRequest(BaseModel):
    category: str = "BROWSER_ERROR"
    title: str
    detail: str
    severity: str = "error"
    suggestion: str = ""
    context: dict = {}


class SecretKeysRequest(BaseModel):
    vt_api_key: Optional[str] = None
    mb_api_key: Optional[str] = None
    itch_api_key: Optional[str] = None


class SettingsPatchRequest(BaseModel):
    window: Optional[dict] = None
    launch_defaults: Optional[dict] = None
    session_defaults: Optional[dict] = None
    android_vm: Optional[dict] = None
    hotkeys: Optional[dict] = None
    ui_prefs: Optional[dict] = None


class UiPrefsRequest(BaseModel):
    controls: Optional[dict] = None
    local_storage: Optional[dict] = None


def _session_payload(sess: SandboxSession) -> dict:
    ins = sess.inspection
    snaps = manager.list_snapshots_by_key(sess.app_key)
    base = {
        "session_id": sess.session_id,
        "app_key": sess.app_key,
        "title": sess.title,
        "kind": sess.kind,
        "runtime": ins.runtime,
        "entrypoint": ins.entrypoint,
        "emulator_core": ins.emulator_core,
        "engine": ins.engine,
        "bios_path": ins.bios_path,
        "auto_coop": ins.auto_coop,
        "has_launcher": ins.has_launcher,
        "is_installer": ins.is_installer,
        "extra_meta": ins.extra_meta,
        "readme_text": ins.readme_text,
        "file_count": ins.file_count,
        "total_size_bytes": ins.total_size_bytes,
        "from_cache": sess.from_cache,
        "cache_key": sess.cache_key,
        "is_external_game_dir": sess.is_external_game_dir,
        "is_frozen": sess.is_frozen,
        "snapshot_count": len(snaps),
        "security_report": sess.security_report,
        "candidates": [c.__dict__ for c in ins.candidates],
        "warnings": ins.warnings,
        "docker_available": manager.docker_available,
        "sandbox_port": manager.sandbox_origin_port,
        "has_java": bool(shutil.which("javaw") or shutil.which("java")),
        "has_python": bool(shutil.which("python") or shutil.which("python3") or shutil.which("py")),
        "has_7z": bool(find_7z_executable()),
    }
    if sess.kind == "container":
        ws_path = quote(f"ws/vnc/{sess.session_id}", safe="/")
        base["vnc_url"] = (
            f"/sandbox-vnc/{sess.session_id}/vnc.html"
            f"?autoconnect=1&resize=scale&reconnect=1&path={ws_path}"
        )
        base["audio_ws_path"] = f"/ws/audio/{sess.session_id}"
    elif sess.kind == "local-android":
        base["embed_url"] = f"/sandbox-android/{sess.session_id}"
        base["local_warning"] = (
            "App-Local Android Çalıştırıcısı: Tam cihaz sanallaştırması olmadan uygulama yerelinde açılır "
            "(APK / XAPK / Split + OBB / WebView / Layout / DEX + ATL / WSA / ADB)."
        )
    elif sess.kind == "local-webapp":
        base["local_warning"] = (
            "Bu canl\u0131 web uygulamas\u0131 izole taray\u0131c\u0131 penceresinde (--app) ve kal\u0131c\u0131 profil klas\u00f6r\u00fcyle ba\u015flat\u0131l\u0131r. "
            "Freeze (Dondur) ve t\u00fcm a\u011fac\u0131 kapatma desteklenir."
        )
    elif sess.kind in ("local-windows", "local-java", "local-python"):
        desc = {
            "local-windows": "Bu uygulama \u0130zole Masa\u00fcst\u00fc Sandbox i\u00e7inde ba\u015flat\u0131l\u0131r. Ba\u015flat\u0131c\u0131 Alt S\u00fcre\u00e7 Takibi, Donma Korumas\u0131, Freeze ve Kal\u0131c\u0131 Kay\u0131t aktiftir.",
            "local-java": "Bu Java (.jar) uygulamas\u0131 Masa\u00fcst\u00fc JVM Sandbox i\u00e7inde y\u00fcksek performansla \u00e7al\u0131\u015f\u0131r (Freeze ve Kal\u0131c\u0131 Kay\u0131t aktif).",
            "local-python": "Bu Python uygulamas\u0131 Yerel Python Sandbox i\u00e7inde \u00e7al\u0131\u015f\u0131r (Freeze ve Kal\u0131c\u0131 Kay\u0131t aktif).",
        }
        base["local_warning"] = desc.get(sess.kind, "")
    elif ins.runtime == "web-html":
        if ins.extra_meta.get("iframe_embed"):
            base["embed_url"] = ins.extra_meta.get("webapp_url") or ins.entrypoint
            base["coop_url"] = base["embed_url"]
        else:
            entry = quote(ins.entrypoint, safe="/")
            web_id = quote(sess.app_key or sess.session_id, safe="")
            rel_embed = f"/sandbox-web/{web_id}/{entry}"
            coop_q = "?coop=1" if ins.auto_coop else ""
            base["embed_path"] = rel_embed
            if manager.sandbox_origin_port:
                base["embed_url"] = f"http://127.0.0.1:{manager.sandbox_origin_port}{rel_embed}{coop_q}"
                base["coop_url"] = f"http://127.0.0.1:{manager.sandbox_origin_port}{rel_embed}?coop=1"
            else:
                base["embed_url"] = f"{rel_embed}{coop_q}"
                base["coop_url"] = f"{rel_embed}?coop=1"
    else:
        base["embed_url"] = f"/sandbox-player/{sess.session_id}"
    return base


def _emit_job(job_id: str, payload: dict) -> None:
    job = jobs.get(job_id)
    if not job:
        return
    job["latest"] = payload
    job["seq"] += 1


_PERSIST_BRIDGE_TMPL = '<script id="omnibox_persist_bridge">\n(function() {\n  try {\n    var BOOT = __BOOT_JSON__;\n    window.__OMNIBOX_SAVED_SETTINGS__ = BOOT.settings || {};\n    window.__OMNIBOX_SECRET_STATUS__ = BOOT.secrets || {};\n\n    function isSecretLsKey(k) {\n      return /vt_?api|virustotal|mb_?api|malware.?bazaar|itch_?api/i.test(String(k || ""));\n    }\n\n    var migrated = {};\n    var needMigrate = false;\n    try {\n      var lsKeys = [];\n      for (var i = 0; i < localStorage.length; i++) lsKeys.push(localStorage.key(i));\n      lsKeys.forEach(function(k) {\n        if (!k) return;\n        if (isSecretLsKey(k)) {\n          var v = (localStorage.getItem(k) || "").trim();\n          if (v && v.indexOf("••••") === -1) {\n            if (/vt|virustotal/i.test(k)) { migrated.vt_api_key = v; needMigrate = true; }\n            else if (/mb|bazaar/i.test(k)) { migrated.mb_api_key = v; needMigrate = true; }\n            else if (/itch/i.test(k)) { migrated.itch_api_key = v; needMigrate = true; }\n          }\n          localStorage.removeItem(k);\n        }\n      });\n      if (needMigrate) {\n        fetch("/api/security/keys", {\n          method: "POST",\n          headers: {"Content-Type": "application/json"},\n          body: JSON.stringify(migrated)\n        }).then(function(r) { return r.json(); }).then(function(st) {\n          window.__OMNIBOX_SECRET_STATUS__ = st;\n        }).catch(function() {});\n      }\n\n      var lsBackup = (BOOT.settings && BOOT.settings.ui_prefs && BOOT.settings.ui_prefs.local_storage) || {};\n      Object.keys(lsBackup).forEach(function(k) {\n        if (!isSecretLsKey(k) && localStorage.getItem(k) === null && lsBackup[k] !== undefined && lsBackup[k] !== null) {\n          localStorage.setItem(k, String(lsBackup[k]));\n        }\n      });\n    } catch (e) {}\n\n    var lsTimer = null;\n    function syncLsToServer() {\n      clearTimeout(lsTimer);\n      lsTimer = setTimeout(function() {\n        try {\n          var snap = {};\n          for (var i = 0; i < localStorage.length; i++) {\n            var k = localStorage.key(i);\n            if (!k || isSecretLsKey(k)) continue;\n            var val = localStorage.getItem(k);\n            if (val !== null && val.length <= 32768) snap[k] = val;\n          }\n          fetch("/api/settings/ui", {\n            method: "POST",\n            headers: {"Content-Type": "application/json"},\n            body: JSON.stringify({ local_storage: snap })\n          }).catch(function() {});\n        } catch (e) {}\n      }, 450);\n    }\n\n    try {\n      var origSet = Storage.prototype.setItem;\n      var origRemove = Storage.prototype.removeItem;\n      Storage.prototype.setItem = function(k, v) {\n        if (this === window.localStorage && isSecretLsKey(k)) {\n          var s = String(v || "").trim();\n          if (s && s.indexOf("••••") === -1) {\n            var p = {};\n            if (/vt|virustotal/i.test(k)) p.vt_api_key = s;\n            else if (/mb|bazaar/i.test(k)) p.mb_api_key = s;\n            else if (/itch/i.test(k)) p.itch_api_key = s;\n            fetch("/api/security/keys", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(p) }).catch(function(){});\n          }\n          return;\n        }\n        origSet.apply(this, arguments);\n        if (this === window.localStorage) syncLsToServer();\n      };\n      Storage.prototype.removeItem = function(k) {\n        origRemove.apply(this, arguments);\n        if (this === window.localStorage && !isSecretLsKey(k)) syncLsToServer();\n      };\n    } catch (e) {}\n\n    function classifySecretInput(el) {\n      var lbl = "";\n      try {\n        if (el.id) {\n          var lEl = document.querySelector(\'label[for="\' + el.id + \'"]\');\n          if (lEl) lbl = lEl.textContent || "";\n        }\n        if (!lbl && el.previousElementSibling) lbl = el.previousElementSibling.textContent || "";\n      } catch (e) {}\n      var sig = ((el.id || "") + " " + (el.name || "") + " " + (el.placeholder || "") + " " + (el.getAttribute("aria-label") || "") + " " + lbl).toLowerCase();\n      if (/virustotal|vt_?api|vt_?key/.test(sig)) return "vt_api_key";\n      if (/malware.?bazaar|mb_?api|mb_?key/.test(sig)) return "mb_api_key";\n      if (/itch_?api|itch_?key/.test(sig)) return "itch_api_key";\n      return "";\n    }\n\n    function shouldPersistControl(el) {\n      if (!el || !el.id) return false;\n      if (classifySecretInput(el)) return false;\n      var idLow = el.id.toLowerCase();\n      if (/url|path|search|filter|upload.?sel|entry.?sel|cand.?sel|file.?in|snap.?lab|title|prompt|logcat/.test(idLow)) return false;\n      var tag = el.tagName;\n      if (el.type === "checkbox" || el.type === "radio") return true;\n      if (tag === "SELECT") return true;\n      if (tag === "INPUT" && /arg|hotkey|key|ram|java|core|res|gpu|scale|mode|lang|backend/.test(idLow)) return true;\n      return false;\n    }\n\n    function applySecretPlaceholders(sec) {\n      if (!sec) return;\n      document.querySelectorAll("input").forEach(function(el) {\n        var kind = classifySecretInput(el);\n        if (!kind) return;\n        if (kind === "vt_api_key" && sec.has_vt_key) {\n          el.placeholder = "🔐 Şifreli kayıtlı (" + sec.vt_masked + ") — otomatik aktif";\n        } else if (kind === "mb_api_key" && sec.has_mb_key) {\n          el.placeholder = "🔐 Şifreli kayıtlı (" + sec.mb_masked + ") — otomatik aktif";\n        } else if (kind === "itch_api_key" && sec.has_itch_key) {\n          el.placeholder = "🔐 Şifreli kayıtlı (" + sec.itch_masked + ") — otomatik aktif";\n        }\n      });\n    }\n\n    function showLimitToast(warnings, limits) {\n      if (!warnings || !warnings.length) return;\n      var box = document.getElementById("omniLimitToast");\n      if (!box) {\n        box = document.createElement("div");\n        box.id = "omniLimitToast";\n        Object.assign(box.style, {\n          position: "fixed", right: "16px", bottom: "16px", zIndex: "99999",\n          maxWidth: "410px", background: "rgba(18, 22, 37, 0.96)", color: "#fde68a",\n          border: "1px solid rgba(245, 158, 11, 0.55)", borderRadius: "12px",\n          padding: "11px 14px", fontSize: "12.5px", lineHeight: "1.45",\n          boxShadow: "0 12px 32px rgba(0,0,0,0.55)", fontFamily: "system-ui, sans-serif"\n        });\n        document.body.appendChild(box);\n      }\n      var qInfo = "";\n      try {\n        var vt = limits && limits.virustotal;\n        if (vt && vt.quota && vt.quota.daily) {\n          qInfo += "<div style=\'margin-top:4px;color:#94a3b8;font-size:11.5px\'>VirusTotal Kota: Günlük " + vt.quota.daily.used + "/" + vt.quota.daily.allowed + " • Dakikalık " + (vt.local_minute_used || 0) + "/" + (vt.local_minute_limit || "∞") + "</div>";\n        }\n      } catch (e) {}\n      box.innerHTML = "<div style=\'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;\'><strong>⚠ API Limit / Yetki Uyarısı</strong><button id=\'omniToastClose\' style=\'background:none;border:0;color:#cbd5e1;cursor:pointer;font-size:15px;\'>✕</button></div><div>" + warnings.map(function(w){ return String(w).replace(/</g,"&lt;"); }).join("<br>") + "</div>" + qInfo;\n      box.style.display = "block";\n      document.getElementById("omniToastClose").onclick = function() { box.style.display = "none"; };\n      clearTimeout(box._t);\n      box._t = setTimeout(function() { box.style.display = "none"; }, 11000);\n    }\n\n    try {\n      var origFetch = window.fetch;\n      window.fetch = function(input, init) {\n        var p = origFetch.apply(this, arguments);\n        try {\n          var urlStr = typeof input === "string" ? input : (input && input.url) || "";\n          if (urlStr.indexOf("/api/security/scan") !== -1 || urlStr.indexOf("/api/security/upload-vt") !== -1) {\n            p.then(function(res) {\n              if (res && res.clone) {\n                res.clone().json().then(function(data) {\n                  if (data && data.secret_status) {\n                    window.__OMNIBOX_SECRET_STATUS__ = data.secret_status;\n                    applySecretPlaceholders(data.secret_status);\n                  }\n                  if (data && data.rate_limit_warnings && data.rate_limit_warnings.length) {\n                    showLimitToast(data.rate_limit_warnings, data.limits);\n                  }\n                }).catch(function(){});\n              }\n            }).catch(function(){});\n          }\n        } catch (e) {}\n        return p;\n      };\n    } catch (e) {}\n\n    window.addEventListener("DOMContentLoaded", function() {\n      setTimeout(function() {\n        try {\n          applySecretPlaceholders(window.__OMNIBOX_SECRET_STATUS__);\n          var ctrlSaved = (BOOT.settings && BOOT.settings.ui_prefs && BOOT.settings.ui_prefs.controls) || {};\n          Object.keys(ctrlSaved).forEach(function(id) {\n            var el = document.getElementById(id);\n            if (!el || !shouldPersistControl(el)) return;\n            var val = ctrlSaved[id];\n            if (el.type === "checkbox") {\n              if (el.checked !== Boolean(val)) {\n                el.checked = Boolean(val);\n                el.dispatchEvent(new Event("change", { bubbles: true }));\n              }\n            } else if (el.tagName === "SELECT") {\n              var hasOpt = Array.prototype.some.call(el.options, function(o) { return o.value === String(val); });\n              if (hasOpt && el.value !== String(val)) {\n                el.value = String(val);\n                el.dispatchEvent(new Event("change", { bubbles: true }));\n              }\n            } else if (el.value !== String(val)) {\n              el.value = String(val);\n              el.dispatchEvent(new Event("change", { bubbles: true }));\n            }\n          });\n\n          var ctrlTimer = null;\n          var ctrlCache = Object.assign({}, ctrlSaved);\n          document.addEventListener("change", function(ev) {\n            var el = ev.target;\n            if (!el) return;\n            var sk = classifySecretInput(el);\n            if (sk) {\n              var v = (el.value || "").trim();\n              if (v && v.indexOf("••••") === -1) {\n                var payload = {};\n                payload[sk] = v;\n                fetch("/api/security/keys", {\n                  method: "POST",\n                  headers: {"Content-Type": "application/json"},\n                  body: JSON.stringify(payload)\n                }).then(function(r) { return r.json(); }).then(function(st) {\n                  window.__OMNIBOX_SECRET_STATUS__ = st;\n                  applySecretPlaceholders(st);\n                }).catch(function(){});\n              }\n              return;\n            }\n            if (!shouldPersistControl(el)) return;\n            ctrlCache[el.id] = el.type === "checkbox" ? Boolean(el.checked) : el.value;\n            clearTimeout(ctrlTimer);\n            ctrlTimer = setTimeout(function() {\n              fetch("/api/settings/ui", {\n                method: "POST",\n                headers: {"Content-Type": "application/json"},\n                body: JSON.stringify({ controls: ctrlCache })\n              }).catch(function(){});\n            }, 300);\n          }, true);\n        } catch (e) {}\n      }, 80);\n    });\n  } catch (e) {}\n})();\n</script>'

def _resolve_and_save_secret(key_name: str, provided_val: str, env_name: str = "") -> str:
    raw = (provided_val or "").strip()
    if raw and "••••" not in raw and raw != "__SAVED__":
        manager.secrets.set_keys({key_name: raw})
        return raw
    saved = manager.secrets.get_key(key_name)
    if saved:
        return saved
    if env_name:
        return os.environ.get(env_name, "").strip()
    return ""


def _build_persist_bridge_html() -> str:
    head_payload = json.dumps({
        "settings": manager.settings.get_all(),
        "secrets": manager.secrets.status(),
    }, ensure_ascii=False).replace("</", "<\\/")
    return _PERSIST_BRIDGE_TMPL.replace("__BOOT_JSON__", head_payload)


async def _run_launch_pipeline(req: LaunchRequest, job_id: Optional[str] = None) -> dict:
    api_key = _resolve_and_save_secret("itch_api_key", req.api_key, "ITCH_API_KEY")
    manager.settings.update({"launch_defaults": {"runtime_override": req.runtime_override, "resolution": req.resolution}})
    sid, sdir, gdir = manager.new_session_paths()
    cache_key = manager.make_cache_key(req.url, req.upload_id)

    def _emit(stage: str, message: str, percent: float = 0.0, **extra):
        if job_id:
            _emit_job(
                job_id,
                {"stage": stage, "message": message, "percent": round(percent, 1), **extra},
            )

    try:
        if not req.bypass_cache and manager.has_cache(cache_key):
            _emit("cache_hit", "Önbellekten anında yükleniyor (hardlink)...", 85.0)
            cached_meta = await asyncio.to_thread(manager.load_from_cache, cache_key, gdir)
            title = req.title.strip() or (cached_meta or {}).get("title") or cache_key
            inspection = await asyncio.to_thread(
                inspect_extracted_dir, gdir, title, req.runtime_override
            )
            sess = await manager.start_session(
                sid, title, sdir, gdir, inspection,
                resolution=req.resolution, cache_key=cache_key, from_cache=True,
            )
            payload = _session_payload(sess)
            _emit("done", "Önbellekten hazırlandı!", 100.0, session=payload)
            return payload

        _emit("resolving", "İndirme bağlantısı çözülüyor...", 5.0)
        dl_url, headers, cookies = await resolve_download_url(
            req.url, req.upload_id, api_key=api_key, direct_url=req.direct_url
        )
        dl_url = validate_public_http_url(dl_url)
        archive_path = sdir / "download.bin"

        from apk_sites import _parse_cd_filename, download_binary_via_curl_sync
        orig_filename = ""
        used_curl = False
        try:
            async with httpx.AsyncClient(
                headers=headers, cookies=cookies, follow_redirects=True, timeout=600.0
            ) as client:
                async with client.stream("GET", dl_url) as resp:
                    ct_dl = (resp.headers.get("content-type") or "").lower()
                    if resp.status_code in (403, 429, 503) or (resp.status_code == 200 and "text/html" in ct_dl):
                        _emit("downloading", "Alternatif TLS indirme motoru (curl) deneniyor...", 18.0)
                        ok_curl = await asyncio.to_thread(
                            download_binary_via_curl_sync, dl_url, archive_path, headers, validate_public_http_url
                        )
                        if not ok_curl:
                            raise ItchClientError(
                                f"Dosya indirilemedi (HTTP {resp.status_code}). Site koruması (Cloudflare) engelliyor olabilir; "
                                "dosyayı tarayıcıdan indirip 'Bilgisayardan Aç' sekmesine bırakabilirsiniz."
                            )
                        used_curl = True
                        orig_filename = req.filename.strip() or Path(str(resp.url.path)).name or "app.apk"
                    elif resp.status_code != 200:
                        raise ItchClientError(f"Dosya indirilemedi (HTTP {resp.status_code}).")
                    else:
                        cd = resp.headers.get("content-disposition", "")
                        orig_filename = _parse_cd_filename(cd)
                        if not orig_filename:
                            orig_filename = Path(str(resp.url.path)).name or req.filename.strip() or "app.zip"
                        valid_exts = (
                            ".apk", ".xapk", ".apkm", ".apks", ".aab", ".zip", ".7z", ".rar",
                            ".tar", ".gz", ".xz", ".tgz", ".whl", ".exe", ".msi", ".iso",
                            ".img", ".pdf", ".mp4", ".webm", ".mp3", ".py", ".jar", ".swf", ".love",
                        )
                        if req.filename.strip() and not orig_filename.lower().endswith(valid_exts):
                            orig_filename = req.filename.strip()

                        total_len_hdr = resp.headers.get("content-length")
                        expected_bytes = int(total_len_hdr) if (total_len_hdr and total_len_hdr.isdigit()) else 0
                        downloaded = 0
                        t_start = time.monotonic()
                        last_emit_t = t_start

                        with archive_path.open("wb") as out:
                            async for chunk in resp.aiter_bytes(chunk_size=65536):
                                downloaded += len(chunk)
                                if downloaded > MAX_EXTRACTED_BYTES:
                                    raise UnsafeArchiveError("İndirilen dosya maksimum 2 GB sınırını aşıyor.")
                                out.write(chunk)

                                now = time.monotonic()
                                if now - last_emit_t >= 0.06:
                                    elapsed = max(now - t_start, 0.05)
                                    speed_mbps = (downloaded / (1024 * 1024)) / elapsed
                                    pct = (downloaded / expected_bytes * 65.0) if expected_bytes else 25.0
                                    eta = (
                                        ((expected_bytes - downloaded) / (downloaded / elapsed))
                                        if (expected_bytes and downloaded > 0)
                                        else None
                                    )
                                    _emit(
                                        "downloading",
                                        f"İndiriliyor: {downloaded / (1024*1024):.2f}"
                                        + (f" / {expected_bytes / (1024*1024):.2f} MB" if expected_bytes else " MB"),
                                        min(pct, 68.0),
                                        downloaded_bytes=downloaded,
                                        total_bytes=expected_bytes,
                                        speed_mbps=round(speed_mbps, 2),
                                        eta_sec=round(eta, 1) if eta is not None else None,
                                    )
                                    last_emit_t = now
        except httpx.HTTPError as net_exc:
            if not used_curl:
                _emit("downloading", "Alternatif TLS indirme motoru (curl) deneniyor...", 18.0)
                ok_curl = await asyncio.to_thread(
                    download_binary_via_curl_sync, dl_url, archive_path, headers, validate_public_http_url
                )
                if not ok_curl:
                    raise ItchClientError(f"İndirme bağlantı hatası: {net_exc}") from net_exc
                orig_filename = req.filename.strip() or Path(dl_url).name or "app.apk"

        _emit("extracting", "Güvenlik taramasıyla çıkarılıyor...", 72.0)
        loop = asyncio.get_running_loop()

        def _extract_progress(done_items: int, total_items: int, bytes_done: int):
            pct = 72.0 + (done_items / max(total_items, 1)) * 18.0
            loop.call_soon_threadsafe(
                _emit,
                "extracting",
                f"Çıkarılıyor: {done_items}/{total_items} dosya ({bytes_done / (1024*1024):.1f} MB)",
                min(pct, 90.0),
            )

        await asyncio.to_thread(safe_extract, archive_path, gdir, orig_filename, _extract_progress)
        archive_path.unlink(missing_ok=True)

        _emit("inspecting", "Uygulama motoru ve çalıştırılabilir dosya algılanıyor...", 93.0)
        title = req.title.strip() or orig_filename
        inspection = await asyncio.to_thread(
            inspect_extracted_dir, gdir, title, req.runtime_override
        )

        await asyncio.to_thread(
            manager.save_to_cache,
            cache_key,
            gdir,
            {
                "title": title,
                "url": req.url,
                "upload_id": req.upload_id,
                "engine": inspection.engine,
                "runtime": inspection.runtime,
                "total_size_bytes": inspection.total_size_bytes,
                "created_at": time.time(),
                "last_used": time.time(),
            },
        )

        _emit("starting", "Oturum başlatılıyor...", 97.0)
        sess = await manager.start_session(
            sid, title, sdir, gdir, inspection,
            resolution=req.resolution, cache_key=cache_key, from_cache=False,
        )
        payload = _session_payload(sess)
        _emit("done", "Hazır!", 100.0, session=payload)
        return payload
    except Exception as exc:
        manager.log_live(f"HATA (_run_launch_pipeline): {exc}")
        manager.diagnostics.record(
            "RUNTIME_ERROR",
            f"Başlatma Hatası: {req.title or req.url}",
            str(exc),
            severity="error",
            context={"url": req.url, "upload_id": req.upload_id, "runtime_override": req.runtime_override},
        )
        shutil.rmtree(sdir, ignore_errors=True)
        _emit("error", str(exc), 0.0, error=str(exc))
        raise


@app.get("/favicon.ico")
async def favicon():
    ico = STATIC_DIR / "logo.ico"
    if ico.is_file():
        return FileResponse(ico, media_type="image/x-icon")
    svg = STATIC_DIR / "logo.svg"
    if svg.is_file():
        return FileResponse(svg, media_type="image/svg+xml")
    raise HTTPException(status_code=404)


@app.get("/static/{file_path:path}")
async def serve_static_asset(file_path: str):
    root = STATIC_DIR.resolve()
    target = (root / file_path).resolve()
    if target != root and root not in target.parents:
        raise HTTPException(status_code=403, detail="Erişim engellendi.")
    if not target.is_file():
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")
    mime, _ = mimetypes.guess_type(str(target))
    return FileResponse(target, media_type=mime or "application/octet-stream")


VENDOR_SOURCES = {
    "lovejs": "https://cdn.jsdelivr.net/gh/2dengine/love.js@main/",
    "v86": "https://cdn.jsdelivr.net/npm/v86@latest/",
}


@app.api_route("/vendor/{engine}/{file_path:path}", methods=["GET", "HEAD"])
async def serve_vendor_proxy(engine: str, file_path: str, request: Request):
    if engine not in VENDOR_SOURCES:
        raise HTTPException(status_code=404, detail="Bilinmeyen motor paketi.")
    clean_rel = file_path.lstrip("/")
    if not clean_rel or ".." in clean_rel.split("/"):
        raise HTTPException(status_code=403, detail="Geçersiz yol.")

    cache_root = (manager.vendor_dir / engine).resolve()
    cache_root.mkdir(parents=True, exist_ok=True)
    cached_file = (cache_root / clean_rel).resolve()
    if cached_file != cache_root and cache_root not in cached_file.parents:
        raise HTTPException(status_code=403, detail="Erişim engellendi.")

    if not cached_file.is_file():
        remote_url = VENDOR_SOURCES[engine] + clean_rel
        async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
            async with client.stream("GET", remote_url) as resp:
                if resp.status_code != 200:
                    raise HTTPException(status_code=resp.status_code, detail="Uzak kaynak indirilemedi.")
                cached_file.parent.mkdir(parents=True, exist_ok=True)
                with cached_file.open("wb") as vf:
                    async for ch in resp.aiter_bytes(chunk_size=65536):
                        vf.write(ch)

    mime, _ = mimetypes.guess_type(str(cached_file))
    return _serve_range_file(
        cached_file,
        request,
        media_type=mime or "application/octet-stream",
        extra_headers={
            "Cross-Origin-Resource-Policy": "cross-origin",
            "Cache-Control": "public, max-age=86400",
        },
    )


@app.get("/", response_class=HTMLResponse)
async def index():
    idx_path = STATIC_DIR / "index.html"
    if not idx_path.is_file():
        raise HTTPException(status_code=404, detail="index.html bulunamadı.")
    html_text = idx_path.read_text(encoding="utf-8", errors="replace")
    if "omnibox_persist_bridge" not in html_text:
        bridge = _build_persist_bridge_html()
        if "</head>" in html_text:
            html_text = html_text.replace("</head>", bridge + "\n</head>", 1)
        elif "<body" in html_text:
            html_text = bridge + "\n" + html_text
        else:
            html_text = html_text + "\n" + bridge
    return HTMLResponse(html_text)



@app.get("/api/android/tools")
async def api_android_tools():
    from android_bridge import detect_android_tools
    return JSONResponse(await asyncio.to_thread(detect_android_tools))


@app.get("/sandbox-android/{session_id}", response_class=HTMLResponse)
async def serve_android_player(session_id: str):
    from android_bridge import detect_android_tools, prepare_android_bundle
    from android_runtime import render_android_player_html
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(session_id)
    bundle_dir = sess.session_dir / "_android_bundle"
    meta = dict(sess.inspection.extra_meta or {})
    if target:
        meta = await asyncio.to_thread(prepare_android_bundle, target, bundle_dir)
    tools = await asyncio.to_thread(detect_android_tools)
    vm_st = await asyncio.to_thread(android_vm.get_status)
    vm_cfg = manager.settings.get_android_vm()
    html_doc = await asyncio.to_thread(render_android_player_html, session_id, sess.title, meta, bundle_dir, tools, vm_st, vm_cfg)
    return HTMLResponse(html_doc)


@app.get("/api/session/{session_id}/android-meta")
async def api_android_meta(session_id: str):
    from android_bridge import prepare_android_bundle
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(session_id)
    bundle_dir = sess.session_dir / "_android_bundle"
    meta = dict(sess.inspection.extra_meta or {})
    if target:
        meta = await asyncio.to_thread(prepare_android_bundle, target, bundle_dir)
    return JSONResponse(meta)


@app.post("/api/session/{session_id}/android-launch")
async def api_android_launch(session_id: str, req: Optional[AndroidLaunchRequest] = None):
    from android_bridge import launch_android_backend
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(session_id)
    if not target:
        raise HTTPException(status_code=404, detail="APK / XAPK dosyası bulunamadı.")
    pkg = (sess.inspection.extra_meta or {}).get("package_name", "")
    bundle_dir = sess.session_dir / "_android_bundle"
    backend = req.backend if req else "auto"
    try:
        res = await asyncio.to_thread(launch_android_backend, target, pkg, bundle_dir, backend)
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

@app.get("/api/android/vm/status")
async def api_android_vm_status():
    return JSONResponse(await asyncio.to_thread(android_vm.get_status))


@app.post("/api/android/vm/install")
async def api_android_vm_install():
    if android_vm._install_lock and android_vm.current_install_job_id and android_vm.current_install_job_id in jobs:
        return {"job_id": android_vm.current_install_job_id}
    job_id = uuid.uuid4().hex[:12]
    android_vm.current_install_job_id = job_id
    jobs[job_id] = {
        "seq": 0,
        "created_at": time.monotonic(),
        "latest": {"stage": "queued", "message": "Android Motoru kurulumu başlatılıyor...", "percent": 1.0},
    }
    loop = asyncio.get_running_loop()

    def _emit(stage: str, message: str, percent: float):
        loop.call_soon_threadsafe(
            _emit_job,
            job_id,
            {"stage": stage, "message": message, "percent": round(percent, 1)},
        )

    async def _bg():
        try:
            await android_vm.install_runtime(_emit)
        except Exception as exc:
            _emit_job(job_id, {"stage": "error", "message": str(exc), "error": str(exc), "percent": 0.0})

    asyncio.create_task(_bg())
    return {"job_id": job_id}


@app.post("/api/android/vm/install/cancel")
async def api_android_vm_install_cancel():
    jid = android_vm.current_install_job_id
    res = await asyncio.to_thread(android_vm.cancel_install)
    if jid and jid in jobs:
        _emit_job(jid, {"stage": "error", "message": "Kurulum kullanıcı tarafından iptal edildi.", "error": "Kurulum iptal edildi.", "percent": 0.0})
    return JSONResponse(res)


@app.post("/api/android/vm/install-aehd")
async def api_android_vm_install_aehd():
    try:
        return JSONResponse(await asyncio.to_thread(android_vm.install_aehd_driver))
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/android/vm/stop")
async def api_android_vm_stop():
    ok = await asyncio.to_thread(android_vm.stop_vm)
    return {"stopped": ok}


@app.post("/api/session/{session_id}/vm-launch")
async def api_android_vm_launch(session_id: str, req: Optional[AndroidVmLaunchRequest] = None):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(session_id)
    if not target:
        raise HTTPException(status_code=404, detail="APK / XAPK dosyası bulunamadı.")

    r = req or AndroidVmLaunchRequest()
    manager.settings.update({"android_vm": {"gpu_mode": r.gpu_mode, "resolution": r.resolution}})
    job_id = uuid.uuid4().hex[:12]
    jobs[job_id] = {
        "seq": 0,
        "created_at": time.monotonic(),
        "latest": {"stage": "queued", "message": "Gerçek Android Motoru hazırlanıyor...", "percent": 2.0},
    }
    pkg = (sess.inspection.extra_meta or {}).get("package_name", "")
    bundle_dir = sess.session_dir / "_android_bundle"
    loop = asyncio.get_running_loop()

    def _emit(stage: str, message: str, percent: float):
        loop.call_soon_threadsafe(
            _emit_job,
            job_id,
            {"stage": stage, "message": message, "percent": round(percent, 1)},
        )

    async def _bg():
        try:
            res = await asyncio.to_thread(
                android_vm.launch_app_in_vm,
                target,
                bundle_dir,
                pkg,
                sess.title,
                r.gpu_mode,
                r.resolution,
                _emit,
            )
            _emit_job(job_id, {"stage": "done", "message": "Uygulama penceresi açıldı!", "percent": 100.0, "result": res})
        except Exception as exc:
            manager.log_live(f"HATA (vm-launch): {exc}")
            _emit_job(job_id, {"stage": "error", "message": str(exc), "error": str(exc), "percent": 0.0})

    asyncio.create_task(_bg())
    return {"job_id": job_id}


@app.post("/api/session/{session_id}/vm-stop-app")
async def api_android_vm_stop_app(session_id: str):
    sess = manager.get_session(session_id)
    pkg = (sess.inspection.extra_meta or {}).get("package_name", "") if sess else ""
    ok = await asyncio.to_thread(android_vm.stop_app, pkg)
    return {"stopped": ok}


@app.get("/api/session/{session_id}/vm-logcat")
async def api_android_vm_logcat(session_id: str):
    sess = manager.get_session(session_id)
    pkg = (sess.inspection.extra_meta or {}).get("package_name", "") if sess else ""
    txt = await asyncio.to_thread(android_vm.get_logcat_tail, pkg, 120)
    return {"logcat": txt}


@app.get("/api/system/capabilities")
async def api_system_capabilities():
    return JSONResponse(await asyncio.to_thread(scan_host_environment, android_vm.sdk_root, manager.docker_available))


@app.post("/api/hotkeys/register")
async def api_register_hotkeys(req: HotkeyConfigRequest):
    reg = await asyncio.to_thread(global_hotkeys.update, req.enabled, req.bindings)
    manager.settings.update({"hotkeys": {"enabled": req.enabled, "bindings": dict(global_hotkeys.bindings)}})
    return {"registered": reg, "enabled": req.enabled}


@app.get("/api/hotkeys/events")
async def api_poll_hotkey_events():
    evs = list(manager.pending_hotkey_events)
    manager.pending_hotkey_events.clear()
    return {"events": evs}


@app.post("/api/session/{session_id}/input")
async def api_session_input(session_id: str, req: SessionInputRequest):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    if sess.kind == "local-android":
        if req.kind == "swipe":
            ok = await asyncio.to_thread(android_vm.send_swipe, req.rel_x, req.rel_y, req.rel_x2, req.rel_y2, req.duration_ms)
        elif req.kind in ("tap", "mouse"):
            if req.action == "wheel":
                dy = 0.25 if req.delta_y < 0 else -0.25
                ok = await asyncio.to_thread(android_vm.send_swipe, req.rel_x, req.rel_y, req.rel_x, max(0.05, min(0.95, req.rel_y + dy)), 160)
            elif req.action == "right_click":
                ok = await asyncio.to_thread(android_vm.send_keyevent, "Back")
            else:
                ok = await asyncio.to_thread(android_vm.send_tap, req.rel_x, req.rel_y)
        else:
            ok = await asyncio.to_thread(android_vm.send_keyevent, req.key) if req.down else True
        return {"ok": ok}

    hwnd = await asyncio.to_thread(manager.get_session_hwnd, session_id)
    if not hwnd and os.name == "nt":
        return {"ok": False}
    if req.kind in ("tap", "mouse"):
        act = "click" if req.kind == "tap" else req.action
        ok = await asyncio.to_thread(send_mouse_to_hwnd, hwnd, act, req.rel_x, req.rel_y, req.button, req.delta_y)
    elif req.kind == "swipe":
        ok = await asyncio.to_thread(send_mouse_to_hwnd, hwnd, "down", req.rel_x, req.rel_y, "left", 0.0)
        await asyncio.sleep(0.03)
        await asyncio.to_thread(send_mouse_to_hwnd, hwnd, "move", req.rel_x2, req.rel_y2, "left", 0.0)
        await asyncio.sleep(0.03)
        await asyncio.to_thread(send_mouse_to_hwnd, hwnd, "up", req.rel_x2, req.rel_y2, "left", 0.0)
    else:
        ok = await asyncio.to_thread(send_key_to_hwnd, hwnd, req.key, req.down)
    return {"ok": ok}


@app.get("/api/session/{session_id}/screenshot")
async def api_session_screenshot(session_id: str):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    if sess.kind == "local-android":
        png = await asyncio.to_thread(android_vm.capture_screenshot)
        if png:
            return Response(content=png, media_type="image/png", headers={"Content-Disposition": f'attachment; filename="shot_{session_id}.png"'})
    hwnd = await asyncio.to_thread(manager.get_session_hwnd, session_id)
    if hwnd:
        cap = await asyncio.to_thread(capture_hwnd_bmp, hwnd, 1280, 800, False)
        if cap:
            return Response(content=cap[0], media_type="image/bmp", headers={"Content-Disposition": f'attachment; filename="shot_{session_id}.bmp"'})
    raise HTTPException(status_code=404, detail="Yakalanacak aktif pencere bulunamadı.")


@app.websocket("/ws/window-stream/{session_id}")
async def ws_window_stream(
    websocket: WebSocket,
    session_id: str,
    fps: int = 15,
    max_w: int = 860,
    max_h: int = 520,
):
    import hashlib as _hl
    sess = manager.get_session(session_id)
    if not sess:
        await websocket.close(code=1008)
        return
    await websocket.accept()
    cfg = {
        "fps": max(5, min(60, int(fps or 15))),
        "max_w": max(320, min(1600, int(max_w or 860))),
        "max_h": max(240, min(900, int(max_h or 520))),
    }
    stop_ev = asyncio.Event()

    async def _recv_cfg():
        while not stop_ev.is_set():
            try:
                raw = await websocket.receive_text()
                msg = json.loads(raw)
                if isinstance(msg, dict) and msg.get("type") == "config":
                    if "fps" in msg:
                        cfg["fps"] = max(5, min(60, int(msg["fps"])))
                    if "max_w" in msg:
                        cfg["max_w"] = max(320, min(1600, int(msg["max_w"])))
                    if "max_h" in msg:
                        cfg["max_h"] = max(240, min(900, int(msg["max_h"])))
            except WebSocketDisconnect:
                stop_ev.set()
                break
            except Exception:
                break

    recv_task = asyncio.create_task(_recv_cfg())
    last_hash = b""
    cached_hwnd = 0
    hwnd_checked_at = 0.0
    try:
        while not stop_ev.is_set():
            t_start = time.monotonic()
            if sess.is_frozen:
                await asyncio.sleep(0.25)
                continue
            cur_fps = cfg["fps"]
            if not cached_hwnd or (t_start - hwnd_checked_at) >= 1.0:
                cached_hwnd = await asyncio.to_thread(manager.get_session_hwnd, session_id)
                hwnd_checked_at = t_start
            if cached_hwnd:
                fast_scale = cur_fps >= 30
                cap = await asyncio.to_thread(
                    capture_hwnd_bmp, cached_hwnd, cfg["max_w"], cfg["max_h"], True, fast_scale
                )
                if cap:
                    h = _hl.blake2b(cap[0], digest_size=8).digest()
                    if h != last_hash:
                        last_hash = h
                        await websocket.send_bytes(cap[0])
                else:
                    cached_hwnd = 0
            target_dt = 1.0 / cur_fps
            wait_s = max(0.002, target_dt - (time.monotonic() - t_start))
            await asyncio.sleep(wait_s)
    except (WebSocketDisconnect, Exception):
        pass
    finally:
        stop_ev.set()
        recv_task.cancel()
        try:
            await recv_task
        except Exception:
            pass



class SessionSettingsRequest(BaseModel):
    hang_guard: Optional[bool] = None
    isolate_appdata: Optional[bool] = None
    extra_args: Optional[str] = None


@app.get("/api/sessions/active")
async def api_list_active_sessions():
    items = await asyncio.to_thread(manager.list_active_sessions)
    vm_running = await asyncio.to_thread(android_vm.is_vm_running)
    return {"sessions": items, "android_vm_running": vm_running}


@app.post("/api/session/{session_id}/settings")
async def api_update_session_settings(session_id: str, req: SessionSettingsRequest):
    try:
        res = await asyncio.to_thread(
            manager.update_session_settings,
            session_id,
            req.hang_guard,
            req.isolate_appdata,
            req.extra_args,
        )
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/sessions/stop-all")
async def api_stop_all_sessions():
    stopped = 0
    for sid in list(manager.sessions.keys()):
        if await asyncio.to_thread(manager.stop_local_app, sid):
            stopped += 1
    if await asyncio.to_thread(android_vm.is_vm_running):
        await asyncio.to_thread(android_vm.stop_vm)
        stopped += 1
    return {"stopped": stopped}


@app.get("/api/health")
async def api_health():
    return {
        "ok": True,
        "app": "OmniBoxStudio",
        "version": "1.0.3",
        "docker_available": manager.docker_available,
        "sandbox_port": manager.sandbox_origin_port,
        "host_os": os.name,
        "has_java": bool(shutil.which("javaw") or shutil.which("java")),
        "has_python": bool(shutil.which("python") or shutil.which("python3") or shutil.which("py")),
        "has_7z": bool(find_7z_executable()),
        "live_log_open": manager.is_live_log_open(),
        "diagnostics_count": len(manager.diagnostics.events),
        "secrets": manager.secrets.status(),
    }


@app.post("/api/console-log/toggle")
async def api_toggle_console_log():
    try:
        is_open = await asyncio.to_thread(manager.toggle_live_log_console)
        return {"open": is_open}
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/console-log/status")
async def api_console_log_status():
    return {"open": manager.is_live_log_open()}


@app.post("/api/open-webapp")
async def api_open_webapp(req: OpenWebAppRequest):
    clean_url = validate_public_http_url(req.url)
    sid, sdir, gdir = manager.new_session_paths()
    title = req.title.strip() or clean_url
    try:
        if req.mode == "iframe":
            ins = InspectionResult(
                runtime="web-html",
                entrypoint=clean_url,
                engine="Canlı Web Uygulaması (Iframe)",
                extra_meta={"iframe_embed": True, "webapp_url": clean_url},
            )
        else:
            ins = InspectionResult(
                runtime="local-webapp",
                entrypoint=clean_url,
                engine="İzole WebApp Penceresi",
                extra_meta={"webapp_url": clean_url},
            )
        sess = await manager.start_session(
            sid, title, sdir, gdir, ins,
            app_key=manager.make_app_key(title, source_hint=clean_url),
        )
        return JSONResponse(_session_payload(sess))
    except Exception as exc:
        shutil.rmtree(sdir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc




@app.post("/api/open-loopback-webapp")
async def api_open_loopback_webapp(req: OpenWebAppRequest):
    from urllib.parse import urlparse
    import subprocess
    raw = req.url.strip()
    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https") or (parsed.hostname or "").lower() not in ("127.0.0.1", "localhost"):
        raise HTTPException(status_code=400, detail="Yalnızca yerel loopback (127.0.0.1 / localhost) adreslerine izin verilir.")
    browser = _find_chromium_app_browser()
    if not browser:
        raise HTTPException(status_code=400, detail="İzole uygulama penceresi için Edge, Chrome veya Brave bulunamadı.")
    profile_dir = manager.get_save_root("loopback_preview") / "web_profile"
    profile_dir.mkdir(parents=True, exist_ok=True)
    subprocess.Popen([
        str(browser),
        f"--app={raw}",
        f"--user-data-dir={profile_dir}",
        "--no-first-run",
        f"--window-size={manager._webapp_window_size()}",
    ])
    return {"opened": True, "url": raw}


# --- SECURITY SCANNER & VIRUSTOTAL ROUTES ---
@app.get("/api/security/keys")
async def api_get_security_keys():
    return JSONResponse(manager.secrets.status())


@app.post("/api/security/keys")
async def api_set_security_keys(req: SecretKeysRequest):
    st = manager.secrets.set_keys({
        "vt_api_key": req.vt_api_key,
        "mb_api_key": req.mb_api_key,
        "itch_api_key": req.itch_api_key,
    })
    return JSONResponse(st)


@app.delete("/api/security/keys")
async def api_clear_security_keys():
    return JSONResponse(manager.secrets.clear_all())


@app.get("/api/security/limits")
async def api_security_limits():
    vt_key = manager.secrets.get_key("vt_api_key") or os.environ.get("VT_API_KEY", "").strip()
    mb_key = manager.secrets.get_key("mb_api_key") or os.environ.get("MB_API_KEY", "").strip()
    lim = await manager.scanner.check_limits(vt_api_key=vt_key, mb_api_key=mb_key)
    return JSONResponse({"limits": lim, "secrets": manager.secrets.status()})


@app.get("/api/settings")
async def api_get_settings():
    return JSONResponse({"settings": manager.settings.get_all(), "secrets": manager.secrets.status()})


@app.post("/api/settings")
async def api_update_settings(req: SettingsPatchRequest):
    patch = {}
    for k in ("window", "launch_defaults", "session_defaults", "android_vm", "hotkeys", "ui_prefs"):
        v = getattr(req, k)
        if v is not None:
            patch[k] = v
    updated = manager.settings.update(patch)
    if req.hotkeys is not None:
        hk = updated.get("hotkeys", {})
        await asyncio.to_thread(global_hotkeys.update, bool(hk.get("enabled", True)), dict(hk.get("bindings") or {}))
    return JSONResponse({"settings": updated, "secrets": manager.secrets.status()})


@app.post("/api/settings/ui")
async def api_update_ui_prefs(req: UiPrefsRequest):
    patch = {}
    if req.controls is not None:
        patch["controls"] = req.controls
    if req.local_storage is not None:
        patch["local_storage"] = req.local_storage
    if patch:
        manager.settings.update({"ui_prefs": patch})
    return {"ok": True}


@app.post("/api/security/scan")
async def api_security_scan(req: SecurityScanRequest):
    sess = manager.get_session(req.session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(req.session_id)
    if not target:
        raise HTTPException(status_code=404, detail="Taranacak giriş dosyası bulunamadı.")

    vt_key = _resolve_and_save_secret("vt_api_key", req.vt_api_key, "VT_API_KEY")
    mb_key = _resolve_and_save_secret("mb_api_key", req.mb_api_key, "MB_API_KEY")
    manager.settings.update({"session_defaults": {"use_defender": bool(req.use_defender)}})

    report = await manager.scanner.scan_file(
        target,
        vt_api_key=vt_key,
        mb_api_key=mb_key,
        force_rescan=req.force_rescan,
        use_defender=req.use_defender,
    )
    report["secret_status"] = manager.secrets.status()
    sess.security_report = report
    manager.log_live(f"Güvenlik Taraması: {target.name} -> {report['verdict'].upper()} (cache={report['from_scan_cache']})")
    if report.get("verdict") in ("threat", "caution") and not report.get("rate_limit_warnings"):
        manager.diagnostics.record(
            "SECURITY_ALERT",
            f"Güvenlik Uyarısı ({report['verdict'].upper()}): {target.name}",
            "\n".join(report.get("reasons") or ["Şüpheli dosya tespit edildi."]),
            severity="critical" if report["verdict"] == "threat" else "warn",
            context={"sha256": report.get("sha256"), "gui_url": report.get("gui_url"), "runtime": sess.inspection.runtime},
            suggestion=f"Detayları inceleyin: {report.get('gui_url')}",
        )
    return JSONResponse(report)


@app.post("/api/security/upload-vt")
async def api_security_upload_vt(req: SecurityScanRequest):
    sess = manager.get_session(req.session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(req.session_id)
    if not target:
        raise HTTPException(status_code=404, detail="Yüklenecek dosya bulunamadı.")
    vt_key = _resolve_and_save_secret("vt_api_key", req.vt_api_key, "VT_API_KEY")
    try:
        report = await manager.scanner.upload_to_virustotal(target, vt_key)
        report["secret_status"] = manager.secrets.status()
        sess.security_report = report
        return JSONResponse(report)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/security/history")
async def api_security_history():
    return {"items": await asyncio.to_thread(manager.scanner.list_history)}


# --- DIAGNOSTICS & DEVELOPER REPORT ROUTES ---
@app.get("/api/diagnostics/report")
async def api_diagnostics_report():
    md = await asyncio.to_thread(manager.diagnostics.render_markdown, manager.docker_available)
    env = manager.diagnostics.environment_snapshot(manager.docker_available)
    gaps = manager.diagnostics.detect_environment_gaps(manager.docker_available)
    return {
        "events": list(reversed(manager.diagnostics.events[-60:])),
        "environment": env,
        "gaps": gaps,
        "markdown": md,
    }


@app.get("/api/diagnostics/download")
async def api_diagnostics_download(fmt: str = "md"):
    md = await asyncio.to_thread(manager.diagnostics.render_markdown, manager.docker_available)
    ext = "txt" if fmt == "txt" else "md"
    filename = f"OmniBox_Diagnostics_Report.{ext}"
    return Response(
        content=md.encode("utf-8"),
        media_type="text/plain; charset=utf-8" if ext == "txt" else "text/markdown; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/diagnostics/event")
async def api_diagnostics_event(req: DiagnosticEventRequest):
    manager.log_live(f"DIAG [{req.category}] {req.title}: {req.detail[:140]}")
    ev = await asyncio.to_thread(
        manager.diagnostics.record,
        req.category,
        req.title,
        req.detail,
        req.severity,
        req.context,
        req.suggestion,
    )
    return JSONResponse(ev)


@app.delete("/api/diagnostics")
async def api_diagnostics_clear():
    removed = await asyncio.to_thread(manager.diagnostics.clear)
    return {"removed": removed}


# --- CACHE & INSPECT ---
@app.get("/api/cache")
async def api_list_cache():
    return JSONResponse(await asyncio.to_thread(manager.list_cache))


@app.post("/api/cache/launch/{cache_key}")
async def api_launch_from_cache(cache_key: str, runtime_override: str = "auto", resolution: str = "1280x720"):
    if not manager.has_cache(cache_key):
        raise HTTPException(status_code=404, detail="Önbellekte uygulama bulunamadı.")
    sid, sdir, gdir = manager.new_session_paths()
    try:
        meta = await asyncio.to_thread(manager.load_from_cache, cache_key, gdir)
        title = (meta or {}).get("title") or cache_key
        inspection = await asyncio.to_thread(inspect_extracted_dir, gdir, title, runtime_override)
        sess = await manager.start_session(
            sid, title, sdir, gdir, inspection, resolution=resolution, cache_key=cache_key, from_cache=True
        )
        return JSONResponse(_session_payload(sess))
    except Exception as exc:
        shutil.rmtree(sdir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.delete("/api/cache")
async def api_clear_all_cache():
    removed = await asyncio.to_thread(manager.clear_cache, None)
    return {"removed": removed}


@app.delete("/api/cache/{cache_key}")
async def api_clear_one_cache(cache_key: str):
    removed = await asyncio.to_thread(manager.clear_cache, cache_key)
    return {"removed": removed}


@app.post("/api/inspect")
async def api_inspect(req: InspectRequest):
    api_key = _resolve_and_save_secret("itch_api_key", req.api_key, "ITCH_API_KEY")
    try:
        res = await asyncio.wait_for(
            inspect_game(
                req.url,
                api_key=api_key,
                docker_available=manager.docker_available,
                host_os=os.name,
            ),
            timeout=35.0,
        )
        return JSONResponse(res.to_dict())
    except asyncio.TimeoutError as exc:
        raise HTTPException(status_code=504, detail="Site yanıt vermedi (35 sn zaman aşımı). Tekrar deneyin.") from exc
    except ItchClientError as exc:
        manager.diagnostics.record("RUNTIME_ERROR", "URL İnceleme Hatası", str(exc), severity="warn", context={"url": req.url})
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        import traceback as _tb
        manager.log_live(f"HATA (api_inspect): {type(exc).__name__}: {exc}")
        manager.diagnostics.record("SERVER_500", f"URL İnceleme Sunucu Hatası: {type(exc).__name__}", _tb.format_exc(), severity="error", context={"url": req.url})
        raise HTTPException(status_code=500, detail=f"URL inceleme hatası: {type(exc).__name__}: {exc}") from exc


@app.post("/api/launch-async")
async def api_launch_async(req: LaunchRequest):
    job_id = uuid.uuid4().hex[:12]
    jobs[job_id] = {
        "seq": 0,
        "created_at": time.monotonic(),
        "latest": {"stage": "queued", "message": "Başlatılıyor...", "percent": 1.0},
    }

    async def _bg():
        try:
            await _run_launch_pipeline(req, job_id=job_id)
        except Exception:
            pass

    asyncio.create_task(_bg())
    return {"job_id": job_id}


@app.get("/api/jobs/{job_id}/events")
async def api_job_events(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="İş bulunamadı.")

    async def _stream():
        last_seq = -1
        idle_ticks = 0
        for _ in range(24000):
            job = jobs.get(job_id)
            if not job:
                break
            if job["seq"] != last_seq:
                last_seq = job["seq"]
                idle_ticks = 0
                payload = job["latest"]
                yield f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"
                if payload.get("stage") in ("done", "error"):
                    break
            else:
                idle_ticks += 1
                if idle_ticks >= 100:
                    idle_ticks = 0
                    yield ": keepalive\n\n"
            await asyncio.sleep(0.04)

    return StreamingResponse(_stream(), media_type="text/event-stream")


@app.post("/api/launch")
async def api_launch(req: LaunchRequest):
    try:
        payload = await _run_launch_pipeline(req, job_id=None)
        return JSONResponse(payload)
    except (ItchClientError, UnsafeArchiveError, ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Beklenmeyen hata: {exc}") from exc


@app.post("/api/browse-local")
async def api_browse_local(req: BrowseRequest):
    def _pick() -> str:
        import tkinter as tk
        from tkinter import filedialog
        root = tk.Tk()
        root.withdraw()
        try:
            root.attributes("-topmost", True)
        except Exception:
            pass
        if req.mode == "folder":
            chosen = filedialog.askdirectory(title="OmniBox Studio — Uygulama / Oyun Klasörü Seç")
        else:
            chosen = filedialog.askopenfilename(title="OmniBox Studio — Herhangi Bir Uygulama / Oyun / ROM / Arşiv Seç")
        root.destroy()
        return chosen or ""

    try:
        chosen_path = await asyncio.to_thread(_pick)
        return {"path": chosen_path}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Dosya seçici açılamadı: {exc}") from exc


@app.post("/api/open-local-path")
async def api_open_local_path(req: LocalPathRequest):
    raw = req.path.strip().strip('"').strip("'")
    if not raw:
        raise HTTPException(status_code=400, detail="Geçerli bir dosya veya klasör yolu giriniz.")
    target = Path(raw).expanduser().resolve()
    if not target.exists():
        raise HTTPException(status_code=404, detail=f"Yol bulunamadı: {target}")

    manager.settings.update({"launch_defaults": {"runtime_override": req.runtime_override, "resolution": req.resolution}})
    if target.is_file() and target.suffix.lower() == ".lnk":
        resolved = await asyncio.to_thread(resolve_windows_shortcut, target)
        if resolved and resolved.exists():
            target = resolved.resolve()

    sid, sdir, gdir = manager.new_session_paths()
    try:
        if target.is_dir():
            shutil.rmtree(gdir, ignore_errors=True)
            title = target.name
            inspection = await asyncio.to_thread(inspect_extracted_dir, target, title, req.runtime_override)
            sess = await manager.start_session(
                sid, title, sdir, target, inspection,
                resolution=req.resolution,
                app_key=manager.make_app_key(title, source_hint=str(target)),
                is_external_game_dir=True,
            )
            return JSONResponse(_session_payload(sess))

        ext = target.suffix.lower()
        title = target.name
        is_archive = ext in (".zip", ".7z", ".rar", ".tar", ".gz", ".tgz", ".xz", ".txz", ".bz2", ".cbz", ".msi", ".apk", ".xapk", ".apkm", ".apks", ".aab", ".whl") or target.name.lower().endswith((".tar.gz", ".tar.xz", ".tar.bz2"))
        if is_archive:
            await asyncio.to_thread(safe_extract, target, gdir, target.name)
            inspection = await asyncio.to_thread(inspect_extracted_dir, gdir, title, req.runtime_override)
            sess = await manager.start_session(
                sid, title, sdir, gdir, inspection,
                resolution=req.resolution,
                app_key=manager.make_app_key(title, source_hint=str(target)),
                is_external_game_dir=False,
            )
            return JSONResponse(_session_payload(sess))

        parent_dir = target.parent
        shared_parent = is_shared_user_folder(parent_dir)
        standalone_exts = {
            ".swf", ".love", ".jsdos", ".p8", ".tic", ".nx", ".wad",
            ".iso", ".img", ".ima", ".flp", ".vhd", ".cdi", ".gdi",
            ".nes", ".fds", ".sfc", ".smc", ".gb", ".gbc", ".gba", ".nds",
            ".n64", ".z64", ".v64", ".vb", ".vboy", ".sms", ".gg", ".gen", ".smd", ".32x",
            ".a26", ".a52", ".a78", ".lnx", ".j64", ".jag", ".pce", ".ngp", ".ngc",
            ".ws", ".wsc", ".col", ".d64", ".t64", ".prg", ".adf", ".cso", ".pbp",
            ".chd", ".m3u", ".3ds", ".cci", ".ch8", ".vec", ".mx1", ".mx2", ".mgw",
            ".pdf", ".mp4", ".webm", ".mkv", ".mp3", ".wav", ".ogg", ".flac",
            ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg",
        }
        if ext in standalone_exts or target.name.lower().endswith(".p8.png"):
            await asyncio.to_thread(safe_extract, target, gdir, target.name)
            inspection = await asyncio.to_thread(inspect_extracted_dir, gdir, title, req.runtime_override)
            sess = await manager.start_session(
                sid, title, sdir, gdir, inspection,
                resolution=req.resolution,
                app_key=manager.make_app_key(title, source_hint=str(target)),
                is_external_game_dir=False,
            )
            return JSONResponse(_session_payload(sess))

        shutil.rmtree(gdir, ignore_errors=True)
        single_arg = target if shared_parent else None
        inspection = await asyncio.to_thread(
            retarget_inspection, parent_dir, target.name, req.runtime_override, title, single_arg
        )
        sess = await manager.start_session(
            sid, title, sdir, parent_dir, inspection,
            resolution=req.resolution,
            app_key=manager.make_app_key(title, source_hint=str(target)),
            is_external_game_dir=True,
            is_shared_parent=shared_parent,
        )
        return JSONResponse(_session_payload(sess))
    except (UnsafeArchiveError, ValueError, RuntimeError) as exc:
        manager.diagnostics.record("CAPABILITY_GAP", f"Yerel Açma Hatası: {target.name}", str(exc), severity="warn", context={"path": str(target)})
        shutil.rmtree(sdir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/upload")
async def api_upload(
    file: UploadFile = File(...),
    runtime_override: str = Form("auto"),
    resolution: str = Form("1280x720"),
):
    sid, sdir, gdir = manager.new_session_paths()
    archive_path = sdir / "uploaded.bin"
    orig_name = file.filename or "uploaded_app.zip"
    try:
        total = 0
        with archive_path.open("wb") as out:
            while True:
                chunk = await file.read(IO_CHUNK_SIZE)
                if not chunk:
                    break
                total += len(chunk)
                if total > MAX_EXTRACTED_BYTES:
                    raise UnsafeArchiveError("Dosya boyutu 2 GB sınırını aşıyor.")
                out.write(chunk)

        await asyncio.to_thread(safe_extract, archive_path, gdir, orig_name)
        archive_path.unlink(missing_ok=True)

        inspection = await asyncio.to_thread(
            inspect_extracted_dir, gdir, orig_name, runtime_override
        )
        app_key = manager.make_app_key(orig_name, source_hint=f"{orig_name}:{total}")
        sess = await manager.start_session(
            sid, orig_name, sdir, gdir, inspection, resolution=resolution, app_key=app_key
        )
        return JSONResponse(_session_payload(sess))
    except (UnsafeArchiveError, ValueError, RuntimeError) as exc:
        manager.diagnostics.record("CAPABILITY_GAP", f"Dosya Yükleme/Ayrıştırma Hatası: {orig_name}", str(exc), severity="warn", context={"filename": orig_name})
        shutil.rmtree(sdir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/upload-multi")
async def api_upload_multi(
    files: list[UploadFile] = File(...),
    rel_paths: list[str] = Form(...),
    runtime_override: str = Form("auto"),
    resolution: str = Form("1280x720"),
):
    sid, sdir, gdir = manager.new_session_paths()
    gdir_res = gdir.resolve()
    try:
        total = 0
        top_title = "Klasör Uygulaması"
        for idx, up in enumerate(files):
            rel_raw = rel_paths[idx] if idx < len(rel_paths) else (up.filename or f"file_{idx}")
            rel_clean = rel_raw.replace("\\", "/").lstrip("/")
            if idx == 0 and "/" in rel_clean:
                top_title = rel_clean.split("/")[0]
            target = (gdir_res / rel_clean).resolve()
            if target != gdir_res and gdir_res not in target.parents:
                raise UnsafeArchiveError(f"Geçersiz dosya yolu: {rel_clean}")
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("wb") as out:
                while True:
                    chunk = await up.read(IO_CHUNK_SIZE)
                    if not chunk:
                        break
                    total += len(chunk)
                    if total > MAX_EXTRACTED_BYTES:
                        raise UnsafeArchiveError("Toplam klasör boyutu 2 GB sınırını aşıyor.")
                    out.write(chunk)

        inspection = await asyncio.to_thread(inspect_extracted_dir, gdir, top_title, runtime_override)
        app_key = manager.make_app_key(top_title, source_hint=f"{top_title}:{len(files)}:{total}")
        sess = await manager.start_session(
            sid, top_title, sdir, gdir, inspection, resolution=resolution, app_key=app_key
        )
        return JSONResponse(_session_payload(sess))
    except (UnsafeArchiveError, ValueError, RuntimeError) as exc:
        manager.diagnostics.record("CAPABILITY_GAP", "Çoklu Dosya/Klasör Yükleme Hatası", str(exc), severity="warn")
        shutil.rmtree(sdir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/session/{session_id}/focus")
async def api_focus_window(session_id: str):
    ok = await asyncio.to_thread(manager.focus_session_window, session_id)
    return {"focused": ok}


@app.post("/api/session/{session_id}/unpack-installer")
async def api_unpack_installer(session_id: str):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    target = manager.get_target_executable_path(session_id)
    if not target:
        raise HTTPException(status_code=404, detail="Kurulum dosyası bulunamadı.")
    out_dir = sess.session_dir / "unpacked_installer"
    ok = await asyncio.to_thread(unpack_exe_installer, target, out_dir)
    if not ok:
        raise HTTPException(status_code=400, detail="Kurulum paketi 7z ile açılamadı (standart çalıştırmayı deneyin).")
    inspection = await asyncio.to_thread(inspect_extracted_dir, out_dir, sess.title, "auto")
    updated = await manager.start_session(
        sess.session_id, sess.title, sess.session_dir, out_dir, inspection,
        app_key=sess.app_key, is_external_game_dir=False,
    )
    return JSONResponse(_session_payload(updated))


@app.post("/api/session/{session_id}/heartbeat")
async def api_session_heartbeat(session_id: str):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    manager.active_session_id = session_id
    return {"ok": True, "frozen": sess.is_frozen}


@app.get("/api/session/{session_id}/files")
async def api_session_files(session_id: str):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    single_only = sess.inspection.entrypoint if sess.is_shared_parent else None
    items = await asyncio.to_thread(inspect_file_tree, sess.game_dir, 350, single_only)
    return {"files": items, "readme": sess.inspection.readme_text}


@app.post("/api/session/{session_id}/relaunch")
async def api_relaunch(session_id: str, req: RelaunchRequest):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı veya süresi doldu; lütfen kütüphaneden yeniden açın.")
    target = (sess.game_dir / req.entrypoint).resolve()
    if sess.game_dir.resolve() not in target.parents and target != sess.game_dir.resolve():
        raise HTTPException(status_code=403, detail="Geçersiz dosya yolu.")
    if not target.exists():
        raise HTTPException(status_code=404, detail="Seçilen giriş dosyası bulunamadı.")

    inspection = await asyncio.to_thread(
        retarget_inspection, sess.game_dir, req.entrypoint, req.runtime, sess.title
    )
    updated = await manager.start_session(
        sess.session_id,
        sess.title,
        sess.session_dir,
        sess.game_dir,
        inspection,
        resolution=req.resolution,
        cache_key=sess.cache_key,
        from_cache=sess.from_cache,
        app_key=sess.app_key,
        is_external_game_dir=sess.is_external_game_dir,
    )
    return JSONResponse(_session_payload(updated))


@app.post("/api/session/{session_id}/run-local")
async def api_run_local(session_id: str, req: Optional[RunLocalRequest] = None):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı; lütfen uygulamayı yeniden açın.")
    try:
        if req is not None:
            r = req
            manager.settings.update({"session_defaults": {"extra_args": r.extra_args, "isolate_appdata": r.isolate_appdata, "hang_guard": r.hang_guard}})
        else:
            sd = manager.settings.get_session_defaults()
            r = RunLocalRequest(extra_args=str(sd.get("extra_args") or ""), isolate_appdata=bool(sd.get("isolate_appdata", True)), hang_guard=bool(sd.get("hang_guard", True)))
        pid = await asyncio.to_thread(
            manager.launch_local_app, session_id, r.extra_args, r.isolate_appdata, r.hang_guard
        )
        return {"started": True, "pid": pid}
    except RuntimeError as exc:
        manager.diagnostics.record("RUNTIME_ERROR", f"Yerel Başlatma Hatası: {sess.title}", str(exc), severity="error", context={"entrypoint": sess.inspection.entrypoint})
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/session/{session_id}/stop-local")
async def api_stop_local(session_id: str):
    stopped = await asyncio.to_thread(manager.stop_local_app, session_id)
    return {"stopped": stopped}


@app.post("/api/session/{session_id}/freeze")
async def api_freeze_session(session_id: str, req: Optional[SnapshotRequest] = None):
    try:
        lbl = (req.label if req else "Freeze Durumu")
        res = await asyncio.to_thread(manager.freeze_session, session_id, lbl)
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/session/{session_id}/unfreeze")
async def api_unfreeze_session(session_id: str):
    try:
        res = await asyncio.to_thread(manager.unfreeze_session, session_id)
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/session/{session_id}/snapshots")
async def api_list_snapshots(session_id: str):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    snaps = await asyncio.to_thread(manager.list_snapshots_by_key, sess.app_key)
    return {"snapshots": snaps, "app_key": sess.app_key}


@app.post("/api/session/{session_id}/snapshots")
async def api_create_snapshot(session_id: str, req: Optional[SnapshotRequest] = None):
    try:
        lbl = (req.label if req else "Manuel Durum Kaydı")
        snap = await asyncio.to_thread(manager.create_snapshot, session_id, lbl, "manual")
        return JSONResponse(snap)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/session/{session_id}/snapshots/{snapshot_id}/restore")
async def api_restore_snapshot(session_id: str, snapshot_id: str):
    try:
        res = await asyncio.to_thread(manager.restore_snapshot, session_id, snapshot_id)
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/session/{session_id}/state-snapshot")
async def api_upload_emu_state(
    session_id: str,
    state: UploadFile = File(...),
    label: str = Form("Emülatör Freeze RAM"),
):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    blob = await state.read()
    if len(blob) > 512 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Durum dosyası çok büyük.")
    meta = await asyncio.to_thread(manager.create_snapshot, session_id, label, "emu_freeze", blob)
    return JSONResponse(meta)


@app.get("/api/session/{session_id}/state-snapshot/{snapshot_id}")
async def api_download_emu_state(session_id: str, snapshot_id: str):
    p = await asyncio.to_thread(manager.get_snapshot_emu_state, session_id, snapshot_id)
    if not p:
        raise HTTPException(status_code=404, detail="Emülatör RAM durumu bulunamadı.")
    return FileResponse(p, media_type="application/octet-stream", filename=f"{snapshot_id}.bin")


@app.get("/api/session/{session_id}/stats")
async def api_local_stats(session_id: str):
    return await asyncio.to_thread(manager.get_local_stats, session_id)


@app.get("/api/session/{session_id}/export-saves")
async def api_export_saves(session_id: str):
    try:
        zpath = await asyncio.to_thread(manager.build_saves_zip, session_id)
        return FileResponse(zpath, media_type="application/zip", filename=f"saves_{session_id}.zip")
    except RuntimeError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/session/{session_id}/logs")
async def api_logs(session_id: str):
    logs = await manager.get_logs(session_id)
    return {"logs": logs}


@app.delete("/api/session/{session_id}")
async def api_delete_session(session_id: str):
    ok = await manager.destroy_session(session_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    return {"deleted": True}


@app.api_route("/sandbox-web/{key_or_sid}/{file_path:path}", methods=["GET", "HEAD"])
async def serve_web_game(key_or_sid: str, file_path: str, request: Request, coop: int = 0):
    sess = manager.get_session_by_app_key(key_or_sid)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum süresi doldu.")

    web_root = (sess.game_dir / sess.inspection.web_root_rel).resolve()
    if not file_path or file_path.endswith("/"):
        file_path = file_path + sess.inspection.entrypoint
    target = (web_root / file_path).resolve()
    if target != web_root and web_root not in target.parents:
        raise HTTPException(status_code=403, detail="Erişim engellendi.")
    if not target.is_file():
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")

    mime, _ = mimetypes.guess_type(str(target))
    headers = {
        "Content-Security-Policy": (
            "default-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data:; "
            "connect-src 'self' blob: data:; "
            "img-src 'self' blob: data:; "
            "media-src 'self' blob: data:; "
            "worker-src 'self' blob:;"
        ),
        "Access-Control-Allow-Origin": "*",
        "Cross-Origin-Resource-Policy": "cross-origin",
        "X-Content-Type-Options": "nosniff",
    }
    if coop:
        headers["Cross-Origin-Opener-Policy"] = "same-origin"
        headers["Cross-Origin-Embedder-Policy"] = "credentialless"

    return _serve_range_file(target, request, media_type=mime or "application/octet-stream", extra_headers=headers)


@app.api_route("/sandbox-assets/{session_id}/{file_path:path}", methods=["GET", "HEAD"])
async def serve_sandbox_asset(session_id: str, file_path: str, request: Request):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")

    extra_headers = {
        "Access-Control-Allow-Origin": "*",
        "Cross-Origin-Resource-Policy": "cross-origin",
    }

    if file_path == "__bundle.jsdos":
        bundle = sess.session_dir / "bundle.jsdos"
        if not bundle.is_file():
            raise HTTPException(status_code=404, detail="JSDOS paketi bulunamadı.")
        return _serve_range_file(bundle, request, media_type="application/zip", extra_headers=extra_headers)

    if file_path == "__bundle.love":
        bundle = sess.session_dir / "bundle.love"
        if not bundle.is_file():
            raise HTTPException(status_code=404, detail="LÖVE paketi bulunamadı.")
        return _serve_range_file(bundle, request, media_type="application/zip", extra_headers=extra_headers)

    if file_path.startswith("__android_bundle/"):
        rel_b = file_path[len("__android_bundle/"):]
        broot = (sess.session_dir / "_android_bundle").resolve()
        target_b = (broot / rel_b).resolve()
        if target_b != broot and broot not in target_b.parents:
            raise HTTPException(status_code=403, detail="Erişim engellendi.")
        if not target_b.is_file():
            raise HTTPException(status_code=404, detail="Android paket varlığı bulunamadı.")
        mime_b, _ = mimetypes.guess_type(str(target_b))
        return _serve_range_file(target_b, request, media_type=mime_b or "application/octet-stream", extra_headers=extra_headers)

    root = sess.game_dir.resolve()
    target = (root / file_path).resolve()
    if target != root and root not in target.parents:
        raise HTTPException(status_code=403, detail="Erişim engellendi.")
    if not target.is_file():
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")

    mime, _ = mimetypes.guess_type(str(target))
    return _serve_range_file(target, request, media_type=mime or "application/octet-stream", extra_headers=extra_headers)


@app.get("/sandbox-player/{session_id}", response_class=HTMLResponse)
async def serve_wasm_player(
    session_id: str,
    lang: str = "tr-TR",
    core: str = "",
    backend: str = "dosbox",
    java: int = 0,
    ram: int = 128,
):
    sess = manager.get_session(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")
    rt = sess.inspection.runtime
    entry = quote(sess.inspection.entrypoint, safe="/")
    title_esc = html_lib.escape(sess.title)

    if rt == "emulatorjs":
        chosen_core = re.sub(r"[^a-zA-Z0-9_-]", "", core) or sess.inspection.emulator_core or "nes"
        safe_lang = "en-US" if lang == "en-US" else "tr-TR"
        bios_js = ""
        if sess.inspection.bios_path:
            bios_url = f"/sandbox-assets/{session_id}/{quote(sess.inspection.bios_path, safe='/')}"
            bios_js = f'EJS_biosUrl = "{bios_url}";'
        use_threads = chosen_core in ("psp", "3ds", "dosbox_pure")
        headers = {}
        if use_threads:
            headers["Cross-Origin-Opener-Policy"] = "same-origin"
            headers["Cross-Origin-Embedder-Policy"] = "credentialless"

        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body,#game{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;overflow:hidden;font-family:system-ui,sans-serif;}}
</style></head><body>
<div id="game"></div>
<script>
  window.addEventListener("error", (e) => {{
    fetch("/api/diagnostics/event", {{
      method: "POST", headers: {{"Content-Type": "application/json"}},
      body: JSON.stringify({{ category: "BROWSER_ERROR", title: "EmulatorJS Hatası ({chosen_core})", detail: String(e.message || e.error || "Bilinmeyen"), severity: "error", context: {{ runtime: "emulatorjs", core: "{chosen_core}", game: {json.dumps(sess.title)} }} }})
    }}).catch(() => {{}});
  }});
  window.EJS_player = "#game";
  window.EJS_core = "{chosen_core}";
  window.EJS_gameName = {json.dumps(sess.title)};
  window.EJS_gameUrl = "/sandbox-assets/{session_id}/{entry}";
  window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
  window.EJS_language = "{safe_lang}";
  window.EJS_color = "#fa5c5c";
  window.EJS_backgroundColor = "#0b0d14";
  window.EJS_startOnLoaded = true;
  window.EJS_threads = {"true" if use_threads else "false"};
  {bios_js}
  window.EJS_onSaveState = async (e) => {{
    try {{
      if (!e || !e.state) return;
      const fd = new FormData();
      fd.append("state", new Blob([e.state]), "ejs.state");
      fd.append("label", "EmulatorJS Durum Kaydı");
      await fetch("/api/session/{session_id}/state-snapshot", {{ method: "POST", body: fd }});
      window.parent?.postMessage({{ type: "snapshots_updated" }}, "*");
    }} catch {{}}
  }};
  window.addEventListener("message", (ev) => {{
    if (!window.EJS_emulator || !ev.data) return;
    if (ev.data.type === "freeze") {{ try {{ window.EJS_emulator.pause(true); }} catch {{}} }}
    if (ev.data.type === "unfreeze") {{ try {{ window.EJS_emulator.play(); }} catch {{}} }}
  }});
</script>
<script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script>
</body></html>"""
        return HTMLResponse(html, headers=headers)

    if rt == "nostalgist":
        chosen_core = re.sub(r"[^a-zA-Z0-9_-]", "", core) or sess.inspection.emulator_core or "retro8"
        rom_url = f"/sandbox-assets/{session_id}/{entry}"
        bios_arr = []
        if sess.inspection.bios_path:
            bios_arr.append(f"/sandbox-assets/{session_id}/{quote(sess.inspection.bios_path, safe='/')}")
        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;color:#e2e8f0;font-family:system-ui,sans-serif;overflow:hidden;display:flex;flex-direction:column;}}
.hud{{display:flex;align-items:center;gap:8px;padding:6px 10px;background:#121625;border-bottom:1px solid #24293d;font-size:12px;flex-wrap:wrap;z-index:10;}}
.hud button,.hud select{{background:#1b2035;color:#f1f5f9;border:1px solid #2e3550;border-radius:6px;padding:4px 9px;cursor:pointer;font-size:12px;}}
.hud button:hover{{border-color:#fa5c5c;color:#fff;}}
.hud .badge{{background:#fa5c5c22;color:#ff8484;padding:2px 8px;border-radius:99px;font-weight:600;}}
.stage{{position:relative;flex:1;display:flex;align-items:center;justify-content:center;background:#000;overflow:hidden;}}
.stage canvas{{max-width:100%;max-height:100%;object-fit:contain;image-rendering:pixelated;}}
.overlay{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(11,13,20,.88);gap:12px;z-index:5;}}
.start-btn{{background:#fa5c5c;color:#fff;border:none;border-radius:10px;padding:12px 26px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 18px rgba(250,92,92,.4);}}
.msg{{font-size:12px;color:#94a3b8;}}
</style></head><body>
<div class="hud">
  <span class="badge">RetroArch: {chosen_core}</span>
  <button id="btnPause" disabled>❄️ Dondur</button>
  <button id="btnTurbo" disabled>⏩ Turbo</button>
  <button id="btnSave" disabled>💾 RAM Kaydet</button>
  <button id="btnLoad" disabled>♻️ Son RAM</button>
  <button id="btnDownloadState" disabled>.state İndir</button>
  <button id="btnShot" disabled>📷 Görüntü</button>
  <button id="btnRestart" disabled>↻ Yeniden</button>
  <select id="selShader" title="Ekran Filtresi">
    <option value="">Shader: Doğal</option>
    <option value="crt/crt-easymode">Shader: CRT</option>
    <option value="handheld/lcd-grid-v2">Shader: LCD Grid</option>
  </select>
  <span id="statusTxt" class="msg" style="margin-left:auto">Hazırlanıyor...</span>
</div>
<div class="stage" id="stage">
  <div class="overlay" id="overlay">
    <div style="font-weight:700;font-size:16px">{title_esc}</div>
    <div class="msg">Çekirdek: {chosen_core} • Yön Tuşları + Z / X / Enter / Shift</div>
    <button class="start-btn" id="btnStart">▶ Başlat &amp; Sesi Aç</button>
  </div>
</div>
<script type="module">
import {{ Nostalgist }} from "https://cdn.jsdelivr.net/npm/nostalgist/+esm";
let emu = null, paused = false, turbo = false, lastSnapId = null;
const statusTxt = document.getElementById("statusTxt");
const overlay = document.getElementById("overlay");
const controls = ["btnPause","btnTurbo","btnSave","btnLoad","btnDownloadState","btnShot","btnRestart"].map(id => document.getElementById(id));

async function saveRamToServer(label = "RetroArch Freeze RAM") {{
  if (!emu) return;
  const res = await emu.saveState();
  const fd = new FormData();
  fd.append("state", res.state, "state.bin");
  fd.append("label", label);
  const r = await fetch("/api/session/{session_id}/state-snapshot", {{ method: "POST", body: fd }});
  const meta = await r.json();
  if (meta.snapshot_id) lastSnapId = meta.snapshot_id;
  statusTxt.textContent = "RAM diske kaydedildi!";
  window.parent?.postMessage({{ type: "snapshots_updated" }}, "*");
}}

async function loadRamFromServer(snapId = null) {{
  if (!emu) return;
  const target = snapId || lastSnapId;
  if (!target) {{ statusTxt.textContent = "Önce RAM kaydedin."; return; }}
  const r = await fetch(`/api/session/{session_id}/state-snapshot/${{encodeURIComponent(target)}}`);
  if (!r.ok) {{ statusTxt.textContent = "Kayıt bulunamadı."; return; }}
  const blob = await r.blob();
  await emu.loadState(blob);
  statusTxt.textContent = "RAM durumu yüklendi!";
}}

async function boot(shaderVal = "") {{
  if (emu) {{ try {{ await emu.exit(); }} catch {{}} emu = null; }}
  overlay.style.display = "none";
  statusTxt.textContent = "WASM çekirdeği indiriliyor...";
  try {{
    const opts = {{
      core: "{chosen_core}",
      rom: "{rom_url}",
      cache: true,
      respondToGlobalEvents: true,
      style: {{ width: "100%", height: "100%", position: "static" }},
      element: (() => {{
        const c = document.createElement("canvas");
        document.getElementById("stage").querySelectorAll("canvas").forEach(n => n.remove());
        document.getElementById("stage").appendChild(c);
        return c;
      }})(),
    }};
    const biosList = {json.dumps(bios_arr)};
    if (biosList.length) opts.bios = biosList;
    if (shaderVal) opts.shader = shaderVal;
    emu = await Nostalgist.launch(opts);
    controls.forEach(b => b.disabled = false);
    statusTxt.textContent = "Çalışıyor";
  }} catch (e) {{
    overlay.style.display = "flex";
    statusTxt.textContent = "Hata: " + e.message;
    fetch("/api/diagnostics/event", {{
      method: "POST", headers: {{"Content-Type": "application/json"}},
      body: JSON.stringify({{ category: "BROWSER_ERROR", title: "Nostalgist Hatası ({chosen_core})", detail: String(e.stack || e.message), severity: "error", context: {{ runtime: "nostalgist", core: "{chosen_core}", game: {json.dumps(sess.title)} }} }})
    }}).catch(() => {{}});
  }}
}}

document.getElementById("btnStart").onclick = () => boot(document.getElementById("selShader").value);
document.getElementById("selShader").onchange = (e) => boot(e.target.value);
document.getElementById("btnTurbo").onclick = () => {{
  if (!emu) return;
  turbo = !turbo;
  try {{ emu.sendCommand("FAST_FORWARD"); }} catch {{}}
  document.getElementById("btnTurbo").textContent = turbo ? "▶ Normal Hız" : "⏩ Turbo";
}};
document.getElementById("btnPause").onclick = async () => {{
  if (!emu) return;
  if (paused) {{ emu.resume(); paused = false; document.getElementById("btnPause").textContent = "❄️ Dondur"; statusTxt.textContent = "Çalışıyor"; }}
  else {{ emu.pause(); paused = true; document.getElementById("btnPause").textContent = "▶ Devam Et"; statusTxt.textContent = "DONDURULDU"; await saveRamToServer("Freeze Otomatik RAM"); }}
}};
document.getElementById("btnRestart").onclick = () => emu && emu.restart();
document.getElementById("btnSave").onclick = () => saveRamToServer("Manuel RAM Kaydı");
document.getElementById("btnLoad").onclick = () => loadRamFromServer();
document.getElementById("btnDownloadState").onclick = async () => {{
  if (!emu) return;
  const res = await emu.saveState();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(res.state);
  a.download = "save.state";
  a.click();
}};
document.getElementById("btnShot").onclick = async () => {{
  if (!emu) return;
  const blob = await emu.screenshot();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "screenshot.png";
  a.click();
}};
window.addEventListener("message", async (ev) => {{
  if (!emu || !ev.data) return;
  if (ev.data.type === "retro_key" && ev.data.key) {{
    if (ev.data.down) emu.pressDown(ev.data.key); else emu.pressUp(ev.data.key);
  }} else if (ev.data.type === "screenshot") {{
    document.getElementById("btnShot").click();
  }} else if (ev.data.type === "freeze") {{
    if (!paused) {{ emu.pause(); paused = true; document.getElementById("btnPause").textContent = "▶ Devam Et"; statusTxt.textContent = "DONDURULDU"; await saveRamToServer("Freeze Durumu"); }}
  }} else if (ev.data.type === "unfreeze") {{
    if (paused) {{ emu.resume(); paused = false; document.getElementById("btnPause").textContent = "❄️ Dondur"; statusTxt.textContent = "Çalışıyor"; }}
  }} else if (ev.data.type === "restore_emu_state" && ev.data.snapshot_id) {{
    await loadRamFromServer(ev.data.snapshot_id);
  }}
}});
</script>
</body></html>"""
        return HTMLResponse(html)

    if rt == "jsdos":
        chosen_backend = "dosboxX" if backend == "dosboxX" else "dosbox"
        html = f"""<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://v8.js-dos.com/latest/js-dos.css">
<style>html,body,#dos{{margin:0;padding:0;width:100%;height:100%;background:#000;overflow:hidden;}}</style>
</head><body>
<div id="dos"></div>
<script src="https://v8.js-dos.com/latest/js-dos.js"></script>
<script>
  Dos(document.getElementById("dos"), {{
    url: "/sandbox-assets/{session_id}/__bundle.jsdos",
    autoStart: true,
    theme: "dark",
    backend: "{chosen_backend}",
    workerThread: true
  }});
</script>
<script id="omnibox_wasm_bridge">
window.addEventListener("message", (ev) => {{
  if (!ev.data) return;
  if (ev.data.type === "freeze") {{
    try {{ document.querySelectorAll("audio,video").forEach(m => m.pause()); }} catch {{}}
    try {{ if (window.Module && window.Module.pauseMainLoop) window.Module.pauseMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.pause) rp.pause(); }} catch {{}}
  }} else if (ev.data.type === "unfreeze") {{
    try {{ if (window.Module && window.Module.resumeMainLoop) window.Module.resumeMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.play) rp.play(); }} catch {{}}
  }} else if (ev.data.type === "screenshot") {{
    try {{
      const c = document.querySelector("canvas");
      if (c) {{
        c.toBlob(b => {{
          if (!b) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = "screenshot.png";
          a.click();
        }}, "image/png");
      }}
    }} catch {{}}
  }}
}});
</script></body></html>"""
        return HTMLResponse(
            html,
            headers={
                "Cross-Origin-Opener-Policy": "same-origin",
                "Cross-Origin-Embedder-Policy": "credentialless",
            },
        )

    if rt == "ruffle":
        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body,#container{{margin:0;padding:0;width:100%;height:100%;background:#000;overflow:hidden;display:flex;align-items:center;justify-content:center;}}
ruffle-player{{width:100%;height:100%;}}
</style></head><body>
<div id="container"></div>
<script>
  window.RufflePlayer = window.RufflePlayer || {{}};
  window.RufflePlayer.config = {{
    autoplay: "on",
    unmuteOverlay: "visible",
    letterbox: "on",
    quality: "high",
    scale: "showAll",
    backgroundColor: "#000000"
  }};
  function initRuffle() {{
    const ruffle = window.RufflePlayer.newest();
    const player = ruffle.createPlayer();
    document.getElementById("container").appendChild(player);
    player.load("/sandbox-assets/{session_id}/{entry}");
  }}
  const s = document.createElement("script");
  s.src = "https://unpkg.com/@ruffle-rs/ruffle";
  s.onload = initRuffle;
  s.onerror = () => {{
    const s2 = document.createElement("script");
    s2.src = "https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle";
    s2.onload = initRuffle;
    document.head.appendChild(s2);
  }};
  document.head.appendChild(s);
</script>
<script id="omnibox_wasm_bridge">
window.addEventListener("message", (ev) => {{
  if (!ev.data) return;
  if (ev.data.type === "freeze") {{
    try {{ document.querySelectorAll("audio,video").forEach(m => m.pause()); }} catch {{}}
    try {{ if (window.Module && window.Module.pauseMainLoop) window.Module.pauseMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.pause) rp.pause(); }} catch {{}}
  }} else if (ev.data.type === "unfreeze") {{
    try {{ if (window.Module && window.Module.resumeMainLoop) window.Module.resumeMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.play) rp.play(); }} catch {{}}
  }} else if (ev.data.type === "screenshot") {{
    try {{
      const c = document.querySelector("canvas");
      if (c) {{
        c.toBlob(b => {{
          if (!b) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = "screenshot.png";
          a.click();
        }}, "image/png");
      }}
    }} catch {{}}
  }}
}});
</script></body></html>"""
        return HTMLResponse(html)

    if rt == "lovejs":
        html = f"""<!doctype html>
<html><head><meta charset="utf-8">
<base href="/vendor/lovejs/">
<link rel="stylesheet" href="style.css">
<style>html,body{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;overflow:hidden;}}</style>
</head><body>
<script src="player.js?g=/sandbox-assets/{session_id}/__bundle.love&v=11.5&n=1"></script>
<script id="omnibox_wasm_bridge">
window.addEventListener("message", (ev) => {{
  if (!ev.data) return;
  if (ev.data.type === "freeze") {{
    try {{ document.querySelectorAll("audio,video").forEach(m => m.pause()); }} catch {{}}
    try {{ if (window.Module && window.Module.pauseMainLoop) window.Module.pauseMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.pause) rp.pause(); }} catch {{}}
  }} else if (ev.data.type === "unfreeze") {{
    try {{ if (window.Module && window.Module.resumeMainLoop) window.Module.resumeMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.play) rp.play(); }} catch {{}}
  }} else if (ev.data.type === "screenshot") {{
    try {{
      const c = document.querySelector("canvas");
      if (c) {{
        c.toBlob(b => {{
          if (!b) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = "screenshot.png";
          a.click();
        }}, "image/png");
      }}
    }} catch {{}}
  }}
}});
</script></body></html>"""
        return HTMLResponse(
            html,
            headers={
                "Cross-Origin-Opener-Policy": "same-origin",
                "Cross-Origin-Embedder-Policy": "require-corp",
            },
        )

    if rt == "cheerpj":
        detected_jver = int(sess.inspection.extra_meta.get("java_version", 8) or 8)
        jver = java if java in (8, 11, 17, 21) else detected_jver
        jar_virtual_path = f"/app/sandbox-assets/{session_id}/{entry}"
        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;color:#e2e8f0;font-family:system-ui,sans-serif;overflow:hidden;display:flex;flex-direction:column;}}
.bar{{display:flex;align-items:center;gap:10px;padding:6px 12px;background:#121625;border-bottom:1px solid #24293d;font-size:12px;}}
.bar select,.bar button{{background:#1b2035;color:#fff;border:1px solid #2e3550;border-radius:6px;padding:4px 8px;font-size:12px;cursor:pointer;}}
#stage{{flex:1;position:relative;overflow:hidden;background:#000;display:flex;align-items:center;justify-content:center;}}
#console{{display:none;height:140px;background:#07090f;color:#94a3b8;font-family:monospace;font-size:11px;padding:8px;overflow:auto;border-top:1px solid #24293d;white-space:pre-wrap;}}
</style></head><body>
<div class="bar">
  <span style="color:#ff8484;font-weight:700">CheerpJ 5.0 (OpenJDK {jver})</span>
  <select id="selVer" onchange="location.search='?java='+this.value">
    <option value="8" {"selected" if jver==8 else ""}>Java 8</option>
    <option value="11" {"selected" if jver==11 else ""}>Java 11</option>
    <option value="17" {"selected" if jver==17 else ""}>Java 17</option>
    <option value="21" {"selected" if jver==21 else ""}>Java 21</option>
  </select>
  <button onclick="const c=document.getElementById('console');c.style.display=c.style.display==='block'?'none':'block';">JVM Konsolu</button>
  <span id="msg" style="margin-left:auto;color:#94a3b8">Java sanal makinesi başlatılıyor...</span>
</div>
<div id="stage"></div>
<div id="console"></div>
<script src="https://cjrtnc.leaningtech.com/5.0/loader.js"></script>
<script>
const con = document.getElementById("console");
const origLog = console.log, origErr = console.error;
console.log = (...a) => {{ origLog(...a); con.textContent += a.join(" ") + "\\n"; }};
console.error = (...a) => {{ origErr(...a); con.textContent += "[ERR] " + a.join(" ") + "\\n"; }};
(async () => {{
  const msg = document.getElementById("msg");
  try {{
    await cheerpjInit({{ version: {jver} }});
    const stage = document.getElementById("stage");
    cheerpjCreateDisplay(-1, -1, stage);
    msg.textContent = "JAR çalıştırılıyor: {title_esc}";
    const code = await cheerpjRunJar({json.dumps(jar_virtual_path)});
    msg.textContent = "Çıkış kodu: " + code;
  }} catch (e) {{
    msg.textContent = "CheerpJ Hatası: " + e;
    con.style.display = "block";
    con.textContent += "\\n" + (e.stack || e);
    fetch("/api/diagnostics/event", {{
      method: "POST", headers: {{"Content-Type": "application/json"}},
      body: JSON.stringify({{ category: "BROWSER_ERROR", title: "CheerpJ JVM Hatası", detail: String(e.stack || e), severity: "error", context: {{ runtime: "cheerpj", java_version: {jver}, game: {json.dumps(sess.title)} }} }})
    }}).catch(() => {{}});
  }}
}})();
</script>
<script id="omnibox_wasm_bridge">
window.addEventListener("message", (ev) => {{
  if (!ev.data) return;
  if (ev.data.type === "freeze") {{
    try {{ document.querySelectorAll("audio,video").forEach(m => m.pause()); }} catch {{}}
    try {{ if (window.Module && window.Module.pauseMainLoop) window.Module.pauseMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.pause) rp.pause(); }} catch {{}}
  }} else if (ev.data.type === "unfreeze") {{
    try {{ if (window.Module && window.Module.resumeMainLoop) window.Module.resumeMainLoop(); }} catch {{}}
    try {{ const rp = document.querySelector("ruffle-player"); if (rp && rp.play) rp.play(); }} catch {{}}
  }} else if (ev.data.type === "screenshot") {{
    try {{
      const c = document.querySelector("canvas");
      if (c) {{
        c.toBlob(b => {{
          if (!b) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = "screenshot.png";
          a.click();
        }}, "image/png");
      }}
    }} catch {{}}
  }}
}});
</script></body></html>"""
        return HTMLResponse(html)

    if rt == "v86":
        mem_mb = ram if ram in (64, 128, 256, 512) else 128
        asset_url = f"/sandbox-assets/{session_id}/{entry}"
        fpath = (sess.game_dir / sess.inspection.entrypoint)
        ext = fpath.suffix.lower()
        fsize = fpath.stat().st_size if fpath.is_file() else 0
        if ext == ".iso":
            media_key = "cdrom"
        elif ext in (".flp", ".ima") or (ext == ".img" and fsize <= 4 * 1024 * 1024):
            media_key = "fda"
        else:
            media_key = "hda"

        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;color:#e2e8f0;font-family:system-ui,sans-serif;overflow:hidden;display:flex;flex-direction:column;}}
.bar{{display:flex;align-items:center;gap:8px;padding:6px 12px;background:#121625;border-bottom:1px solid #24293d;font-size:12px;flex-wrap:wrap;}}
.bar button,.bar select{{background:#1b2035;color:#fff;border:1px solid #2e3550;border-radius:6px;padding:4px 9px;font-size:12px;cursor:pointer;}}
#screen_container{{flex:1;display:flex;align-items:center;justify-content:center;background:#000;overflow:hidden;}}
#screen_container canvas{{max-width:100%;max-height:100%;image-rendering:pixelated;}}
#screen_container div{{white-space:pre;font:15px/1.15 monospace;color:#e2e8f0;}}
</style></head><body>
<div class="bar">
  <span style="color:#ff8484;font-weight:700">v86 x86 VM</span>
  <select onchange="location.search='?ram='+this.value">
    <option value="64" {"selected" if mem_mb==64 else ""}>64 MB RAM</option>
    <option value="128" {"selected" if mem_mb==128 else ""}>128 MB RAM</option>
    <option value="256" {"selected" if mem_mb==256 else ""}>256 MB RAM</option>
    <option value="512" {"selected" if mem_mb==512 else ""}>512 MB RAM</option>
  </select>
  <button id="btnFreeze">❄️ VM Dondur &amp; Kaydet</button>
  <button id="btnLock">Fare Kilitle</button>
  <button id="btnCAD">Ctrl+Alt+Del</button>
  <button id="btnReset">Yeniden Başlat</button>
  <span id="st" style="margin-left:auto;color:#94a3b8">x86 başlatılıyor...</span>
</div>
<div id="screen_container"><div></div><canvas style="display:none"></canvas></div>
<script src="/vendor/v86/build/libv86.js"></script>
<script>
let frozen = false;
const emu = new V86({{
  wasm_path: "/vendor/v86/build/v86.wasm",
  memory_size: {mem_mb} * 1024 * 1024,
  vga_memory_size: 8 * 1024 * 1024,
  screen_container: document.getElementById("screen_container"),
  bios: {{ url: "/vendor/v86/bios/seabios.bin" }},
  vga_bios: {{ url: "/vendor/v86/bios/vgabios.bin" }},
  {media_key}: {{ url: {json.dumps(asset_url)} }},
  autostart: true,
}});
const st = document.getElementById("st");
st.textContent = "Çalışıyor ({media_key})";
document.getElementById("btnLock").onclick = () => emu.lock_mouse();
document.getElementById("btnReset").onclick = () => emu.restart();
document.getElementById("btnCAD").onclick = () => emu.keyboard_send_scancodes([0x1D,0x38,0x53,0xD3,0xB8,0x9D]);

async function freezeVM() {{
  emu.stop();
  frozen = true;
  document.getElementById("btnFreeze").textContent = "▶ VM Devam Et";
  st.textContent = "VM Donduruluyor & RAM diske yazılıyor...";
  const ab = await emu.save_state();
  const fd = new FormData();
  fd.append("state", new Blob([ab]), "vm.v86state");
  fd.append("label", "v86 VM Freeze RAM");
  await fetch("/api/session/{session_id}/state-snapshot", {{ method: "POST", body: fd }});
  st.textContent = "VM Donduruldu & RAM Kaydedildi!";
  window.parent?.postMessage({{ type: "snapshots_updated" }}, "*");
}}

document.getElementById("btnFreeze").onclick = async () => {{
  if (frozen) {{ emu.run(); frozen = false; document.getElementById("btnFreeze").textContent = "❄️ VM Dondur & Kaydet"; st.textContent = "Çalışıyor"; }}
  else await freezeVM();
}};
window.addEventListener("message", async (ev) => {{
  if (!ev.data) return;
  if (ev.data.type === "freeze" && !frozen) await freezeVM();
  else if (ev.data.type === "unfreeze" && frozen) {{ emu.run(); frozen = false; document.getElementById("btnFreeze").textContent = "❄️ VM Dondur & Kaydet"; st.textContent = "Çalışıyor"; }}
  else if (ev.data.type === "restore_emu_state" && ev.data.snapshot_id) {{
    const r = await fetch(`/api/session/{session_id}/state-snapshot/${{encodeURIComponent(ev.data.snapshot_id)}}`);
    if (r.ok) {{
      const ab = await r.arrayBuffer();
      await emu.restore_state(ab);
      emu.run(); frozen = false;
      st.textContent = "VM RAM Durumu Geri Yüklendi!";
    }}
  }}
}});
</script>
</body></html>"""
        return HTMLResponse(html)

    if rt == "pyodide":
        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;color:#e2e8f0;font-family:system-ui,sans-serif;overflow:hidden;display:flex;flex-direction:column;}}
.bar{{display:flex;align-items:center;gap:8px;padding:6px 12px;background:#121625;border-bottom:1px solid #24293d;font-size:12px;}}
.bar button{{background:#1b2035;color:#fff;border:1px solid #2e3550;border-radius:6px;padding:4px 9px;font-size:12px;cursor:pointer;}}
.main{{flex:1;display:grid;grid-template-columns:1fr;min-height:0;}}
#termWrap{{display:flex;flex-direction:column;background:#07090f;min-height:0;height:100%;}}
#termOut{{flex:1;margin:0;padding:12px;overflow:auto;font-family:Consolas,Monaco,monospace;font-size:13px;line-height:1.45;white-space:pre-wrap;color:#d1fae5;}}
</style></head><body>
<div class="bar">
  <span style="color:#ff8484;font-weight:700">Python 3 (Pyodide WASM)</span>
  <button id="btnRerun">↻ Yeniden Çalıştır</button>
  <span id="st" style="margin-left:auto;color:#94a3b8">Pyodide yükleniyor...</span>
</div>
<div class="main">
  <div id="termWrap"><pre id="termOut"></pre></div>
</div>
<script type="module">
import {{ loadPyodide }} from "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.mjs";
const out = document.getElementById("termOut");
const st = document.getElementById("st");
function appendText(s) {{ out.textContent += s; out.scrollTop = out.scrollHeight; }}

async function startPy() {{
  out.textContent = "";
  st.textContent = "Pyodide indiriliyor...";
  const py = await loadPyodide({{
    stdout: (t) => appendText(t + "\\n"),
    stderr: (t) => appendText("[HATA] " + t + "\\n"),
  }});
  st.textContent = "Dosyalar yükleniyor...";
  const flist = await (await fetch("/api/session/{session_id}/files")).json();
  py.FS.mkdirTree("/game");
  for (const f of flist.files) {{
    if (f.size > 15 * 1024 * 1024) continue;
    const bytes = new Uint8Array(await (await fetch("/sandbox-assets/{session_id}/" + encodeURI(f.path))).arrayBuffer());
    const full = "/game/" + f.path;
    const dir = full.substring(0, full.lastIndexOf("/"));
    py.FS.mkdirTree(dir);
    py.FS.writeFile(full, bytes);
  }}
  window._sbSyncInput = (promptText = "") => {{
    if (promptText) appendText(String(promptText));
    const res = window.prompt(String(promptText || "Girdi (input):"), "");
    const outVal = res === null ? "" : String(res);
    appendText(outVal + "\\n");
    return outVal;
  }};
  await py.runPythonAsync(`
import os, sys, builtins
from js import _sbSyncInput
os.chdir("/game")
sys.path.insert(0, "/game")
builtins.input = lambda prompt="": _sbSyncInput(prompt)
`);
  st.textContent = "Çalışıyor: {title_esc}";
  const entryPath = "/game/" + {json.dumps(sess.inspection.entrypoint)};
  const code = py.FS.readFile(entryPath, {{ encoding: "utf8" }});
  try {{
    await py.runPythonAsync(code);
    st.textContent = "Tamamlandı";
  }} catch (e) {{
    appendText("\\n[Çalıştırma Hatası]\\n" + e + "\\n");
    st.textContent = "Hata";
  }}
}}
document.getElementById("btnRerun").onclick = startPy;
startPy();
</script>
</body></html>"""
        return HTMLResponse(html)

    if rt == "local-web-js":
        asset_url = f"/sandbox-assets/{session_id}/{entry}"
        ext = Path(sess.inspection.entrypoint).suffix.lower()
        if ext == ".pdf":
            return HTMLResponse(f'<!doctype html><html><body style="margin:0;height:100vh;background:#0b0d14;"><embed src="{asset_url}" type="application/pdf" width="100%" height="100%"/></body></html>')
        if ext in (".mp4", ".webm", ".mkv", ".ogg"):
            return HTMLResponse(f'<!doctype html><html><body style="margin:0;height:100vh;background:#000;display:flex;align-items:center;justify-content:center;"><video src="{asset_url}" controls autoplay style="max-width:100%;max-height:100%;"></video></body></html>')
        if ext in (".mp3", ".wav", ".flac"):
            return HTMLResponse(f'<!doctype html><html><body style="margin:0;height:100vh;background:#0b0d14;color:#e2e8f0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui;"><h3>{title_esc}</h3><audio src="{asset_url}" controls autoplay style="width:70%;max-width:520px;"></audio></body></html>')
        if ext in (".png", ".jpg", ".jpeg", ".webp", ".gif"):
            return HTMLResponse(f'<!doctype html><html><body style="margin:0;height:100vh;background:#0b0d14;display:flex;align-items:center;justify-content:center;"><img src="{asset_url}" style="max-width:100%;max-height:100%;object-fit:contain;"/></body></html>')

        html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body{{margin:0;padding:0;width:100%;height:100%;background:#0b0d14;color:#e2e8f0;font-family:system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden;}}
.bar{{display:flex;align-items:center;gap:10px;padding:6px 12px;background:#121625;border-bottom:1px solid #24293d;font-size:12px;}}
.bar button{{background:#fa5c5c;color:#fff;border:none;border-radius:6px;padding:5px 12px;font-weight:700;cursor:pointer;}}
.split{{flex:1;display:grid;grid-template-columns:1fr 1fr;min-height:0;}}
pre{{margin:0;padding:12px;overflow:auto;font-family:Consolas,monospace;font-size:12.5px;background:#07090f;border-right:1px solid #24293d;white-space:pre-wrap;}}
#view{{padding:12px;overflow:auto;background:#0e121e;}}
</style></head><body>
<div class="bar">
  <span style="color:#ff8484;font-weight:700">Betik / Belge Önizleyici ({ext})</span>
  <button id="btnRun">▶ Yeniden Çalıştır</button>
</div>
<div class="split">
  <pre id="src">Yükleniyor...</pre>
  <div id="view"></div>
</div>
<script>
async function run() {{
  const txt = await (await fetch({json.dumps(asset_url)})).text();
  document.getElementById("src").textContent = txt;
  const view = document.getElementById("view");
  view.innerHTML = "";
  const ext = {json.dumps(ext)};
  if (ext === ".svg") {{
    const img = document.createElement("img");
    img.src = {json.dumps(asset_url)};
    img.style.maxWidth = "100%";
    img.style.maxHeight = "100%";
    img.style.objectFit = "contain";
    view.appendChild(img);
  }} else if (ext === ".json") {{
    const p = document.createElement("pre"); p.style.border = "0";
    try {{ p.textContent = JSON.stringify(JSON.parse(txt), null, 2); }} catch {{ p.textContent = txt; }}
    view.appendChild(p);
  }} else if (ext === ".js" || ext === ".mjs") {{
    const out = document.createElement("pre"); out.style.border = "0"; view.appendChild(out);
    const log = (...a) => {{ out.textContent += a.join(" ") + "\\n"; }};
    try {{ (new Function("console", txt))({{ log, warn: log, error: log, info: log }}); }}
    catch (e) {{ out.textContent += "[HATA] " + e; }}
  }} else {{
    const p = document.createElement("pre"); p.style.border = "0"; p.textContent = txt; view.appendChild(p);
  }}
}}
document.getElementById("btnRun").onclick = run;
run();
</script>
</body></html>"""
        return HTMLResponse(html)

    raise HTTPException(status_code=400, detail="Bu runtime için player bulunmuyor.")


@app.get("/sandbox-vnc/{session_id}/{path:path}")
async def proxy_vnc_http(session_id: str, path: str, request: Request):
    sess = manager.get_session(session_id)
    if not sess or sess.kind != "container" or not sess.container_ip:
        raise HTTPException(status_code=404, detail="VNC oturumu bulunamadı.")

    rel_path = path or "vnc.html"
    target = f"http://{sess.container_ip}:6080/{rel_path}"
    if request.url.query:
        target += f"?{request.url.query}"

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(target, headers={"Accept-Encoding": "identity"})
    safe_headers = {}
    if "cache-control" in resp.headers:
        safe_headers["cache-control"] = resp.headers["cache-control"]
    return Response(
        content=resp.content,
        status_code=resp.status_code,
        media_type=resp.headers.get("content-type"),
        headers=safe_headers,
    )


@app.websocket("/ws/vnc/{session_id}")
async def ws_vnc_proxy(websocket: WebSocket, session_id: str):
    sess = manager.get_session(session_id)
    if not sess or sess.kind != "container" or not sess.container_ip:
        await websocket.close(code=1008)
        return

    req_proto = websocket.headers.get("sec-websocket-protocol", "")
    subproto: Optional[str] = "binary" if "binary" in req_proto else None
    await websocket.accept(subprotocol=subproto)

    target_uri = f"ws://{sess.container_ip}:6080/websockify"
    backend_ws = None
    for _ in range(10):
        try:
            backend_ws = await websockets.connect(
                target_uri,
                subprotocols=[subproto] if subproto else None,
                max_size=None,
            )
            break
        except OSError:
            await asyncio.sleep(0.35)

    if backend_ws is None:
        await websocket.close(code=1011)
        return

    async def browser_to_worker():
        while True:
            msg = await websocket.receive()
            sess.last_activity = time.monotonic()
            if msg.get("bytes") is not None:
                await backend_ws.send(msg["bytes"])
            elif msg.get("text") is not None:
                await backend_ws.send(msg["text"])
            elif msg.get("type") == "websocket.disconnect":
                break

    async def worker_to_browser():
        async for data in backend_ws:
            if isinstance(data, bytes):
                await websocket.send_bytes(data)
            else:
                await websocket.send_text(data)

    t1 = asyncio.create_task(browser_to_worker())
    t2 = asyncio.create_task(worker_to_browser())
    try:
        await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
    except (WebSocketDisconnect, websockets.exceptions.ConnectionClosed):
        pass
    finally:
        for t in (t1, t2):
            t.cancel()
        await backend_ws.close()


@app.websocket("/ws/audio/{session_id}")
async def ws_audio_proxy(websocket: WebSocket, session_id: str):
    sess = manager.get_session(session_id)
    if not sess or sess.kind != "container" or not sess.container_ip:
        await websocket.close(code=1008)
        return

    await websocket.accept()
    target_uri = f"ws://{sess.container_ip}:6090"

    try:
        async with websockets.connect(target_uri, max_size=None) as backend_ws:
            async def pump():
                async for chunk in backend_ws:
                    if isinstance(chunk, bytes):
                        await websocket.send_bytes(chunk)

            async def watch_client():
                while True:
                    msg = await websocket.receive()
                    if msg.get("type") == "websocket.disconnect":
                        break

            t1 = asyncio.create_task(pump())
            t2 = asyncio.create_task(watch_client())
            try:
                await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
            finally:
                t1.cancel()
                t2.cancel()
    except (WebSocketDisconnect, websockets.exceptions.ConnectionClosed, OSError):
        pass


def _apply_windows_branding() -> None:
    if os.name != "nt":
        return
    try:
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("OmniBox.Studio.1.0.0")
    except Exception:
        pass
    try:
        ctypes.windll.kernel32.SetConsoleTitleW("OmniBox Studio 1.0.3 — Evrensel Emülatör & Sandbox")
    except Exception:
        pass
    ico_path = STATIC_DIR / "logo.ico"
    if ico_path.is_file():
        try:
            hwnd = ctypes.windll.kernel32.GetConsoleWindow()
            if hwnd:
                IMAGE_ICON = 1
                LR_LOADFROMFILE = 0x0010
                WM_SETICON = 0x0080
                user32 = ctypes.windll.user32
                hicon_sm = user32.LoadImageW(None, str(ico_path), IMAGE_ICON, 16, 16, LR_LOADFROMFILE)
                hicon_lg = user32.LoadImageW(None, str(ico_path), IMAGE_ICON, 48, 48, LR_LOADFROMFILE)
                if hicon_sm:
                    user32.SendMessageW(hwnd, WM_SETICON, 0, hicon_sm)
                if hicon_lg:
                    user32.SendMessageW(hwnd, WM_SETICON, 1, hicon_lg)
        except Exception:
            pass


def _is_already_running(url: str) -> bool:
    try:
        with urllib.request.urlopen(f"{url}/api/health", timeout=0.6) as resp:
            return resp.status == 200
    except Exception:
        return False


def _open_single_browser(url: str, app_mode: bool = True) -> None:
    if app_mode and os.name == "nt":
        import subprocess
        candidates = [
            Path(os.environ.get("ProgramFiles(x86)", "")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", "")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", "")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("LocalAppData", "")) / "Google/Chrome/Application/chrome.exe",
        ]
        for exe in candidates:
            if exe.is_file():
                try:
                    subprocess.Popen([str(exe), f"--app={url}"])
                    return
                except Exception:
                    pass
    webbrowser.open(url, new=2)


def _open_when_ready(url: str, app_mode: bool = True) -> None:
    def _worker():
        for _ in range(100):
            if _is_already_running(url):
                _open_single_browser(url, app_mode=app_mode)
                return
            time.sleep(0.15)
    threading.Thread(target=_worker, daemon=True).start()

# --- OMNIBOX COMPONENT INSTALLER API ---
import asyncio
import os
import shutil
import subprocess as _subproc
import time
import uuid as _inst_uuid

class InstallComponentsRequest(BaseModel):
    components: list[str] = []

@app.get("/api/installer/status")
async def api_installer_status():
    from inspector import find_7z_executable
    def _fast_check():
        has_android = bool(android_vm._resolve_best_sysimg(android_vm._scan(force=False)) and android_vm._get_emulator() and android_vm._get_adb())
        has_aehd = False
        if os.name == "nt":
            try:
                r = subprocess.run(["sc", "query", "aehd"], capture_output=True, text=True, timeout=2)
                has_aehd = "RUNNING" in (r.stdout or "")
            except Exception:
                pass
        return {
            "android": has_android,
            "aehd": has_aehd,
            "java": bool(shutil.which("javaw") or shutil.which("java")),
            "python": bool(shutil.which("python") or shutil.which("python3")),
            "sevenzip": bool(find_7z_executable()),
        }
    return await asyncio.to_thread(_fast_check)

@app.post("/api/installer/install")
async def api_installer_install(req: InstallComponentsRequest):
    job_id = _inst_uuid.uuid4().hex[:12]
    jobs[job_id] = {
        "seq": 0,
        "created_at": time.monotonic(),
        "latest": {"stage": "queued", "message": "Bileşen kurulumları başlatılıyor...", "percent": 2.0},
    }
    loop = asyncio.get_running_loop()

    def _emit(stage: str, message: str, percent: float):
        loop.call_soon_threadsafe(_emit_job, job_id, {"stage": stage, "message": message, "percent": round(percent, 1)})

    async def _worker():
        try:
            comps = req.components
            total = max(1, len(comps))
            for idx, comp in enumerate(comps, 1):
                base_pct = ((idx - 1) / total) * 100.0
                span_pct = (1.0 / total) * 100.0

                if comp == "android":
                    _emit("downloading", "Android Motoru & Emulator kuruluyor...", base_pct + 5.0)
                    try:
                        await android_vm.install_runtime(
                            lambda st, msg, p: _emit(st, f"Android: {msg}", base_pct + (max(0.0, min(100.0, p)) / 100.0) * span_pct)
                        )
                    except Exception as e:
                        manager.log_live(f"Android kurulum uyarısı: {e}")

                elif comp == "aehd":
                    _emit("installing", "AEHD Sürücüsü kuruluyor (UAC onayı bekleniyor)...", base_pct + 10.0)
                    try:
                        await asyncio.to_thread(android_vm.install_aehd_driver)
                    except Exception as e:
                        manager.log_live(f"AEHD kurulum uyarısı: {e}")

                elif comp == "sevenzip":
                    _emit("installing", "7-Zip arşiv motoru kuruluyor...", base_pct + 15.0)
                    try:
                        if shutil.which("winget"):
                            cmd = "Start-Process winget -ArgumentList 'install --id 7zip.7zip --silent --accept-source-agreements --accept-package-agreements' -Verb RunAs -Wait"
                            await asyncio.to_thread(_subproc.run, ["powershell", "-NoProfile", "-Command", cmd], capture_output=True)
                    except Exception as e:
                        manager.log_live(f"7-Zip uyarısı: {e}")

                elif comp == "java":
                    _emit("installing", "Java (Temurin 17) kuruluyor...", base_pct + 15.0)
                    try:
                        if shutil.which("winget"):
                            cmd = "Start-Process winget -ArgumentList 'install --id EclipseAdoptium.Temurin.17.JRE --silent --accept-source-agreements --accept-package-agreements' -Verb RunAs -Wait"
                            await asyncio.to_thread(_subproc.run, ["powershell", "-NoProfile", "-Command", cmd], capture_output=True)
                    except Exception as e:
                        manager.log_live(f"Java uyarısı: {e}")

                elif comp == "python":
                    _emit("installing", "Python ortamı doğrulanıyor...", base_pct + 15.0)
                    try:
                        if shutil.which("winget"):
                            cmd = "Start-Process winget -ArgumentList 'install --id Python.Python.3.11 --silent --accept-source-agreements --accept-package-agreements' -Verb RunAs -Wait"
                            await asyncio.to_thread(_subproc.run, ["powershell", "-NoProfile", "-Command", cmd], capture_output=True)
                    except Exception as e:
                        manager.log_live(f"Python uyarısı: {e}")

            _emit("done", "Seçilen tüm bileşenler hazırlandı!", 100.0)
        except Exception as exc:
            _emit("error", f"Kurulum hatası: {exc}", 0.0)

    asyncio.create_task(_worker())
    return {"job_id": job_id}


# --- GITHUB UPDATER ROUTES ---
from github_updater import GitHubUpdater

updater = GitHubUpdater(BASE_DIR, manager.data_dir, current_version="1.0.3")


class UpdaterConfigRequest(BaseModel):
    repo: Optional[str] = None
    channel: Optional[str] = None
    branch: Optional[str] = None
    auto_check: Optional[bool] = None
    github_token: Optional[str] = None


class UpdaterCheckRequest(BaseModel):
    repo: str = ""


class UpdaterApplyRequest(BaseModel):
    download_url: str = ""
    version: str = ""


class UpdaterRollbackRequest(BaseModel):
    backup_name: str = ""


@app.get("/api/updater/status")
async def api_updater_status():
    return JSONResponse(await asyncio.to_thread(updater.get_status))


@app.post("/api/updater/config")
async def api_updater_config(req: UpdaterConfigRequest):
    try:
        st = await asyncio.to_thread(
            updater.configure, req.repo, req.channel, req.branch, req.auto_check, req.github_token
        )
        return JSONResponse(st)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/updater/check")
async def api_updater_check(req: Optional[UpdaterCheckRequest] = None):
    try:
        st = await updater.check_updates(req.repo if req else "")
        return JSONResponse(st)
    except (ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/updater/apply")
async def api_updater_apply(req: Optional[UpdaterApplyRequest] = None):
    try:
        res = await updater.apply_update(
            req.download_url if req else "", req.version if req else ""
        )
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/updater/rollback")
async def api_updater_rollback(req: Optional[UpdaterRollbackRequest] = None):
    try:
        res = await asyncio.to_thread(updater.rollback_backup, req.backup_name if req else "")
        return JSONResponse(res)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="OmniBox Studio 1.0.3")
    parser.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8080")))
    parser.add_argument("--no-browser", action="store_true", help="Otomatik pencere/sekme açma")
    parser.add_argument("--app", action="store_true", help="Uygulama penceresinde aç")
    args = parser.parse_args()

    _apply_windows_branding()
    base_url = f"http://{args.host}:{args.port}"

    if _is_already_running(base_url):
        if not args.no_browser:
            _open_single_browser(base_url, app_mode=True)
        sys.exit(0)

    if not args.no_browser and os.environ.get("ITCHSANDBOX_NO_BROWSER") != "1":
        _open_when_ready(base_url, app_mode=True)

    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")
