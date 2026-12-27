import json
import re
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


def _host(url: str) -> str:
    return (urlparse(url).hostname or "").lower()


def _safe_validate(url: str, validate_fn) -> str:
    if not url or not url.startswith(("http://", "https://")):
        return ""
    try:
        return validate_fn(url)
    except Exception:
        return ""


def _fmt_size(size_b: Optional[int]) -> str:
    if isinstance(size_b, int) and size_b > 0:
        if size_b >= 1024 * 1024 * 1024:
            return f"{size_b / (1024 * 1024 * 1024):.2f} GB"
        if size_b >= 1024 * 1024:
            return f"{size_b / (1024 * 1024):.1f} MB"
        return f"{max(1, size_b // 1024)} KB"
    return ""


def is_gamejolt_game_url(url: str) -> bool:
    h = _host(url)
    p = urlparse(url).path.lower()
    return (h == "gamejolt.com" or h.endswith(".gamejolt.com")) and (p == "/games" or p.startswith("/games/"))


def is_newgrounds_game_url(url: str) -> bool:
    h = _host(url)
    p = urlparse(url).path.lower()
    return (h == "newgrounds.com" or h.endswith(".newgrounds.com")) and p.startswith("/portal/view/")


def is_game_site_url(url: str) -> bool:
    return is_gamejolt_game_url(url) or is_newgrounds_game_url(url)


def _make_upload(
    uid: str,
    filename: str,
    direct_url: str,
    display_name: str = "",
    size_bytes: Optional[int] = None,
    platforms: Optional[list[str]] = None,
    compat_reason: str = "",
    score: float = 100.0,
) -> dict[str, Any]:
    return {
        "id": uid,
        "filename": filename,
        "display_name": display_name or filename,
        "size_text": _fmt_size(size_bytes),
        "size_bytes": size_bytes,
        "platforms": platforms or [],
        "recommended_score": score,
        "is_recommended": False,
        "compat_status": "ready",
        "compat_reason": compat_reason,
        "direct_url": direct_url,
    }


