import asyncio
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Optional
from urllib.parse import parse_qs, unquote, urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

APK_SITE_DOMAINS = (
    "apkmirror.com",
    "apkpure.com",
    "apkpure.net",
    "d.apkpure.com",
    "winudf.com",
    "happymod.to",
    "happymod.com",
    "uptodown.com",
    "f-droid.org",
    "apt.izzysoft.de",
    "apkvision.org",
    "dl.apkvision.org",
    "latestmodapks.com",
    "apkcombo.com",
    "apkcombo.app",
    "apkmody.com",
    "apkmody.io",
    "an1.com",
    "liteapks.com",
    "modyolo.com",
    "malavida.com",
    "apkdone.com",
    "apkmonk.com",
    "apkgk.com",
    "apkflash.com",
    "apksfull.com",
    "androeed.ru",
    "androeed.store",
    "5play.ru",
    "5play.org",
    "rexdl.com",
    "revdl.com",
    "pdalife.to",
    "play.google.com",
)

EXTERNAL_HOST_HINTS = (
    "sfile.co",
    "sfile.mobi",
    "mediafire.com",
    "modsfire.com",
    "apkadmin.com",
    "uploadrar.com",
    "mega.nz",
    "drive.google.com",
)

PKG_RE = re.compile(r"^[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z0-9_]+){1,8}$")
VERSION_SEG_RE = re.compile(r"^v?\d+(?:\.\d+)+$", re.I)
APK_EXT_RE = re.compile(r"\.(apk|xapk|apkm|apks)(?:$|[?#&])", re.I)
_WIN_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0


def _host(url: str) -> str:
    return (urlparse(url).hostname or "").lower()


def _safe_validate(url: str, validate_fn) -> str:
    if not url or not url.startswith(("http://", "https://")):
        return ""
    try:
        return validate_fn(url)
    except Exception:
        return ""


def is_apk_site_url(url: str) -> bool:
    h = _host(url)
    if not h:
        return False
    for dom in APK_SITE_DOMAINS:
        if h == dom or h.endswith("." + dom):
            return True
    return False


def detect_apk_source_kind(url: str) -> str:
    h = _host(url)
    if "apkmirror.com" in h:
        return "apkmirror"
    if "apkpure." in h or "winudf.com" in h:
        return "apkpure"
    if "happymod." in h:
        return "happymod"
    if "uptodown.com" in h:
        return "uptodown"
    if "f-droid.org" in h or "izzysoft.de" in h:
        return "fdroid"
    if "apkvision." in h:
        return "apkvision"
    if "play.google.com" in h:
        return "playstore"
    return "apk-site"


def _is_cf_challenge(status_code: int, text: str) -> bool:
    if status_code in (403, 429, 503):
        return True
    head = (text or "")[:8000]
    markers = (
        "Just a moment...",
        "cf-browser-verification",
        "Attention Required! | Cloudflare",
        "__cf_chl_",
        "challenge-platform",
    )
    return any(m in head for m in markers)


def _find_headless_browser() -> Optional[Path]:
    if os.name == "nt":
        cands = [
            Path(os.environ.get("ProgramFiles(x86)", "")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", "")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", "")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("LocalAppData", "")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("LocalAppData", "")) / "BraveSoftware/Brave-Browser/Application/brave.exe",
        ]
        for c in cands:
            if c.is_file():
                return c
    else:
        for cmd in ("google-chrome", "chromium", "chromium-browser", "microsoft-edge"):
            found = shutil.which(cmd)
            if found:
                return Path(found)
    return None


def _curl_fetch_sync(url: str, headers: dict[str, str], timeout: int = 22) -> tuple[int, str, str]:
    curl_bin = shutil.which("curl.exe") or shutil.which("curl")
    if not curl_bin:
        return 0, url, ""
    cmd = [
        curl_bin, "-L", "-sS", "--compressed",
        "--proto", "=http,https", "--proto-redir", "=http,https", "--max-redirs", "6",
        "--max-time", str(timeout),
        "-w", "\n__OMNI_CODE__:%{http_code}\n__OMNI_URL__:%{url_effective}",
    ]
    for k, v in headers.items():
        if k.lower() != "accept-encoding":
            cmd.extend(["-H", f"{k}: {v}"])
    cmd.append(url)
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=timeout + 4, creationflags=_WIN_FLAGS)
        raw = proc.stdout.decode("utf-8", errors="replace")
        body = raw
        code = 200 if proc.returncode == 0 else 0
        eff_url = url
        idx = raw.rfind("\n__OMNI_CODE__:")
        if idx >= 0:
            tail = raw[idx:]
            body = raw[:idx]
            m_code = re.search(r"__OMNI_CODE__:(\d+)", tail)
            m_url = re.search(r"__OMNI_URL__:([^\r\n]+)", tail)
            if m_code:
                code = int(m_code.group(1))
            if m_url:
                eff_url = m_url.group(1).strip()
        return code, eff_url, body
    except Exception:
        return 0, url, ""


def _curl_probe_sync(url: str, headers: dict[str, str], timeout: int = 12) -> dict[str, Any]:
    curl_bin = shutil.which("curl.exe") or shutil.which("curl")
    if not curl_bin:
        return {"ok": False, "status": 0, "final_url": url, "filename": "", "size_bytes": None, "content_type": ""}
    cmd = [
        curl_bin, "-I", "-L", "-sS",
        "--proto", "=http,https", "--proto-redir", "=http,https", "--max-redirs", "6",
        "--max-time", str(timeout),
        "-w", "__OMNI_URL__:%{url_effective}\n__OMNI_CODE__:%{http_code}\n",
    ]
    for k, v in headers.items():
        if k.lower() != "accept-encoding":
            cmd.extend(["-H", f"{k}: {v}"])
    cmd.append(url)
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=timeout + 4, creationflags=_WIN_FLAGS)
        raw = proc.stdout.decode("utf-8", errors="replace")
        m_code = re.findall(r"__OMNI_CODE__:(\d+)", raw)
        m_url = re.findall(r"__OMNI_URL__:([^\r\n]+)", raw)
        code = int(m_code[-1]) if m_code else 0
        eff = m_url[-1].strip() if m_url else url
        last_block = raw.rsplit("HTTP/", 1)[-1] if "HTTP/" in raw else raw
        ct = ""
        cd = ""
        cl = None
        for line in last_block.splitlines():
            low = line.lower()
            if low.startswith("content-type:"):
                ct = line.split(":", 1)[1].strip().lower()
            elif low.startswith("content-disposition:"):
                cd = line.split(":", 1)[1].strip()
            elif low.startswith("content-length:"):
                val = line.split(":", 1)[1].strip()
                if val.isdigit():
                    cl = int(val)
        return {
            "ok": code in (200, 206) and "text/html" not in ct,
            "status": code,
            "final_url": eff,
            "filename": _parse_cd_filename(cd) or Path(urlparse(eff).path).name,
            "size_bytes": cl,
            "content_type": ct,
        }
    except Exception:
        return {"ok": False, "status": 0, "final_url": url, "filename": "", "size_bytes": None, "content_type": ""}


def _headless_dump_sync(url: str, timeout: int = 16) -> str:
    browser = _find_headless_browser()
    if not browser:
        return ""
    tmp_dir = tempfile.mkdtemp(prefix="omni_dom_")
    try:
        cmd = [
            str(browser),
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            f"--user-data-dir={tmp_dir}",
            f"--user-agent={USER_AGENT}",
            "--virtual-time-budget=5500",
            "--dump-dom",
            url,
        ]
        proc = subprocess.run(
            cmd, capture_output=True, text=True, encoding="utf-8", errors="replace",
            timeout=timeout, creationflags=_WIN_FLAGS,
        )
        return proc.stdout or ""
    except Exception:
        return ""
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


