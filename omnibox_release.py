import argparse
import base64
import json
import os
import py_compile
import re
import shutil
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ORCH = (ROOT / "orchestrator") if (ROOT / "orchestrator" / "app.py").is_file() else ROOT
FE = ROOT / "frontend"
REPO_SLUG = "KertenReal/OmniBox-Studio"
API = f"https://api.github.com/repos/{REPO_SLUG}"

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

BASE_HIDDEN_IMPORTS = [
    "uvicorn.logging",
    "uvicorn.loops.auto",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan.on",
    "multipart",
    "py7zr",
    "psutil",
    "bs4",
    "httpx",
    "websockets",
    "docker",
]


def discover_hidden_imports() -> list[str]:
    mods = list(BASE_HIDDEN_IMPORTS)
    skip = {"app", "desktop_shell", "fetch_icons"}
    for py_file in sorted(ORCH.glob("*.py")):
        if py_file.stem not in skip and py_file.stem not in mods:
            mods.append(py_file.stem)
    return mods


def resolve_version(cli_version: str = "") -> str:
    if cli_version.strip():
        return cli_version.strip().lstrip("vV")
    pkg_p = FE / "package.json"
    if pkg_p.is_file():
        try:
            v = str(json.loads(pkg_p.read_text(encoding="utf-8")).get("version") or "").strip()
            if v:
                return v.lstrip("vV")
        except Exception:
            pass
    return "1.0.0"


def ensure_logo_png() -> None:
    ico_p = ORCH / "static" / "logo.ico"
    png_p = ORCH / "static" / "logo.png"
    if png_p.is_file() and png_p.stat().st_size > 100:
        return
    if not ico_p.is_file():
        return
    ico = ico_p.read_bytes()
    if len(ico) < 22:
        return
    cnt = struct.unpack_from("<HHH", ico, 0)[2]
    imgs = [struct.unpack_from("<BBBBHHII", ico, 6 + i * 16) for i in range(cnt)]
    pngs = [x for x in imgs if ico[x[7] : x[7] + 4] == b"\x89PNG"]
    if pngs:
        best = max(pngs, key=lambda x: (x[0] or 256))
        png_p.write_bytes(ico[best[7] : best[7] + best[6]])
        print(f"    [+] logo.png cikarildi ({best[0] or 256}x{best[0] or 256})")


