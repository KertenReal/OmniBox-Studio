import asyncio
import hashlib
import json
import math
import os
import re
import struct
import subprocess
import time
from pathlib import Path
from typing import Any, Optional

import httpx

VT_API_BASE = "https://www.virustotal.com/api/v3"
MB_API_URL = "https://mb-api.abuse.ch/api/v1/"

SUSPICIOUS_PE_APIS = {
    b"virtualallocex": (18, "Uzak bellek ayırma (VirtualAllocEx)"),
    b"writeprocessmemory": (22, "Başka sürece bellek yazma (WriteProcessMemory)"),
    b"createremotethread": (24, "Uzak iş parçacığı enjeksiyonu (CreateRemoteThread)"),
    b"ntunmapviewofsection": (22, "Process Hollowing göstergesi (NtUnmapViewOfSection)"),
    b"setwindowshookex": (16, "Klavye/pencere kancası (SetWindowsHookEx)"),
    b"getasynckeystate": (12, "Tuş dinleme API'si (GetAsyncKeyState)"),
    b"urldownloadtofile": (18, "Arka planda dosya indirme (URLDownloadToFile)"),
    b"cryptencrypt": (12, "Şifreleme API'si (CryptEncrypt)"),
    b"isdebuggerpresent": (6, "Hata ayıklama koruması / anti-analiz"),
}

SUSPICIOUS_STRINGS = [
    (re.compile(rb"discord(?:app)?\.com/api/webhooks/\d+", re.I), 40, "Discord Webhook veri sızdırma adresi"),
    (re.compile(rb"powershell(?:\.exe)?\s+[^\r\n]{0,80}-enc(?:odedcommand)?\b", re.I), 35, "Gizli/şifreli PowerShell komutu"),
    (re.compile(rb"Invoke-Expression|\bIEX\s*\(", re.I), 25, "Dinamik kod çalıştırma (IEX)"),
    (re.compile(rb"Net\.WebClient|DownloadString\s*\(|DownloadFile\s*\(", re.I), 25, "WebClient uzaktan kod/dosya indirme"),
    (re.compile(rb"reg\s+add\s+[^\r\n]*\\CurrentVersion\\Run", re.I), 30, "Başlangıca kalıcı kayıt defteri ekleme"),
    (re.compile(rb"schtasks(?:\.exe)?\s+/create", re.I), 25, "Zamanlanmış görev oluşturma"),
    (re.compile(rb"(?:curl|wget)\s+[^\r\n]+\|\s*(?:sh|bash)", re.I), 38, "Uzak betiği doğrudan kabukta çalıştırma"),
    (re.compile(rb"\b(?:vssadmin|wbadmin)\s+delete\s+shadows", re.I), 45, "Gölge kopya silme (Ransomware göstergesi)"),
]

SCRIPT_EXTS = {".bat", ".cmd", ".ps1", ".vbs", ".vbe", ".js", ".jse", ".py", ".pyw", ".sh"}


def compute_sha256_and_size(file_path: Path) -> tuple[str, int]:
    h = hashlib.sha256()
    total = 0
    with file_path.open("rb") as f:
        while True:
            chunk = f.read(1024 * 1024)
            if not chunk:
                break
            total += len(chunk)
            h.update(chunk)
    return h.hexdigest(), total


def _shannon_entropy(data: bytes) -> float:
    if not data:
        return 0.0
    counts = [0] * 256
    for b in data:
        counts[b] += 1
    n = len(data)
    ent = 0.0
    for c in counts:
        if c:
            p = c / n
            ent -= p * math.log2(p)
    return ent


