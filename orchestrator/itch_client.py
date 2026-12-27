import html as html_lib
import asyncio
import ipaddress
import json
import os
import re
import socket
import time
_DNS_CACHE: dict[str, tuple[float, list]] = {}
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


class ItchClientError(Exception):
    pass


@dataclass
class UploadItem:
    id: str
    filename: str
    display_name: str = ""
    size_text: str = ""
    size_bytes: Optional[int] = None
    platforms: list[str] = field(default_factory=list)
    recommended_score: float = 0.0
    is_recommended: bool = False
    compat_status: str = "ready"
    compat_reason: str = ""
    direct_url: str = ""


@dataclass
class GameInspectResult:
    url: str
    canonical_url: str
    game_id: Optional[str]
    title: str
    author: str = ""
    description: str = ""
    cover_url: str = ""
    has_browser_play: bool = False
    is_paid: bool = False
    requires_manual_upload: bool = False
    notice: str = ""
    source_kind: str = "itch"
    allows_iframe: bool = False
    uploads: list[UploadItem] = field(default_factory=list)
    recommended_upload_id: Optional[str] = None

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def validate_public_http_url(raw_url: str) -> str:
    s = raw_url.strip()
    if s and not s.startswith(("http://", "https://")) and "." in s and " " not in s:
        s = "https://" + s
    parsed = urlparse(s)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ItchClientError("Geçerli bir http/https bağlantısı giriniz.")

    host = parsed.hostname.lower()
    if host in ("localhost", "127.0.0.1", "::1") or host.endswith((".local", ".internal")):
        raise ItchClientError("Yerel veya iç ağ adreslerine izin verilmiyor.")

    def _check_ip(ip_str: str) -> None:
        ip = ipaddress.ip_address(ip_str)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            raise ItchClientError("Özel veya yerel IP adreslerine izin verilmiyor.")

    try:
        _check_ip(host)
    except ValueError:
        try:
            _now_d = time.monotonic(); _cached_d = _DNS_CACHE.get(host)
            if _cached_d and (_now_d - _cached_d[0]) < 300.0:
                infos = _cached_d[1]
            else:
                infos = socket.getaddrinfo(host, None)
                if len(_DNS_CACHE) > 256: _DNS_CACHE.clear()
                _DNS_CACHE[host] = (_now_d, infos)
        except socket.gaierror as exc:
            raise ItchClientError(f"Alan adı çözümlenemedi: {host}") from exc
        for info in infos:
            _check_ip(info[4][0])

    return parsed._replace(fragment="").geturl()


def normalize_itch_url(raw_url: str) -> str:
    clean = validate_public_http_url(raw_url)
    parsed = urlparse(clean)
    if parsed.hostname and parsed.hostname.endswith(".itch.io"):
        parts = [p for p in parsed.path.split("/") if p]
        if parts:
            if len(parts) >= 3 and parts[1] == "download":
                return parsed._replace(path=f"/{parts[0]}/download/{parts[2]}").geturl()
            return parsed._replace(path=f"/{parts[0]}", query="").geturl()
    return parsed._replace(query="").geturl()


def _infer_platforms_from_filename(filename: str) -> set[str]:
    low = filename.lower()
    inferred: set[str] = set()
    if any(k in low for k in ("win64", "win32", "windows", "_win", "-win", ".win.", "(win", "[win")) or low.endswith((".exe", ".msi")):
        inferred.add("windows")
    if any(k in low for k in ("linux", "ubuntu", "debian", "arch", "x86_64", "amd64")) or low.endswith((".appimage", ".x86_64", ".tar.gz", ".tar.xz", ".tgz", ".deb")):
        inferred.add("linux")
    if any(k in low for k in ("macos", "macosx", "osx", "darwin", "-mac", "_mac", "(mac", "[mac")) or low.endswith((".dmg", ".pkg", ".app.zip")):
        inferred.add("osx")
    if "android" in low or low.endswith((".apk", ".xapk", ".apkm", ".apks", ".aab")):
        inferred.add("android")
    if any(k in low for k in ("html5", "web", "browser")) or low.endswith((".html", ".htm")):
        inferred.add("html")
    return inferred


def _parse_uploads_from_soup(soup: BeautifulSoup) -> list[UploadItem]:
    uploads: list[UploadItem] = []
    seen: set[str] = set()
    for row in soup.select(".upload"):
        uid = row.get("data-upload_id")
        if not uid:
            btn = row.select_one("[data-upload_id]")
            uid = btn.get("data-upload_id") if btn else None
        if not uid:
            continue
        uid = str(uid)
        if uid in seen:
            continue
        seen.add(uid)

        name_el = row.select_one(".upload_name .name") or row.select_one(".name")
        filename = ""
        if name_el:
            filename = (name_el.get("title") or name_el.get_text(strip=True) or "").strip()
        if not filename:
            filename = f"upload_{uid}"

        size_el = row.select_one(".file_size")
        size_text = size_el.get_text(" ", strip=True) if size_el else ""

        platforms: list[str] = []
        icon_blob = " ".join(
            f"{el.get('class', '')} {el.get('title', '')} {el.get('aria-label', '')}".lower()
            for el in row.select(".icon, svg, .web_flag, .upload_platform, span[title]")
        )
        if row.select_one(".icon-windows8, .icon-windows") or "windows" in icon_blob:
            platforms.append("windows")
        if row.select_one(".icon-tux, .icon-linux") or "linux" in icon_blob:
            platforms.append("linux")
        if row.select_one(".icon-apple") or "macos" in icon_blob or "os x" in icon_blob or "apple" in icon_blob:
            platforms.append("osx")
        if row.select_one(".icon-android") or "android" in icon_blob:
            platforms.append("android")
        if row.select_one(".web_flag") or "play in browser" in icon_blob or "html" in icon_blob:
            platforms.append("html")

        uploads.append(
            UploadItem(
                id=uid,
                filename=filename,
                display_name=filename,
                size_text=size_text,
                platforms=platforms,
            )
        )
    return uploads