async def smart_fetch_html(
    url: str,
    validate_fn,
    referer: str = "",
    allow_headless: bool = True,
) -> tuple[int, str, str]:
    clean = validate_fn(url)
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
        "Upgrade-Insecure-Requests": "1",
    }
    if referer:
        headers["Referer"] = referer

    status = 0
    final_url = clean
    html_text = ""

    try:
        async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=20.0) as client:
            async with client.stream("GET", clean) as r:
                status = r.status_code
                final_url = _safe_validate(str(r.url), validate_fn) or clean
                ct = (r.headers.get("content-type") or "").lower()
                if not ct or any(t in ct for t in ("text/html", "application/xhtml", "text/plain", "application/xml")):
                    chunks: list[bytes] = []
                    total = 0
                    async for ch in r.aiter_bytes(chunk_size=65536):
                        total += len(ch)
                        chunks.append(ch)
                        if total >= 2 * 1024 * 1024:
                            break
                    html_text = b"".join(chunks).decode("utf-8", errors="replace")
    except Exception:
        status = 0

    if status == 200 and html_text and not _is_cf_challenge(status, html_text):
        return status, final_url, html_text

    try:
        from curl_cffi.requests import AsyncSession  # type: ignore
        async with AsyncSession(impersonate="chrome") as s:
            r2 = await s.get(clean, headers=headers, timeout=20)
            ct2 = (r2.headers.get("content-type") or "").lower()
            if r2.status_code == 200 and (not ct2 or "html" in ct2) and not _is_cf_challenge(r2.status_code, r2.text):
                v2 = _safe_validate(str(r2.url), validate_fn) or clean
                return r2.status_code, v2, r2.text
    except Exception:
        pass

    c_code, c_url, c_body = await asyncio.to_thread(_curl_fetch_sync, clean, headers)
    c_url_safe = _safe_validate(c_url, validate_fn) or final_url
    if c_code == 200 and c_body and not _is_cf_challenge(c_code, c_body):
        return c_code, c_url_safe, c_body

    if allow_headless:
        dom = await asyncio.to_thread(_headless_dump_sync, clean)
        if dom and len(dom) > 400 and not _is_cf_challenge(200, dom):
            return 200, final_url, dom

    if html_text:
        return status, final_url, html_text
    return status or c_code, c_url_safe, c_body


def _parse_cd_filename(cd: str) -> str:
    if not cd:
        return ""
    m_star = re.search(r"filename\*\s*=\s*(?:UTF-8''|utf-8'')?([^;\r\n]+)", cd)
    if m_star:
        return unquote(m_star.group(1).strip().strip("\"'"))
    m_plain = re.search(r'filename\s*=\s*"?([^";\r\n]+)"?', cd)
    if m_plain:
        return unquote(m_plain.group(1).strip().strip("\"'"))
    return ""


async def probe_binary_url(url: str, validate_fn, referer: str = "") -> dict[str, Any]:
    clean = _safe_validate(url, validate_fn)
    if not clean:
        return {"ok": False, "status": 0, "final_url": url, "filename": "", "size_bytes": None, "content_type": ""}
    headers = {"User-Agent": USER_AGENT, "Accept": "*/*"}
    if referer:
        headers["Referer"] = referer
    res = {"ok": False, "status": 0, "final_url": clean, "filename": "", "size_bytes": None, "content_type": ""}
    try:
        async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=14.0) as client:
            r = await client.head(clean)
            if r.status_code in (405, 501):
                async with client.stream("GET", clean) as gr:
                    ct = (gr.headers.get("content-type") or "").lower()
                    cd = gr.headers.get("content-disposition", "")
                    cl = gr.headers.get("content-length")
                    res = {
                        "ok": gr.status_code in (200, 206) and "text/html" not in ct,
                        "status": gr.status_code,
                        "final_url": _safe_validate(str(gr.url), validate_fn) or clean,
                        "filename": _parse_cd_filename(cd) or Path(str(gr.url.path)).name,
                        "size_bytes": int(cl) if (cl and cl.isdigit()) else None,
                        "content_type": ct,
                    }
            else:
                ct = (r.headers.get("content-type") or "").lower()
                cd = r.headers.get("content-disposition", "")
                cl = r.headers.get("content-length")
                res = {
                    "ok": r.status_code == 200 and "text/html" not in ct,
                    "status": r.status_code,
                    "final_url": _safe_validate(str(r.url), validate_fn) or clean,
                    "filename": _parse_cd_filename(cd) or Path(str(r.url.path)).name,
                    "size_bytes": int(cl) if (cl and cl.isdigit()) else None,
                    "content_type": ct,
                }
    except Exception:
        pass

    if not res["ok"] and res["status"] in (0, 403, 429, 503):
        cres = await asyncio.to_thread(_curl_probe_sync, clean, headers)
        if cres["status"]:
            cres["final_url"] = _safe_validate(cres["final_url"], validate_fn) or clean
            return cres
    return res


def _fmt_size(size_b: Optional[int], fallback: str = "") -> str:
    if isinstance(size_b, int) and size_b > 0:
        if size_b >= 1024 * 1024:
            return f"{size_b / (1024 * 1024):.1f} MB"
        return f"{size_b / 1024:.0f} KB"
    return fallback


def _extract_package_from_url(url: str) -> str:
    parsed = urlparse(url)
    qs = parse_qs(parsed.query)
    for k in ("id", "package", "pkg", "p"):
        if k in qs and qs[k]:
            cand = qs[k][0].strip()
            if PKG_RE.match(cand) and not VERSION_SEG_RE.match(cand):
                return cand
    bad_suffixes = (
        ".html", ".htm", ".php", ".aspx", ".jsp", ".cgi",
        ".apk", ".xapk", ".apkm", ".apks", ".zip", ".rar", ".7z", ".tar", ".gz",
        ".exe", ".msi", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".json", ".xml",
        ".css", ".js", ".com", ".net", ".org", ".io", ".to",
    )
    parts = [p for p in parsed.path.split("/") if p]
    for seg in reversed(parts):
        if PKG_RE.match(seg) and not VERSION_SEG_RE.match(seg) and not seg.lower().endswith(bad_suffixes):
            if any(len(sub) >= 2 and any(ch.isalpha() for ch in sub) for sub in seg.split(".")):
                return seg
    return ""


def _meta_from_soup(soup: BeautifulSoup, fallback_title: str) -> tuple[str, str, str]:
    title = ""
    og_t = soup.select_one('meta[property="og:title"]')
    if og_t and og_t.get("content"):
        title = og_t["content"].strip()
    if not title:
        h1 = soup.select_one("h1")
        if h1:
            title = h1.get_text(" ", strip=True)
    if not title and soup.title:
        title = soup.title.get_text(strip=True)

    cover = ""
    og_img = soup.select_one('meta[property="og:image"]')
    if og_img and og_img.get("content"):
        cover = og_img["content"].strip()

    desc = ""
    og_d = soup.select_one('meta[name="description"], meta[property="og:description"]')
    if og_d and og_d.get("content"):
        desc = og_d["content"].strip()[:280]

    return title or fallback_title, cover, desc