def build_electron_main_js(version: str) -> str:
    return r'''const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const http = require('http');
const { spawn } = require('child_process');

let win = null;
let pyProc = null;
let serverUrl = 'http://127.0.0.1:8080';

if (process.platform === 'win32') {
  app.setAppUserModelId('OmniBox.Studio.__VERSION__');
}

function resolveOrchDir() {
  if (app.isPackaged) {
    const resOrch = path.join(process.resourcesPath, 'orchestrator');
    if (fs.existsSync(resOrch)) return resOrch;
  }
  const cands = [
    path.join(__dirname, '..', 'orchestrator'),
    path.join(__dirname, 'orchestrator'),
    __dirname,
  ];
  for (const c of cands) {
    if (fs.existsSync(path.join(c, 'app.py'))) return c;
  }
  return path.join(__dirname, '..', 'orchestrator');
}

function findBackendCommand(orchDir) {
  const isWin = process.platform === 'win32';
  const exeName = isWin ? 'omnibox-backend.exe' : 'omnibox-backend';
  const bundled = [
    path.join(process.resourcesPath || '', 'backend', exeName),
    path.join(orchDir, 'dist_backend', 'omnibox-backend', exeName),
    path.join(orchDir, 'backend', exeName),
  ];
  for (const b of bundled) {
    if (b && fs.existsSync(b)) return { cmd: b, argsPrefix: [], cwd: path.dirname(b) };
  }
  const pyCands = isWin
    ? [path.join(orchDir, '.venv', 'Scripts', 'python.exe'), 'python']
    : [path.join(orchDir, '.venv', 'bin', 'python3'), path.join(orchDir, '.venv', 'bin', 'python'), 'python3', 'python'];
  for (const py of pyCands) {
    if (py === 'python' || py === 'python3' || fs.existsSync(py)) {
      return { cmd: py, argsPrefix: [path.join(orchDir, 'app.py')], cwd: orchDir };
    }
  }
  return { cmd: isWin ? 'python' : 'python3', argsPrefix: [path.join(orchDir, 'app.py')], cwd: orchDir };
}

function checkHealth(url) {
  return new Promise((resolve) => {
    const req = http.get(url + '/api/health', { timeout: 2500 }, (res) => {
      let body = '';
      res.on('data', (ch) => { body += ch; });
      res.on('end', () => {
        try { resolve(res.statusCode === 200 && Boolean(JSON.parse(body).ok)); }
        catch { resolve(false); }
      });
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

function canBind(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.once('listening', () => s.close(() => resolve(true)));
    s.listen(port, '127.0.0.1');
  });
}

async function pickPortPair() {
  if (await checkHealth('http://127.0.0.1:8080')) return { port: 8080, sb: 8081, up: true };
  for (let p = 8080; p < 8160; p += 2) {
    if (await checkHealth(`http://127.0.0.1:${p}`)) return { port: p, sb: p + 1, up: true };
    if ((await canBind(p)) && (await canBind(p + 1))) return { port: p, sb: p + 1, up: false };
  }
  return { port: 8090, sb: 8091, up: false };
}

async function startBackend() {
  const { port, sb, up } = await pickPortPair();
  serverUrl = `http://127.0.0.1:${port}`;
  if (up) return;

  const orchDir = resolveOrchDir();
  const dataDir = app.isPackaged
    ? path.join(app.getPath('userData'), 'sessions')
    : path.join(orchDir, 'sessions');
  fs.mkdirSync(dataDir, { recursive: true });
  const logFd = fs.openSync(path.join(dataDir, '_electron_backend.log'), 'w');
  const { cmd, argsPrefix, cwd } = findBackendCommand(orchDir);
  const isWin = process.platform === 'win32';

  pyProc = spawn(cmd, [...argsPrefix, '--port', String(port), '--no-browser'], {
    cwd,
    env: {
      ...process.env,
      SANDBOX_WEB_PORT: String(sb),
      SANDBOX_DATA_DIR: dataDir,
      ITCHSANDBOX_NO_BROWSER: '1',
    },
    windowsHide: true,
    detached: !isWin,
    stdio: ['ignore', logFd, logFd],
  });

  for (let i = 0; i < 600; i++) {
    if (await checkHealth(serverUrl)) return;
    if (pyProc.exitCode !== null) {
      throw new Error('Arka plan sunucusu baslatilamadi (kod: ' + pyProc.exitCode + ').');
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Sunucu yanit vermedi: ' + serverUrl);
}

function killBackend() {
  if (!pyProc || !pyProc.pid) return;
  const pid = pyProc.pid;
  pyProc = null;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true });
  } else {
    try { process.kill(-pid, 'SIGTERM'); } catch {
      try { process.kill(pid, 'SIGTERM'); } catch {}
    }
  }
}

function createWindow() {
  const orchDir = resolveOrchDir();
  const icoPath = path.join(orchDir, 'static', process.platform === 'win32' ? 'logo.ico' : 'logo.png');
  win = new BrowserWindow({
    width: 1380,
    height: 870,
    minWidth: 960,
    minHeight: 620,
    frame: false,
    thickFrame: true,
    resizable: true,
    show: false,
    backgroundColor: '#050507',
    icon: fs.existsSync(icoPath) ? icoPath : undefined,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'electron-preload.cjs'),
    },
  });

  const _isTouchBuild = process.argv.includes('--touch') || fs.existsSync(path.join(resolveOrchDir(), 'touch_default.flag'));
  if (process.platform === 'linux') {
    app.commandLine.appendSwitch('touch-events', 'enabled');
    app.commandLine.appendSwitch('enable-pinch');
    app.commandLine.appendSwitch('ignore-gpu-blocklist');
  }
  win.loadURL(_isTouchBuild ? serverUrl + '/?touch=1' : serverUrl);
  win.once('ready-to-show', () => win && win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  win.on('closed', () => { win = null; });
}

function getWin(e) { return BrowserWindow.fromWebContents(e.sender) || win; }
ipcMain.handle('win:minimize', (e) => { const w = getWin(e); if (w) w.minimize(); });
ipcMain.handle('win:maximize', (e) => {
  const w = getWin(e);
  if (!w) return false;
  if (w.isMaximized()) { w.unmaximize(); return false; }
  w.maximize(); return true;
});
ipcMain.handle('win:togglePin', (e) => {
  const w = getWin(e);
  if (!w) return false;
  const next = !w.isAlwaysOnTop();
  w.setAlwaysOnTop(next);
  return next;
});
ipcMain.handle('win:close', (e) => { const w = getWin(e); if (w) w.close(); });
ipcMain.handle('win:setSize', (e, width, height) => {
  const w = getWin(e);
  if (!w) return;
  if (w.isMaximized()) w.unmaximize();
  w.setSize(Math.max(960, Number(width) || 1380), Math.max(620, Number(height) || 870));
  w.center();
});


let _dragState = null;
let _resizeState = null;

ipcMain.on('win:dragStart', (e) => {
  const w = getWin(e);
  if (!w) return;
  const { screen } = require('electron');
  const cur = screen.getCursorScreenPoint();
  if (w.isMaximized()) {
    const bOld = w.getBounds();
    w.unmaximize();
    const bNew = w.getBounds();
    const ratio = (cur.x - bOld.x) / Math.max(1, bOld.width);
    const nx = Math.round(cur.x - ratio * bNew.width);
    const ny = Math.round(cur.y - 18);
    w.setBounds({ x: nx, y: ny, width: bNew.width, height: bNew.height });
  }
  const b = w.getBounds();
  _dragState = { cx: cur.x, cy: cur.y, x: b.x, y: b.y, w: b.width, h: b.height };
});

ipcMain.on('win:dragMove', (e) => {
  if (!_dragState) return;
  const w = getWin(e);
  if (!w) return;
  const { screen } = require('electron');
  const cur = screen.getCursorScreenPoint();
  const dx = cur.x - _dragState.cx;
  const dy = cur.y - _dragState.cy;
  w.setBounds({
    x: Math.round(_dragState.x + dx),
    y: Math.round(_dragState.y + dy),
    width: Math.round(_dragState.w),
    height: Math.round(_dragState.h),
  });
});

ipcMain.on('win:dragEnd', () => { _dragState = null; });

ipcMain.on('win:resizeStart', (e, edge) => {
  const w = getWin(e);
  if (!w || w.isMaximized()) return;
  const { screen } = require('electron');
  const cur = screen.getCursorScreenPoint();
  const b = w.getBounds();
  _resizeState = { edge: String(edge || 'se'), cx: cur.x, cy: cur.y, l: b.x, t: b.y, r: b.x + b.width, b: b.y + b.height };
});

ipcMain.on('win:resizeMove', (e) => {
  if (!_resizeState) return;
  const w = getWin(e);
  if (!w) return;
  const { screen } = require('electron');
  const cur = screen.getCursorScreenPoint();
  const dx = cur.x - _resizeState.cx;
  const dy = cur.y - _resizeState.cy;
  const edge = _resizeState.edge;
  const minW = 960;
  const minH = 620;
  let l = _resizeState.l;
  let t = _resizeState.t;
  let r = _resizeState.r;
  let b = _resizeState.b;
  if (edge.includes('w')) l = Math.min(r - minW, l + dx);
  if (edge.includes('e')) r = Math.max(l + minW, r + dx);
  if (edge.includes('n')) t = Math.min(b - minH, t + dy);
  if (edge.includes('s')) b = Math.max(t + minH, b + dy);
  w.setBounds({
    x: Math.round(l),
    y: Math.round(t),
    width: Math.round(r - l),
    height: Math.round(b - t),
  });
});

ipcMain.on('win:resizeEnd', () => { _resizeState = null; });

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(async () => {
    try {
      await startBackend();
      createWindow();
    } catch (err) {
      dialog.showErrorBox('OmniBox Studio Baslatma Hatasi', String(err && err.message ? err.message : err));
      killBackend();
      app.quit();
    }
  });
  app.on('window-all-closed', () => {
    killBackend();
    app.quit();
  });
}
'''.replace("__VERSION__", version)