BROWSER_DIRECT_EXTS = (
    ".swf", ".nes", ".fds", ".sfc", ".smc", ".gb", ".gbc", ".gba", ".nds",
    ".n64", ".z64", ".v64", ".vb", ".sms", ".gg", ".gen", ".smd", ".32x",
    ".a26", ".a52", ".a78", ".lnx", ".j64", ".pce", ".ngp", ".ngc", ".ws",
    ".wsc", ".col", ".d64", ".adf", ".love", ".p8", ".p8.png", ".tic",
    ".jar", ".jsdos", ".wad", ".ch8", ".vec", ".mx1", ".mx2", ".nx", ".py",
    ".cdi", ".gdi", ".pdf", ".mp4", ".webm", ".mkv", ".mp3", ".wav", ".ogg",
    ".flac", ".svg", ".json", ".txt", ".whl", ".tgz",
)

EXTRAS_KEYWORDS = (
    "soundtrack", "ost", "artbook", "wallpaper", "manual", "guide",
    "source_code", "sourcecode", "-src", "_src", "source.zip",
    "dedicated_server", "dedicated-server", "server_files", "modkit",
    "sdk", "readme", "changelog",
)


def _evaluate_upload(up: UploadItem, docker_available: bool, host_os: str, source_kind: str = "itch") -> tuple[float, str, str]:
    fname = up.filename.lower()
    plats = set(up.platforms) | _infer_platforms_from_filename(fname)
    score = 0.0
    status = "ready"
    reason = ""

    is_universal_hub = source_kind in (
        "gitlab", "codeberg", "sourceforge", "bitbucket", "archive",
        "huggingface", "zenodo", "pypi", "npm", "scoop", "winget", "portableapps",
    )
    if not is_universal_hub and any(k in fname for k in EXTRAS_KEYWORDS) and "game" not in fname:
        return -250.0, "warn", "Ek içerik (OST / Kaynak / Rehber)"

    is_android_only = ("android" in plats or fname.endswith((".apk", ".xapk", ".apkm", ".apks", ".aab"))) and not (plats & {"windows", "linux", "html"})
    if is_android_only:
        is_apk_hub = source_kind in ("apkmirror", "apkpure", "happymod", "uptodown", "fdroid", "apkvision", "apk-site", "playstore", "direct")
        if is_apk_hub or up.recommended_score > 0:
            sc = up.recommended_score if up.recommended_score > 0 else (
                122.0 if fname.endswith(".apk") else (120.0 if fname.endswith(".xapk") else 112.0)
            )
            if "universal" in fname or "noarch" in fname:
                sc += 5.0
            elif "x86_64" in fname:
                sc += 3.0
            return sc, "ready", up.compat_reason or "Uygulama Yereli Android (App-Local)"
        return 40.0, "ready", "Uygulama Yereli Android (App-Local)"

    if "html" in plats or any(k in fname for k in ("html5", "web-build", "web_build", "browser")):
        score += 145.0
        status = "browser"
        reason = "Tarayıcıda anında açılır (HTML5 / WebGL)"
    elif fname.endswith(".swf"):
        score += 138.0
        status = "browser"
        reason = "Tarayıcıda açılır (Ruffle Flash)"
    elif fname.endswith(".love"):
        score += 134.0
        status = "browser"
        reason = "Tarayıcıda açılır (LÖVE / Love.js)"
    elif fname.endswith((".p8", ".p8.png", ".tic")):
        score += 134.0
        status = "browser"
        reason = "Tarayıcıda açılır (Fantasy Console)"
    elif fname.endswith(BROWSER_DIRECT_EXTS):
        score += 126.0
        status = "browser"
        reason = "Tarayıcı / Emülatör / Önizleyicide açılır"
    elif fname.endswith((".iso", ".img", ".ima", ".vhd")) and not ("linux" in plats or "windows" in plats):
        score += 95.0
        status = "browser"
        reason = "Tarayıcıda açılır (v86 / Retro)"
    else:
        has_win = "windows" in plats
        has_lin = "linux" in plats
        has_dos = "dos" in fname or "msdos" in fname

        if has_dos:
            score += 125.0
            status = "browser"
            reason = "Tarayıcıda açılır (js-dos)"
        elif docker_available:
            if has_lin:
                score += 96.0
                status = "ready"
                reason = "Docker Linux Sandbox ile çalışır"
            if has_win:
                score += 92.0 if not has_lin else 6.0
                status = "ready"
                if not reason:
                    reason = "Docker Wine Sandbox ile çalışır"
        else:
            if host_os == "nt":
                if has_win:
                    score += 108.0
                    status = "ready"
                    reason = "İzole Windows Sandbox (Freeze & Kayıt)"
                elif has_lin and not has_win:
                    score -= 160.0
                    status = "incompatible"
                    reason = "Linux paketi için Docker gerekli"
            else:
                if has_lin:
                    score += 80.0
                    status = "ready"
                    reason = "Linux uygulaması"
                elif has_win:
                    score -= 160.0
                    status = "incompatible"
                    reason = "Windows (.exe) için Docker gerekli"

        if not reason:
            if "osx" in plats:
                return -190.0, "incompatible", "macOS paketi desteklenmiyor"
            score += 55.0
            status = "ready"
            reason = up.compat_reason or "Arşiv içeriği analiz edilecek"

    if any(k in fname for k in ("win64", "x64", "x86_64", "amd64", "64bit", "64-bit")):
        score += 8.0
    elif any(k in fname for k in ("win32", "x86", "32bit", "32-bit")):
        score += 3.0

    if "portable" in fname:
        score += 6.0
    if any(k in fname for k in ("setup", "installer", "install")) or fname.endswith(".msi"):
        score -= 22.0
        if status == "ready":
            reason = "Kurulum paketi (Taşınabilir açma denenir)"

    if "demo" in fname:
        score -= 4.0

    if fname.endswith(".zip"):
        score += 16.0
    elif fname.endswith((".tar.gz", ".tgz", ".7z", ".tar.xz")):
        score += 9.0
    elif fname.endswith(".rar"):
        score -= 55.0
        if status == "ready":
            status = "warn"
            reason = "RAR arşivi (.zip sürümü önerilir)"

    if "windows" in plats and "linux" in plats:
        score += 6.0

    if up.recommended_score > score and is_universal_hub and status == "ready":
        score = up.recommended_score

    return round(score, 2), status, reason