def _make_upload(
    uid: str,
    filename: str,
    direct_url: str,
    display_name: str = "",
    size_text: str = "",
    size_bytes: Optional[int] = None,
    compat_reason: str = "Uygulama Yereli Android (App-Local)",
    score: float = 110.0,
) -> dict[str, Any]:
    return {
        "id": uid,
        "filename": filename,
        "display_name": display_name or filename,
        "size_text": _fmt_size(size_bytes, size_text),
        "size_bytes": size_bytes,
        "platforms": ["android"],
        "recommended_score": score,
        "is_recommended": False,
        "compat_status": "ready",
        "compat_reason": compat_reason,
        "direct_url": direct_url,
    }


async def _fetch_apkpure_signed_urls(pkg: str, validate_fn) -> tuple[str, list[dict[str, Any]]]:
    """APKPure mobil API'lerinden en güncel 1 XAPK + 1 APK imzalı indirme linkini (tekrarsız) çeker."""
    uploads: list[dict[str, Any]] = []
    seen_formats: set[str] = set()
    seen_urls: set[str] = set()
    title = pkg

    # 1. Öncelik: JSON sürüm listesi (sürüm adı ve dosya boyutunu doğrudan verir)
    tapi_url = f"https://tapi.pureapk.com/v3/get_app_his_version?package_name={pkg}&hl=en"
    tapi_headers = {
        "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 13; Pixel 5 Build/TQ3A.230901.001); APKPure/3.20.34 (Aegon)",
        "User-Agent-WebView": USER_AGENT,
        "Ual-Access-Businessid": "projecta",
        "Ual-Access-ProjectA": '{"device_info":{"abis":["x86_64","arm64-v8a","armeabi-v7a","armeabi"],"android_id":"50f838123d9a9c94","os_ver":"33","os_ver_name":"13","platform":1},"host_app_info":{"pkg_name":"com.apkpure.aegon","sdk_ver":"3.20.34","version_code":3203427,"version_name":"3.20.34"}}',
    }
    try:
        async with httpx.AsyncClient(headers=tapi_headers, follow_redirects=True, timeout=12.0) as client:
            r = await client.get(tapi_url)
            if r.status_code == 200:
                raw_d = r.json(); data = raw_d if isinstance(raw_d, dict) else {}
                if isinstance(data, dict):
                  for idx, ver in enumerate((data.get("version_list") or [])[:12]):
                    if idx == 0 and ver.get("title"):
                        title = str(ver["title"])
                    asset = ver.get("asset") or {}
                    urls = asset.get("urls") or []
                    if not urls:
                        continue
                    u_str = _safe_validate(str(urls[0]), validate_fn)
                    if not u_str or u_str in seen_urls:
                        continue
                    atype = str(asset.get("type") or "").upper()
                    is_xapk = "XAPK" in atype or ".xapk" in u_str.lower() or "/xapk/" in u_str.lower()
                    fmt_key = "XAPK" if is_xapk else "APK"
                    if fmt_key in seen_formats:
                        continue
                    seen_formats.add(fmt_key)
                    seen_urls.add(u_str)
                    ext = ".xapk" if is_xapk else ".apk"
                    vname = str(ver.get("version_name") or "").strip()
                    ver_tag = f" v{vname}" if vname else ""
                    uploads.append(_make_upload(
                        f"apkpure_tapi_{fmt_key.lower()}",
                        f"{pkg}{('_' + vname) if vname else ''}{ext}",
                        u_str,
                        display_name=f"{title}{ver_tag} ({fmt_key})",
                        size_bytes=asset.get("size"),
                        compat_reason=f"APKPure İmzalı {fmt_key}",
                        score=126.0 if is_xapk else 124.0,
                    ))
                    if len(seen_formats) >= 2:
                        break
    except Exception:
        pass

    # 2. Yedek: api.pureapk.com protobuf uç noktası (en güncel ilk 1 XAPK + ilk 1 APK)
    if len(seen_formats) < 2:
        cms_url = f"https://api.pureapk.com/m/v3/cms/app_version?hl=en-US&package_name={pkg}"
        cms_headers = {
            "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 13; Pixel 5 Build/TQ3A.230901.001); APKPure/3.20.34 (Aegon)",
            "x-cv": "3172501",
            "x-sv": "29",
            "x-gp": "1",
            "x-abis": "arm64-v8a,armeabi-v7a,armeabi,x86_64",
        }
        try:
            async with httpx.AsyncClient(headers=cms_headers, follow_redirects=True, timeout=14.0) as client:
                r = await client.get(cms_url)
                if r.status_code == 200 and r.content:
                    raw = r.content
                    for m in re.finditer(rb"https?://[a-zA-Z0-9._-]+(?:\.winudf\.com|\.pureapk\.com|\.cdnpure\.com|\.apkpure\.com)/[^\x00-\x20\"'<>\\]+", raw):
                        u_str = _safe_validate(m.group(0).decode("utf-8", errors="ignore").rstrip(".,;"), validate_fn)
                        if not u_str or u_str in seen_urls:
                            continue
                        low_u = u_str.lower()
                        if any(img in low_u for img in (".webp", ".png", ".jpg", ".jpeg", "image.winudf.com", "static-sg.winudf.com")):
                            continue
                        ctx_before = raw[max(0, m.start() - 16):m.start()].lower()
                        is_xapk = b"xapk" in ctx_before or "/xapk/" in low_u or ".xapk" in low_u
                        fmt_key = "XAPK" if is_xapk else "APK"
                        if fmt_key in seen_formats:
                            continue
                        seen_formats.add(fmt_key)
                        seen_urls.add(u_str)
                        ext = ".xapk" if is_xapk else ".apk"
                        qs = parse_qs(urlparse(u_str).query)
                        vcode = (qs.get("versionCode") or qs.get("vc") or [""])[0]
                        vc_txt = f" (Derleme {vcode})" if vcode else " (En Son)"
                        probe = await probe_binary_url(u_str, validate_fn, referer="https://apkpure.com/")
                        fn = probe["filename"] or f"{pkg}{ext}"
                        if not fn.lower().endswith((".apk", ".xapk")):
                            fn = f"{pkg}{ext}"
                        uploads.append(_make_upload(
                            f"apkpure_cms_{fmt_key.lower()}",
                            fn,
                            u_str,
                            display_name=f"{pkg}{ext} • APKPure {fmt_key}{vc_txt}",
                            size_bytes=probe["size_bytes"],
                            compat_reason=f"APKPure İmzalı {fmt_key}",
                            score=126.0 if is_xapk else 124.0,
                        ))
                        if len(seen_formats) >= 2:
                            break
        except Exception:
            pass

    return title, uploads