async def _inspect_gamejolt(url: str, validate_fn) -> dict[str, Any]:
    path = urlparse(url).path
    m = re.search(r"/games/(?:[^/]+/)?(\d+)", path)
    if not m:
        return {
            "source_kind": "gamejolt",
            "title": "Game Jolt Oyunları",
            "author": "Game Jolt",
            "canonical_url": url,
            "uploads": [],
            "requires_manual_upload": True,
            "notice": "Game Jolt oyun sayfasının tam bağlantısını girin (ör. https://gamejolt.com/games/oyun-adi/12345).",
        }

    game_id = m.group(1)
    title = f"Game Jolt #{game_id}"
    author = "Game Jolt"
    desc = ""
    cover = ""
    has_browser_play = False
    uploads: list[dict[str, Any]] = []
    headers = {"User-Agent": USER_AGENT, "Referer": url, "Accept": "application/json, text/plain, */*"}

    try:
        async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=20.0) as client:
            r_meta = await client.get(f"https://gamejolt.com/site-api/web/discover/games/{game_id}")
            if r_meta.status_code == 200:
                j_meta = r_meta.json()
                payload = (j_meta.get("payload") if isinstance(j_meta, dict) else {}) or {}
                game = (payload.get("game") if isinstance(payload, dict) else {}) or {}
                if isinstance(game, dict):
                    title = str(game.get("title") or title)
                    dev = game.get("developer") if isinstance(game.get("developer"), dict) else {}
                    author = str(dev.get("display_name") or dev.get("username") or author)
                    hdr_media = game.get("header_media_item") if isinstance(game.get("header_media_item"), dict) else {}
                    thumb_media = game.get("thumbnail_media_item") if isinstance(game.get("thumbnail_media_item"), dict) else {}
                    cover = str(
                        hdr_media.get("mediaserver_url")
                        or thumb_media.get("mediaserver_url")
                        or game.get("img_thumbnail")
                        or ""
                    )
                    desc = str(game.get("description_content") or "")[:280]
                    if desc.startswith("{"):
                        desc = ""

            r_ov = await client.get(f"https://gamejolt.com/site-api/web/discover/games/overview/{game_id}")
            if r_ov.status_code == 200:
                j_ov = r_ov.json()
                ov = (j_ov.get("payload") if isinstance(j_ov, dict) else {}) or {}
                builds = ov.get("builds") if isinstance(ov, dict) else []
                packages = ov.get("packages") if isinstance(ov, dict) else []
                pkg_titles: dict[Any, str] = {}
                if isinstance(packages, list):
                    for pk in packages:
                        if isinstance(pk, dict) and pk.get("id"):
                            pkg_titles[pk["id"]] = str(pk.get("title") or "")

                if isinstance(builds, list):
                    for idx, b in enumerate(builds):
                        if not isinstance(b, dict):
                            continue
                        bid = b.get("id")
                        if not bid:
                            continue
                        btype = str(b.get("type") or "").lower()
                        pf = b.get("primary_file") if isinstance(b.get("primary_file"), dict) else {}
                        fn = str(pf.get("filename") or f"gamejolt_{game_id}_{bid}.zip")
                        try:
                            sz = int(pf.get("filesize")) if pf.get("filesize") else None
                        except (TypeError, ValueError):
                            sz = None

                        plats: list[str] = []
                        if b.get("os_windows") or b.get("os_windows_64"):
                            plats.append("windows")
                        if b.get("os_linux") or b.get("os_linux_64"):
                            plats.append("linux")
                        if b.get("os_mac") or b.get("os_mac_64"):
                            plats.append("osx")
                        if btype in ("html", "flash", "silverlight", "unity") or b.get("is_browser_playable"):
                            plats.append("html")
                            has_browser_play = True
                        if btype == "flash" and not fn.lower().endswith(".swf"):
                            fn = f"{Path(fn).stem}.swf"

                        pk_lbl = pkg_titles.get(b.get("game_package_id"), "")
                        disp = f"{pk_lbl} — {fn}" if (pk_lbl and pk_lbl.lower() not in fn.lower()) else fn
                        reason = f"Game Jolt ({btype.upper() or 'Paket'})"
                        if btype == "flash":
                            reason = "Game Jolt Flash (Ruffle ile açılır)"
                        elif btype == "html":
                            reason = "Game Jolt HTML5 / Web"

                        sc = 128.0 if btype in ("html", "flash") else 104.0
                        uploads.append(_make_upload(
                            uid=f"gj_{bid}",
                            filename=fn,
                            direct_url=f"gj_build:{bid}",
                            display_name=disp,
                            size_bytes=sz,
                            platforms=plats,
                            compat_reason=reason,
                            score=sc - idx * 0.1,
                        ))
    except Exception:
        pass

    if not uploads:
        from apk_sites import smart_fetch_html
        st, eff, html = await smart_fetch_html(url, validate_fn, referer="https://gamejolt.com/")
        if html:
            soup = BeautifulSoup(html, "html.parser")
            og_t = soup.select_one('meta[property="og:title"]')
            og_i = soup.select_one('meta[property="og:image"]')
            og_d = soup.select_one('meta[property="og:description"], meta[name="description"]')
            if og_t and og_t.get("content"):
                title = og_t["content"].strip()
            if og_i and og_i.get("content") and not cover:
                cover = og_i["content"].strip()
            if og_d and og_d.get("content") and not desc:
                desc = og_d["content"].strip()[:280]
            url = eff or url

    return {
        "source_kind": "gamejolt",
        "game_id": game_id,
        "title": title,
        "author": author,
        "description": desc,
        "cover_url": cover,
        "has_browser_play": has_browser_play,
        "canonical_url": url,
        "uploads": uploads,
        "requires_manual_upload": not bool(uploads),
        "notice": (
            f"Game Jolt oyunundan {len(uploads)} indirilebilir sürüm listelendi."
            if uploads
            else "Game Jolt paket listesi alınamadı (Cloudflare doğrulaması veya ücretli/yalnızca tarayıcı oyunu olabilir)."
        ),
    }


