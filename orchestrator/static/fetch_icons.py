import json
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
ICONS_DIR = (BASE / "static" / "icons") if (BASE / "static").is_dir() or (BASE / "app.py").is_file() else (BASE / "orchestrator" / "static" / "icons")
ICONS_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

SOURCES: dict[str, list[tuple[str, str]]] = {
    "windows": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/windows11/windows11-original.svg")],
    "microsoft": [("svg", "https://api.iconify.design/logos/microsoft-icon.svg")],
    "linux": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg")],
    "apple": [("svg", "https://cdn.simpleicons.org/apple/F4F7FB")],
    "android": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/android/android-original.svg")],
    "html5": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg")],

    # Hazır Deneme Seçenekleri (gerçek resmi web/uygulama ikonları)
    "excalidraw": [
        ("png", "https://excalidraw.com/apple-touch-icon.png"),
        ("png", "https://excalidraw.com/favicon-32x32.png"),
    ],
    "photopea": [("png", "https://www.photopea.com/promo/icon512.png")],
    "diagramsdotnet": [
        ("svg", "https://upload.wikimedia.org/wikipedia/commons/3/3e/Diagrams.net_Logo.svg"),
        ("svg", "https://cdn.simpleicons.org/diagramsdotnet/F08705"),
    ],
    "fdroid": [("svg", "https://cdn.simpleicons.org/fdroid/1976D2")],
    "internetarchive": [("svg", "https://cdn.simpleicons.org/internetarchive/F4F7FB")],
    "gitlab": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/gitlab/gitlab-original.svg")],
    "huggingface": [("svg", "https://huggingface.co/front/assets/huggingface_logo-noborder.svg")],
    "github": [("svg", "https://cdn.simpleicons.org/github/F4F7FB")],
    "itchdotio": [("svg", "https://cdn.simpleicons.org/itchdotio/FA5C5C")],
    "sourceforge": [("svg", "https://cdn.simpleicons.org/sourceforge/FF6600")],
    "pypi": [("svg", "https://cdn.simpleicons.org/pypi/3775A9")],
    "npm": [("svg", "https://cdn.simpleicons.org/npm/CB3837")],
    "scoop": [
        ("svg", "https://scoop.sh/logo/scoop.svg"),
        ("svg", "https://upload.wikimedia.org/wikipedia/commons/1/1a/Scoop_Package_Manager_Logo.svg"),
    ],

    # Motorlar
    "docker": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg")],
    "python": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg")],
    "java": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg")],
    "unity": [("svg", "https://cdn.simpleicons.org/unity/F4F7FB")],
    "godot": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/godot/godot-original.svg")],
    "unreal": [("svg", "https://cdn.simpleicons.org/unrealengine/F4F7FB")],
    "retroarch": [("svg", "https://cdn.simpleicons.org/retroarch/F4F7FB")],
    "dosbox": [
        ("png", "https://upload.wikimedia.org/wikipedia/commons/d/dd/DOSBox_icon.png"),
        ("svg", "https://upload.wikimedia.org/wikipedia/commons/b/bd/Dosbox_Staging_icon%2C_2020.svg"),
    ],
    "ruffle": [("svg", "https://raw.githubusercontent.com/ruffle-rs/ruffle/master/desktop/packages/linux/rs.ruffle.Ruffle.svg")],
    "love2d": [
        ("svg", "https://raw.githubusercontent.com/love2d/love/main/platform/unix/love.svg"),
        ("png", "https://upload.wikimedia.org/wikipedia/commons/9/9b/Love-game-logo-256x256.png"),
    ],
    "electron": [("svg", "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/electron/electron-original.svg")],
    "virustotal": [("svg", "https://cdn.simpleicons.org/virustotal/394EFF")],
}

def main() -> None:
    manifest: dict[str, str] = {}
    missing: list[str] = []

    for slug, candidates in SOURCES.items():
        saved = False
        for ext, url in candidates:
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=14) as resp:
                    if resp.status != 200:
                        continue
                    data = resp.read()
                if ext == "svg" and b"<svg" not in data.lower()[:1200]:
                    continue
                if ext == "png" and not data.startswith(b"\x89PNG"):
                    continue
                for old in ICONS_DIR.glob(f"{slug}.*"):
                    old.unlink(missing_ok=True)
                fname = f"{slug}.{ext}"
                (ICONS_DIR / fname).write_bytes(data)
                manifest[slug] = fname
                saved = True
                print(f"[+] {fname}")
                break
            except Exception as exc:
                print(f"    [-] {slug} başarısız ({url}): {exc}")
        if not saved:
            missing.append(slug)
            print(f"[!] {slug} indirilemedi")

    (ICONS_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\nTamamlandı: {len(manifest)}/{len(SOURCES)}")
    if missing:
        print("Manuel görsel gerekenler:", ", ".join(missing))

if __name__ == "__main__":
    main()