async def _inspect_apkpure(url: str, validate_fn) -> dict[str, Any]:
    pkg = _extract_package_from_url(url)
    title = pkg or "APKPure Uygulaması"
    cover = ""
    desc = ""
    uploads: list[dict[str, Any]] = []
    seen_urls: set[str] = set()

    st = 0
    final_url = url
    if "d.apkpure." not in _host(url):
        st, final_url, html = await smart_fetch_html(url, validate_fn)
        if html and not _is_cf_challenge(st, html):
            soup = BeautifulSoup(html, "html.parser")
            title, cover, desc = _meta_from_soup(soup, title)
            if not pkg:
                dt_app = soup.select_one("[data-dt-app]")
                if dt_app and dt_app.get("data-dt-app"):
                    pkg = dt_app["data-dt-app"].strip()
                if not pkg:
                    m_pkg = re.search(r"d\.(?:apk|cdn)pure\.com/b/(?:XAPK|APK)/([a-zA-Z0-9_.]+)", html)
                    if m_pkg:
                        pkg = m_pkg.group(1)
            for a in soup.select('a[href*="d.apkpure.com/b/"], a[href*="d.cdnpure.com/b/"], a[href*="winudf.com/"], a.download_apk_news, a.da'):
                href = (a.get("href") or "").strip()
                if not href:
                    continue
                full = _safe_validate(urljoin(final_url, href), validate_fn)
                if not full or full in seen_urls or ("pure" not in full and "winudf.com" not in full):
                    continue
                if "sign=" not in full and ("d.apkpure.com/b/" in full or "d.cdnpure.com/b/" in full):
                    continue
                seen_urls.add(full)
                is_xapk = "/xapk/" in full.lower() or "xapk" in a.get_text(" ", strip=True).lower()
                ext = ".xapk" if is_xapk else ".apk"
                fn = f"{pkg or 'app'}_apkpure{ext}"
                uploads.append(_make_upload(
                    f"apkpure_{len(uploads)}",
                    fn,
                    full,
                    display_name=f"{a.get_text(' ', strip=True) or fn}",
                    compat_reason="APKPure XAPK (Split + OBB)" if is_xapk else "APKPure APK (App-Local)",
                    score=122.0 if is_xapk else 118.0,
                ))

    if pkg:
        api_title, api_uploads = await _fetch_apkpure_signed_urls(pkg, validate_fn)
        if api_title and api_title != pkg and title == pkg:
            title = api_title
        for u in api_uploads:
            if u["direct_url"] not in seen_urls:
                seen_urls.add(u["direct_url"])
                uploads.append(u)

        if not uploads:
            for host_b in ("https://d.cdnpure.com", "https://d.apkpure.com"):
                for fmt, ext, base_score in (("XAPK", ".xapk", 122.0), ("APK", ".apk", 118.0)):
                    cand_url = f"{host_b}/b/{fmt}/{pkg}?version=latest"
                    if cand_url in seen_urls:
                        continue
                    probe = await probe_binary_url(cand_url, validate_fn, referer="https://apkpure.com/")
                    if probe["ok"]:
                        fn = probe["filename"] or f"{pkg}{ext}"
                        if not fn.lower().endswith((".apk", ".xapk", ".apkm", ".apks")):
                            fn += ext
                        seen_urls.add(cand_url)
                        uploads.append(_make_upload(
                            f"apkpure_{fmt.lower()}_{len(uploads)}",
                            fn,
                            probe["final_url"] or cand_url,
                            display_name=f"{fn} (APKPure {fmt})",
                            size_bytes=probe["size_bytes"],
                            compat_reason=f"APKPure {fmt} Doğrudan Akış",
                            score=base_score,
                        ))
                if uploads:
                    break

        if not uploads:
            fd_res = await _inspect_fdroid(f"https://f-droid.org/packages/{pkg}/", validate_fn)
            if fd_res.get("uploads"):
                uploads.extend(fd_res["uploads"])

    notice = ""
    if uploads and (st in (403, 503) or "d.apkpure." in _host(url)):
        notice = f"Paket ({pkg}) çözüldü ve çalışan imzalı/alternatif indirme uç noktaları hazırlandı."
    elif not uploads:
        notice = (
            f"APKPure ({pkg or 'paket'}) Cloudflare/imza koruması nedeniyle doğrudan dosya vermedi. "
            "Açık kaynaklıysa F-Droid sayfasından deneyebilir veya tarayıcıdan indirip 'Bilgisayardan Aç' sekmesine bırakabilirsiniz."
        )

    return {
        "source_kind": "apkpure",
        "title": title,
        "author": "APKPure",
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads,
        "notice": notice,
        "requires_manual_upload": not bool(uploads),
    }
async def _resolve_apkmirror_variant_to_final(variant_url: str, validate_fn) -> tuple[str, str]:
    st, eff, html = await smart_fetch_html(variant_url, validate_fn, referer="https://www.apkmirror.com/")
    if not html:
        return variant_url, variant_url
    soup = BeautifulSoup(html, "html.parser")

    direct_php = soup.select_one('a[href*="download.php?id="], a#download-link[href]')
    if direct_php and direct_php.get("href"):
        u = _safe_validate(urljoin(eff, direct_php["href"]), validate_fn)
        if u:
            return u, eff

    dl_btn = soup.select_one('a.downloadButton[href], span.bubble a[href*="download"]')
    if dl_btn and dl_btn.get("href"):
        step2_url = _safe_validate(urljoin(eff, dl_btn["href"]), validate_fn)
        if step2_url:
            st2, eff2, html2 = await smart_fetch_html(step2_url, validate_fn, referer=eff)
            if html2:
                soup2 = BeautifulSoup(html2, "html.parser")
                dl_final = soup2.select_one('a[href*="download.php?id="], a#download-link[href], a.downloadButton[href*="download.php"]')
                if dl_final and dl_final.get("href"):
                    uf = _safe_validate(urljoin(eff2, dl_final["href"]), validate_fn)
                    if uf:
                        return uf, eff2
            return step2_url, eff

    return variant_url, eff


async def _inspect_apkmirror(url: str, validate_fn) -> dict[str, Any]:
    st, final_url, html = await smart_fetch_html(url, validate_fn)
    if not html or _is_cf_challenge(st, html):
        return {
            "source_kind": "apkmirror",
            "title": "APKMirror Paketi",
            "author": "APKMirror",
            "description": "",
            "cover_url": "",
            "canonical_url": final_url,
            "uploads": [],
            "notice": (
                f"APKMirror Cloudflare doğrulaması istedi (HTTP {st}). "
                "Tarayıcınızdan APK/APKM dosyasını indirip 'Bilgisayardan Aç' sekmesine sürükleyebilirsiniz."
            ),
            "requires_manual_upload": True,
        }

    soup = BeautifulSoup(html, "html.parser")
    title, cover, desc = _meta_from_soup(soup, "APKMirror Uygulaması")
    uploads: list[dict[str, Any]] = []

    dl_btn = soup.select_one('a.downloadButton[href], a[href*="download.php?id="]')
    if dl_btn and dl_btn.get("href"):
        cand_u = _safe_validate(urljoin(final_url, dl_btn["href"]), validate_fn)
        if cand_u:
            is_apkm = bool(soup.select_one(".apkm-badge") or "apkm" in title.lower() or "bundle" in title.lower())
            ext = ".apkm" if is_apkm else ".apk"
            slug = re.sub(r"[^a-zA-Z0-9._-]+", "_", title)[:48].strip("_") or "apkmirror_app"
            uploads.append(_make_upload(
                "apkm_direct",
                f"{slug}{ext}",
                cand_u,
                display_name=f"{title} ({'APKM Bundle' if is_apkm else 'APK'})",
                compat_reason="APKMirror Bundle (.apkm)" if is_apkm else "APKMirror APK (App-Local)",
                score=116.0 if is_apkm else 124.0,
            ))
    else:
        variant_rows = soup.select(".variants-table .table-row")
        if not variant_rows:
            rel_links = []
            for a in soup.select('a.fontBlack[href*="-release/"], a[href*="-release/"]'):
                href = (a.get("href") or "").strip()
                if "/apk/" in href and href.endswith("-release/") and href not in rel_links:
                    rel_links.append(href)
            if rel_links:
                rel_url = _safe_validate(urljoin(final_url, rel_links[0]), validate_fn)
                if rel_url:
                    st_r, eff_r, html_r = await smart_fetch_html(rel_url, validate_fn, referer=final_url)
                    if html_r and not _is_cf_challenge(st_r, html_r):
                        soup = BeautifulSoup(html_r, "html.parser")
                        final_url = eff_r
                        t2, c2, d2 = _meta_from_soup(soup, title)
                        title = t2 or title
                        cover = c2 or cover
                        desc = d2 or desc
                        variant_rows = soup.select(".variants-table .table-row")

        seen_var: set[str] = set()
        for row in variant_rows:
            a = row.select_one('a[href*="-android-apk-download/"]')
            if not a or not a.get("href"):
                continue
            vurl = _safe_validate(urljoin(final_url, a["href"]), validate_fn)
            if not vurl or vurl in seen_var:
                continue
            seen_var.add(vurl)
            row_txt = row.get_text(" ", strip=True)
            is_apkm = "BUNDLE" in row_txt.upper() or bool(row.select_one(".apkm-badge"))
            ext = ".apkm" if is_apkm else ".apk"
            cells = [c.get_text(" ", strip=True) for c in row.select(".table-cell")]
            abi_hint = " ".join(cells[1:4]) if len(cells) > 1 else row_txt[:80]
            slug = re.sub(r"[^a-zA-Z0-9._-]+", "_", title)[:40].strip("_") or "app"
            fn = f"{slug}_{len(uploads) + 1}{ext}"
            sc = 122.0 if not is_apkm else 112.0
            low_h = abi_hint.lower()
            if "universal" in low_h or "noarch" in low_h:
                sc += 6.0
            elif "x86_64" in low_h:
                sc += 4.0
            elif "arm64" in low_h:
                sc += 2.0
            uploads.append(_make_upload(
                f"apkm_var_{len(uploads)}",
                fn,
                vurl,
                display_name=f"{'APKM' if is_apkm else 'APK'} • {abi_hint[:70]}",
                compat_reason=f"APKMirror {'Bundle (.apkm)' if is_apkm else 'APK'}",
                score=sc,
            ))

    return {
        "source_kind": "apkmirror",
        "title": title,
        "author": "APKMirror",
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads,
        "notice": "" if uploads else "APKMirror sayfasında indirilebilir APK/APKM varyantı bulunamadı.",
        "requires_manual_upload": not bool(uploads),
    }