RELEASE_YML = r'''name: Build Executables & Release (Windows + Linux)

on:
  push:
    tags:
      - '[0-9]+.[0-9]+.[0-9]+'
      - 'v[0-9]+.[0-9]+.[0-9]+'
  workflow_dispatch:
    inputs:
      version:
        description: 'Build version (e.g. 1.0.1)'
        required: false
        default: ''

permissions:
  contents: write

jobs:
  build:
    strategy:
      fail-fast: false
      matrix:
        include:
          - os: windows-latest
            plat: win
          - os: ubuntu-22.04
            plat: linux
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Install Python Backend Deps & PyInstaller
        run: |
          python -m pip install --upgrade pip
          pip install -r orchestrator/requirements.txt pyinstaller
      - name: Install Frontend Deps
        working-directory: frontend
        run: npm install
      - name: Build Executables (Windows)
        if: matrix.plat == 'win'
        shell: pwsh
        env:
          CSC_IDENTITY_AUTO_DISCOVERY: 'false'
        run: |
          $ver = if ("${{ github.event.inputs.version }}" -ne "") { "${{ github.event.inputs.version }}" } elseif ("${{ github.ref_type }}" -eq "tag") { "${{ github.ref_name }}" } else { "" }
          python -u omnibox_release.py --build --version "$ver" 2>&1 | Tee-Object -FilePath build_win.log
          if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
      - name: Build Executables (Linux)
        if: matrix.plat == 'linux'
        shell: bash
        env:
          CSC_IDENTITY_AUTO_DISCOVERY: 'false'
        run: |
          set -o pipefail
          VER="${{ github.event.inputs.version }}"
          if [ -z "$VER" ] && [ "${{ github.ref_type }}" = "tag" ]; then VER="${{ github.ref_name }}"; fi
          python3 -u omnibox_release.py --build --version "$VER" 2>&1 | tee build_linux.log
      - name: Upload Full Build Log Artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: build-log-${{ matrix.plat }}
          path: build_${{ matrix.plat }}.log
          if-no-files-found: ignore
      - name: Upload Release Executables & Archives
        if: startsWith(github.ref, 'refs/tags/')
        uses: softprops/action-gh-release@v2
        with:
          generate_release_notes: true
          files: |
            dist_releases/installers/*.exe
            dist_releases/installers/*.zip
            dist_releases/installers/*.AppImage
            dist_releases/installers/*.deb
            dist_releases/installers/*.tar.gz
'''


