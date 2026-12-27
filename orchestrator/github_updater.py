import base64
import json
import os
import re
import shutil
import subprocess
import tempfile
import threading
import time
import zipfile
from pathlib import Path
from typing import Any, Optional

import httpx

try:
    from settings_store import _dpapi_decrypt, _dpapi_encrypt
except Exception:
    _dpapi_encrypt = None  # type: ignore
    _dpapi_decrypt = None  # type: ignore

GITHUB_API = "https://api.github.com"

PROTECTED_TOP_NAMES = {
    "sessions",
    ".git",
    ".venv",
    "node_modules",
    "__pycache__",
}

PROTECTED_REL_PREFIXES = (
    "orchestrator/sessions/",
    "orchestrator/.venv/",
    "orchestrator/static/logo.svg",
    "orchestrator/static/logo.ico",
    "orchestrator/static/icons/",
    "frontend/node_modules/",
    "sessions/",
    ".venv/",
    "static/logo.svg",
    "static/logo.ico",
    "static/icons/",
)


def _parse_version_tuple(tag: str) -> tuple[int, ...]:
    nums = [int(x) for x in re.findall(r"\d+", str(tag or ""))]
    return tuple(nums[:4]) if nums else (0,)


def _is_newer_version(latest: str, current: str) -> bool:
    a = _parse_version_tuple(latest)
    b = _parse_version_tuple(current)
    max_len = max(len(a), len(b))
    a = a + (0,) * (max_len - len(a))
    b = b + (0,) * (max_len - len(b))
    return a > b


def _normalize_repo(raw: str) -> str:
    s = (raw or "").strip()
    s = re.sub(r"^https?://(?:www\.)?github\.com/", "", s, flags=re.I)
    s = s.removesuffix(".git").strip("/")
    parts = [p for p in s.split("/") if p]
    if len(parts) >= 2:
        return f"{parts[0]}/{parts[1]}"
    return ""


def _detect_git_repo(root: Path) -> str:
    for cfg in (root / ".git" / "config", root.parent / ".git" / "config"):
        if cfg.is_file():
            try:
                txt = cfg.read_text(encoding="utf-8", errors="ignore")
                m = re.search(r"github\.com[:/]([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+?)(?:\.git)?\s*$", txt, re.M)
                if m:
                    return m.group(1)
            except Exception:
                pass
    return ""


def _is_protected(rel_posix: str) -> bool:
    norm = rel_posix.replace("\\", "/").lstrip("/")
    if not norm:
        return True
    first = norm.split("/", 1)[0]
    if first in PROTECTED_TOP_NAMES:
        return True
    for pref in PROTECTED_REL_PREFIXES:
        if norm == pref.rstrip("/") or norm.startswith(pref):
            return True
    return False


