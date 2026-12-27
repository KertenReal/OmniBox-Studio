import json
import re
from pathlib import Path
from typing import Any, Optional
from urllib.parse import parse_qs, quote, urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

UNIVERSAL_DOMAINS = (
    "gitlab.com",
    "codeberg.org",
    "gitea.com",
    "sourceforge.net",
    "downloads.sourceforge.net",
    "bitbucket.org",
    "archive.org",
    "huggingface.co",
    "zenodo.org",
    "pypi.org",
    "npmjs.com",
    "portableapps.com",
    "winget.run",
    "winstall.app",
    "scoop.sh",
)

SCOOP_BUCKETS = ("Main", "Extras", "Games", "Versions", "Nonportable")


def _host(url: str) -> str:
    return (urlparse(url).hostname or "").lower()


def _safe_validate(url: str, validate_fn) -> str:
    if not url or not url.startswith(("http://", "https://")):
        return ""
    try:
        return validate_fn(url)
    except Exception:
        return ""


def unwrap_redirect_and_shortcut(raw_url: str) -> str:
    s = (raw_url or "").strip()
    if not s:
        return s
    # Yan yana çift yapıştırılmış URL'leri (https://ahttps://a) temizle
    http_hits = list(re.finditer(r"https?://", s, re.I))
    if len(http_hits) >= 2 and "google.com/url" not in s.lower():
        s = s[http_hits[-1].start():].strip()

    if s.startswith(("http://", "https://")):
        p = urlparse(s)
        h = (p.hostname or "").lower()
        if h in ("google.com", "www.google.com") and p.path == "/url":
            qs = parse_qs(p.query)
            for k in ("q", "url"):
                if k in qs and qs[k] and qs[k][0].startswith(("http://", "https://")):
                    s = qs[k][0]
                    break

    low = s.lower()
    if low.startswith("pypi:"):
        pkg = s.split(":", 1)[1].strip().strip("/")
        return f"https://pypi.org/project/{pkg}/"
    if low.startswith("npm:"):
        pkg = s.split(":", 1)[1].strip().strip("/")
        return f"https://www.npmjs.com/package/{pkg}"
    if low.startswith("scoop:"):
        item = s.split(":", 1)[1].strip().strip("/")
        return f"https://scoop.sh/#/apps?q={quote(item, safe='/')}"
    if low.startswith("winget:"):
        pkg_id = s.split(":", 1)[1].strip()
        if "." in pkg_id:
            parts = pkg_id.split(".")
            mpath = f"{pkg_id[0].lower()}/{'/'.join(parts)}"
            return f"https://github.com/microsoft/winget-pkgs/tree/master/manifests/{mpath}"
        return f"https://winget.run/search?query={quote(pkg_id)}"
    if low.startswith("archive:"):
        ident = s.split(":", 1)[1].strip().strip("/")
        return f"https://archive.org/details/{ident}"
    if low.startswith("hf:"):
        repo = s.split(":", 1)[1].strip().strip("/")
        return f"https://huggingface.co/{repo}"
    return s


def is_universal_site_url(url: str) -> bool:
    h = _host(url)
    if not h:
        return False
    p = urlparse(url).path
    if h in ("github.com", "www.github.com") and "/microsoft/winget-pkgs/" in p:
        return True
    if h == "raw.githubusercontent.com" and "/ScoopInstaller/" in p:
        return True
    for dom in UNIVERSAL_DOMAINS:
        if h == dom or h.endswith("." + dom):
            return True
    if "/-/releases" in p or "/-/blob/" in p:
        return True
    return False


def _fmt_size(size_b: Optional[int]) -> str:
    if isinstance(size_b, int) and size_b > 0:
        if size_b >= 1024 * 1024 * 1024:
            return f"{size_b / (1024 * 1024 * 1024):.2f} GB"
        if size_b >= 1024 * 1024:
            return f"{size_b / (1024 * 1024):.1f} MB"
        return f"{max(1, size_b // 1024)} KB"
    return ""


def _infer_plats(fname: str) -> list[str]:
    low = fname.lower()
    p: list[str] = []
    if any(k in low for k in ("win64", "win32", "windows", "_win", "-win", ".win.")) or low.endswith((".exe", ".msi", ".paf.exe")):
        p.append("windows")
    if any(k in low for k in ("linux", "ubuntu", "debian", "x86_64", "amd64")) or low.endswith((".appimage", ".tar.gz", ".tar.xz", ".tgz")):
        p.append("linux")
    if any(k in low for k in ("macos", "darwin", "-mac", "_mac")) or low.endswith((".dmg", ".pkg")):
        p.append("osx")
    if "android" in low or low.endswith((".apk", ".xapk", ".apkm", ".apks")):
        p.append("android")
    if low.endswith((".html", ".htm")):
        p.append("html")
    return p


def _make_upload(
    uid: str,
    filename: str,
    direct_url: str,
    display_name: str = "",
    size_bytes: Optional[int] = None,
    compat_reason: str = "",
    score: float = 90.0,
) -> dict[str, Any]:
    return {
        "id": uid,
        "filename": filename,
        "display_name": display_name or filename,
        "size_text": _fmt_size(size_bytes),
        "size_bytes": size_bytes,
        "platforms": _infer_plats(filename),
        "recommended_score": score,
        "is_recommended": False,
        "compat_status": "ready",
        "compat_reason": compat_reason,
        "direct_url": direct_url,
    }