async def _inspect_newgrounds(url: str, validate_fn) -> dict[str, Any]:
    from apk_sites import smart_fetch_html

    m = re.search(r"/portal/view/(\d+)", urlparse(url).path)
    ng_id = m.group(1) if m else "game"
    st, eff, html = await smart_fetch_html(url, validate_fn, referer="https://www.newgrounds.com/")
    if not html:
        return {
            "source_kind": "newgrounds",
            "game_id": ng_id,
            "title": f"Newgrounds #{ng_id}",
            "author": "Newgrounds",
            "canonical_url": url,
            "uploads": [],
            "requires_manual_upload": True,
            "notice": f"Newgrounds sayfası açılamadı (HTTP {st}).",
        }

    soup = BeautifulSoup(html, "html.parser")
    og_t = soup.select_one('meta[property="og:title"]')
    og_i = soup.select_one('meta[property="og:image"]')
    og_d = soup.select_one('meta[property="og:description"], meta[name="description"]')
    au_el = soup.select_one('.item-user h4 a, .pod-body .item-user a, meta[name="author"]')

    title = (og_t["content"].strip() if (og_t and og_t.get("content")) else f"Newgrounds #{ng_id}")
    cover = (og_i["content"].strip() if (og_i and og_i.get("content")) else "")
    desc = (og_d["content"].strip()[:280] if (og_d and og_d.get("content")) else "")
    author = "Newgrounds"
    if au_el:
        author = (au_el.get("content") or au_el.get_text(" ", strip=True) or author).strip()

    swf_urls: list[str] = []
    html_urls: list[str] = []
    zip_urls: list[str] = []
    seen: set[str] = set()

    # embedController JSON ve uploads.ungrounded.net URL'lerini cikar
    unescaped = html.replace(r"\/", "/")
    for u_m in re.finditer(r"https?://uploads\.ungrounded\.net/[^\s\"'<>\\)]+", unescaped, re.I):
        cand = u_m.group(0).rstrip(".,;]}")
        if cand in seen:
            continue
        safe_u = _safe_validate(cand, validate_fn)
        if not safe_u:
            continue
        seen.add(safe_u)
        low_path = urlparse(safe_u).path.lower()
        if low_path.endswith(".swf"):
            swf_urls.append(safe_u)
        elif low_path.endswith(".zip"):
            zip_urls.append(safe_u)
        elif low_path.endswith((".html", ".htm")) or "/html5/" in low_path:
            html_urls.append(safe_u)

    for ifr in soup.select('iframe[src*="ungrounded.net"], iframe[src*="/embed"]'):
        src = (ifr.get("src") or "").strip()
        if src.startswith("//"):
            src = "https:" + src
        safe_i = _safe_validate(urljoin(eff, src), validate_fn)
        if safe_i and safe_i not in seen and ("ungrounded.net" in safe_i.lower() or "newgrounds.com" in safe_i.lower()):
            seen.add(safe_i)
            if urlparse(safe_i).path.lower().endswith(".swf"):
                swf_urls.append(safe_i)
            else:
                html_urls.append(safe_i)

    uploads: list[dict[str, Any]] = []
    for idx, su in enumerate(swf_urls[:5]):
        fn = Path(urlparse(su).path).name or f"newgrounds_{ng_id}.swf"
        uploads.append(_make_upload(
            uid=f"ng_swf_{idx}",
            filename=fn,
            direct_url=su,
            display_name=f"{title} (Flash .swf)",
            platforms=["html"],
            compat_reason="Newgrounds Flash (Ruffle WASM ile çalışır)",
            score=140.0 - idx,
        ))
    for idx, zu in enumerate(zip_urls[:5]):
        fn = Path(urlparse(zu).path).name or f"newgrounds_{ng_id}.zip"
        uploads.append(_make_upload(
            uid=f"ng_zip_{idx}",
            filename=fn,
            direct_url=zu,
            display_name=f"{title} (HTML5 ZIP)",
            platforms=["html"],
            compat_reason="Newgrounds HTML5 Paketi",
            score=136.0 - idx,
        ))

    if uploads:
        return {
            "source_kind": "newgrounds",
            "game_id": ng_id,
            "title": title,
            "author": author,
            "description": desc,
            "cover_url": cover,
            "has_browser_play": True,
            "canonical_url": eff,
            "uploads": uploads,
            "requires_manual_upload": False,
            "notice": "Newgrounds oyun dosyası algılandı; indirip Ruffle/HTML5 sandbox içinde çalıştırabilirsiniz.",
        }

    if html_urls:
        return {
            "source_kind": "webapp",
            "game_id": ng_id,
            "title": title,
            "author": author,
            "description": desc,
            "cover_url": cover,
            "has_browser_play": True,
            "canonical_url": html_urls[0],
            "allows_iframe": True,
            "uploads": [],
            "notice": "Newgrounds HTML5 oyunu algılandı; gömülü çerçevede veya izole uygulama penceresinde açabilirsiniz.",
        }

    # Media-only portal sayfalari icin nazik uyari
    is_media_only = bool(re.search(r"\.(?:mp4|mov|webm|mp3)(?:$|[?#])", unescaped, re.I))
    return {
        "source_kind": "webapp" if not is_media_only else "newgrounds",
        "game_id": ng_id,
        "title": title,
        "author": author,
        "description": desc,
        "cover_url": cover,
        "has_browser_play": not is_media_only,
        "canonical_url": eff,
        "allows_iframe": False,
        "uploads": [],
        "requires_manual_upload": is_media_only,
        "notice": (
            "Şu an yalnızca Newgrounds Oyun (Flash SWF / HTML5) sayfaları destekleniyor; bu sayfa video/ses içeriği gibi görünüyor."
            if is_media_only
            else "Doğrudan SWF/ZIP bağlantısı çıkmadı; oyunu izole uygulama penceresinde açabilirsiniz."
        ),
    }