def _rank_uploads(
    uploads: list[UploadItem],
    docker_available: bool = False,
    host_os: Optional[str] = None,
    source_kind: str = "itch",
) -> Optional[str]:
    if not uploads:
        return None
    resolved_os = host_os or os.name
    for up in uploads:
        sc, st, reason = _evaluate_upload(up, docker_available, resolved_os, source_kind=source_kind)
        up.recommended_score = sc
        up.compat_status = st
        up.compat_reason = reason
        up.is_recommended = False

    uploads.sort(key=lambda u: u.recommended_score, reverse=True)
    best = uploads[0]
    if best.recommended_score > 0 and best.compat_status != "incompatible":
        best.is_recommended = True
        return best.id
    return None


def _extract_meta(soup: BeautifulSoup, page_url: str) -> dict[str, Any]:
    game_id = None
    itch_path = soup.select_one('meta[name="itch:path"]')
    if itch_path and itch_path.get("content"):
        m = re.search(r"games/(\d+)", itch_path["content"])
        if m:
            game_id = m.group(1)

    csrf_token = ""
    csrf_meta = soup.select_one('meta[name="csrf_token"]')
    if csrf_meta and csrf_meta.get("content"):
        csrf_token = csrf_meta["content"]
    else:
        csrf_input = soup.select_one('input[name="csrf_token"]')
        if csrf_input and csrf_input.get("value"):
            csrf_token = csrf_input["value"]

    title = ""
    author = ""
    description = ""
    is_paid = False

    for sc in soup.select('script[type="application/ld+json"]'):
        try:
            data = json.loads(sc.get_text(strip=True) or "{}")
            if isinstance(data, dict) and data.get("name"):
                title = data.get("name", title)
                description = data.get("description", description)
                offers = data.get("offers")
                if isinstance(offers, dict):
                    try:
                        price = float(offers.get("price", 0) or 0)
                        if price > 0:
                            is_paid = True
                    except (TypeError, ValueError):
                        pass
        except json.JSONDecodeError:
            continue

    if not title:
        h1 = soup.select_one("h1.game_title") or soup.select_one("title")
        if h1:
            title = h1.get_text(strip=True)

    author_el = soup.select_one(".game_author a") or soup.select_one('meta[name="twitter:creator"]')
    if author_el:
        author = author_el.get("content") or author_el.get_text(strip=True)

    cover_url = ""
    og_img = soup.select_one('meta[property="og:image"]')
    if og_img and og_img.get("content"):
        cover_url = og_img["content"]

    has_browser_play = bool(
        soup.select_one(".game_frame, .iframe_placeholder, .embed_wrapper .load_iframe_btn")
    )

    canonical_el = soup.select_one('link[rel="canonical"]')
    canonical_url = canonical_el["href"] if canonical_el and canonical_el.get("href") else page_url

    browser_embed_url = ""
    ph = soup.select_one(".iframe_placeholder[data-iframe], [data-iframe]")
    if ph and ph.get("data-iframe"):
        raw_if = html_lib.unescape(ph["data-iframe"])
        m_src = re.search(r'src=["\']([^"\']+)["\']', raw_if, re.I)
        if m_src:
            browser_embed_url = m_src.group(1).strip()
    if not browser_embed_url:
        ifr = soup.select_one(".game_frame iframe[src], .embed_wrapper iframe[src]")
        if ifr and ifr.get("src"):
            browser_embed_url = ifr["src"].strip()
    if browser_embed_url.startswith("//"):
        browser_embed_url = "https:" + browser_embed_url

    return {
        "browser_embed_url": browser_embed_url,
        "game_id": game_id,
        "csrf_token": csrf_token,
        "title": title or "Bilinmeyen Uygulama / Oyun",
        "author": author,
        "description": description,
        "cover_url": cover_url,
        "is_paid": is_paid,
        "has_browser_play": has_browser_play,
        "canonical_url": canonical_url,
    }


