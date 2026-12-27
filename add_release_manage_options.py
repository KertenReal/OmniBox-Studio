import py_compile
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REL_PY = ROOT / "omnibox_release.py"

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


NEW_RELEASE_HELPERS = r'''
def gh_request(method: str, path_or_url: str, token: str = "", payload=None) -> tuple[int, bytes]:
    url = path_or_url if path_or_url.startswith("http") else f"{API}{path_or_url}"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "OmniBoxStudio-Release/1.0"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method.upper())
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as exc:
        return 0, str(exc).encode("utf-8")


def _save_github_token_optional(token: str) -> None:
    if not token.strip():
        return
    tp = ORCH / "sessions" / "_github_token.enc"
    tp.parent.mkdir(parents=True, exist_ok=True)
    raw = token.strip().encode("utf-8")
    try:
        sys.path.insert(0, str(ORCH))
        from settings_store import _dpapi_encrypt
        if os.name == "nt":
            obj = {"scheme": "dpapi", "blob": base64.b64encode(_dpapi_encrypt(raw)).decode("ascii")}
        else:
            obj = {"scheme": "b64", "blob": base64.b64encode(raw).decode("ascii")}
    except Exception:
        obj = {"scheme": "b64", "blob": base64.b64encode(raw).decode("ascii")}
    tp.write_text(json.dumps(obj), encoding="utf-8")
    print("[+] GitHub token guvenli sekilde kaydedildi.")


def _ensure_token_interactive(token: str, reason: str) -> str:
    if token:
        return token
    print(f"\n[!] {reason}")
    print("    (Token yoksa bos birakabilirsin; git tag islemi yine yapilir.)")
    t = input("GitHub Token (istege bagli): ").strip()
    if t:
        sv = input("Bu token sifreli olarak kaydedilsin mi? (e/h) [e]: ").strip().lower() or "e"
        if sv == "e":
            _save_github_token_optional(t)
    return t


def _list_releases_objects(token: str) -> list[dict]:
    rc, raw = gh_get("/releases?per_page=30", token)
    if rc != 200:
        return []
    try:
        data = json.loads(raw.decode("utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _pick_existing_tag(token: str) -> tuple[str, dict | None]:
    rels = _list_releases_objects(token)
    tags_raw = subprocess.run(["git", "tag", "--sort=-creatordate"], cwd=str(ROOT), capture_output=True, text=True).stdout
    local_tags = [t.strip() for t in tags_raw.splitlines() if t.strip()]

    by_tag: dict[str, dict] = {str(r.get("tag_name") or ""): r for r in rels if r.get("tag_name")}
    ordered_tags: list[str] = []
    for r in rels:
        tn = str(r.get("tag_name") or "").strip()
        if tn and tn not in ordered_tags:
            ordered_tags.append(tn)
    for lt in local_tags:
        if lt not in ordered_tags:
            ordered_tags.append(lt)

    if not ordered_tags:
        print("[!] Hic kayitli surum veya git tag bulunamadi.")
        return "", None

    print("\n[Mevcut Sürümler / Taglar]:")
    for idx, tn in enumerate(ordered_tags, 1):
        robj = by_tag.get(tn)
        if robj:
            cnt = len(robj.get("assets") or [])
            dt = str(robj.get("published_at") or "")[:10]
            print(f"  [{idx}] {tn} | {dt} | {cnt} dosya")
        else:
            print(f"  [{idx}] {tn} | (yalnızca git tag)")

    sel = input("\nNumara veya sürüm adı gir (boş = iptal): ").strip()
    if not sel:
        return "", None
    if sel.isdigit() and 1 <= int(sel) <= len(ordered_tags):
        chosen = ordered_tags[int(sel) - 1]
    else:
        chosen = sel
    return chosen, by_tag.get(chosen)


def _delete_github_release(rel_obj: dict | None, tag: str, token: str) -> bool:
    if not rel_obj or not rel_obj.get("id"):
        return False
    if not token:
        print(f"    [!] Token olmadigi icin Release nesnesi API ile silinemedi.")
        print(f"        Manuel silmek istersen: {rel_obj.get('html_url') or f'https://github.com/{REPO_SLUG}/releases/tag/{tag}'}")
        return False
    rc, raw = gh_request("DELETE", f"/releases/{rel_obj['id']}", token)
    if rc in (200, 204):
        print(f"    [+] GitHub Release silindi: {tag} (id={rel_obj['id']})")
        return True
    print(f"    [!] Release silinemedi (HTTP {rc}): {raw.decode('utf-8', errors='replace')[:200]}")
    return False


def replace_existing_release(token: str) -> None:
    tag, rel_obj = _pick_existing_tag(token)
    if not tag:
        return
    clean_ver = tag.lstrip("vV")
    print(f"\n[!] '{tag}' surumu su anki guncel kod ve yeni buildlerle (Windows + Linux + Pardus Touch) degistirilecek!")
    if input(f"Devam etmek icin '{tag}' yazin (veya Enter = iptal): ").strip() != tag:
        print("    Iptal edildi.")
        return

    token = _ensure_token_interactive(
        token,
        "Eski hatali Release dosyalarini tamamen temizleyip yenilerini yuklemek icin GitHub Token onerilir.",
    )
    note = input(f"Yeni commit notu [Fix & rebuild {tag}]: ").strip() or f"Fix & rebuild {tag}"

    sync_version_everywhere(clean_ver)
    ensure_logo_png()

    print("[*] Yerel dogrulama (py_compile + temiz npm run build)...")
    for pyf in ORCH.glob("*.py"):
        py_compile.compile(str(pyf), doraise=True)
    assets_d = ORCH / "static" / "assets"
    if assets_d.is_dir():
        shutil.rmtree(assets_d, ignore_errors=True)
    subprocess.run(["npm", "run", "build"], cwd=str(FE), shell=(os.name == "nt"), check=True)

    # Eski hatali release'i ve assetleri temizle (token varsa)
    if rel_obj:
        _delete_github_release(rel_obj, tag, token)

    ensure_gitignore()
    subprocess.run(["git", "add", "."], cwd=str(ROOT), check=True)
    st = subprocess.run(["git", "status", "--porcelain"], cwd=str(ROOT), capture_output=True, text=True)
    if st.stdout.strip():
        subprocess.run(["git", "commit", "-m", note], cwd=str(ROOT), check=True)
    subprocess.run(["git", "push", "origin", "main"], cwd=str(ROOT), check=True)

    # Etiketi guncel commit'e tasiyip yeniden build tetikle
    subprocess.run(["git", "tag", "-f", tag], cwd=str(ROOT), check=True)
    subprocess.run(["git", "push", "origin", f":refs/tags/{tag}"], cwd=str(ROOT), capture_output=False)
    subprocess.run(["git", "push", "origin", tag], cwd=str(ROOT), check=True)
    watch_actions_and_logs(tag, token)


def delete_existing_release(token: str) -> None:
    tag, rel_obj = _pick_existing_tag(token)
    if not tag:
        return
    cnt = len((rel_obj or {}).get("assets") or [])
    print(f"\n[!] SILINECEK SURUM: '{tag}' (Release {'var, ' + str(cnt) + ' dosya' if rel_obj else 'yok'})")
    if input(f"Kalici olarak kaldirmak icin 'SIL' yazin: ").strip().upper() != "SIL":
        print("    Iptal edildi.")
        return

    if rel_obj:
        token = _ensure_token_interactive(
            token,
            "GitHub Release sayfasini kaldirmak icin GitHub Token gerekiyor (Contents: Read and write).",
        )
        _delete_github_release(rel_obj, tag, token)

    del_tag = input(f"Git etiketi '{tag}' (yerel + GitHub remote) de silinsin mi? (e/h) [e]: ").strip().lower() or "e"
    if del_tag == "e":
        subprocess.run(["git", "tag", "-d", tag], cwd=str(ROOT), capture_output=False)
        subprocess.run(["git", "push", "origin", f":refs/tags/{tag}"], cwd=str(ROOT), capture_output=False)
        print(f"    [+] Git etiketi temizlendi: {tag}")

    show_history(token)
'''