def _extract_happymod_direct_from_html(html: str, eff: str, validate_fn) -> str:
    soup = BeautifulSoup(html, "html.parser")
    for sel in (
        'a#download-link[href]',
        'a.down-btn[href]',
        'a.download-btn[href]',
        'a[href*=".apk"]',
        'a[href*=".xapk"]',
    ):
        el = soup.select_one(sel)
        if el and el.get("href"):
            href = el["href"].strip()
            if href and not href.startswith(("javascript:", "#")):
                u = _safe_validate(urljoin(eff, href), validate_fn)
                if u:
                    return u
    for attr_el in soup.select("[data-url], [data-href]"):
        du = (attr_el.get("data-url") or attr_el.get("data-href") or "").strip()
        if APK_EXT_RE.search(du):
            u = _safe_validate(urljoin(eff, du), validate_fn)
            if u:
                return u
    m = re.search(r"https?://[^\s\"'<>]+\.(?:apk|xapk|apkm)[^\s\"'<>]*", html, re.I)
    if m:
        u = _safe_validate(m.group(0), validate_fn)
        if u:
            return u
    return ""


async def _resolve_happymod_download_page(dl_page_url: str, validate_fn) -> tuple[str, str]:
    st, eff, html = await smart_fetch_html(dl_page_url, validate_fn, referer="https://happymod.to/")
    if html:
        found = _extract_happymod_direct_from_html(html, eff, validate_fn)
        if found:
            return found, eff
        dom = await asyncio.to_thread(_headless_dump_sync, eff)
        if dom:
            found2 = _extract_happymod_direct_from_html(dom, eff, validate_fn)
            if found2:
                return found2, eff
    return dl_page_url, eff


async def _inspect_happymod(url: str, validate_fn) -> dict[str, Any]:
    st, final_url, html = await smart_fetch_html(url, validate_fn)
    if not html or _is_cf_challenge(st, html):
        return {
            "source_kind": "happymod",
            "title": "HappyMod APK",
            "author": "HappyMod",
            "description": "",
            "cover_url": "",
            "canonical_url": final_url,
            "uploads": [],
            "notice": f"HappyMod sayfası açılamadı (HTTP {st}).",
            "requires_manual_upload": True,
        }

    soup = BeautifulSoup(html, "html.parser")
    title, cover, desc = _meta_from_soup(soup, "HappyMod APK")
    pkg = _extract_package_from_url(final_url)
    uploads: list[dict[str, Any]] = []
    seen: set[str] = set()

    cand_selectors = (
        'a[href*="downloading.html"]',
        'a[href*="download.html"]',
        'a[href*=".apk"]',
        'a[href*=".xapk"]',
        'a.new-down-btn[href]',
        'a.download-btn[href]',
        '.pdt-list-box a[href]',
        '[data-url]',
    )
    for sel in cand_selectors:
        for el in soup.select(sel):
            href = (el.get("href") or el.get("data-url") or "").strip()
            if not href or href.startswith(("javascript:", "#")):
                continue
            if "happymod-app" in href.lower() and pkg and "happymod" not in pkg:
                continue
            full = _safe_validate(urljoin(final_url, href), validate_fn)
            if not full or full in seen:
                continue
            seen.add(full)
            label = el.get_text(" ", strip=True)
            parent_txt = el.parent.get_text(" ", strip=True) if el.parent else label
            size_m = re.search(r"(\d+(?:\.\d+)?\s*(?:MB|GB|KB))", parent_txt, re.I)
            size_txt = size_m.group(1) if size_m else ""
            is_xapk = ".xapk" in full.lower() or "xapk" in parent_txt.lower()
            ext = ".xapk" if is_xapk else ".apk"
            slug = re.sub(r"[^a-zA-Z0-9._-]+", "_", pkg or title)[:42].strip("_") or "happymod_app"
            fn = Path(urlparse(full).path).name
            if not APK_EXT_RE.search(fn):
                fn = f"{slug}_{len(uploads) + 1}{ext}"
            sc = 120.0 if ("mod" in (label + parent_txt).lower() or "downloading" in full.lower()) else 112.0
            uploads.append(_make_upload(
                f"hm_{len(uploads)}",
                fn,
                full,
                display_name=(label[:75] or fn),
                size_text=size_txt,
                compat_reason="HappyMod APK/XAPK (App-Local)",
                score=sc,
            ))

    if not uploads:
        for m in re.finditer(r"https?://[^\s\"'<>]+\.(?:apk|xapk)(?:\?[^\s\"'<>]*)?", html, re.I):
            u = _safe_validate(m.group(0), validate_fn)
            if not u or u in seen or "happymod.apk" in u.lower():
                continue
            seen.add(u)
            fn = Path(urlparse(u).path).name or f"{pkg or 'happymod'}.apk"
            uploads.append(_make_upload(
                f"hm_raw_{len(uploads)}", fn, u,
                compat_reason="HappyMod Doğrudan APK", score=115.0,
            ))

    return {
        "source_kind": "happymod",
        "title": title,
        "author": "HappyMod",
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads[:15],
        "notice": "" if uploads else "HappyMod sayfasında doğrudan APK indirme linki bulunamadı.",
        "requires_manual_upload": not bool(uploads),
    }