async def _fetch_uploads_via_api(
    client: httpx.AsyncClient, game_id: str, api_key: str
) -> list[UploadItem]:
    resp = await client.get(f"https://itch.io/api/1/{api_key}/game/{game_id}/uploads")
    if resp.status_code != 200:
        raise ItchClientError(f"Itch API hatası ({resp.status_code}): Yüklemeler alınamadı.")
    data = resp.json()
    if not isinstance(data, dict):
        return []
    if "errors" in data:
        raise ItchClientError("; ".join(data["errors"]))
    items: list[UploadItem] = []
    for u in data.get("uploads", []):
        traits = u.get("traits", []) or []
        plats: list[str] = []
        if "p_windows" in traits:
            plats.append("windows")
        if "p_linux" in traits:
            plats.append("linux")
        if "p_osx" in traits:
            plats.append("osx")
        if "p_android" in traits:
            plats.append("android")
        if u.get("type") == "html":
            plats.append("html")
        size_b = u.get("size")
        size_txt = f"{size_b / (1024 * 1024):.1f} MB" if isinstance(size_b, int) else ""
        items.append(
            UploadItem(
                id=str(u["id"]),
                filename=u.get("filename") or f"upload_{u['id']}",
                display_name=u.get("display_name") or u.get("filename") or f"upload_{u['id']}",
                size_text=size_txt,
                size_bytes=size_b,
                platforms=plats,
            )
        )
    return items


async def _inspect_github_release(
    client: httpx.AsyncClient, clean_url: str, docker_available: bool, host_os: Optional[str]
) -> Optional[GameInspectResult]:
    parsed = urlparse(clean_url)
    if parsed.hostname not in ("github.com", "www.github.com"):
        return None
    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) < 2:
        return None
    if len(parts) >= 5 and parts[2] == "releases" and parts[3] == "download":
        return None

    owner, repo = parts[0], parts[1]
    if len(parts) >= 5 and parts[2] == "blob":
        raw_dl = f"https://raw.githubusercontent.com/{owner}/{repo}/{'/'.join(parts[3:])}"
        fn = parts[-1] or "github_file"
        up = UploadItem(
            id="gh_blob_0", filename=fn, display_name=fn,
            platforms=sorted(_infer_platforms_from_filename(fn)), direct_url=raw_dl,
        )
        rec_id = _rank_uploads([up], docker_available=docker_available, host_os=host_os, source_kind="github")
        return GameInspectResult(
            url=clean_url, canonical_url=clean_url, game_id=f"{owner}/{repo}",
            title=fn, author=owner, source_kind="github", uploads=[up],
            recommended_upload_id=rec_id, notice="GitHub tekil dosya bağlantısı hazır.",
        )

    api_url = f"https://api.github.com/repos/{owner}/{repo}/releases/latest"
    if len(parts) >= 5 and parts[2] == "releases" and parts[3] == "tag":
        api_url = f"https://api.github.com/repos/{owner}/{repo}/releases/tags/{parts[4]}"

    resp = await client.get(api_url, headers={"Accept": "application/vnd.github+json"})
    if resp.status_code == 200:
        raw_rel = resp.json()
        if not isinstance(raw_rel, dict):
            return None
        rel = raw_rel
        uploads: list[UploadItem] = []
        for asset in rel.get("assets", []):
            name = asset.get("name") or ""
            dl = asset.get("browser_download_url") or ""
            if not name or not dl:
                continue
            size_b = asset.get("size")
            size_txt = f"{size_b / (1024 * 1024):.1f} MB" if isinstance(size_b, int) else ""
            uploads.append(
                UploadItem(
                    id=f"gh_{asset.get('id', len(uploads))}",
                    filename=name,
                    display_name=name,
                    size_text=size_txt,
                    size_bytes=size_b,
                    platforms=sorted(_infer_platforms_from_filename(name)),
                    direct_url=dl,
                )
            )
        rec_id = _rank_uploads(uploads, docker_available=docker_available, host_os=host_os, source_kind="github")
        return GameInspectResult(
            url=clean_url,
            canonical_url=clean_url,
            game_id=f"{owner}/{repo}",
            title=f"{repo} ({rel.get('tag_name') or 'Release'})",
            author=owner,
            description=(rel.get("body") or "")[:300],
            source_kind="github",
            uploads=uploads,
            recommended_upload_id=rec_id,
            notice="GitHub Release dosyaları listelendi." if uploads else "Release içinde dosya bulunamadı.",
            requires_manual_upload=not bool(uploads),
        )

    r_repo = await client.get(f"https://api.github.com/repos/{owner}/{repo}", headers={"Accept": "application/vnd.github+json"})
    if r_repo.status_code != 200:
        return None
    rj = r_repo.json()
    branch = rj.get("default_branch") or "main"
    uploads = []
    r_cnt = await client.get(f"https://api.github.com/repos/{owner}/{repo}/contents", headers={"Accept": "application/vnd.github+json"})
    if r_cnt.status_code == 200 and isinstance(r_cnt.json(), list):
        for idx, item in enumerate(r_cnt.json()[:25]):
            if item.get("type") != "file" or not item.get("download_url"):
                continue
            nm = item.get("name") or ""
            if nm.startswith("."):
                continue
            sz = item.get("size")
            uploads.append(
                UploadItem(
                    id=f"gh_src_{idx}",
                    filename=nm,
                    display_name=nm,
                    size_text=f"{sz / 1024:.0f} KB" if isinstance(sz, int) and sz > 0 else "",
                    size_bytes=sz,
                    platforms=sorted(_infer_platforms_from_filename(nm)),
                    direct_url=item["download_url"],
                )
            )
    uploads.append(
        UploadItem(
            id="gh_zip_all",
            filename=f"{repo}-{branch}.zip",
            display_name=f"Tüm Repo ZIP ({repo})",
            direct_url=f"https://github.com/{owner}/{repo}/archive/refs/heads/{branch}.zip",
        )
    )
    rec_id = _rank_uploads(uploads, docker_available=docker_available, host_os=host_os, source_kind="github")
    return GameInspectResult(
        url=clean_url,
        canonical_url=clean_url,
        game_id=f"{owner}/{repo}",
        title=f"{owner}/{repo}",
        author=owner,
        description=(rj.get("description") or "")[:300],
        source_kind="github",
        uploads=uploads,
        recommended_upload_id=rec_id,
        notice="Release bulunamadı; depo dosyaları ve kaynak ZIP arşivi listelendi.",
    )