def _analyze_pe_and_heuristics(file_path: Path) -> dict[str, Any]:
    findings: list[dict[str, Any]] = []
    score = 0
    is_pe = False
    is_signed = False
    max_entropy = 0.0
    ext = file_path.suffix.lower()

    try:
        size = file_path.stat().st_size
        with file_path.open("rb") as f:
            head = f.read(min(size, 4 * 1024 * 1024))

        if len(head) >= 64 and head[:2] == b"MZ":
            e_lfanew = struct.unpack_from("<I", head, 0x3C)[0]
            if 64 <= e_lfanew + 24 <= len(head) and head[e_lfanew:e_lfanew + 4] == b"PE\x00\x00":
                is_pe = True
                num_sections = struct.unpack_from("<H", head, e_lfanew + 6)[0]
                opt_size = struct.unpack_from("<H", head, e_lfanew + 20)[0]
                opt_off = e_lfanew + 24
                if opt_off + 2 <= len(head):
                    magic = struct.unpack_from("<H", head, opt_off)[0]
                    dd_off = opt_off + (112 if magic == 0x20B else 96)
                    if dd_off + 40 <= len(head):
                        sec_rva, sec_sz = struct.unpack_from("<II", head, dd_off + 32)
                        if sec_rva > 0 and sec_sz > 0:
                            is_signed = True

                sec_table_off = opt_off + opt_size
                for i in range(min(num_sections, 24)):
                    soff = sec_table_off + i * 40
                    if soff + 40 > len(head):
                        break
                    sname = head[soff:soff + 8].split(b"\x00")[0].decode("ascii", errors="replace")
                    raw_sz, raw_ptr = struct.unpack_from("<II", head, soff + 16)
                    if any(pk in sname.lower() for pk in ("upx", "vmp", "themida", "enigma", "aspack")):
                        score += 18
                        findings.append({"level": "warn", "text": f"Sıkıştırılmış/korumalı PE bölümü: {sname}"})
                    if raw_sz > 1024 and raw_ptr + min(raw_sz, 262144) <= len(head):
                        ent = _shannon_entropy(head[raw_ptr:raw_ptr + min(raw_sz, 262144)])
                        max_entropy = max(max_entropy, ent)

                if max_entropy > 7.45:
                    score += 16
                    findings.append({"level": "warn", "text": f"Yüksek entropi ({max_entropy:.2f}/8.0 — paketlenmiş/gizlenmiş ikili dosya olabilir)"})

                if not is_signed:
                    score += 5
                    findings.append({"level": "info", "text": "Dijital yayıncı imzası (Authenticode) yok (bağımsız/indie oyunlarda normal olabilir)."})

        low_blob = head.lower()
        if is_pe:
            api_hits = []
            for api_bytes, (pts, desc) in SUSPICIOUS_PE_APIS.items():
                if api_bytes in low_blob:
                    score += pts
                    api_hits.append(desc)
            if len(api_hits) >= 2:
                findings.append({"level": "warn", "text": f"Hassas sistem API çağrıları: {', '.join(api_hits[:4])}"})
            elif api_hits:
                findings.append({"level": "info", "text": f"Bulunan sistem API: {api_hits[0]}"})

        if ext in SCRIPT_EXTS or is_pe:
            for pat, pts, desc in SUSPICIOUS_STRINGS:
                if pat.search(head):
                    score += pts
                    findings.append({"level": "threat" if pts >= 30 else "warn", "text": desc})

        parts = file_path.name.lower().split(".")
        if len(parts) >= 3 and parts[-1] in ("exe", "scr", "bat", "cmd", "vbs", "ps1") and parts[-2] in ("txt", "pdf", "png", "jpg", "doc", "zip"):
            score += 45
            findings.append({"level": "threat", "text": f"Çift uzantılı aldatıcı dosya adı: {file_path.name}"})

    except Exception as exc:
        findings.append({"level": "info", "text": f"Yerel statik analiz kısmi: {exc}"})

    return {
        "heuristic_score": min(score, 100),
        "is_pe": is_pe,
        "is_signed": is_signed,
        "max_entropy": round(max_entropy, 2),
        "findings": findings,
    }


def _find_mpcmdrun() -> Optional[str]:
    if os.name != "nt":
        return None
    prog_data = Path(os.environ.get("ProgramData", r"C:\ProgramData")) / "Microsoft" / "Windows Defender" / "Platform"
    if prog_data.is_dir():
        cands = sorted(prog_data.glob("*/MpCmdRun.exe"), reverse=True)
        if cands:
            return str(cands[0])
    pf = Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Windows Defender" / "MpCmdRun.exe"
    return str(pf) if pf.is_file() else None


def _run_windows_defender_scan(file_path: Path) -> dict[str, Any]:
    exe = _find_mpcmdrun()
    if not exe:
        return {"available": False, "status": "unavailable", "detail": ""}
    try:
        proc = subprocess.run(
            [exe, "-Scan", "-ScanType", "3", "-File", str(file_path.resolve()), "-DisableRemediation"],
            capture_output=True, text=True, timeout=45,
        )
        out = ((proc.stdout or "") + "\n" + (proc.stderr or "")).strip()
        if proc.returncode == 0:
            return {"available": True, "status": "clean", "detail": "Windows Defender: Tehdit bulunmadı."}
        if proc.returncode == 2:
            return {"available": True, "status": "threat", "detail": out[:800] or "Windows Defender tehdit tespit etti!"}
        return {"available": True, "status": "unknown", "detail": out[:300]}
    except Exception as exc:
        return {"available": True, "status": "error", "detail": str(exc)}