def write_github_workflow() -> None:
    wf = ROOT / ".github" / "workflows" / "release.yml"
    wf.parent.mkdir(parents=True, exist_ok=True)
    wf.write_text(RELEASE_YML, encoding="utf-8")


def sync_version_everywhere(ver: str) -> None:
    pkg_p = FE / "package.json"
    pkg = json.loads(pkg_p.read_text(encoding="utf-8"))
    pkg["version"] = ver
    pkg_p.write_text(json.dumps(pkg, indent=2), encoding="utf-8")

    app_p = ORCH / "app.py"
    at = app_p.read_text(encoding="utf-8", errors="replace")
    old_base = "BASE_DIR = Path(__file__).resolve().parent"
    if old_base in at and "_MEIPASS" not in at:
        at = at.replace(old_base, 'BASE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))', 1)
    at = re.sub(r'("version"\s*:\s*")[^"]+(")', rf"\g<1>{ver}\g<2>", at)
    at = re.sub(r'(current_version=")[^"]+(")', rf"\g<1>{ver}\g<2>", at)
    at = re.sub(r"(OmniBox Studio )\d+\.\d+\.\d+", rf"\g<1>{ver}", at)
    app_p.write_text(at, encoding="utf-8")
    py_compile.compile(str(app_p), doraise=True)

    gu_p = ORCH / "github_updater.py"
    if gu_p.is_file():
        gt = gu_p.read_text(encoding="utf-8", errors="replace")
        gt = re.sub(r'(current_version:\s*str\s*=\s*")[^"]+(")', rf"\g<1>{ver}\g<2>", gt)
        gu_p.write_text(gt, encoding="utf-8")
        py_compile.compile(str(gu_p), doraise=True)

    ts_p = FE / "src" / "main.ts"
    if ts_p.is_file():
        tt = ts_p.read_text(encoding="utf-8", errors="replace")
        tt = re.sub(r'(id="hdrVer">)\d+\.\d+\.\d+(<)', rf"\g<1>{ver}\g<2>", tt)
        ts_p.write_text(tt, encoding="utf-8")

    (FE / "electron-main.cjs").write_text(build_electron_main_js(ver), encoding="utf-8")
    if shutil.which("node"):
        subprocess.run(["node", "--check", str(FE / "electron-main.cjs")], check=True)
    write_github_workflow()