def _check_headers_allow_iframe(headers: Any) -> bool:
    xfo = (headers.get("x-frame-options") or "").lower()
    if "deny" in xfo or "sameorigin" in xfo:
        return False
    csp = (headers.get("content-security-policy") or "").lower()
    m = re.search(r"frame-ancestors\s+([^;]+)", csp)
    if m:
        val = m.group(1).strip()
        if val in ("'none'", "'self'") or "*" not in val:
            return False
    return True


async def inspect_game(
    raw_url: str,
    api_key: str = "",
    docker_available: bool = False,
    host_os: Optional[str] = None,
) -> GameInspectResult:
    from universal_sites import inspect_universal_site, is_universal_site_url, unwrap_redirect_and_shortcut
    raw_url = unwrap_redirect_and_shortcut(raw_url)
    clean_url = validate_public_http_url(raw_url)
    parsed = urlparse(clean_url)
    is_itch = bool(parsed.hostname and (parsed.hostname == "itch.io" or parsed.hostname.endswith(".itch.io")))
    headers = {"User-Agent": USER_AGENT, "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7"}

    async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=25.0) as client:
        from game_sites import inspect_game_site, is_game_site_url
        if not is_itch and is_game_site_url(clean_url):
            g_res = await inspect_game_site(clean_url, validate_public_http_url)
            if g_res.get("source_kind") == "webapp":
                return GameInspectResult(
                    url=raw_url,
                    canonical_url=g_res.get("canonical_url") or clean_url,
                    game_id=g_res.get("game_id"),
                    title=g_res.get("title") or (parsed.hostname or "Oyun"),
                    author=g_res.get("author") or "",
                    description=g_res.get("description") or "",
                    cover_url=g_res.get("cover_url") or "",
                    has_browser_play=True,
                    source_kind="webapp",
                    allows_iframe=bool(g_res.get("allows_iframe", True)),
                    notice=g_res.get("notice") or "",
                )
            up_objs = [UploadItem(**u) for u in g_res.get("uploads", [])]
            rec_id = _rank_uploads(
                up_objs,
                docker_available=docker_available,
                host_os=host_os,
                source_kind=g_res.get("source_kind", "direct"),
            )
            return GameInspectResult(
                url=raw_url,
                canonical_url=g_res.get("canonical_url") or clean_url,
                game_id=g_res.get("game_id"),
                title=g_res.get("title") or (parsed.hostname or "Oyun"),
                author=g_res.get("author") or "",
                description=g_res.get("description") or "",
                cover_url=g_res.get("cover_url") or "",
                has_browser_play=bool(g_res.get("has_browser_play")),
                requires_manual_upload=bool(g_res.get("requires_manual_upload")),
                notice=g_res.get("notice") or "",
                source_kind=g_res.get("source_kind", "direct"),
                uploads=up_objs,
                recommended_upload_id=rec_id,
            )

        if not is_itch and is_universal_site_url(clean_url):
            u_res = await inspect_universal_site(clean_url, validate_public_http_url)
            if u_res.get("source_kind") == "webapp":
                return GameInspectResult(
                    url=raw_url,
                    canonical_url=u_res.get("canonical_url") or clean_url,
                    game_id=None,
                    title=u_res.get("title") or (parsed.hostname or "Web Uygulaması"),
                    author=u_res.get("author") or "",
                    description=u_res.get("description") or "",
                    source_kind="webapp",
                    allows_iframe=bool(u_res.get("allows_iframe", True)),
                    notice=u_res.get("notice") or "",
                )
            up_objs = [UploadItem(**u) for u in u_res.get("uploads", [])]
            rec_id = _rank_uploads(
                up_objs,
                docker_available=docker_available,
                host_os=host_os,
                source_kind=u_res.get("source_kind", "direct"),
            )
            return GameInspectResult(
                url=raw_url,
                canonical_url=u_res.get("canonical_url") or clean_url,
                game_id=None,
                title=u_res.get("title") or (parsed.hostname or "Paket"),
                author=u_res.get("author") or (parsed.hostname or ""),
                description=u_res.get("description") or "",
                cover_url=u_res.get("cover_url") or "",
                requires_manual_upload=bool(u_res.get("requires_manual_upload")),
                notice=u_res.get("notice") or "",
                source_kind=u_res.get("source_kind", "direct"),
                uploads=up_objs,
                recommended_upload_id=rec_id,
            )

        if not is_itch and parsed.hostname in ("github.com", "www.github.com"):
            gh = await _inspect_github_release(client, clean_url, docker_available, host_os)
            if gh is not None:
                return gh

        if not is_itch:
            from apk_sites import html_looks_like_apk_page, inspect_apk_site, is_apk_site_url
            if is_apk_site_url(clean_url):
                apk_res = await inspect_apk_site(clean_url, validate_public_http_url)
                up_objs = [UploadItem(**u) for u in apk_res.get("uploads", [])]
                rec_id = _rank_uploads(
                    up_objs,
                    docker_available=docker_available,
                    host_os=host_os,
                    source_kind=apk_res.get("source_kind", "apk-site"),
                )
                return GameInspectResult(
                    url=raw_url,
                    canonical_url=apk_res.get("canonical_url") or clean_url,
                    game_id=None,
                    title=apk_res.get("title") or (parsed.hostname or "APK Paketi"),
                    author=apk_res.get("author") or (parsed.hostname or ""),
                    description=apk_res.get("description") or "",
                    cover_url=apk_res.get("cover_url") or "",
                    requires_manual_upload=bool(apk_res.get("requires_manual_upload")),
                    notice=apk_res.get("notice") or "",
                    source_kind=apk_res.get("source_kind", "apk-site"),
                    uploads=up_objs,
                    recommended_upload_id=rec_id,
                )

            fname = Path(parsed.path).name or ""
            ct = ""
            cd = ""
            size_b = None
            allows_iframe = True
            page_title = parsed.hostname or clean_url
            page_desc = ""
            final_url = clean_url

            try:
                head_r = await client.head(clean_url)
                ct = (head_r.headers.get("content-type") or "").lower()
                cd = head_r.headers.get("content-disposition", "")
                cl = head_r.headers.get("content-length")
                if cl and cl.isdigit():
                    size_b = int(cl)
                allows_iframe = _check_headers_allow_iframe(head_r.headers)
                final_url = str(head_r.url)
            except Exception:
                pass

            is_html_webapp = (
                "text/html" in ct
                or not fname
                or ("." not in fname and "application/" not in ct and "octet-stream" not in ct)
            ) and "attachment" not in cd.lower()

            if is_html_webapp:
                try:
                    get_r = await client.get(clean_url)
                    ct = (get_r.headers.get("content-type") or ct).lower()
                    allows_iframe = _check_headers_allow_iframe(get_r.headers)
                    final_url = str(get_r.url)
                    if "text/html" in ct or not ct:
                        if html_looks_like_apk_page(final_url, get_r.text):
                            apk_res = await inspect_apk_site(final_url, validate_public_http_url)
                            if apk_res.get("uploads"):
                                up_objs = [UploadItem(**u) for u in apk_res["uploads"]]
                                rec_id = _rank_uploads(
                                    up_objs,
                                    docker_available=docker_available,
                                    host_os=host_os,
                                    source_kind="apk-site",
                                )
                                return GameInspectResult(
                                    url=raw_url,
                                    canonical_url=apk_res.get("canonical_url") or final_url,
                                    game_id=None,
                                    title=apk_res.get("title") or (parsed.hostname or "APK"),
                                    author=apk_res.get("author") or (parsed.hostname or ""),
                                    description=apk_res.get("description") or "",
                                    cover_url=apk_res.get("cover_url") or "",
                                    source_kind="apk-site",
                                    uploads=up_objs,
                                    recommended_upload_id=rec_id,
                                    notice=apk_res.get("notice") or "Sayfadaki APK/XAPK bağlantıları algılandı.",
                                )
                        soup = BeautifulSoup(get_r.text[:60000], "html.parser")
                        t_el = soup.select_one("title")
                        if t_el and t_el.get_text(strip=True):
                            page_title = t_el.get_text(strip=True)[:80]
                        d_el = soup.select_one('meta[name="description"]')
                        if d_el and d_el.get("content"):
                            page_desc = d_el["content"][:220]
                        return GameInspectResult(
                            url=raw_url,
                            canonical_url=final_url,
                            game_id=None,
                            title=page_title,
                            author=parsed.hostname or "",
                            description=page_desc,
                            source_kind="webapp",
                            allows_iframe=allows_iframe,
                            notice=(
                                "Canlı web uygulaması algılandı (Excalidraw/Photopea vb.). "
                                "İzole uygulama penceresinde (--app) tam performans ve kalıcı profille açabilirsiniz."
                            ),
                        )
                except Exception:
                    return GameInspectResult(
                        url=raw_url,
                        canonical_url=final_url,
                        game_id=None,
                        title=page_title,
                        author=parsed.hostname or "",
                        source_kind="webapp",
                        allows_iframe=False,
                        notice="Web uygulaması olarak izole pencerede açılmaya hazır.",
                    )

            if "filename=" in cd:
                fname = cd.split("filename=")[-1].strip('"; ')
            fname = fname or "download_app.zip"
            size_txt = f"{size_b / (1024 * 1024):.1f} MB" if size_b else ""
            up = UploadItem(
                id="direct_0",
                filename=fname,
                display_name=fname,
                size_text=size_txt,
                size_bytes=size_b,
                platforms=sorted(_infer_platforms_from_filename(fname)),
                direct_url=final_url,
            )
            uploads = [up]
            rec_id = _rank_uploads(uploads, docker_available=docker_available, host_os=host_os, source_kind="direct")
            return GameInspectResult(
                url=raw_url,
                canonical_url=final_url,
                game_id=None,
                title=fname,
                author=parsed.hostname or "",
                source_kind="direct",
                uploads=uploads,
                recommended_upload_id=rec_id,
                notice="Doğrudan dosya bağlantısı algılandı; indirilip uygun motorla açılacak.",
            )

        norm_url = normalize_itch_url(raw_url)
        page_resp = None
        for attempt in range(3):
            page_resp = await client.get(norm_url)
            if page_resp.status_code != 429:
                break
            await asyncio.sleep(1.5 * (attempt + 1))

        if page_resp is None or page_resp.status_code != 200:
            code = page_resp.status_code if page_resp else 0
            if code == 429:
                raise ItchClientError(
                    "Itch.io geçici hız sınırı uyguladı (HTTP 429). 10-15 saniye bekleyip tekrar deneyebilir veya oyunu indirip 'Bilgisayardan Aç' sekmesinden açabilirsiniz."
                )
            raise ItchClientError(f"Itch.io sayfası açılamadı (HTTP {code}).")

        soup = BeautifulSoup(page_resp.text, "html.parser")
        meta = _extract_meta(soup, str(page_resp.url))
        canonical = meta["canonical_url"]
        uploads = _parse_uploads_from_soup(soup)
        notice = ""
        requires_manual = False

        if api_key and meta["game_id"]:
            try:
                uploads = await _fetch_uploads_via_api(client, meta["game_id"], api_key)
            except ItchClientError as exc:
                notice = f"API üzerinden liste alınamadı, sayfa ayrıştırılıyor: {exc}"

        if not uploads:
            parsed_canon = urlparse(canonical)
            origin = f"{parsed_canon.scheme}://{parsed_canon.netloc}"
            dl_endpoint = canonical.rstrip("/") + "/download_url"
            post_headers = {
                "Referer": canonical,
                "Origin": origin,
                "X-Requested-With": "XMLHttpRequest",
            }
            form_data = {"csrf_token": meta["csrf_token"]} if meta["csrf_token"] else {}
            dl_resp = await client.post(dl_endpoint, data=form_data, headers=post_headers)

            if dl_resp.status_code == 200:
                try:
                    raw_j = dl_resp.json(); dl_json = raw_j if isinstance(raw_j, dict) else {}
                except ValueError:
                    dl_json = {}
                dl_page_url = dl_json.get("url") if isinstance(dl_json, dict) else None if isinstance(dl_json, dict) else None
                if dl_page_url:
                    full_dl_url = validate_public_http_url(urljoin(canonical, dl_page_url))
                    dl_page = await client.get(full_dl_url)
                    if dl_page.status_code == 200:
                        dl_soup = BeautifulSoup(dl_page.text, "html.parser")
                        uploads = _parse_uploads_from_soup(dl_soup)

        rec_id = _rank_uploads(uploads, docker_available=docker_available, host_os=host_os, source_kind="itch")

        if not uploads and meta.get("browser_embed_url"):
            try:
                embed_clean = validate_public_http_url(urljoin(canonical, meta["browser_embed_url"]))
                return GameInspectResult(
                    url=raw_url,
                    canonical_url=embed_clean,
                    game_id=meta["game_id"],
                    title=meta["title"],
                    author=meta["author"],
                    description=meta["description"],
                    cover_url=meta["cover_url"],
                    has_browser_play=True,
                    is_paid=meta["is_paid"],
                    source_kind="webapp",
                    allows_iframe=True,
                    notice=(
                        "Bu itch.io oyunu indirilebilir paket yerine doğrudan HTML5/WebGL tarayıcı sürümü sunuyor. "
                        "Gömülü çerçevede veya izole pencerede hemen açabilirsiniz."
                    ),
                )
            except ItchClientError:
                pass

        if not uploads:
            requires_manual = True
            if meta["is_paid"]:
                notice = (
                    "Bu oyun ücretli görünüyor veya doğrudan indirme bağlantısı vermiyor. "
                    "Itch.io API anahtarınızı girebilir ya da dosyayı 'Bilgisayardan Aç' sekmesinden açabilirsiniz."
                )
            else:
                notice = (
                    "Doğrudan indirilebilir dosya bulunamadı (harici link veya sadece satın alma olabilir). "
                    "Bilgisayarınızdaki dosyayı 'Bilgisayardan Aç' sekmesinden açabilirsiniz."
                )
        elif rec_id is None:
            notice = (
                "Uyarı: Listelenen dosyaların hiçbiri mevcut ortamınızla doğrudan uyumlu görünmüyor. "
                "Yine de herhangi bir dosyayı seçip çalıştırmayı deneyebilirsiniz."
            )
        elif meta["has_browser_play"]:
            notice = (
                "Not: Bu oyun itch.io'da zaten tarayıcıda oynanabiliyor; "
                "yine de paketi kalıcı kayıt ve Freeze desteğiyle sandbox içinde açabilirsiniz."
            )

        return GameInspectResult(
            url=raw_url,
            canonical_url=canonical,
            game_id=meta["game_id"],
            title=meta["title"],
            author=meta["author"],
            description=meta["description"],
            cover_url=meta["cover_url"],
            has_browser_play=meta["has_browser_play"],
            is_paid=meta["is_paid"],
            requires_manual_upload=requires_manual,
            notice=notice,
            source_kind="itch",
            uploads=uploads,
            recommended_upload_id=rec_id,
        )