class GitHubUpdater:
    def __init__(self, orch_dir: Path, data_dir: Path, current_version: str = "1.0.3") -> None:
        self.orch_dir = Path(orch_dir).resolve()
        self.project_root = self.orch_dir.parent if self.orch_dir.name == "orchestrator" else self.orch_dir
        self.data_dir = Path(data_dir).resolve()
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.cfg_path = self.data_dir / "_updater.json"
        self.token_path = self.data_dir / "_github_token.enc"
        self.current_version = current_version
        self._lock = threading.Lock()
        self.state: dict[str, Any] = {
            "repo": _detect_git_repo(self.project_root) or "KertenReal/OmniBox-Studio",
            "channel": "releases",
            "branch": "main",
            "auto_check": True,
            "last_check": 0.0,
            "latest_version": "",
            "update_available": False,
            "download_url": "",
            "download_kind": "",
            "releases": [],
            "commits": [],
            "last_error": "",
            "last_backup": "",
        }
        self._load()

    def _load(self) -> None:
        if self.cfg_path.is_file():
            try:
                raw = json.loads(self.cfg_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    self.state.update(raw)
            except Exception:
                pass
        if not self.state.get("repo"):
            det = _detect_git_repo(self.project_root) or "KertenReal/OmniBox-Studio"
            if det:
                self.state["repo"] = det

    def _save(self) -> None:
        tmp = self.cfg_path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(self.state, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, self.cfg_path)

    def _read_token(self) -> str:
        if not self.token_path.is_file():
            return os.environ.get("GITHUB_TOKEN", "").strip()
        try:
            env = json.loads(self.token_path.read_text(encoding="utf-8"))
            blob = base64.b64decode(env.get("blob", ""))
            if env.get("scheme") == "dpapi" and _dpapi_decrypt is not None and os.name == "nt":
                return _dpapi_decrypt(blob).decode("utf-8").strip()
            return blob.decode("utf-8").strip()
        except Exception:
            return ""

    def _write_token(self, token: Optional[str]) -> None:
        if token is None:
            return
        t = token.strip()
        if "••••" in t or t == "__SAVED__":
            return
        if not t:
            self.token_path.unlink(missing_ok=True)
            return
        raw = t.encode("utf-8")
        if _dpapi_encrypt is not None and os.name == "nt":
            payload = {"scheme": "dpapi", "blob": base64.b64encode(_dpapi_encrypt(raw)).decode("ascii")}
        else:
            payload = {"scheme": "b64", "blob": base64.b64encode(raw).decode("ascii")}
        self.token_path.write_text(json.dumps(payload), encoding="utf-8")

    def _headers(self) -> dict[str, str]:
        h = {
            "Accept": "application/vnd.github+json",
            "User-Agent": f"OmniBoxStudio/{self.current_version}",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        tok = self._read_token()
        if tok:
            h["Authorization"] = f"Bearer {tok}"
        return h

    def _read_live_version(self) -> str:
        app_py = self.orch_dir / "app.py"
        if app_py.is_file():
            try:
                txt = app_py.read_text(encoding="utf-8", errors="ignore")
                m = re.search(r'"version"\s*:\s*"([^"]+)"', txt)
                if m:
                    return m.group(1).strip()
            except Exception:
                pass
        return self.current_version

    def _list_backups(self) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        for d in sorted(self.data_dir.glob("_update_backup_*"), reverse=True):
            if d.is_dir():
                items.append({"name": d.name, "path": str(d), "created_at": d.stat().st_mtime})
        return items[:10]

    def get_status(self) -> dict[str, Any]:
        with self._lock:
            tok = self._read_token()
            masked = (f"{tok[:4]}••••{tok[-4:]}" if len(tok) > 8 else "••••") if tok else ""
            return {
                **self.state,
                "current_version": self._read_live_version(),
                "has_token": bool(tok),
                "token_masked": masked,
                "backups": self._list_backups(),
            }

    def configure(
        self,
        repo: Optional[str] = None,
        channel: Optional[str] = None,
        branch: Optional[str] = None,
        auto_check: Optional[bool] = None,
        github_token: Optional[str] = None,
    ) -> dict[str, Any]:
        with self._lock:
            if repo is not None:
                norm = _normalize_repo(repo)
                if repo.strip() and not norm:
                    raise ValueError("Geçerli bir GitHub deposu girin (ör. kullanici/OmniBoxStudio).")
                self.state["repo"] = norm
            if channel in ("releases", "branch"):
                self.state["channel"] = channel
            if branch is not None and branch.strip():
                self.state["branch"] = re.sub(r"[^A-Za-z0-9._/-]", "", branch.strip()) or "main"
            if auto_check is not None:
                self.state["auto_check"] = bool(auto_check)
            self._write_token(github_token)
            self._save()
        return self.get_status()

    async def check_updates(self, repo_override: str = "") -> dict[str, Any]:
        with self._lock:
            if repo_override.strip():
                norm = _normalize_repo(repo_override)
                if norm:
                    self.state["repo"] = norm
                    self._save()
            repo = (self.state.get("repo") or "").strip()
            channel = self.state.get("channel") or "releases"
            branch = self.state.get("branch") or "main"

        if not repo:
            raise ValueError("Önce GitHub depo adını girin (ör. kullanici/OmniBoxStudio).")

        cur_ver = self._read_live_version()
        releases: list[dict[str, Any]] = []
        commits: list[dict[str, Any]] = []
        latest_ver = ""
        dl_url = ""
        dl_kind = ""
        err_msg = ""

        async with httpx.AsyncClient(headers=self._headers(), follow_redirects=True, timeout=20.0) as client:
            r_rel = await client.get(f"{GITHUB_API}/repos/{repo}/releases?per_page=10")
            if r_rel.status_code == 200 and isinstance(r_rel.json(), list):
                for rel in r_rel.json():
                    if not isinstance(rel, dict) or rel.get("draft"):
                        continue
                    tag = str(rel.get("tag_name") or "").strip()
                    assets = [
                        {
                            "name": a.get("name") or "",
                            "size": a.get("size") or 0,
                            "url": a.get("browser_download_url") or "",
                        }
                        for a in (rel.get("assets") or [])
                        if isinstance(a, dict) and str(a.get("name") or "").lower().endswith((".zip", ".tar.gz"))
                    ]
                    releases.append({
                        "tag": tag,
                        "name": str(rel.get("name") or tag),
                        "prerelease": bool(rel.get("prerelease")),
                        "published_at": str(rel.get("published_at") or ""),
                        "body": str(rel.get("body") or "")[:6000],
                        "html_url": str(rel.get("html_url") or ""),
                        "zipball_url": str(rel.get("zipball_url") or ""),
                        "assets": assets,
                    })
            elif r_rel.status_code == 404:
                err_msg = f"Depo bulunamadı ({repo}). Gizli (private) depo ise GitHub Token girin."
            elif r_rel.status_code == 403:
                err_msg = "GitHub API hız sınırına ulaşıldı veya token yetkisiz."

            if not err_msg:
                r_com = await client.get(f"{GITHUB_API}/repos/{repo}/commits?sha={branch}&per_page=20")
                if r_com.status_code == 200 and isinstance(r_com.json(), list):
                    for c in r_com.json():
                        if not isinstance(c, dict):
                            continue
                        cm = c.get("commit") or {}
                        au = cm.get("author") or {}
                        commits.append({
                            "sha": str(c.get("sha") or "")[:7],
                            "message": str(cm.get("message") or "").strip()[:1200],
                            "author": str(au.get("name") or ""),
                            "date": str(au.get("date") or ""),
                            "html_url": str(c.get("html_url") or ""),
                        })

        update_available = False
        if not err_msg:
            if channel == "releases" and releases:
                top = releases[0]
                latest_ver = top["tag"]
                update_available = _is_newer_version(latest_ver, cur_ver)
                if top["assets"]:
                    if os.name == "nt":
                        plat_asset = next((a for a in top["assets"] if str(a.get("name", "")).lower().endswith(".zip")), top["assets"][0])
                    elif (self.orch_dir / "touch_default.flag").is_file():
                        plat_asset = next((a for a in top["assets"] if "pardustouch" in str(a.get("name", "")).lower() and str(a.get("name", "")).lower().endswith(".tar.gz")), top["assets"][0])
                    else:
                        plat_asset = next((a for a in top["assets"] if "pardustouch" not in str(a.get("name", "")).lower() and str(a.get("name", "")).lower().endswith(".tar.gz")), top["assets"][0])
                    dl_url = plat_asset["url"]
                    dl_kind = "asset"
                elif top["zipball_url"]:
                    dl_url = top["zipball_url"]
                    dl_kind = "zipball"
            elif commits:
                latest_ver = f"{branch}@{commits[0]['sha']}"
                dl_url = f"https://api.github.com/repos/{repo}/zipball/{branch}"
                dl_kind = "zipball"
                update_available = True

        with self._lock:
            self.state["last_check"] = time.time()
            self.state["releases"] = releases
            self.state["commits"] = commits
            self.state["latest_version"] = latest_ver
            self.state["update_available"] = update_available
            self.state["download_url"] = dl_url
            self.state["download_kind"] = dl_kind
            self.state["last_error"] = err_msg
            self._save()

        if err_msg:
            raise RuntimeError(err_msg)
        return self.get_status()

    async def apply_update(self, target_url: str = "", target_version: str = "") -> dict[str, Any]:
        with self._lock:
            dl_url = target_url.strip() or str(self.state.get("download_url") or "")
            ver_lbl = target_version.strip() or str(self.state.get("latest_version") or "guncel")
        if not dl_url:
            raise RuntimeError("İndirilecek güncelleme paketi bulunamadı. Önce güncellemeleri kontrol edin.")

        tmp_dir = Path(tempfile.mkdtemp(prefix="omni_update_"))
        zip_path = tmp_dir / "update.zip"
        extract_dir = tmp_dir / "extracted"
        backup_dir = self.data_dir / f"_update_backup_{time.strftime('%Y%m%d_%H%M%S')}"
        copied_count = 0
        frontend_changed = False

        try:
            async with httpx.AsyncClient(headers=self._headers(), follow_redirects=True, timeout=180.0) as client:
                async with client.stream("GET", dl_url) as resp:
                    if resp.status_code != 200:
                        raise RuntimeError(f"Güncelleme paketi indirilemedi (HTTP {resp.status_code}).")
                    with zip_path.open("wb") as out:
                        async for ch in resp.aiter_bytes(chunk_size=512 * 1024):
                            out.write(ch)

            if not zipfile.is_zipfile(zip_path):
                raise RuntimeError("İndirilen dosya geçerli bir ZIP arşivi değil.")

            extract_dir.mkdir(parents=True, exist_ok=True)
            ext_res = extract_dir.resolve()
            with zipfile.ZipFile(zip_path, "r") as zf:
                for info in zf.infolist():
                    t = (ext_res / info.filename).resolve()
                    if t != ext_res and ext_res not in t.parents:
                        raise RuntimeError(f"Güvensiz ZIP yolu reddedildi: {info.filename}")
                zf.extractall(ext_res)

            entries = [p for p in ext_res.iterdir()]
            src_root = entries[0] if (len(entries) == 1 and entries[0].is_dir()) else ext_res
            backup_dir.mkdir(parents=True, exist_ok=True)

            for src_file in src_root.rglob("*"):
                if not src_file.is_file():
                    continue
                rel = src_file.relative_to(src_root).as_posix()
                if _is_protected(rel):
                    continue
                dest_file = (self.project_root / rel).resolve()
                if self.project_root not in dest_file.parents:
                    continue
                if dest_file.is_file():
                    bk_file = backup_dir / rel
                    bk_file.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(dest_file, bk_file)
                dest_file.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src_file, dest_file)
                copied_count += 1
                if rel.startswith("frontend/src/"):
                    frontend_changed = True

            build_note = ""
            fe_dir = self.project_root / "frontend"
            if frontend_changed and (fe_dir / "package.json").is_file() and shutil.which("npm"):
                br = subprocess.run(
                    ["npm", "run", "build"],
                    cwd=str(fe_dir),
                    capture_output=True,
                    text=True,
                    timeout=120,
                    shell=(os.name == "nt"),
                )
                build_note = "Arayüz yeniden derlendi." if br.returncode == 0 else f"Arayüz derleme uyarısı: {(br.stderr or '')[:200]}"

            with self._lock:
                self.state["last_backup"] = backup_dir.name
                self.state["update_available"] = False
                self._save()

            return {
                "updated": True,
                "version": ver_lbl,
                "files_updated": copied_count,
                "backup_name": backup_dir.name,
                "build_note": build_note,
                "requires_restart": True,
            }
        finally:
            shutil.rmtree(tmp_dir, ignore_errors=True)

    def rollback_backup(self, backup_name: str = "") -> dict[str, Any]:
        backups = self._list_backups()
        if not backups:
            raise RuntimeError("Geri dönülecek güncelleme yedeği bulunamadı.")
        target = next((b for b in backups if b["name"] == backup_name), backups[0])
        bdir = Path(target["path"]).resolve()
        if not bdir.is_dir():
            raise RuntimeError("Yedek klasörü bulunamadı.")
        restored = 0
        for bf in bdir.rglob("*"):
            if not bf.is_file():
                continue
            rel = bf.relative_to(bdir).as_posix()
            if _is_protected(rel):
                continue
            dest = (self.project_root / rel).resolve()
            if self.project_root not in dest.parents:
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(bf, dest)
            restored += 1
        return {"restored": True, "backup_name": target["name"], "files_restored": restored, "requires_restart": True}