def _parse_retry_after(val: Optional[str], default_sec: int = 60) -> int:
    if not val:
        return default_sec
    s = str(val).strip()
    if s.isdigit():
        return max(5, min(int(s), 86400))
    return default_sec


class SecurityScanner:
    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.cache_path = self.data_dir / "_security_cache.json"
        self.cache: dict[str, Any] = {
            "by_sha256": {},
            "by_path": {},
            "rate_state": {
                "vt_calls": [],
                "vt_cooldown_until": 0.0,
                "vt_cooldown_reason": "",
                "vt_quota_cache": {},
                "mb_calls": [],
                "mb_cooldown_until": 0.0,
                "mb_cooldown_reason": "",
                "mb_last_auth_error": "",
            },
        }
        self._load_cache()

    def _load_cache(self) -> None:
        if self.cache_path.is_file():
            try:
                raw = json.loads(self.cache_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    self.cache["by_sha256"] = raw.get("by_sha256", {})
                    self.cache["by_path"] = raw.get("by_path", {})
                    rs = raw.get("rate_state")
                    if isinstance(rs, dict):
                        self.cache["rate_state"].update(rs)
            except Exception:
                pass

    def _save_cache(self) -> None:
        try:
            now = time.time()
            rs = self.cache["rate_state"]
            rs["vt_calls"] = [t for t in rs.get("vt_calls", []) if now - t < 86400][-600:]
            rs["mb_calls"] = [t for t in rs.get("mb_calls", []) if now - t < 86400][-600:]
            if len(self.cache["by_sha256"]) > 600:
                items = sorted(
                    self.cache["by_sha256"].items(),
                    key=lambda kv: kv[1].get("scanned_at", 0),
                    reverse=True,
                )[:600]
                self.cache["by_sha256"] = dict(items)
            tmp = self.cache_path.with_suffix(".json.tmp")
            tmp.write_text(json.dumps(self.cache, ensure_ascii=False, indent=2), encoding="utf-8")
            os.replace(tmp, self.cache_path)
        except Exception:
            pass

    def _prune_calls(self) -> None:
        now = time.time()
        rs = self.cache["rate_state"]
        rs["vt_calls"] = [t for t in rs.get("vt_calls", []) if now - t < 86400]
        rs["mb_calls"] = [t for t in rs.get("mb_calls", []) if now - t < 86400]

    def _record_vt_call(self) -> None:
        self._prune_calls()
        self.cache["rate_state"]["vt_calls"].append(time.time())

    def _record_mb_call(self) -> None:
        self._prune_calls()
        self.cache["rate_state"]["mb_calls"].append(time.time())

    async def fetch_vt_quotas(self, vt_api_key: str, force: bool = False) -> dict[str, Any]:
        """Queries /users/{apikey}/overall_quotas — per VT docs this endpoint consumes ZERO API quota."""
        if not vt_api_key:
            return {"available": False, "reason": "API anahtarı yok"}
        now = time.time()
        rs = self.cache["rate_state"]
        qc = rs.get("vt_quota_cache") or {}
        key_hash = hashlib.sha256(vt_api_key.encode("utf-8")).hexdigest()[:12]
        if not force and qc.get("key_hash") == key_hash and (now - float(qc.get("fetched_at", 0))) < 20.0:
            return qc

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                r = await client.get(
                    f"{VT_API_BASE}/users/{vt_api_key}/overall_quotas",
                    headers={"x-apikey": vt_api_key},
                )
                if r.status_code == 200:
                    data = (r.json().get("data") or {})
                    def _pick(section: str) -> dict[str, int]:
                        sec = data.get(section) or {}
                        u = sec.get("user") or sec
                        return {
                            "used": int(u.get("used", 0) or 0),
                            "allowed": int(u.get("allowed", 0) or 0),
                        }
                    hourly = _pick("api_requests_hourly")
                    daily = _pick("api_requests_daily")
                    monthly = _pick("api_requests_monthly")
                    res = {
                        "available": True,
                        "key_hash": key_hash,
                        "fetched_at": now,
                        "hourly": hourly,
                        "daily": daily,
                        "monthly": monthly,
                        "daily_exhausted": daily["allowed"] > 0 and daily["used"] >= daily["allowed"],
                        "hourly_exhausted": hourly["allowed"] > 0 and hourly["used"] >= hourly["allowed"],
                        "monthly_exhausted": monthly["allowed"] > 0 and monthly["used"] >= monthly["allowed"],
                    }
                    rs["vt_quota_cache"] = res
                    self._save_cache()
                    return res
                if r.status_code in (401, 403):
                    return {"available": False, "auth_error": True, "reason": "VirusTotal API anahtarı geçersiz veya yetkisiz."}
                if r.status_code == 429:
                    return {"available": False, "rate_limited": True, "reason": "VirusTotal hız limiti aktif."}
        except Exception as exc:
            return {"available": False, "reason": str(exc)}
        return {"available": False}

    def get_local_limit_snapshot(self, has_vt: bool, has_mb: bool) -> dict[str, Any]:
        self._prune_calls()
        now = time.time()
        rs = self.cache["rate_state"]
        vt_calls = rs.get("vt_calls", [])
        mb_calls = rs.get("mb_calls", [])
        vt_min = [t for t in vt_calls if now - t < 60.0]
        mb_min = [t for t in mb_calls if now - t < 60.0]

        vt_cd_rem = max(0, int(float(rs.get("vt_cooldown_until", 0.0)) - now))
        mb_cd_rem = max(0, int(float(rs.get("mb_cooldown_until", 0.0)) - now))
        qc = rs.get("vt_quota_cache") or {}
        daily_allowed = int((qc.get("daily") or {}).get("allowed", 500) or 500)
        is_public_tier = daily_allowed <= 500
        vt_min_limited = is_public_tier and len(vt_min) >= 4
        if vt_min_limited and vt_cd_rem == 0 and vt_min:
            vt_cd_rem = max(1, int(60.0 - (now - min(vt_min))))

        vt_quota_exhausted = bool(qc.get("daily_exhausted") or qc.get("hourly_exhausted") or qc.get("monthly_exhausted"))
        vt_limited = bool(has_vt and (vt_cd_rem > 0 or vt_min_limited or vt_quota_exhausted))
        mb_limited = bool(has_mb and mb_cd_rem > 0)

        return {
            "virustotal": {
                "configured": has_vt,
                "rate_limited": vt_limited,
                "retry_after_sec": vt_cd_rem if vt_limited else 0,
                "reason": (
                    rs.get("vt_cooldown_reason")
                    or ("Günlük/saatlik VirusTotal kotası doldu." if vt_quota_exhausted else "")
                    or (f"Dakikalık 4 sorgu limiti doldu ({vt_cd_rem} sn bekleyin)." if vt_min_limited else "")
                ) if vt_limited else "",
                "local_minute_used": len(vt_min),
                "local_minute_limit": 4 if is_public_tier else None,
                "local_daily_used": len(vt_calls),
                "quota": qc if qc.get("available") else None,
            },
            "malwarebazaar": {
                "configured": has_mb,
                "rate_limited": mb_limited,
                "retry_after_sec": mb_cd_rem if mb_limited else 0,
                "reason": rs.get("mb_cooldown_reason", "") if mb_limited else "",
                "auth_error": rs.get("mb_last_auth_error", ""),
                "local_minute_used": len(mb_min),
                "local_daily_used": len(mb_calls),
            },
        }

    async def check_limits(self, vt_api_key: str = "", mb_api_key: str = "") -> dict[str, Any]:
        if vt_api_key:
            await self.fetch_vt_quotas(vt_api_key, force=False)
        return self.get_local_limit_snapshot(bool(vt_api_key), bool(mb_api_key))

    def list_history(self) -> list[dict[str, Any]]:
        items = list(self.cache["by_sha256"].values())
        items.sort(key=lambda x: x.get("scanned_at", 0), reverse=True)
        return items[:100]

    async def _query_virustotal_hash(self, sha256: str, vt_api_key: str) -> dict[str, Any]:
        gui_url = f"https://www.virustotal.com/gui/file/{sha256}"
        if not vt_api_key:
            return {"queried": False, "found": False, "gui_url": gui_url, "reason": "API anahtarı girilmedi (SHA-256 sayfası hazır)."}

        rs = self.cache["rate_state"]
        now = time.time()
        cd_rem = int(float(rs.get("vt_cooldown_until", 0.0)) - now)
        if cd_rem > 0:
            return {
                "queried": False,
                "found": False,
                "rate_limited": True,
                "retry_after_sec": cd_rem,
                "gui_url": gui_url,
                "error": f"VirusTotal hız limitine takıldı ({cd_rem} sn sonra tekrar deneyin).",
            }

        quota = await self.fetch_vt_quotas(vt_api_key)
        if quota.get("auth_error"):
            return {"queried": False, "found": False, "auth_error": True, "gui_url": gui_url, "error": quota.get("reason")}
        if quota.get("daily_exhausted") or quota.get("hourly_exhausted") or quota.get("monthly_exhausted"):
            rs["vt_cooldown_until"] = now + 300.0
            rs["vt_cooldown_reason"] = "VirusTotal kota limiti doldu (saatlik/günlük/aylık)."
            self._save_cache()
            return {
                "queried": False,
                "found": False,
                "rate_limited": True,
                "quota": quota,
                "gui_url": gui_url,
                "error": "VirusTotal günlük/saatlik/aylık API kotası doldu!",
            }

        self._prune_calls()
        vt_min = [t for t in rs.get("vt_calls", []) if now - t < 60.0]
        daily_allowed = int((quota.get("daily") or {}).get("allowed", 500) or 500)
        if daily_allowed <= 500 and len(vt_min) >= 4:
            wait_s = max(1, int(60.0 - (now - min(vt_min))))
            rs["vt_cooldown_until"] = now + wait_s
            rs["vt_cooldown_reason"] = f"VirusTotal ücretsiz API dakikada en fazla 4 sorgu limitine ulaştı ({wait_s} sn bekleyin)."
            self._save_cache()
            return {
                "queried": False,
                "found": False,
                "rate_limited": True,
                "retry_after_sec": wait_s,
                "quota": quota,
                "gui_url": gui_url,
                "error": rs["vt_cooldown_reason"],
            }

        headers = {"x-apikey": vt_api_key}
        try:
            self._record_vt_call()
            async with httpx.AsyncClient(timeout=20.0) as client:
                r = await client.get(f"{VT_API_BASE}/files/{sha256}", headers=headers)
                if r.status_code == 404:
                    rs["vt_cooldown_until"] = 0.0
                    rs["vt_cooldown_reason"] = ""
                    self._save_cache()
                    return {"queried": True, "found": False, "gui_url": gui_url, "quota": quota, "reason": "Dosya henüz VirusTotal veritabanında yok."}
                if r.status_code in (401, 403):
                    return {"queried": True, "found": False, "auth_error": True, "gui_url": gui_url, "error": "VirusTotal API anahtarı geçersiz veya yetkisiz."}
                if r.status_code in (429, 204):
                    ra = _parse_retry_after(r.headers.get("Retry-After"), 60)
                    rs["vt_cooldown_until"] = time.time() + ra
                    rs["vt_cooldown_reason"] = f"VirusTotal API hız/kota limiti aşıldı (HTTP {r.status_code}, {ra} sn bekleyin)."
                    self._save_cache()
                    return {
                        "queried": True,
                        "found": False,
                        "rate_limited": True,
                        "retry_after_sec": ra,
                        "quota": quota,
                        "gui_url": gui_url,
                        "error": rs["vt_cooldown_reason"],
                    }
                if r.status_code != 200:
                    err_code = ""
                    try:
                        err_code = ((r.json().get("error") or {}).get("code") or "")
                    except Exception:
                        pass
                    if err_code in ("QuotaExceededError", "TooManyRequestsError"):
                        rs["vt_cooldown_until"] = time.time() + 60
                        rs["vt_cooldown_reason"] = f"VirusTotal kotası doldu ({err_code})."
                        self._save_cache()
                        return {"queried": True, "found": False, "rate_limited": True, "retry_after_sec": 60, "gui_url": gui_url, "error": rs["vt_cooldown_reason"]}
                    return {"queried": True, "found": False, "gui_url": gui_url, "error": f"VT HTTP {r.status_code}"}

                rs["vt_cooldown_until"] = 0.0
                rs["vt_cooldown_reason"] = ""
                attrs = (r.json().get("data") or {}).get("attributes") or {}
                stats = attrs.get("last_analysis_stats") or {}
                mal = int(stats.get("malicious", 0) or 0)
                susp = int(stats.get("suspicious", 0) or 0)
                undet = int(stats.get("undetected", 0) or 0)
                harmless = int(stats.get("harmless", 0) or 0)
                total = mal + susp + undet + harmless
                results = attrs.get("last_analysis_results") or {}
                detections = [
                    {"engine": eng, "category": info.get("category"), "result": info.get("result")}
                    for eng, info in results.items()
                    if info.get("category") in ("malicious", "suspicious")
                ][:12]
                threat_label = (attrs.get("popular_threat_classification") or {}).get("suggested_threat_label") or ""
                self._save_cache()
                return {
                    "queried": True,
                    "found": True,
                    "gui_url": gui_url,
                    "malicious": mal,
                    "suspicious": susp,
                    "total_engines": total,
                    "vt_size": attrs.get("size"),
                    "threat_label": threat_label,
                    "detections": detections,
                    "quota": quota,
                }
        except Exception as exc:
            return {"queried": True, "found": False, "gui_url": gui_url, "error": str(exc)}

    async def upload_to_virustotal(self, file_path: Path, vt_api_key: str) -> dict[str, Any]:
        if not vt_api_key:
            raise RuntimeError("VirusTotal'a dosya yüklemek için API anahtarı gereklidir.")
        sha256, size = await asyncio.to_thread(compute_sha256_and_size, file_path)
        gui_url = f"https://www.virustotal.com/gui/file/{sha256}"
        if size > 650 * 1024 * 1024:
            raise RuntimeError("VirusTotal API en fazla 650 MB dosya yüklemeyi destekler.")

        rs = self.cache["rate_state"]
        now = time.time()
        cd_rem = int(float(rs.get("vt_cooldown_until", 0.0)) - now)
        if cd_rem > 0:
            raise RuntimeError(f"VirusTotal hız limiti aktif ({cd_rem} sn sonra tekrar deneyin).")

        headers = {"x-apikey": vt_api_key}
        async with httpx.AsyncClient(timeout=180.0) as client:
            upload_url = f"{VT_API_BASE}/files"
            if size > 32 * 1024 * 1024:
                self._record_vt_call()
                ur = await client.get(f"{VT_API_BASE}/files/upload_url", headers=headers)
                if ur.status_code in (429, 204):
                    ra = _parse_retry_after(ur.headers.get("Retry-After"), 60)
                    rs["vt_cooldown_until"] = time.time() + ra
                    rs["vt_cooldown_reason"] = f"VirusTotal yükleme hız limiti (HTTP {ur.status_code})."
                    self._save_cache()
                    raise RuntimeError(f"VirusTotal kota/hız limiti aşıldı ({ra} sn bekleyin).")
                if ur.status_code != 200:
                    raise RuntimeError(f"VT upload_url hatası (HTTP {ur.status_code}).")
                upload_url = ur.json().get("data")

            with file_path.open("rb") as f:
                resp = await client.post(upload_url, headers=headers, files={"file": (file_path.name, f)})
            if resp.status_code in (429, 204):
                ra = _parse_retry_after(resp.headers.get("Retry-After"), 60)
                rs["vt_cooldown_until"] = time.time() + ra
                rs["vt_cooldown_reason"] = f"VirusTotal yükleme kotası doldu (HTTP {resp.status_code})."
                self._save_cache()
                raise RuntimeError(f"VirusTotal yükleme hız/kota limitine takıldı ({ra} sn bekleyin).")
            if resp.status_code not in (200, 201):
                raise RuntimeError(f"VirusTotal yükleme başarısız (HTTP {resp.status_code}): {resp.text[:200]}")
            analysis_id = (resp.json().get("data") or {}).get("id")

            if analysis_id:
                for _ in range(9):
                    await asyncio.sleep(2.0)
                    self._record_vt_call()
                    ar = await client.get(f"{VT_API_BASE}/analyses/{analysis_id}", headers=headers)
                    if ar.status_code in (429, 204):
                        break
                    if ar.status_code == 200:
                        st = ((ar.json().get("data") or {}).get("attributes") or {}).get("status")
                        if st == "completed":
                            break

        res = await self.scan_file(file_path, vt_api_key=vt_api_key, force_rescan=True, use_defender=False)
        res["uploaded_to_vt"] = True
        res["gui_url"] = gui_url
        return res

    async def _query_malwarebazaar(self, sha256: str, mb_api_key: str) -> dict[str, Any]:
        if not mb_api_key:
            return {"queried": False, "found": False, "reason": "MalwareBazaar Auth-Key girilmedi."}

        rs = self.cache["rate_state"]
        now = time.time()
        cd_rem = int(float(rs.get("mb_cooldown_until", 0.0)) - now)
        if cd_rem > 0:
            return {
                "queried": False,
                "found": False,
                "rate_limited": True,
                "retry_after_sec": cd_rem,
                "error": f"MalwareBazaar hız limiti aktif ({cd_rem} sn bekleyin).",
            }

        try:
            self._record_mb_call()
            async with httpx.AsyncClient(timeout=12.0) as client:
                r = await client.post(
                    MB_API_URL,
                    headers={"Auth-Key": mb_api_key},
                    data={"query": "get_info", "hash": sha256},
                )
                if r.status_code == 429:
                    ra = _parse_retry_after(r.headers.get("Retry-After"), 60)
                    rs["mb_cooldown_until"] = time.time() + ra
                    rs["mb_cooldown_reason"] = f"MalwareBazaar API hız limitine takıldı (HTTP 429, {ra} sn bekleyin)."
                    self._save_cache()
                    return {"queried": True, "found": False, "rate_limited": True, "retry_after_sec": ra, "error": rs["mb_cooldown_reason"]}

                if r.status_code in (401, 403):
                    rs["mb_last_auth_error"] = f"MalwareBazaar Auth-Key reddedildi (HTTP {r.status_code})."
                    self._save_cache()
                    return {"queried": True, "found": False, "auth_error": True, "error": rs["mb_last_auth_error"]}

                if r.status_code == 200:
                    j = r.json()
                    qst = str(j.get("query_status") or "").lower()
                    if qst == "ok" and j.get("data"):
                        rs["mb_cooldown_until"] = 0.0
                        rs["mb_cooldown_reason"] = ""
                        rs["mb_last_auth_error"] = ""
                        d0 = j["data"][0]
                        self._save_cache()
                        return {
                            "queried": True,
                            "found": True,
                            "signature": d0.get("signature") or "MalwareBazaar Threat",
                            "tags": d0.get("tags") or [],
                        }
                    if qst in ("hash_not_found", "file_not_found", "no_results"):
                        rs["mb_cooldown_until"] = 0.0
                        rs["mb_cooldown_reason"] = ""
                        rs["mb_last_auth_error"] = ""
                        self._save_cache()
                        return {"queried": True, "found": False, "reason": "MalwareBazaar veritabanında zararlı kaydı yok."}
                    if qst in ("missing_auth_key", "invalid_auth_key", "user_blacklisted"):
                        rs["mb_last_auth_error"] = f"MalwareBazaar Auth-Key hatası: {qst}"
                        self._save_cache()
                        return {"queried": True, "found": False, "auth_error": True, "error": rs["mb_last_auth_error"]}
                    if "rate" in qst or "limit" in qst or "many" in qst or "quota" in qst:
                        rs["mb_cooldown_until"] = time.time() + 60
                        rs["mb_cooldown_reason"] = f"MalwareBazaar hız/kota limiti: {qst}"
                        self._save_cache()
                        return {"queried": True, "found": False, "rate_limited": True, "retry_after_sec": 60, "error": rs["mb_cooldown_reason"]}
                    return {"queried": True, "found": False, "error": f"MalwareBazaar yanıtı: {qst or 'bilinmeyen'}"}
                return {"queried": True, "found": False, "error": f"MalwareBazaar HTTP {r.status_code}"}
        except Exception as exc:
            return {"queried": True, "found": False, "error": f"MalwareBazaar bağlantı hatası: {exc}"}

    async def scan_file(
        self,
        file_path: Path,
        vt_api_key: str = "",
        mb_api_key: str = "",
        force_rescan: bool = False,
        use_defender: bool = True,
    ) -> dict[str, Any]:
        if not file_path.is_file():
            raise FileNotFoundError(f"Taranacak dosya bulunamadı: {file_path}")

        sha256, size = await asyncio.to_thread(compute_sha256_and_size, file_path)
        path_key = str(file_path.resolve())
        prev_by_path = self.cache["by_path"].get(path_key)
        updated_file = bool(prev_by_path and (prev_by_path.get("sha256") != sha256 or prev_by_path.get("size") != size))

        cached = self.cache["by_sha256"].get(sha256)
        vt_key = vt_api_key.strip()
        mb_key = mb_api_key.strip()
        now = time.time()
        rs = self.cache["rate_state"]

        def _vt_cache_ok() -> bool:
            if not vt_key:
                return True
            cvt = (cached or {}).get("virustotal") or {}
            if cvt.get("queried") and not cvt.get("rate_limited") and not cvt.get("error"):
                return True
            # If VT is currently cooling down, avoid hammering again
            return float(rs.get("vt_cooldown_until", 0.0)) > now

        def _mb_cache_ok() -> bool:
            if not mb_key:
                return True
            cmb = (cached or {}).get("malwarebazaar") or {}
            if cmb.get("queried") and not cmb.get("rate_limited") and not cmb.get("error"):
                return True
            return float(rs.get("mb_cooldown_until", 0.0)) > now

        can_use_cache = (
            not force_rescan
            and cached is not None
            and cached.get("size") == size
            and _vt_cache_ok()
            and _mb_cache_ok()
        )
        if can_use_cache:
            out = dict(cached)
            out["from_scan_cache"] = True
            out["same_file_verified"] = True
            out["updated_file"] = False
            out["filename"] = file_path.name
            out["file_path"] = path_key
            out["limits"] = self.get_local_limit_snapshot(bool(vt_key), bool(mb_key))
            return out

        heur_task = asyncio.to_thread(_analyze_pe_and_heuristics, file_path)
        vt_task = self._query_virustotal_hash(sha256, vt_key)
        mb_task = self._query_malwarebazaar(sha256, mb_key)
        def_task = asyncio.to_thread(_run_windows_defender_scan, file_path) if use_defender else asyncio.sleep(0, result={"available": False, "status": "skipped"})

        heur, vt_res, mb_res, def_res = await asyncio.gather(heur_task, vt_task, mb_task, def_task)

        verdict = "clean"
        reasons: list[str] = []
        rate_limit_warnings: list[str] = []
        vt_mal = int(vt_res.get("malicious", 0) or 0)
        vt_susp = int(vt_res.get("suspicious", 0) or 0)

        if vt_mal > 0:
            verdict = "threat"
            reasons.append(f"VirusTotal: {vt_mal}/{vt_res.get('total_engines', '?')} antivirüs motoru TEHDİT tespit etti ({vt_res.get('threat_label') or 'Zararlı'})!")
        elif vt_susp > 0:
            verdict = "caution" if vt_susp == 1 else "threat"
            reasons.append(f"VirusTotal: {vt_susp} motor şüpheli davranış işaretledi.")

        if def_res.get("status") == "threat":
            verdict = "threat"
            reasons.append("Microsoft Defender yerel taramada TEHDİT tespit etti!")

        if mb_res.get("found"):
            verdict = "threat"
            reasons.append(f"MalwareBazaar veritabanında eşleşti: {mb_res.get('signature')}")

        if vt_res.get("rate_limited") or vt_res.get("auth_error") or vt_res.get("error"):
            msg = vt_res.get("error") or "VirusTotal sorgusu tamamlanamadı."
            rate_limit_warnings.append(msg)
            reasons.append(f"⚠ {msg}")
            if verdict == "clean" and vt_res.get("rate_limited"):
                verdict = "caution"

        if mb_res.get("rate_limited") or mb_res.get("auth_error") or mb_res.get("error"):
            msg = mb_res.get("error") or "MalwareBazaar sorgusu tamamlanamadı."
            rate_limit_warnings.append(msg)
            reasons.append(f"⚠ {msg}")
            if verdict == "clean" and mb_res.get("rate_limited"):
                verdict = "caution"

        h_score = int(heur.get("heuristic_score", 0))
        if h_score >= 55:
            verdict = "threat"
            reasons.append(f"Yüksek yerel sezgisel risk puanı ({h_score}/100).")
        elif h_score >= 25 and verdict == "clean":
            verdict = "caution"
            reasons.append(f"Orta düzey yerel sezgisel uyarı ({h_score}/100).")

        for fnd in heur.get("findings", []):
            if fnd.get("level") in ("threat", "warn"):
                reasons.append(fnd["text"])

        limits = self.get_local_limit_snapshot(bool(vt_key), bool(mb_key))
        record = {
            "filename": file_path.name,
            "file_path": path_key,
            "sha256": sha256,
            "size": size,
            "verdict": verdict,
            "reasons": reasons,
            "rate_limit_warnings": rate_limit_warnings,
            "limits": limits,
            "heuristic": heur,
            "defender": def_res,
            "virustotal": vt_res,
            "malwarebazaar": mb_res,
            "gui_url": vt_res.get("gui_url"),
            "from_scan_cache": False,
            "same_file_verified": True,
            "updated_file": updated_file,
            "scanned_at": time.time(),
        }

        self.cache["by_sha256"][sha256] = record
        self.cache["by_path"][path_key] = {"sha256": sha256, "size": size, "scanned_at": record["scanned_at"]}
        self._save_cache()
        return record