async def _inspect_apkvision(url: str, validate_fn) -> dict[str, Any]:
    st, final_url, html = await smart_fetch_html(url, validate_fn)
    if not html or _is_cf_challenge(st, html):
        return {
            "source_kind": "apkvision",
            "title": "APKVision Paketi",
            "author": "APKVision",
            "description": "",
            "cover_url": "",
            "canonical_url": final_url,
            "uploads": [],
            "notice": (
                f"APKVision Cloudflare koruması verdi (HTTP {st}). "
                "Dosyayı tarayıcınızdan indirip 'Bilgisayardan Aç' sekmesine sürükleyebilirsiniz."
            ),
            "requires_manual_upload": True,
        }

    soup = BeautifulSoup(html, "html.parser")
    title, cover, desc = _meta_from_soup(soup, "APKVision Uygulaması")
    uploads: list[dict[str, Any]] = []
    seen: set[str] = set()
    slug = re.sub(r"[^a-zA-Z0-9._-]+", "_", title)[:40].strip("_") or "apkvision_app"

    for a in soup.select('a[href*="dl.apkvision.org/"], a[href*=".apk"], a[href*=".xapk"]'):
        href = (a.get("href") or "").strip()
        if not href:
            continue
        full = _safe_validate(urljoin(final_url, href), validate_fn)
        if not full or full in seen:
            continue
        if not (APK_EXT_RE.search(full) or "dl.apkvision.org" in full):
            continue
        seen.add(full)
        fn = Path(urlparse(full).path).name or f"{slug}.apk"
        lbl = a.get_text(" ", strip=True) or fn
        is_xapk = fn.lower().endswith(".xapk") or "xapk" in lbl.lower()
        uploads.append(_make_upload(
            f"apkv_dir_{len(uploads)}", fn, full,
            display_name=lbl[:75],
            compat_reason="APKVision XAPK (App-Local)" if is_xapk else "APKVision APK (App-Local)",
            score=124.0 if not is_xapk else 122.0,
        ))

    for a in soup.select('a[href*="/download/"]'):
        href = (a.get("href") or "").strip()
        if not href:
            continue
        full = _safe_validate(urljoin(final_url, href), validate_fn)
        if not full or full in seen or full.rstrip("/") == final_url.rstrip("/"):
            continue
        if "apkvision.org" not in _host(full):
            continue
        seen.add(full)
        lbl = a.get_text(" ", strip=True)
        row_txt = a.parent.get_text(" ", strip=True) if a.parent else lbl
        size_m = re.search(r"(\d+(?:\.\d+)?\s*(?:GB|MB|KB))", row_txt, re.I)
        size_txt = size_m.group(1) if size_m else ""
        low = (full + " " + row_txt).lower()
        if "-obb" in full.lower() and "apk" not in full.lower():
            continue
        is_xapk = "xapk" in low
        ext = ".xapk" if is_xapk else ".apk"
        fn = f"{slug}_{len(uploads) + 1}{ext}"
        sc = 120.0 if ("original" in low or "full" in low) else 116.0
        uploads.append(_make_upload(
            f"apkv_{len(uploads)}", fn, full,
            display_name=(lbl[:75] or fn),
            size_text=size_txt,
            compat_reason="APKVision XAPK (App-Local)" if is_xapk else "APKVision APK (App-Local)",
            score=sc,
        ))

    return {
        "source_kind": "apkvision",
        "title": title,
        "author": "APKVision",
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads[:12],
        "notice": "" if uploads else "APKVision sayfasında APK/XAPK indirme bağlantısı bulunamadı.",
        "requires_manual_upload": not bool(uploads),
    }


async def _resolve_apkvision_download_page(dl_page_url: str, validate_fn) -> tuple[str, str]:
    st, eff, html = await smart_fetch_html(dl_page_url, validate_fn, referer="https://apkvision.org/")
    if not html:
        return dl_page_url, eff
    soup = BeautifulSoup(html, "html.parser")
    for sel in ('a[href*="dl.apkvision.org/"]', 'a[href*=".apk"]', 'a[href*=".xapk"]', 'a[data-url]'):
        el = soup.select_one(sel)
        if el:
            raw = (el.get("href") or el.get("data-url") or "").strip()
            if raw:
                u = _safe_validate(urljoin(eff, raw), validate_fn)
                if u:
                    return u, eff
    m = re.search(r"https?://dl\.apkvision\.org/[^\s\"'<>]+", html, re.I)
    if m:
        u = _safe_validate(m.group(0), validate_fn)
        if u:
            return u, eff
    return dl_page_url, eff


async def _inspect_uptodown(url: str, validate_fn) -> dict[str, Any]:
    st, final_url, html = await smart_fetch_html(url, validate_fn)
    soup = BeautifulSoup(html, "html.parser") if html else BeautifulSoup("", "html.parser")
    title, cover, desc = _meta_from_soup(soup, "Uptodown APK")

    dl_page = final_url
    if not final_url.rstrip("/").endswith("/download"):
        dl_link = soup.select_one('a[href*="/android/download"]') or soup.select_one('a.button.last[href]')
        if dl_link and dl_link.get("href"):
            cand = _safe_validate(urljoin(final_url, dl_link["href"]), validate_fn)
            if cand:
                dl_page = cand
        elif "/android" in final_url:
            dl_page = final_url.rstrip("/") + "/download"

    if dl_page != final_url:
        st2, eff2, html2 = await smart_fetch_html(dl_page, validate_fn, referer=final_url)
        if html2 and not _is_cf_challenge(st2, html2):
            soup = BeautifulSoup(html2, "html.parser")
            final_url = eff2

    uploads: list[dict[str, Any]] = []
    btn = None
    for sel in ("#detail-download-button[data-url]", "a[href*='dw.uptodown.com']", "button[data-url]"):
        btn = soup.select_one(sel)
        if btn:
            break
    if btn:
        du = (btn.get("data-url") or btn.get("href") or "").strip()
        if du:
            if du.startswith("/"):
                du = urljoin(final_url, du)
            elif not du.startswith(("http://", "https://")):
                du = f"https://dw.uptodown.com/dwn/{du.lstrip('/')}"
            safe_du = _safe_validate(du, validate_fn)
            if safe_du:
                is_xapk = "xapk" in (html or "").lower()
                ext = ".xapk" if is_xapk else ".apk"
                slug = re.sub(r"[^a-zA-Z0-9._-]+", "_", title)[:42].strip("_") or "uptodown_app"
                uploads.append(_make_upload(
                    "uptodown_0",
                    f"{slug}{ext}",
                    safe_du,
                    display_name=f"{title} ({'XAPK' if is_xapk else 'APK'})",
                    compat_reason="Uptodown Android Paketi",
                    score=120.0,
                ))

    return {
        "source_kind": "uptodown",
        "title": title,
        "author": "Uptodown",
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads,
        "notice": "" if uploads else "Uptodown indirme düğmesi bulunamadı.",
        "requires_manual_upload": not bool(uploads),
    }


async def _inspect_fdroid(url: str, validate_fn) -> dict[str, Any]:
    pkg = _extract_package_from_url(url)
    title = pkg or "F-Droid Uygulaması"
    cover = ""
    desc = ""
    uploads: list[dict[str, Any]] = []

    st, final_url, html = await smart_fetch_html(url, validate_fn)
    if html:
        soup = BeautifulSoup(html, "html.parser")
        title, cover, desc = _meta_from_soup(soup, title)
        for a in soup.select('a[href$=".apk"]'):
            href = (a.get("href") or "").strip()
            if not href or ("F-Droid.apk" in href and pkg != "org.fdroid.fdroid"):
                continue
            full = _safe_validate(urljoin(final_url, href), validate_fn)
            if not full:
                continue
            fn = Path(urlparse(full).path).name or f"{pkg or 'fdroid'}.apk"
            uploads.append(_make_upload(
                f"fd_{len(uploads)}", fn, full,
                display_name=fn, compat_reason="F-Droid Açık Kaynak APK", score=122.0 - len(uploads),
            ))

    if pkg and not uploads:
        api_url = _safe_validate(f"https://f-droid.org/api/v1/packages/{pkg}", validate_fn)
        if api_url:
            try:
                async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, timeout=12.0) as client:
                    r = await client.get(api_url)
                    if r.status_code == 200:
                        raw_d = r.json(); data = raw_d if isinstance(raw_d, dict) else {}
                        for idx, p in enumerate((data.get("packages") or [])[:5]):
                            vc = p.get("versionCode")
                            vn = p.get("versionName", "")
                            if not vc:
                                continue
                            fn = f"{pkg}_{vc}.apk"
                            dl = f"https://f-droid.org/repo/{fn}"
                            uploads.append(_make_upload(
                                f"fd_api_{idx}", fn, dl,
                                display_name=f"{pkg} v{vn} ({vc})",
                                compat_reason="F-Droid Resmi APK", score=124.0 - idx,
                            ))
            except Exception:
                pass

    return {
        "source_kind": "fdroid",
        "title": title,
        "author": "F-Droid",
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads,
        "notice": "" if uploads else "F-Droid paketinde APK bulunamadı.",
        "requires_manual_upload": not bool(uploads),
    }