async def _inspect_gitlab(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    path = parsed.path.strip("/")
    if "/-/" in path:
        proj_path, rest = path.split("/-/", 1)
        if rest.startswith(("blob/", "raw/")):
            raw_rel = rest.split("/", 1)[1] if "/" in rest else rest
            raw_url = _safe_validate(f"{origin}/{proj_path}/-/raw/{raw_rel}", validate_fn)
            fn = Path(raw_rel).name or "gitlab_file"
            return {
                "source_kind": "gitlab",
                "title": fn,
                "author": proj_path,
                "canonical_url": url,
                "uploads": [_make_upload("gl_raw_0", fn, raw_url, compat_reason="GitLab Ham Dosya", score=115.0)] if raw_url else [],
                "notice": "GitLab dosya bağlantısı algılandı.",
            }
    else:
        proj_path = path[:-4] if path.endswith(".git") else path

    proj_enc = quote(proj_path, safe="")
    repo_name = proj_path.split("/")[-1] or "gitlab_repo"
    uploads: list[dict[str, Any]] = []
    title = repo_name
    desc = ""

    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r_proj = await client.get(f"{origin}/api/v4/projects/{proj_enc}")
        if r_proj.status_code == 200:
            pj = r_proj.json() if isinstance(r_proj.json(), dict) else {} if isinstance(r_proj.json(), dict) else {}
            title = pj.get("name_with_namespace") or pj.get("name") or title
            desc = (pj.get("description") or "")[:260]

        r_rel = await client.get(f"{origin}/api/v4/projects/{proj_enc}/releases")
        if r_rel.status_code == 200 and isinstance(r_rel.json(), list):
            for rel in r_rel.json()[:2]:
                tag = rel.get("tag_name") or ""
                if not uploads:
                    title = f"{repo_name} ({tag})" if tag else title
                assets = rel.get("assets") or {}
                for idx, lk in enumerate(assets.get("links") or []):
                    raw_dl = lk.get("direct_asset_url") or lk.get("url") or ""
                    dl = _safe_validate(urljoin(origin, raw_dl), validate_fn)
                    if not dl:
                        continue
                    name = lk.get("name") or Path(urlparse(dl).path).name or f"asset_{idx}"
                    fn = Path(urlparse(dl).path).name or name
                    if "." not in fn and "." in name:
                        fn = name
                    uploads.append(_make_upload(
                        f"gl_lk_{len(uploads)}", fn, dl,
                        display_name=name, compat_reason=f"GitLab Release ({tag})", score=108.0 - len(uploads),
                    ))
                for idx, src in enumerate(assets.get("sources") or []):
                    if src.get("format") == "zip" and src.get("url"):
                        dl_z = _safe_validate(urljoin(origin, src["url"]), validate_fn)
                        if dl_z:
                            uploads.append(_make_upload(
                                f"gl_src_{len(uploads)}", f"{repo_name}-{tag}.zip", dl_z,
                                display_name=f"Kaynak Arşivi ({tag}.zip)", compat_reason="GitLab Kaynak ZIP", score=60.0,
                            ))
                if any(u["recommended_score"] >= 100 for u in uploads):
                    break

        if not uploads:
            r_tree = await client.get(f"{origin}/api/v4/projects/{proj_enc}/repository/tree?per_page=25")
            if r_tree.status_code == 200 and isinstance(r_tree.json(), list):
                for idx, item in enumerate(r_tree.json()):
                    if item.get("type") != "blob":
                        continue
                    fname = item.get("name") or ""
                    if fname.startswith("."):
                        continue
                    raw_u = _safe_validate(f"{origin}/{proj_path}/-/raw/HEAD/{quote(item.get('path') or fname)}", validate_fn)
                    if raw_u:
                        uploads.append(_make_upload(
                            f"gl_file_{idx}", fname, raw_u,
                            compat_reason="GitLab Repo Dosyası", score=78.0 - idx * 0.5,
                        ))
            arch_u = _safe_validate(f"{origin}/{proj_path}/-/archive/HEAD/{repo_name}-HEAD.zip", validate_fn)
            if arch_u:
                uploads.append(_make_upload(
                    "gl_head_zip", f"{repo_name}-HEAD.zip", arch_u,
                    display_name=f"Tüm Repo ZIP ({repo_name})", compat_reason="GitLab Repo Arşivi", score=55.0,
                ))

    return {
        "source_kind": "gitlab",
        "title": title,
        "author": proj_path.split("/")[0] if "/" in proj_path else "",
        "description": desc,
        "canonical_url": url,
        "uploads": uploads[:20],
        "notice": "GitLab sürüm ve repo dosyaları listelendi." if uploads else "GitLab projesinde indirilebilir dosya bulunamadı.",
    }


async def _inspect_codeberg(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) < 2:
        return {"source_kind": "codeberg", "title": parsed.netloc, "uploads": [], "notice": "Repo yolu eksik."}
    owner, repo = parts[0], parts[1]
    uploads: list[dict[str, Any]] = []
    title = f"{owner}/{repo}"
    desc = ""

    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r_rel = await client.get(f"{origin}/api/v1/repos/{owner}/{repo}/releases?limit=3")
        if r_rel.status_code == 200 and isinstance(r_rel.json(), list) and r_rel.json():
            rel = r_rel.json()[0]
            tag = rel.get("tag_name") or ""
            title = f"{repo} ({tag})" if tag else repo
            desc = (rel.get("body") or "")[:260]
            for idx, a in enumerate(rel.get("assets") or []):
                dl = _safe_validate(a.get("browser_download_url") or "", validate_fn)
                name = a.get("name") or f"asset_{idx}"
                if dl:
                    uploads.append(_make_upload(
                        f"cb_{idx}", name, dl,
                        size_bytes=a.get("size"), compat_reason=f"Codeberg/Gitea Release ({tag})", score=110.0 - idx,
                    ))
            if rel.get("zipball_url"):
                zb = _safe_validate(rel["zipball_url"], validate_fn)
                if zb:
                    uploads.append(_make_upload(
                        "cb_zipball", f"{repo}-{tag}.zip", zb,
                        display_name=f"Kaynak Arşivi ({tag}.zip)", compat_reason="Kaynak ZIP", score=60.0,
                    ))
        if not uploads:
            arch = _safe_validate(f"{origin}/{owner}/{repo}/archive/HEAD.zip", validate_fn)
            if arch:
                uploads.append(_make_upload(
                    "cb_head", f"{repo}-main.zip", arch,
                    display_name=f"Tüm Repo ZIP ({repo})", compat_reason="Repo Arşivi", score=65.0,
                ))

    return {
        "source_kind": "codeberg",
        "title": title,
        "author": owner,
        "description": desc,
        "canonical_url": url,
        "uploads": uploads[:20],
        "notice": "Codeberg / Gitea dosyaları listelendi.",
    }


async def _inspect_bitbucket(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) < 2:
        return {"source_kind": "bitbucket", "title": "Bitbucket", "uploads": [], "notice": "Bitbucket repo yolu eksik."}
    ws, repo = parts[0], parts[1]
    uploads: list[dict[str, Any]] = []
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r = await client.get(f"https://api.bitbucket.org/2.0/repositories/{ws}/{repo}/downloads")
        if r.status_code == 200:
            for idx, val in enumerate((r.json().get("values") or [])[:20]):
                dl = _safe_validate(((val.get("links") or {}).get("self") or {}).get("href") or "", validate_fn)
                name = val.get("name") or f"download_{idx}"
                if dl:
                    uploads.append(_make_upload(
                        f"bb_{idx}", name, dl,
                        size_bytes=val.get("size"), compat_reason="Bitbucket Download", score=108.0 - idx,
                    ))
    if not uploads:
        hd = _safe_validate(f"https://bitbucket.org/{ws}/{repo}/get/HEAD.zip", validate_fn)
        if hd:
            uploads.append(_make_upload(
                "bb_head", f"{repo}.zip", hd,
                display_name=f"Repo Arşivi ({repo}.zip)", compat_reason="Bitbucket Kaynak ZIP", score=68.0,
            ))
    return {
        "source_kind": "bitbucket",
        "title": f"{ws}/{repo}",
        "author": ws,
        "canonical_url": url,
        "uploads": uploads,
        "notice": "Bitbucket dosyaları listelendi.",
    }


async def _inspect_sourceforge(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    if (parsed.hostname or "").lower() == "downloads.sourceforge.net":
        fn = Path(parsed.path).name or "sf_file.bin"
        return {
            "source_kind": "sourceforge",
            "title": fn,
            "author": "SourceForge",
            "canonical_url": url,
            "uploads": [_make_upload("sf_cdn_0", fn, validate_fn(url), compat_reason="SourceForge Doğrudan Dosya", score=116.0)],
            "notice": "SourceForge doğrudan indirme linki hazır.",
        }

    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) < 2 or parts[0] != "projects":
        return {"source_kind": "sourceforge", "title": "SourceForge", "uploads": [], "notice": "SourceForge /projects/{ad} yolu bulunamadı."}
    proj = parts[1]
    subpath = ""
    if "files" in parts:
        f_idx = parts.index("files")
        sub_parts = parts[f_idx + 1:]
        if sub_parts and sub_parts[-1] == "download":
            sub_parts = sub_parts[:-1]
        if sub_parts and "." in sub_parts[-1]:
            fn = sub_parts[-1]
            dl = validate_fn(url if url.rstrip("/").endswith("/download") else url.rstrip("/") + "/download")
            return {
                "source_kind": "sourceforge",
                "title": fn,
                "author": proj,
                "canonical_url": url,
                "uploads": [_make_upload("sf_direct", fn, dl, compat_reason="SourceForge Doğrudan Dosya", score=115.0)],
                "notice": "SourceForge dosya bağlantısı hazır.",
            }
        subpath = "/".join(sub_parts)

    uploads: list[dict[str, Any]] = []
    seen: set[str] = set()
    from apk_sites import smart_fetch_html

    _, _, body_j = await smart_fetch_html(f"https://sourceforge.net/projects/{proj}/best_release.json", validate_fn, allow_headless=False)
    if (body_j or "").lstrip().startswith("{"):
        try:
            bj = json.loads(body_j)
            rel_list = []
            if isinstance(bj.get("release"), dict):
                rel_list.append(("Önerilen", bj["release"]))
            for plat, pinfo in (bj.get("platform_releases") or {}).items():
                if isinstance(pinfo, dict):
                    rel_list.append((plat.capitalize(), pinfo))
            for idx, (tag, info) in enumerate(rel_list):
                dl = _safe_validate(info.get("url") or "", validate_fn)
                fn = Path((info.get("filename") or "").strip("/")).name or f"{proj}_{idx}"
                if dl and dl not in seen:
                    seen.add(dl)
                    uploads.append(_make_upload(
                        f"sf_best_{idx}", fn, dl,
                        display_name=f"[{tag}] {fn}",
                        size_bytes=info.get("bytes"),
                        compat_reason=f"SourceForge ({tag})",
                        score=114.0 - idx,
                    ))
        except Exception:
            pass

    rss_url = f"https://sourceforge.net/projects/{proj}/rss?path=/{quote(subpath)}"
    _, _, body_r = await smart_fetch_html(rss_url, validate_fn, allow_headless=False)
    if "<item>" in (body_r or ""):
        for idx, m in enumerate(re.finditer(r"<item>(.*?)</item>", body_r, re.S)):
            if idx >= 18:
                break
            chunk = m.group(1)
            m_t = re.search(r"<title><!\[CDATA\[(.*?)\]\]></title>|<title>(.*?)</title>", chunk)
            m_l = re.search(r"<link>(.*?)</link>", chunk)
            m_sz = re.search(r'filesize="(\d+)"', chunk)
            if not m_l:
                continue
            raw_t = ((m_t.group(1) or m_t.group(2)) if m_t else "").strip()
            dl = _safe_validate(m_l.group(1).strip(), validate_fn)
            if not dl or dl in seen:
                continue
            seen.add(dl)
            fn = Path(raw_t.strip("/")).name or Path(urlparse(dl.replace("/download", "")).path).name
            sz = int(m_sz.group(1)) if m_sz else None
            uploads.append(_make_upload(
                f"sf_rss_{idx}", fn, dl,
                size_bytes=sz, compat_reason="SourceForge Dosyası", score=98.0 - idx,
            ))

    return {
        "source_kind": "sourceforge",
        "title": f"{proj} (SourceForge)",
        "author": proj,
        "canonical_url": url,
        "uploads": uploads[:20],
        "notice": "SourceForge dosyaları listelendi." if uploads else "SourceForge dosyaları alınamadı (Cloudflare koruması olabilir).",
        "requires_manual_upload": not bool(uploads),
    }


async def _inspect_archive_org(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) < 2 or parts[0] not in ("details", "download", "metadata"):
        return {"source_kind": "archive", "title": "Internet Archive", "uploads": [], "notice": "Geçerli bir archive.org/details/{kimlik} adresi girin."}
    ident = parts[1]

    if parts[0] == "download" and len(parts) >= 3:
        fn = Path(parsed.path).name or ident
        return {
            "source_kind": "archive",
            "title": fn,
            "author": "Internet Archive",
            "canonical_url": url,
            "uploads": [_make_upload("ia_direct", fn, validate_fn(url), compat_reason="Archive.org Doğrudan Dosya", score=116.0)],
            "notice": "Archive.org doğrudan dosya bağlantısı hazır.",
        }

    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=25.0) as client:
        r = await client.get(f"https://archive.org/metadata/{quote(ident)}")
        if r.status_code != 200:
            return {"source_kind": "archive", "title": ident, "uploads": [], "notice": f"Archive.org kaydı okunamadı (HTTP {r.status_code})."}
        raw_ia = r.json(); data = raw_ia if isinstance(raw_ia, dict) else {}

    files = data.get("files") or []
    if not files:
        return {
            "source_kind": "archive",
            "title": ident,
            "author": "Internet Archive",
            "canonical_url": url,
            "uploads": [],
            "notice": "Bu Archive.org kaydında dosya bulunamadı (kimlik hatalı veya erişim kısıtlı olabilir).",
            "requires_manual_upload": True,
        }

    meta = data.get("metadata") or {}
    title = meta.get("title") or ident
    if isinstance(title, list):
        title = title[0]
    creator = meta.get("creator") or "Internet Archive"
    if isinstance(creator, list):
        creator = ", ".join(str(x) for x in creator[:2])
    desc = meta.get("description") or ""
    if isinstance(desc, list):
        desc = " ".join(str(x) for x in desc)
    desc = re.sub(r"<[^>]+>", " ", str(desc))[:260].strip()

    uploads: list[dict[str, Any]] = []
    skip_exts = (".xml", ".sqlite", ".torrent")
    skip_names = {"__ia_thumb.jpg"}
    priority_exts = (".exe", ".zip", ".7z", ".iso", ".img", ".vhd", ".swf", ".jsdos", ".pdf", ".mp4", ".webm", ".mp3", ".nes", ".sfc", ".gba", ".apk", ".jar", ".py", ".html")

    validate_fn("https://archive.org/")
    for idx, f in enumerate(files):
        name = f.get("name") or ""
        if not name or name in skip_names or name.endswith(skip_exts) or name.endswith("_meta.txt"):
            continue
        fmt = f.get("format") or ""
        if "Metadata" in fmt or "Archive BitTorrent" in fmt or "Item Tile" in fmt:
            continue
        try:
            sz = int(f.get("size")) if f.get("size") else None
        except (TypeError, ValueError):
            sz = None
        if sz == 0:
            continue
        dl = f"https://archive.org/download/{quote(ident)}/{quote(name, safe='/')}"
        ext = Path(name).suffix.lower()
        sc = 115.0 if ext in priority_exts else 82.0
        if f.get("source") == "original":
            sc += 8.0
        uploads.append(_make_upload(
            f"ia_{idx}", Path(name).name, dl,
            display_name=f"{name}" + (f" [{fmt}]" if fmt else ""),
            size_bytes=sz, compat_reason=f"Archive.org ({fmt or 'Dosya'})", score=sc,
        ))

    uploads.sort(key=lambda u: u["recommended_score"], reverse=True)
    return {
        "source_kind": "archive",
        "title": str(title),
        "author": str(creator),
        "description": desc,
        "cover_url": f"https://archive.org/services/img/{quote(ident)}",
        "canonical_url": url,
        "uploads": uploads[:35],
        "notice": f"Archive.org kaydındaki {len(uploads)} dosya listelendi.",
    }