def build_local_packages(ver: str) -> None:
    print(f"\n[*] Yerel paketleme basliyor (surum: {ver})...")
    sync_version_everywhere(ver)
    ensure_logo_png()

    pkg_p = FE / "package.json"
    pkg = json.loads(pkg_p.read_text(encoding="utf-8"))
    pkg["version"] = ver
    pkg["name"] = "omnibox-studio"
    pkg["description"] = "OmniBox Studio - Evrensel Emülatör & Sandbox"
    pkg["homepage"] = f"https://github.com/{REPO_SLUG}"
    pkg["author"] = "KertenReal <KertenReal@users.noreply.github.com>"
    pkg.setdefault("devDependencies", {})
    need_install = "electron-builder" not in pkg["devDependencies"]
    pkg["devDependencies"]["electron-builder"] = "^25.1.8"
    pkg["build"] = {
        "appId": "com.omnibox.studio",
        "productName": "OmniBox Studio",
        "directories": {"output": "../dist_releases/installers"},
        "files": ["electron-main.cjs", "electron-preload.cjs", "package.json"],
        "extraResources": [
            {"from": "../orchestrator/dist_backend/omnibox-backend", "to": "backend"},
            {"from": "../orchestrator/static", "to": "orchestrator/static"},
        ],
        "win": {
            "icon": "../orchestrator/static/logo.ico",
            "signAndEditExecutable": False,
            "target": [
                {"target": "nsis", "arch": ["x64"]},
                {"target": "portable", "arch": ["x64"]},
                {"target": "zip", "arch": ["x64"]},
            ],
        },
        "linux": {
            "icon": "../orchestrator/static/logo.png",
            "maintainer": "KertenReal <KertenReal@users.noreply.github.com>",
            "category": "Utility;Game;",
            "target": [
                {"target": "AppImage", "arch": ["x64"]},
                {"target": "deb", "arch": ["x64"]},
                {"target": "tar.gz", "arch": ["x64"]},
            ],
        },
        "nsis": {
            "oneClick": False,
            "allowToChangeInstallationDirectory": True,
            "createDesktopShortcut": True,
            "createStartMenuShortcut": True,
        },
    }
    pkg_p.write_text(json.dumps(pkg, indent=2), encoding="utf-8")

    if need_install:
        subprocess.run(["npm", "install"], cwd=str(FE), shell=(os.name == "nt"), check=True)

    print("[1/3] Eski static/assets temizlenip TypeScript derleniyor...")
    assets_d = ORCH / "static" / "assets"
    if assets_d.is_dir():
        shutil.rmtree(assets_d, ignore_errors=True)
    subprocess.run(["npm", "run", "build"], cwd=str(FE), shell=(os.name == "nt"), check=True)

    print("[2/3] Python backend derleniyor (PyInstaller --onedir, otomatik modül taraması)...")
    try:
        subprocess.run([sys.executable, "-m", "PyInstaller", "--version"], capture_output=True, check=True)
    except Exception:
        subprocess.run([sys.executable, "-m", "pip", "install", "pyinstaller"], check=True)

    dist_b = ORCH / "dist_backend"
    build_b = ORCH / "build_backend"
    shutil.rmtree(dist_b, ignore_errors=True)
    shutil.rmtree(build_b, ignore_errors=True)

    hidden = discover_hidden_imports()
    print(f"    [*] {len(hidden)} modul dahil ediliyor.")
    sep = ";" if os.name == "nt" else ":"
    cmd = [
        sys.executable, "-m", "PyInstaller",
        "--noconfirm", "--clean", "--onedir", "--noconsole",
        "--name", "omnibox-backend",
        "--distpath", str(dist_b),
        "--workpath", str(build_b),
        "--specpath", str(build_b),
        "--paths", str(ORCH),
        "--add-data", f"{ORCH / 'static'}{sep}static",
    ]
    ico = ORCH / "static" / "logo.ico"
    if os.name == "nt" and ico.is_file():
        cmd.extend(["--icon", str(ico)])
    for mod in hidden:
        cmd.extend(["--hidden-import", mod])
    cmd.append(str(ORCH / "app.py"))
    subprocess.run(cmd, cwd=str(ORCH), check=True)

    print("[3/3] electron-builder calistiriliyor...")
    out_dir = ROOT / "dist_releases" / "installers"
    shutil.rmtree(out_dir, ignore_errors=True)
    env = os.environ.copy()
    env["CSC_IDENTITY_AUTO_DISCOVERY"] = "false"
    target_flag = "--win" if os.name == "nt" else "--linux"
    subprocess.run(["npx", "electron-builder", target_flag, "--x64"], cwd=str(FE), env=env, shell=(os.name == "nt"), check=True)

    if os.name != "nt":
        print("[3b/3] Pardus Dokunmatik (ETAP) ozel surumu paketleniyor...")
        touch_flag = ORCH / "touch_default.flag"
        pardus_cfg_p = FE / "electron-builder-pardus.json"
        extra_res = [
            {"from": "../orchestrator/dist_backend/omnibox-backend", "to": "backend"},
            {"from": "../orchestrator/static", "to": "orchestrator/static"},
            {"from": "../orchestrator/touch_default.flag", "to": "orchestrator/touch_default.flag"},
        ]
        if (ROOT / "pardus").is_dir():
            extra_res.append({"from": "../pardus", "to": "pardus"})
        pardus_cfg = {
            "appId": "com.omnibox.studio.touch",
            "productName": "OmniBox Studio Touch",
            "directories": {"output": "../dist_releases/installers"},
            "files": ["electron-main.cjs", "electron-preload.cjs", "package.json"],
            "extraResources": extra_res,
            "linux": {
                "icon": "../orchestrator/static/logo.png",
                "maintainer": "KertenReal <KertenReal@users.noreply.github.com>",
                "category": "Utility;Game;Education;",
                "executableName": "omnibox-studio-touch",
                "artifactName": "OmniBoxStudio-PardusTouch-${version}-${arch}.${ext}",
                "desktop": {
                    "Name": "OmniBox Studio (Dokunmatik)",
                    "Comment": "Pardus ve ETAP Akilli Tahta icin Evrensel Sandbox",
                },
                "target": [
                    {"target": "AppImage", "arch": ["x64"]},
                    {"target": "deb", "arch": ["x64"]},
                    {"target": "tar.gz", "arch": ["x64"]},
                ],
            },
        }
        try:
            touch_flag.write_text("pardus-touch\n", encoding="utf-8")
            pardus_cfg_p.write_text(json.dumps(pardus_cfg, indent=2), encoding="utf-8")
            subprocess.run(
                ["npx", "electron-builder", "--linux", "--x64", "--config", "electron-builder-pardus.json"],
                cwd=str(FE), env=env, check=True,
            )
        finally:
            touch_flag.unlink(missing_ok=True)
            pardus_cfg_p.unlink(missing_ok=True)
    else:
        print("    [INFO] Pardus Dokunmatik (.AppImage / .deb / .tar.gz) surumu GitHub Actions ubuntu-22.04 uzerinde otomatik uretilir.")


    print(f"\n[✓] TAMAMLANDI ({ver}) -> {out_dir}")
    if out_dir.is_dir():
        for f in sorted(out_dir.iterdir()):
            if f.is_file():
                print(f"  - {f.name} ({f.stat().st_size / (1024 * 1024):.1f} MB)")