async def _inspect_playstore(url: str, validate_fn) -> dict[str, Any]:
    pkg = _extract_package_from_url(url)
    if not pkg:
        return {
            "source_kind": "playstore",
            "title": "Google Play",
            "author": "Google Play",
            "description": "",
            "cover_url": "",
            "canonical_url": url,
            "uploads": [],
            "notice": "Google Play bağlantısından paket kimliği (?id=...) çıkarılamadı.",
            "requires_manual_upload": True,
        }
    apkpure_res = await _inspect_apkpure(f"https://apkpure.com/app/{pkg}", validate_fn)
    fdroid_res = await _inspect_fdroid(f"https://f-droid.org/packages/{pkg}/", validate_fn)
    uploads = fdroid_res["uploads"] + apkpure_res["uploads"]
    return {
        "source_kind": "playstore",
        "title": apkpure_res["title"] if apkpure_res["title"] != pkg else pkg,
        "author": "Google Play -> F-Droid / APKPure Köprüsü",
        "description": apkpure_res["description"] or fdroid_res["description"],
        "cover_url": apkpure_res["cover_url"] or fdroid_res["cover_url"],
        "canonical_url": url,
        "uploads": uploads,
        "notice": "Google Play paket kimliği (" + pkg + ") F-Droid ve APKPure üzerinden çözüldü.",
        "requires_manual_upload": not bool(uploads),
    }


def _scan_soup_for_apk_links(soup: BeautifulSoup, base_url: str, html: str, validate_fn) -> tuple[list[dict[str, Any]], list[str], list[str]]:
    uploads: list[dict[str, Any]] = []
    next_hops: list[str] = []
    ext_hosts: list[str] = []
    seen: set[str] = set()
    base_netloc = urlparse(base_url).netloc

    for el in soup.select("a[href], button[data-url], button[data-href], a[data-url], [onclick]"):
        raw = (el.get("href") or el.get("data-url") or el.get("data-href") or "").strip()
        if not raw and el.get("onclick"):
            m_oc = re.search(r"https?://[^\s'\"<>)]+", el["onclick"])
            if m_oc:
                raw = m_oc.group(0)
        if not raw or raw.startswith(("javascript:", "#", "mailto:", "tel:", "intent:", "market:", "tg:")):
            continue
        joined = urljoin(base_url, raw)
        if not joined.startswith(("http://", "https://")) or joined in seen:
            continue
        txt = el.get_text(" ", strip=True)
        low_j = joined.lower()
        if APK_EXT_RE.search(joined):
            full = _safe_validate(joined, validate_fn)
            if not full or full in seen:
                continue
            seen.add(full)
            fn = Path(urlparse(full).path).name or "android_app.apk"
            ext = Path(fn).suffix.lower()
            uploads.append(_make_upload(
                f"gen_{len(uploads)}", fn, full,
                display_name=txt[:70] or fn,
                compat_reason=f"Android {ext.upper().lstrip('.')} (App-Local)",
                score=118.0 if ext == ".apk" else 116.0,
            ))
        elif any(eh in low_j for eh in EXTERNAL_HOST_HINTS):
            full = _safe_validate(joined, validate_fn)
            if full and full not in ext_hosts:
                ext_hosts.append(full)
        elif len(next_hops) < 4 and urlparse(joined).netloc == base_netloc and joined.rstrip("/") != base_url.rstrip("/"):
            if any(k in (low_j + " " + txt.lower()) for k in ("download", "indir", "/apk", "xapk", "get-apk", "file")):
                full = _safe_validate(joined, validate_fn)
                if full and full not in next_hops:
                    next_hops.append(full)

    for m in re.finditer(r"https?://[^\s\"'<>]+\.(?:apk|xapk|apkm|apks)(?:\?[^\s\"'<>]*)?", html, re.I):
        u = _safe_validate(m.group(0), validate_fn)
        if u and u not in seen:
            seen.add(u)
            fn = Path(urlparse(u).path).name or "app.apk"
            uploads.append(_make_upload(
                f"gen_re_{len(uploads)}", fn, u,
                compat_reason="Doğrudan APK/XAPK Bağlantısı", score=114.0,
            ))

    return uploads, next_hops, ext_hosts


async def _inspect_generic_apk_site(url: str, validate_fn) -> dict[str, Any]:
    st, final_url, html = await smart_fetch_html(url, validate_fn)
    if not html or _is_cf_challenge(st, html):
        return {
            "source_kind": "apk-site",
            "title": _host(url) or "APK Sitesi",
            "author": _host(url),
            "description": "",
            "cover_url": "",
            "canonical_url": final_url,
            "uploads": [],
            "notice": f"Site erişim engeli/Cloudflare döndürdü (HTTP {st}). Tarayıcıdan indirip 'Bilgisayardan Aç' sekmesine bırakabilirsiniz.",
            "requires_manual_upload": True,
        }

    soup = BeautifulSoup(html, "html.parser")
    title, cover, desc = _meta_from_soup(soup, _host(url))
    uploads, next_hops, ext_hosts = _scan_soup_for_apk_links(soup, final_url, html, validate_fn)

    if not uploads and next_hops:
        for hop in next_hops[:3]:
            st2, eff2, html2 = await smart_fetch_html(hop, validate_fn, referer=final_url, allow_headless=True)
            if html2 and not _is_cf_challenge(st2, html2):
                soup2 = BeautifulSoup(html2, "html.parser")
                u2, hops2, eh2 = _scan_soup_for_apk_links(soup2, eff2, html2, validate_fn)
                uploads.extend(u2)
                ext_hosts.extend(x for x in eh2 if x not in ext_hosts)
                if uploads:
                    break
                for hop2 in hops2[:1]:
                    st3, eff3, html3 = await smart_fetch_html(hop2, validate_fn, referer=eff2, allow_headless=False)
                    if html3 and not _is_cf_challenge(st3, html3):
                        u3, _, eh3 = _scan_soup_for_apk_links(BeautifulSoup(html3, "html.parser"), eff3, html3, validate_fn)
                        uploads.extend(u3)
                        ext_hosts.extend(x for x in eh3 if x not in ext_hosts)
                        if uploads:
                            break

    notice = ""
    if not uploads:
        mf = next((u for u in ext_hosts if "mediafire.com" in u.lower()), "")
        if mf:
            uploads.append(_make_upload(
                "mf_0",
                f"{re.sub(r'[^a-zA-Z0-9._-]+', '_', title)[:36] or 'app'}.apk",
                mf,
                display_name="MediaFire Üzerinden İndir",
                compat_reason="Harici Depolama (MediaFire)",
                score=105.0,
            ))
        elif ext_hosts:
            notice = (
                f"Bu sayfa dosyayı süre kısıtlı / doğrulamalı harici sunucuda barındırıyor ({_host(ext_hosts[0])}). "
                f"Tarayıcınızdan indirip 'Bilgisayardan Aç' sekmesine bırakabilirsiniz: {ext_hosts[0]}"
            )
        else:
            notice = "Sayfada doğrudan APK/XAPK indirme bağlantısı bulunamadı."

    return {
        "source_kind": "apk-site",
        "title": title,
        "author": _host(url),
        "description": desc,
        "cover_url": cover,
        "canonical_url": final_url,
        "uploads": uploads[:15],
        "notice": notice,
        "requires_manual_upload": not bool(uploads),
    }