def main() -> None:
    if not REL_PY.is_file():
        raise RuntimeError(f"Bulunamadi: {REL_PY}")
    txt = REL_PY.read_text(encoding="utf-8")

    if "def replace_existing_release(" not in txt:
        anchor = "def android_quick_diag() -> None:"
        if anchor not in txt:
            raise RuntimeError("omnibox_release.py icinde android_quick_diag() bulunamadi!")
        txt = txt.replace(anchor, NEW_RELEASE_HELPERS + "\n\n" + anchor, 1)

    old_menu = '    print("  [3] Sadece Android / QEMU durumunu kontrol et")'
    new_menu = (
        '    print("  [3] Sadece Android / QEMU durumunu kontrol et")\n'
        '    print("  [4] Hatalı bir sürümü şimdiki güncel kodla & buildlerle değiştir (re-release)")\n'
        '    print("  [5] Bir sürümü (Release & Tag) GitHub\'dan tamamen kaldır")'
    )
    if "[4] Hatalı bir sürümü" not in txt:
        if old_menu not in txt:
            raise RuntimeError("omnibox_release.py menusu bulunamadi!")
        txt = txt.replace(old_menu, new_menu, 1)

    old_branch = '    elif choice == "3":\n        android_quick_diag()'
    new_branch = (
        '    elif choice == "3":\n'
        '        android_quick_diag()\n'
        '    elif choice == "4":\n'
        '        replace_existing_release(tok)\n'
        '    elif choice == "5":\n'
        '        delete_existing_release(tok)'
    )
    if 'elif choice == "4":' not in txt:
        if old_branch not in txt:
            raise RuntimeError("omnibox_release.py choice==3 blogu bulunamadi!")
        txt = txt.replace(old_branch, new_branch, 1)

    REL_PY.write_text(txt, encoding="utf-8")
    py_compile.compile(str(REL_PY), doraise=True)
    print("[✓] omnibox_release.py guncellendi ([4] Degistir / Re-release ve [5] Kaldir eklendi)!")


if __name__ == "__main__":
    main()