def read_github_token() -> str:
    env_t = os.environ.get("GITHUB_TOKEN", "").strip()
    if env_t:
        return env_t
    tp = ORCH / "sessions" / "_github_token.enc"
    if not tp.is_file():
        return ""
    try:
        sys.path.insert(0, str(ORCH))
        from settings_store import _dpapi_decrypt
        obj = json.loads(tp.read_text(encoding="utf-8"))
        blob = base64.b64decode(obj.get("blob", ""))
        if obj.get("scheme") == "dpapi" and os.name == "nt":
            return _dpapi_decrypt(blob).decode("utf-8").strip()
        return blob.decode("utf-8").strip()
    except Exception:
        return ""


def gh_get(path_or_url: str, token: str = "") -> tuple[int, bytes]:
    url = path_or_url if path_or_url.startswith("http") else f"{API}{path_or_url}"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "OmniBoxStudio-Release/1.0"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as exc:
        return 0, str(exc).encode("utf-8")


def show_history(token: str) -> None:
    print(f"\n=== GITHUB REPO: {REPO_SLUG} ===")
    rc, raw = gh_get("/releases?per_page=10", token)
    if rc == 200:
        rels = json.loads(raw.decode("utf-8"))
        print(f"\n[Mevcut Sürümler ({len(rels)})]:")
        for r in rels:
            names = [a["name"] for a in r.get("assets", [])]
            print(f"  - {r.get('tag_name')} | {str(r.get('published_at', ''))[:10]} | {', '.join(names[:6]) or 'dosya yok'}")
    else:
        print(f"  [!] Sürümler okunamadı (HTTP {rc})")

    rc2, raw2 = gh_get("/actions/runs?per_page=10", token)
    if rc2 == 200:
        runs = json.loads(raw2.decode("utf-8")).get("workflow_runs", [])
        print(f"\n[Son Windows/Linux Buildleri ({len(runs)})]:")
        for run in runs:
            print(f"  - #{run.get('run_number')} | {run.get('head_branch')} | {run.get('status')}/{run.get('conclusion') or '...'} | {run.get('html_url')}")
    print("=" * 46)