async def inspect_game_site(url: str, validate_fn) -> dict[str, Any]:
    if is_gamejolt_game_url(url):
        return await _inspect_gamejolt(url, validate_fn)
    return await _inspect_newgrounds(url, validate_fn)


async def resolve_game_download_url(raw_url: str, direct_url: str, validate_fn) -> Optional[tuple[str, dict[str, str], httpx.Cookies]]:
    if direct_url.startswith("gj_build:"):
        bid = direct_url.split(":", 1)[1].strip()
        headers = {"User-Agent": USER_AGENT, "Referer": raw_url or "https://gamejolt.com/", "Accept": "application/json, text/plain, */*"}
        endpoint = f"https://gamejolt.com/site-api/web/discover/games/builds/get-download-url/{bid}"
        async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=20.0) as client:
            r = await client.post(endpoint)
            if r.status_code != 200:
                r = await client.get(endpoint)
            if r.status_code == 200:
                data = r.json()
                payload = (data.get("payload") if isinstance(data, dict) else {}) or {}
                signed_url = str(payload.get("url") or "").strip() if isinstance(payload, dict) else ""
                if signed_url:
                    return validate_fn(signed_url), {"User-Agent": USER_AGENT, "Referer": "https://gamejolt.com/"}, client.cookies
        raise RuntimeError(f"Game Jolt indirme bağlantısı çözülemedi (build {bid}).")

    if "ungrounded.net" in _host(direct_url):
        return validate_fn(direct_url), {"User-Agent": USER_AGENT, "Referer": "https://www.newgrounds.com/"}, httpx.Cookies()

    return None