async def _inspect_huggingface(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    parts = [p for p in parsed.path.split("/") if p]
    if not parts:
        return {"source_kind": "huggingface", "title": "Hugging Face", "uploads": [], "notice": "Geçerli bir Hugging Face repo/space bağlantısı girin."}

    kind = "models"
    repo_parts = parts
    if parts[0] in ("spaces", "datasets", "models"):
        kind = parts[0]
        repo_parts = parts[1:]

    if not repo_parts or repo_parts[0] in ("docs", "login", "join", "pricing"):
        return {"source_kind": "huggingface", "title": "Hugging Face", "uploads": [], "notice": "Repo adı ({kullanıcı}/{depo}) eksik."}

    if len(repo_parts) == 1 or repo_parts[1] in ("tree", "blob", "resolve"):
        repo_id = repo_parts[0]
        author = "Hugging Face"
    else:
        repo_id = f"{repo_parts[0]}/{repo_parts[1]}"
        author = repo_parts[0]

    want_files = "tree" in repo_parts or "blob" in repo_parts or "resolve" in repo_parts
    api_url = f"https://huggingface.co/api/{kind}/{repo_id}?blobs=true"

    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r = await client.get(api_url)
        if r.status_code != 200:
            return {"source_kind": "huggingface", "title": repo_id, "uploads": [], "notice": f"Hugging Face API yanıt vermedi (HTTP {r.status_code})."}
        data = r.json()

    if kind == "spaces" and not want_files:
        sub = data.get("subdomain") or re.sub(r"[^a-z0-9-]+", "-", repo_id.replace("/", "-").lower()).strip("-")
        space_url = f"https://{sub}.hf.space"
        return {
            "source_kind": "webapp",
            "title": f"{repo_id} (Hugging Face Space)",
            "author": author,
            "description": f"SDK: {(data.get('runtime') or {}).get('stage', 'Space')} • Canlı Yapay Zeka Web Uygulaması",
            "canonical_url": space_url,
            "allows_iframe": True,
            "uploads": [],
            "notice": "Hugging Face Space canlı web uygulaması algılandı! İzole pencerede veya gömülü çerçevede çalıştırabilirsiniz (dosyaları görmek için URL sonuna /tree/main ekleyin).",
        }

    validate_fn("https://huggingface.co/")
    prefix = f"https://huggingface.co/{'datasets/' if kind == 'datasets' else ('spaces/' if kind == 'spaces' else '')}{repo_id}/resolve/main/"
    uploads: list[dict[str, Any]] = []
    for idx, sib in enumerate(data.get("siblings") or []):
        rfn = sib.get("rfilename") or ""
        if not rfn or rfn == ".gitattributes":
            continue
        ext = Path(rfn).suffix.lower()
        sc = 112.0 if ext in (".py", ".html", ".pdf", ".json", ".zip", ".exe", ".mp4", ".png") else 78.0
        uploads.append(_make_upload(
            f"hf_{idx}", Path(rfn).name, prefix + quote(rfn, safe="/"),
            display_name=rfn, size_bytes=sib.get("size"),
            compat_reason=f"Hugging Face ({kind})", score=sc,
        ))

    uploads.sort(key=lambda u: u["recommended_score"], reverse=True)
    return {
        "source_kind": "huggingface",
        "title": f"{repo_id} ({kind})",
        "author": author,
        "canonical_url": url,
        "uploads": uploads[:35],
        "notice": f"Hugging Face deposundaki {len(uploads)} dosya listelendi.",
    }


async def _inspect_zenodo(url: str, validate_fn) -> dict[str, Any]:
    m = re.search(r"/records?/(\d+)", urlparse(url).path)
    if not m:
        return {"source_kind": "zenodo", "title": "Zenodo", "uploads": [], "notice": "Zenodo kayıt numarası (/records/12345) bulunamadı."}
    rec_id = m.group(1)
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r = await client.get(f"https://zenodo.org/api/records/{rec_id}")
        if r.status_code != 200:
            return {"source_kind": "zenodo", "title": f"Zenodo {rec_id}", "uploads": [], "notice": f"Zenodo kaydı okunamadı (HTTP {r.status_code})."}
        raw_zd = r.json(); data = raw_zd if isinstance(raw_zd, dict) else {}
    meta = data.get("metadata") or {}
    uploads: list[dict[str, Any]] = []
    for idx, f in enumerate(data.get("files") or []):
        fn = f.get("key") or f"file_{idx}"
        dl = _safe_validate(((f.get("links") or {}).get("self")) or f"https://zenodo.org/records/{rec_id}/files/{quote(fn)}?download=1", validate_fn)
        if dl:
            uploads.append(_make_upload(
                f"zen_{idx}", fn, dl,
                size_bytes=f.get("size"), compat_reason="Zenodo Kayıt Dosyası", score=108.0 - idx,
            ))
    return {
        "source_kind": "zenodo",
        "title": meta.get("title") or f"Zenodo #{rec_id}",
        "author": "Zenodo",
        "description": re.sub(r"<[^>]+>", " ", str(meta.get("description") or ""))[:260].strip(),
        "canonical_url": url,
        "uploads": uploads[:30],
        "notice": f"Zenodo kaydındaki {len(uploads)} dosya listelendi.",
    }


async def _inspect_pypi(url: str, validate_fn) -> dict[str, Any]:
    parts = [p for p in urlparse(url).path.split("/") if p]
    pkg = parts[1] if len(parts) >= 2 and parts[0] in ("project", "pypi") else (parts[-1] if parts else "")
    if not pkg:
        return {"source_kind": "pypi", "title": "PyPI", "uploads": [], "notice": "Paket adı bulunamadı."}
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r = await client.get(f"https://pypi.org/pypi/{quote(pkg)}/json")
        if r.status_code != 200:
            return {"source_kind": "pypi", "title": pkg, "uploads": [], "notice": f"PyPI paketi bulunamadı (HTTP {r.status_code})."}
        raw_pp = r.json(); data = raw_pp if isinstance(raw_pp, dict) else {}
    info = data.get("info") or {}
    ver = info.get("version") or ""
    uploads: list[dict[str, Any]] = []
    for idx, u in enumerate(data.get("urls") or []):
        fn = u.get("filename") or f"{pkg}.tar.gz"
        dl = _safe_validate(u.get("url") or "", validate_fn)
        if dl:
            sc = 114.0 if fn.endswith(".whl") else 108.0
            uploads.append(_make_upload(
                f"pypi_{idx}", fn, dl,
                size_bytes=u.get("size"), compat_reason=f"PyPI {u.get('packagetype', 'paket')} (Python)", score=sc,
            ))
    return {
        "source_kind": "pypi",
        "title": f"{info.get('name', pkg)} {ver}".strip(),
        "author": info.get("author") or "PyPI",
        "description": (info.get("summary") or "")[:260],
        "canonical_url": url,
        "uploads": uploads,
        "notice": "PyPI paketi (.whl / .tar.gz) Python Sandbox veya inceleme için hazır.",
    }


async def _inspect_npm(url: str, validate_fn) -> dict[str, Any]:
    parts = [p for p in urlparse(url).path.split("/") if p]
    if "package" in parts:
        p_idx = parts.index("package")
        pkg_parts = parts[p_idx + 1:]
    else:
        pkg_parts = parts
    pkg = "/".join(pkg_parts[:2] if pkg_parts and pkg_parts[0].startswith("@") else pkg_parts[:1])
    if not pkg:
        return {"source_kind": "npm", "title": "npm", "uploads": [], "notice": "npm paket adı bulunamadı."}
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r = await client.get(f"https://registry.npmjs.org/{quote(pkg, safe='@/')}")
        if r.status_code != 200:
            return {"source_kind": "npm", "title": pkg, "uploads": [], "notice": f"npm paketi bulunamadı (HTTP {r.status_code})."}
        raw_np = r.json(); data = raw_np if isinstance(raw_np, dict) else {}
    latest = (data.get("dist-tags") or {}).get("latest") or ""
    ver_obj = (data.get("versions") or {}).get(latest) or {}
    dist = ver_obj.get("dist") or {}
    tarball = _safe_validate(dist.get("tarball") or "", validate_fn)
    uploads: list[dict[str, Any]] = []
    if tarball:
        fn = Path(urlparse(tarball).path).name or f"{pkg.split('/')[-1]}-{latest}.tgz"
        uploads.append(_make_upload(
            "npm_0", fn, tarball,
            size_bytes=dist.get("unpackedSize"), compat_reason=f"npm Tarball ({latest})", score=110.0,
        ))
    return {
        "source_kind": "npm",
        "title": f"{pkg} ({latest})".strip(),
        "author": "npm",
        "description": (data.get("description") or "")[:260],
        "canonical_url": url,
        "uploads": uploads,
        "notice": "npm paketi (.tgz) indirilip incelenmeye hazır.",
    }


async def _inspect_scoop(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    app_q = ""
    bucket_pref = None
    if parsed.hostname == "raw.githubusercontent.com" and "/ScoopInstaller/" in parsed.path:
        raw_urls = [url]
        app_q = Path(parsed.path).stem
    else:
        qs = parse_qs(parsed.fragment.split("?", 1)[1] if "?" in parsed.fragment else parsed.query)
        raw_q = (qs.get("q") or [""])[0].strip()
        if "/" in raw_q:
            b, a = raw_q.split("/", 1)
            bucket_pref = b.capitalize()
            app_q = a
        else:
            app_q = raw_q or Path(parsed.path).stem
        buckets = [bucket_pref, *(b for b in SCOOP_BUCKETS if b != bucket_pref)] if bucket_pref else list(SCOOP_BUCKETS)
        raw_urls = [
            f"https://raw.githubusercontent.com/ScoopInstaller/{b}/master/bucket/{quote(app_q.lower())}.json"
            for b in buckets if app_q
        ]

    manifest: Optional[dict[str, Any]] = None
    used_bucket = "Scoop"
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=15.0) as client:
        for ru in raw_urls:
            r = await client.get(ru)
            if r.status_code == 200:
                try:
                    manifest = r.json()
                    m_b = re.search(r"/ScoopInstaller/([^/]+)/", ru)
                    if m_b:
                        used_bucket = f"Scoop/{m_b.group(1)}"
                    break
                except Exception:
                    pass

    if not isinstance(manifest, dict) or not manifest:
        return {
            "source_kind": "scoop",
            "title": app_q or "Scoop",
            "author": "Scoop",
            "canonical_url": url,
            "uploads": [],
            "notice": f"Scoop manifesti bulunamadı ('{app_q}'). Örnek: scoop:7zip veya scoop:extras/obsidian",
        }

    uploads: list[dict[str, Any]] = []
    ver = str(manifest.get("version") or "")

    def _add_urls(raw_u: Any, label: str, sc: float):
        urls = raw_u if isinstance(raw_u, list) else ([raw_u] if raw_u else [])
        for idx, u in enumerate(urls):
            if not isinstance(u, str) or not u.startswith(("http://", "https://")):
                continue
            clean_u = _safe_validate(u.split("#", 1)[0], validate_fn)
            if not clean_u:
                continue
            frag_fn = Path(u.split("#", 1)[1]).name if "#" in u and "." in u.split("#", 1)[1] else ""
            fn = frag_fn or Path(urlparse(clean_u).path).name or f"{app_q}_{label}.zip"
            uploads.append(_make_upload(
                f"scoop_{label}_{idx}", fn, clean_u,
                display_name=f"[{label}] {fn}", compat_reason=f"{used_bucket} v{ver}", score=sc - idx,
            ))

    arch = manifest.get("architecture") or {}
    if isinstance(arch, dict):
        if "64bit" in arch:
            _add_urls(arch["64bit"].get("url"), "x64", 118.0)
        if "32bit" in arch:
            _add_urls(arch["32bit"].get("url"), "x86", 112.0)
        if "arm64" in arch:
            _add_urls(arch["arm64"].get("url"), "arm64", 98.0)
    if not uploads and manifest.get("url"):
        _add_urls(manifest.get("url"), "Evrensel", 116.0)

    return {
        "source_kind": "scoop",
        "title": f"{app_q} ({ver})".strip(),
        "author": used_bucket,
        "description": (manifest.get("description") or "")[:260],
        "canonical_url": url,
        "uploads": uploads,
        "notice": f"{used_bucket} manifesti çözüldü (taşınabilir uygulama).",
    }


async def _inspect_winget(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    path = parsed.path
    pkg_id = ""
    if "/manifests/" in path:
        sub = path.split("/manifests/", 1)[1].strip("/")
        sub_parts = sub.split("/")
        if len(sub_parts) >= 3:
            mpath = "/".join(sub_parts[:3])
            pkg_id = ".".join(sub_parts[1:3])
        else:
            mpath = sub
            pkg_id = sub.replace("/", ".")
    elif "winget.run" in (parsed.hostname or "") and "/pkg/" in path:
        p_parts = [p for p in path.split("/pkg/", 1)[1].split("/") if p]
        if len(p_parts) >= 2:
            pkg_id = f"{p_parts[0]}.{p_parts[1]}"
            mpath = f"{pkg_id[0].lower()}/{'/'.join(p_parts)}"
        else:
            mpath = ""
    elif "winstall.app" in (parsed.hostname or "") and "/apps/" in path:
        pkg_id = path.split("/apps/", 1)[1].strip("/").split("/")[0]
        parts = pkg_id.split(".")
        mpath = f"{pkg_id[0].lower()}/{'/'.join(parts)}" if len(parts) >= 2 else ""
    else:
        mpath = ""

    if not mpath:
        return {"source_kind": "winget", "title": "WinGet", "uploads": [], "notice": "WinGet paket kimliği çözülemedi. Örnek: winget:VideoLAN.VLC"}

    uploads: list[dict[str, Any]] = []
    chosen_ver = ""
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=20.0) as client:
        r_dirs = await client.get(f"https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/{mpath}")
        if r_dirs.status_code == 403:
            return {"source_kind": "winget", "title": pkg_id, "uploads": [], "notice": "GitHub API hız sınırına ulaşıldı; birkaç dakika sonra tekrar deneyin."}
        if r_dirs.status_code != 200 or not isinstance(r_dirs.json(), list):
            return {"source_kind": "winget", "title": pkg_id, "uploads": [], "notice": f"WinGet manifesti bulunamadı ({pkg_id})."}
        dirs = [d["name"] for d in r_dirs.json() if d.get("type") == "dir"]
        if not dirs:
            return {"source_kind": "winget", "title": pkg_id, "uploads": [], "notice": "WinGet sürüm klasörü bulunamadı."}

        def _ver_key(v: str):
            return tuple((0, int(t)) if t.isdigit() else (1, t.lower()) for t in re.split(r"[._+-]", v))

        chosen_ver = max(dirs, key=_ver_key)
        r_files = await client.get(f"https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/{mpath}/{quote(chosen_ver)}")
        if r_files.status_code == 200 and isinstance(r_files.json(), list):
            yaml_items = [x for x in r_files.json() if x.get("name", "").endswith((".installer.yaml", ".yaml"))]
            yaml_items.sort(key=lambda x: 0 if x["name"].endswith(".installer.yaml") else 1)
            for yi in yaml_items[:2]:
                dl_yaml = yi.get("download_url")
                if not dl_yaml:
                    continue
                ry = await client.get(dl_yaml)
                if ry.status_code != 200:
                    continue
                txt = ry.text
                seen_u: set[str] = set()
                items = re.split(r"(?m)^\s*-\s+(?=[A-Za-z0-9_]+:)", txt)
                for idx, blk in enumerate(items[1:] if len(items) > 1 else [txt]):
                    url_m = re.search(r"InstallerUrl:\s*([^\r\n]+)", blk)
                    if not url_m:
                        continue
                    u = _safe_validate(url_m.group(1).strip().strip("'\""), validate_fn)
                    if not u or u in seen_u:
                        continue
                    seen_u.add(u)
                    arch_m = re.search(r"Architecture:\s*([^\r\n]+)", blk)
                    arch_s = arch_m.group(1).strip().strip("'\"") if arch_m else "x64"
                    fn = Path(urlparse(u).path).name or f"{pkg_id}_{arch_s}.exe"
                    sc = 118.0 if arch_s.lower() == "x64" else (112.0 if arch_s.lower() == "x86" else 102.0)
                    uploads.append(_make_upload(
                        f"wg_{idx}", fn, u,
                        display_name=f"[{arch_s}] {fn}",
                        compat_reason=f"WinGet v{chosen_ver} ({arch_s})", score=sc,
                    ))
                if uploads:
                    break

    return {
        "source_kind": "winget",
        "title": f"{pkg_id} ({chosen_ver})".strip(),
        "author": "Microsoft WinGet",
        "canonical_url": url,
        "uploads": uploads,
        "notice": f"WinGet resmi manifestinden {len(uploads)} kurulum/paket çıkarıldı.",
    }


async def _inspect_portableapps(url: str, validate_fn) -> dict[str, Any]:
    from apk_sites import smart_fetch_html
    st, eff, html = await smart_fetch_html(url, validate_fn)
    if not html:
        return {"source_kind": "portableapps", "title": "PortableApps", "uploads": [], "notice": f"PortableApps sayfası açılamadı (HTTP {st})."}
    soup = BeautifulSoup(html, "html.parser")
    t_el = soup.select_one("h1") or soup.select_one("title")
    title = t_el.get_text(" ", strip=True) if t_el else "PortableApps Uygulaması"
    uploads: list[dict[str, Any]] = []
    seen: set[str] = set()
    for a in soup.select('a[href*=".paf.exe"], a[href*="portableapps.com/redirect"], a[href*="sourceforge.net/projects/portableapps"]'):
        href = (a.get("href") or "").strip()
        if not href:
            continue
        full = _safe_validate(urljoin(eff, href), validate_fn)
        if not full or full in seen:
            continue
        seen.add(full)
        fn = Path(urlparse(full.replace("/download", "")).path).name or "PortableApp.paf.exe"
        if not fn.lower().endswith(".exe"):
            fn = f"{re.sub(r'[^a-zA-Z0-9._-]+', '_', title)[:32]}.paf.exe"
        uploads.append(_make_upload(
            f"paf_{len(uploads)}", fn, full,
            display_name=a.get_text(" ", strip=True) or fn,
            compat_reason="PortableApps (.paf.exe • Kurulumsuz Açılır)", score=116.0 - len(uploads),
        ))
    return {
        "source_kind": "portableapps",
        "title": title,
        "author": "PortableApps.com",
        "canonical_url": eff,
        "uploads": uploads[:10],
        "notice": "Taşınabilir .paf.exe paketi hazır (İzole Windows Sandbox veya 7z ile açılabilir)." if uploads else "PortableApps indirme linki bulunamadı.",
    }


async def inspect_universal_site(url: str, validate_fn) -> dict[str, Any]:
    parsed = urlparse(url)
    h = (parsed.hostname or "").lower()
    if (h in ("github.com", "www.github.com") and "/microsoft/winget-pkgs/" in parsed.path) or "winget.run" in h or "winstall.app" in h:
        return await _inspect_winget(url, validate_fn)
    if "scoop.sh" in h or (h == "raw.githubusercontent.com" and "/ScoopInstaller/" in parsed.path):
        return await _inspect_scoop(url, validate_fn)
    if "pypi.org" in h:
        return await _inspect_pypi(url, validate_fn)
    if "npmjs.com" in h:
        return await _inspect_npm(url, validate_fn)
    if "portableapps.com" in h:
        return await _inspect_portableapps(url, validate_fn)
    if "archive.org" in h:
        return await _inspect_archive_org(url, validate_fn)
    if "huggingface.co" in h:
        return await _inspect_huggingface(url, validate_fn)
    if "zenodo.org" in h:
        return await _inspect_zenodo(url, validate_fn)
    if "sourceforge.net" in h:
        return await _inspect_sourceforge(url, validate_fn)
    if "bitbucket.org" in h:
        return await _inspect_bitbucket(url, validate_fn)
    if "codeberg.org" in h or "gitea.com" in h:
        return await _inspect_codeberg(url, validate_fn)
    return await _inspect_gitlab(url, validate_fn)


async def resolve_universal_download_url(raw_url: str, direct_url: str, validate_fn) -> Optional[tuple[str, dict[str, str], httpx.Cookies]]:
    target = validate_fn(direct_url or raw_url)
    host = _host(target)
    if "sourceforge.net" in host or "portableapps.com" in host:
        headers = {"User-Agent": "Wget/1.21.4", "Accept": "*/*"}
        if "portableapps.com/redirect" in target:
            async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=False, timeout=15.0) as client:
                r = await client.get(target)
                loc = r.headers.get("location")
                if loc:
                    target = validate_fn(urljoin(target, loc))
        return target, headers, httpx.Cookies()
    return None