def ensure_gitignore() -> None:
    gi = ROOT / ".gitignore"
    want = [
        "orchestrator/.venv/",
        "orchestrator/sessions/",
        "orchestrator/build_backend/",
        "orchestrator/dist_backend/",
        "frontend/node_modules/",
        "dist_releases/",
        "__pycache__/",
        "*.pyc",
        "*.bak*",
    ]
    cur = gi.read_text(encoding="utf-8", errors="ignore").splitlines() if gi.is_file() else []
    s = {x.strip() for x in cur}
    for ln in want:
        if ln not in s:
            cur.append(ln)
    gi.write_text("\n".join(cur).strip() + "\n", encoding="utf-8")


def watch_actions_and_logs(ver: str, token: str) -> None:
    print(f"[*] GitHub Actions (Windows + Linux) buildleri izleniyor (tag={ver})...")
    run_id = None
    run_url = f"https://github.com/{REPO_SLUG}/actions"
    for _ in range(24):
        rc, raw = gh_get("/actions/runs?per_page=8", token)
        if rc == 200:
            for r in json.loads(raw.decode("utf-8")).get("workflow_runs", []):
                if r.get("head_branch") == ver or r.get("display_title") == ver:
                    run_id = r["id"]
                    run_url = r.get("html_url", run_url)
                    break
        if run_id:
            break
        time.sleep(5)

    if not run_id:
        print(f"    [!] Workflow henuz bulunamadi: {run_url}")
        return

    print(f"    [+] Run ID: {run_id} | {run_url}")
    last = ""
    while True:
        rc, raw = gh_get(f"/actions/runs/{run_id}/jobs", token)
        if rc == 200:
            jobs = json.loads(raw.decode("utf-8")).get("jobs", [])
            summary = " | ".join(f"{j['name']}: {j['status']}/{j.get('conclusion') or '...'}" for j in jobs)
            if summary != last:
                last = summary
                print(f"    [{time.strftime('%H:%M:%S')}] {summary}")
            if jobs and all(j["status"] == "completed" for j in jobs):
                log_dir = ROOT / "dist_releases" / "logs"
                log_dir.mkdir(parents=True, exist_ok=True)
                print("\n=== BUILD SONUCLARI & FULL LOGLAR ===")
                for j in jobs:
                    print(f"  - {j['name']} -> {j.get('conclusion')} | {j.get('html_url')}")
                    if token:
                        lrc, lbytes = gh_get(f"/actions/jobs/{j['id']}/logs", token)
                        if lrc == 200:
                            lp = log_dir / f"{ver}_{re.sub(r'[^A-Za-z0-9._-]+', '_', j['name'])}.log"
                            lp.write_bytes(lbytes)
                            print(f"    [+] Tam log kaydedildi: {lp}")
                break
        time.sleep(10)
    print(f"\n[✓] Release: https://github.com/{REPO_SLUG}/releases/tag/{ver}")


