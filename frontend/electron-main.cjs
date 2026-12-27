const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const http = require('http');
const { spawn } = require('child_process');

let win = null;
let pyProc = null;
let serverUrl = 'http://127.0.0.1:8080';

if (process.platform === 'win32') {
  app.setAppUserModelId('OmniBox.Studio.1.0.3');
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