def html_looks_like_apk_page(url: str, html_text: str) -> bool:
    if is_apk_site_url(url):
        return True
    low = (html_text or "")[:250000].lower()
    if any(ext in low for ext in (".apk\"", ".apk'", ".apk?", ".xapk\"", ".xapk'", ".xapk?", ".apkm\"", ".apkm'", ".apks\"", ".apks'")):
        return True
    path_low = urlparse(url).path.lower()
    if any(tok in path_low for tok in ("-apk", "/apk", "mod-apk")) and ("download" in low and "android" in low):
        return True
    return False


async def inspect_apk_site(url: str, validate_fn) -> dict[str, Any]:
    h = _host(url)
    if APK_EXT_RE.search(url) or h.startswith(("d.apkpure.", "dw.uptodown.", "dl.apkvision.")) or "download.php?" in url:
        probe = await probe_binary_url(url, validate_fn)
        if probe["ok"]:
            fn = probe["filename"] or Path(urlparse(url).path).name or "android_app.apk"
            return {
                "source_kind": "direct",
                "title": fn,
                "author": h,
                "description": "",
                "cover_url": "",
                "canonical_url": probe["final_url"] or url,
                "uploads": [
                    _make_upload(
                        "direct_apk_0",
                        fn,
                        probe["final_url"] or url,
                        display_name=fn,
                        size_bytes=probe["size_bytes"],
                        compat_reason="Doğrudan Android Paketi (App-Local)",
                        score=124.0,
                    )
                ],
                "notice": "Doğrudan Android paketi algılandı.",
                "requires_manual_upload": False,
            }

    kind = detect_apk_source_kind(url)
    if kind == "apkpure":
        return await _inspect_apkpure(url, validate_fn)
    if kind == "apkmirror":
        return await _inspect_apkmirror(url, validate_fn)
    if kind == "happymod":
        return await _inspect_happymod(url, validate_fn)
    if kind == "uptodown":
        return await _inspect_uptodown(url, validate_fn)
    if kind == "fdroid":
        return await _inspect_fdroid(url, validate_fn)
    if kind == "apkvision":
        return await _inspect_apkvision(url, validate_fn)
    if kind == "playstore":
        return await _inspect_playstore(url, validate_fn)
    return await _inspect_generic_apk_site(url, validate_fn)


async def resolve_apk_download_url(raw_url: str, direct_url: str, validate_fn) -> tuple[str, dict[str, str], httpx.Cookies]:
    headers = {"User-Agent": USER_AGENT}
    target = validate_fn(direct_url or raw_url)
    host = _host(target)

    if "apkmirror.com" in host and "download.php" not in target:
        final_u, ref_u = await _resolve_apkmirror_variant_to_final(target, validate_fn)
        headers["Referer"] = ref_u
        return validate_fn(final_u), headers, httpx.Cookies()

    if "happymod." in host and not APK_EXT_RE.search(target):
        final_u, ref_u = await _resolve_happymod_download_page(target, validate_fn)
        headers["Referer"] = ref_u
        return validate_fn(final_u), headers, httpx.Cookies()

    if "apkvision." in host and not APK_EXT_RE.search(target) and not host.startswith("dl.apkvision."):
        final_u, ref_u = await _resolve_apkvision_download_page(target, validate_fn)
        headers["Referer"] = ref_u
        return validate_fn(final_u), headers, httpx.Cookies()

    if "mediafire.com" in host and not APK_EXT_RE.search(target):
        st, eff, html = await smart_fetch_html(target, validate_fn, referer=raw_url, allow_headless=False)
        if html:
            soup = BeautifulSoup(html, "html.parser")
            dl_a = soup.select_one("a#downloadButton[href]")
            if dl_a and dl_a.get("href"):
                cand = _safe_validate(urljoin(eff, dl_a["href"]), validate_fn)
                if cand:
                    headers["Referer"] = eff
                    return cand, headers, httpx.Cookies()

    if "apkpure." in host or "winudf.com" in host or "cdnpure.com" in host:
        if "sign=" not in target and ("d.apkpure.com/b/" in target or "d.cdnpure.com/b/" in target):
            pkg = _extract_package_from_url(target)
            if pkg:
                _, signed_list = await _fetch_apkpure_signed_urls(pkg, validate_fn)
                if signed_list:
                    want_xapk = "/xapk/" in target.lower()
                    picked = next((u for u in signed_list if (".xapk" in u["filename"].lower()) == want_xapk), signed_list[0])
                    headers["Referer"] = "https://apkpure.com/"
                    return validate_fn(picked["direct_url"]), headers, httpx.Cookies()
        headers["Referer"] = "https://apkpure.com/"
        return target, headers, httpx.Cookies()

    if "uptodown." in host:
        headers["Referer"] = "https://www.uptodown.com/"
        return target, headers, httpx.Cookies()

    if is_apk_site_url(target) and not APK_EXT_RE.search(target) and not host.startswith(("d.apkpure.", "dw.uptodown.", "dl.apkvision.")):
        st, eff, html = await smart_fetch_html(target, validate_fn, referer=raw_url, allow_headless=False)
        if html and not _is_cf_challenge(st, html):
            soup = BeautifulSoup(html, "html.parser")
            u_list, _, _ = _scan_soup_for_apk_links(soup, eff, html, validate_fn)
            if u_list:
                headers["Referer"] = eff
                return validate_fn(u_list[0]["direct_url"]), headers, httpx.Cookies()

    return target, headers, httpx.Cookies()


def download_binary_via_curl_sync(
    url: str,
    dest_path: Path,
    headers: dict[str, str],
    validate_fn=None,
) -> bool:
    curl_bin = shutil.which("curl.exe") or shutil.which("curl")
    if not curl_bin:
        return False
    cmd = [
        curl_bin, "-L", "-sS", "--fail",
        "--proto", "=http,https", "--proto-redir", "=http,https", "--max-redirs", "6",
        "--max-time", "300",
        "-w", "%{url_effective}",
        "-o", str(dest_path),
    ]
    for k, v in headers.items():
        if k.lower() != "accept-encoding":
            cmd.extend(["-H", f"{k}: {v}"])
    cmd.append(url)
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=310, creationflags=_WIN_FLAGS)
        eff_url = proc.stdout.decode("utf-8", errors="replace").strip()
        if validate_fn and eff_url:
            if not _safe_validate(eff_url, validate_fn):
                dest_path.unlink(missing_ok=True)
                return False
        if proc.returncode == 0 and dest_path.is_file() and dest_path.stat().st_size > 256:
            head = dest_path.read_bytes()[:128].lstrip().lower()
            if head.startswith((b"<!doctype", b"<html", b"<!")) or (
                dest_path.stat().st_size < 16384 and head.startswith((b"<?xml", b"<error"))
            ):
                dest_path.unlink(missing_ok=True)
                return False
            return True
    except Exception:
        pass
    return False