async def resolve_download_url(
    raw_url: str, upload_id: str, api_key: str = "", direct_url: str = ""
) -> tuple[str, dict[str, str], httpx.Cookies]:
    headers = {"User-Agent": USER_AGENT}
    if direct_url:
        from game_sites import resolve_game_download_url
        g_dl = await resolve_game_download_url(raw_url, direct_url, validate_public_http_url)
        if g_dl is not None:
            return g_dl
        from universal_sites import resolve_universal_download_url
        u_dl = await resolve_universal_download_url(raw_url, direct_url, validate_public_http_url)
        if u_dl is not None:
            return u_dl
        from apk_sites import resolve_apk_download_url
        return await resolve_apk_download_url(raw_url, direct_url, validate_public_http_url)

    parsed = urlparse(validate_public_http_url(raw_url))
    is_itch = bool(parsed.hostname and (parsed.hostname == "itch.io" or parsed.hostname.endswith(".itch.io")))
    if not is_itch:
        return validate_public_http_url(raw_url), headers, httpx.Cookies()

    norm_url = normalize_itch_url(raw_url)
    async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=25.0) as client:
        if api_key:
            api_resp = await client.get(
                f"https://itch.io/api/1/{api_key}/upload/{upload_id}/download"
            )
            if api_resp.status_code == 200:
                j = api_resp.json()
                if j.get("url"):
                    return validate_public_http_url(j["url"]), headers, client.cookies

        page_resp = await client.get(norm_url)
        if page_resp.status_code != 200:
            raise ItchClientError(f"Oyun sayfası açılamadı (HTTP {page_resp.status_code}).")

        soup = BeautifulSoup(page_resp.text, "html.parser")
        meta = _extract_meta(soup, str(page_resp.url))
        canonical = meta["canonical_url"]
        parsed_canon = urlparse(canonical)
        origin = f"{parsed_canon.scheme}://{parsed_canon.netloc}"

        post_headers = {
            "Referer": canonical,
            "Origin": origin,
            "X-Requested-With": "XMLHttpRequest",
        }
        form_data = {"csrf_token": meta["csrf_token"]} if meta["csrf_token"] else {}

        file_url = canonical.rstrip("/") + f"/file/{upload_id}?source=view_game&as_props=1"
        file_resp = await client.post(file_url, data=form_data, headers=post_headers)
        if file_resp.status_code == 200:
            try:
                raw_j1 = file_resp.json(); j = raw_j1 if isinstance(raw_j1, dict) else {}
                if j.get("url"):
                    return validate_public_http_url(urljoin(canonical, j["url"])), headers, client.cookies
            except ValueError:
                pass

        dl_resp = await client.post(
            canonical.rstrip("/") + "/download_url", data=form_data, headers=post_headers
        )
        if dl_resp.status_code == 200:
            dl_page_url = (dl_resp.json().get("url") if isinstance(dl_resp.json(), dict) else None)
            if dl_page_url:
                full_dl_url = validate_public_http_url(urljoin(canonical, dl_page_url))
                await client.get(full_dl_url)
                file_resp2 = await client.post(
                    canonical.rstrip("/") + f"/file/{upload_id}?source=game_download&as_props=1",
                    data=form_data,
                    headers={"Referer": full_dl_url, "Origin": origin, "X-Requested-With": "XMLHttpRequest"},
                )
                if file_resp2.status_code == 200:
                    raw_j2 = file_resp2.json(); j2 = raw_j2 if isinstance(raw_j2, dict) else {}
                    if j2.get("url"):
                        return validate_public_http_url(urljoin(canonical, j2["url"])), headers, client.cookies

        raise ItchClientError(
            "İndirme bağlantısı çözümlenemedi. Oyun ücretli veya oturum/API anahtarı gerektiriyor olabilir."
        )