def release_to_github(ver: str, note: str, token: str) -> None:
    if not re.match(r"^\d+\.\d+\.\d+(?:[-.][A-Za-z0-9.]+)?$", ver):
        raise SystemExit("Geçersiz sürüm formatı! Örnek: 1.0.1")
    sync_version_everywhere(ver)
    ensure_logo_png()

    print("[*] Yerel dogrulama (py_compile + temiz npm run build)...")
    for pyf in ORCH.glob("*.py"):
        py_compile.compile(str(pyf), doraise=True)
    assets_d = ORCH / "static" / "assets"
    if assets_d.is_dir():
        shutil.rmtree(assets_d, ignore_errors=True)
    subprocess.run(["npm", "run", "build"], cwd=str(FE), shell=(os.name == "nt"), check=True)

    ensure_gitignore()
    subprocess.run(["git", "add", "."], cwd=str(ROOT), check=True)
    st = subprocess.run(["git", "status", "--porcelain"], cwd=str(ROOT), capture_output=True, text=True)
    if st.stdout.strip():
        subprocess.run(["git", "commit", "-m", note], cwd=str(ROOT), check=True)
    subprocess.run(["git", "push", "origin", "main"], cwd=str(ROOT), check=True)

    existing = subprocess.run(["git", "tag", "-l", ver], cwd=str(ROOT), capture_output=True, text=True).stdout.strip()
    if existing == ver:
        ans = input(f"Etiket '{ver}' zaten var. Uzerine yazilsin mi? (e/h): ").strip().lower()
        if ans != "e":
            return
        subprocess.run(["git", "tag", "-d", ver], cwd=str(ROOT), check=True)
        subprocess.run(["git", "push", "origin", f":refs/tags/{ver}"], cwd=str(ROOT))

    subprocess.run(["git", "tag", ver], cwd=str(ROOT), check=True)
    subprocess.run(["git", "push", "origin", ver], cwd=str(ROOT), check=True)
    watch_actions_and_logs(ver, token)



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


def android_quick_diag() -> None:
    print("\n=== ANDROID / QEMU HIZLI TANI ===")
    if os.name == "nt":
        print(subprocess.run(["sc", "query", "aehd"], capture_output=True, text=True).stdout.strip())
    sys.path.insert(0, str(ORCH))
    try:
        from android_vm import AndroidVMManager
        vm = AndroidVMManager(ORCH / "sessions")
        print("Accel:", vm.check_acceleration())
        bl = vm.sdk_root / "_emulator_boot.log"
        if bl.is_file():
            print("--- _emulator_boot.log (son 15 satir) ---")
            print("\n".join(bl.read_text(encoding="utf-8", errors="replace").splitlines()[-15:]))
    except Exception as exc:
        print("Tani hatasi:", exc)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="OmniBox Studio Unified Builder & GitHub Release Tool")
    parser.add_argument("--build", action="store_true", help="Yerel .exe / Linux paketlerini uret (CI uyumlu)")
    parser.add_argument("--status", action="store_true", help="GitHub surum ve build gecmisini goster")
    parser.add_argument("--workflow-only", action="store_true", help="Sadece release.yml dosyasini guncelle")
    parser.add_argument("--version", default="", help="Surum numarasi (or. 1.0.1)")
    args = parser.parse_args()

    tok = read_github_token()
    if args.workflow_only:
        write_github_workflow()
        print("[+] .github/workflows/release.yml guncellendi.")
        sys.exit(0)
    if args.build:
        write_github_workflow()
        build_local_packages(resolve_version(args.version))
        sys.exit(0)
    if args.status:
        show_history(tok)
        sys.exit(0)

    # Etkilesimli Tek Menu
    show_history(tok)
    print("\nNe yapmak istiyorsun?")
    print("  [1] GitHub'a yeni sürüm yayınla (Windows + Linux build + canlı log takibi)")
    print("  [2] Sadece bu bilgisayarda çalıştırılabilir paket üret (.exe / .AppImage)")
    print("  [3] Sadece Android / QEMU durumunu kontrol et")
    print("  [4] Hatalı bir sürümü şimdiki güncel kodla & buildlerle değiştir (re-release)")
    print("  [5] Bir sürümü (Release & Tag) GitHub'dan tamamen kaldır")
    choice = input("Seçim [1]: ").strip() or "1"
    if choice == "1":
        cur = resolve_version("")
        raw_v = input(f"Yeni sürüm adı (mevcut {cur}, ör. 1.0.1): ").strip().lstrip("vV")
        if not raw_v:
            sys.exit(0)
        note = input(f"Commit notu [OmniBox Studio {raw_v}]: ").strip() or f"OmniBox Studio {raw_v}"
        release_to_github(raw_v, note, tok)
    elif choice == "2":
        ver = input(f"Derlenecek sürüm [{resolve_version('')}]: ").strip().lstrip("vV") or resolve_version("")
        build_local_packages(ver)
    elif choice == "3":
        android_quick_diag()
    elif choice == "4":
        replace_existing_release(tok)
    elif choice == "5":
        delete_existing_release(tok)