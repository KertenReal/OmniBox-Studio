import json
import os
import py_compile
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ORCH = (ROOT / "orchestrator") if (ROOT / "orchestrator" / "app.py").is_file() else ROOT
FE = ROOT / "frontend"

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

HIDDEN_IMPORTS = [
    "android_bridge",
    "android_runtime",
    "android_vm",
    "apk_sites",
    "universal_sites",
    "github_updater",
    "global_hotkeys",
    "diagnostics",
    "inspector",
    "itch_client",
    "security_scanner",
    "settings_store",
    "sandbox_manager",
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

PACKAGED_ELECTRON_MAIN = r'''const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const http = require('http');
const { spawn } = require('child_process');

let win = null;
let pyProc = null;
let serverUrl = 'http://127.0.0.1:8080';

if (process.platform === 'win32') {
  app.setAppUserModelId('OmniBox.Studio.1.0.0');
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

  win.loadURL(serverUrl);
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
'''

RELEASE_YML = r'''name: Build Executables & Release (Windows + Linux)

on:
  push:
    tags:
      - '[0-9]+.[0-9]+.[0-9]+'
      - 'v[0-9]+.[0-9]+.[0-9]+'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build:
    strategy:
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
      - name: Build Executables (.exe / .AppImage / .deb / .tar.gz)
        env:
          CSC_IDENTITY_AUTO_DISCOVERY: 'false'
        run: python build_executables.py
      - name: Upload Release Executables & Archives
        if: startsWith(github.ref, 'refs/tags/')
        uses: softprops/action-gh-release@v2
        with:
          files: |
            dist_releases/installers/*.exe
            dist_releases/installers/*.zip
            dist_releases/installers/*.AppImage
            dist_releases/installers/*.deb
            dist_releases/installers/*.tar.gz
'''


def patch_app_and_electron_for_packaging() -> None:
    app_p = ORCH / "app.py"
    atxt = app_p.read_text(encoding="utf-8", errors="replace")
    old_base = "BASE_DIR = Path(__file__).resolve().parent"
    new_base = 'BASE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))'
    if old_base in atxt and "_MEIPASS" not in atxt:
        atxt = atxt.replace(old_base, new_base, 1)
        app_p.write_text(atxt, encoding="utf-8")
    py_compile.compile(str(app_p), doraise=True)

    (FE / "electron-main.cjs").write_text(PACKAGED_ELECTRON_MAIN, encoding="utf-8")
    subprocess.run(["node", "--check", str(FE / "electron-main.cjs")], check=True)


def build_backend_executable() -> None:
    print("[1/4] Python backend derleniyor (PyInstaller --onedir)...")
    try:
        subprocess.run([sys.executable, "-m", "PyInstaller", "--version"], capture_output=True, check=True)
    except Exception:
        print("    [*] PyInstaller kuruluyor...")
        subprocess.run([sys.executable, "-m", "pip", "install", "pyinstaller"], check=True)

    dist_b = ORCH / "dist_backend"
    build_b = ORCH / "build_backend"
    shutil.rmtree(dist_b, ignore_errors=True)
    shutil.rmtree(build_b, ignore_errors=True)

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
    for mod in HIDDEN_IMPORTS:
        cmd.extend(["--hidden-import", mod])
    cmd.append(str(ORCH / "app.py"))

    subprocess.run(cmd, cwd=str(ORCH), check=True)
    print(f"    [+] Backend hazir -> {dist_b / 'omnibox-backend'}")


def configure_and_build_electron_packages() -> None:
    print("[2/4] Frontend ve electron-builder hazirlaniyor...")
    pkg_p = FE / "package.json"
    pkg = json.loads(pkg_p.read_text(encoding="utf-8"))
    pkg["version"] = "1.0.0"
    pkg["description"] = "OmniBox Studio - Evrensel Emülatör & Sandbox"
    pkg["name"] = "omnibox-studio"
    pkg["homepage"] = "https://github.com/KertenReal/OmniBox-Studio"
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
        print("    [*] electron-builder kuruluyor...")
        subprocess.run(["npm", "install"], cwd=str(FE), shell=(os.name == "nt"), check=True)

    print("[3/4] TypeScript derleniyor (npm run build)...")
    subprocess.run(["npm", "run", "build"], cwd=str(FE), shell=(os.name == "nt"), check=True)

    print("[4/4] Calistirilabilir paketler uretiliyor (electron-builder)...")
    env = os.environ.copy()
    env["CSC_IDENTITY_AUTO_DISCOVERY"] = "false"
    target_flag = "--win" if os.name == "nt" else "--linux"
    subprocess.run(["npx", "electron-builder", target_flag, "--x64"], cwd=str(FE), env=env, shell=(os.name == "nt"), check=True)


def write_github_workflow() -> None:
    wf = ROOT / ".github" / "workflows" / "release.yml"
    wf.parent.mkdir(parents=True, exist_ok=True)
    wf.write_text(RELEASE_YML, encoding="utf-8")


if __name__ == "__main__":
    patch_app_and_electron_for_packaging()
    write_github_workflow()
    build_backend_executable()
    configure_and_build_electron_packages()
    out_dir = ROOT / "dist_releases" / "installers"
    print(f"\n[✓] TAMAMLANDI! Ciktilar: {out_dir}")
    if out_dir.is_dir():
        for f in sorted(out_dir.iterdir()):
            if f.is_file():
                print(f"  - {f.name} ({f.stat().st_size / (1024*1024):.1f} MB)")