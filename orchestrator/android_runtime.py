import html as html_lib
import json
from pathlib import Path
from typing import Any, Optional


def _safe_json_for_script(obj: Any) -> str:
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


_ANDROID_PLAYER_HTML = r"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
:root {
  --bg: #050507;
  --panel: #0b0c10;
  --card: #13151b;
  --card-hi: #1b1e28;
  --border: rgba(255, 255, 255, 0.10);
  --border-hi: rgba(255, 255, 255, 0.25);
  --text: #f4f4f5;
  --muted: #9ca3af;
  --mono: "JetBrains Mono", Consolas, monospace;
}
* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  background: var(--bg); color: var(--text);
  font-family: "Inter", "Segoe UI", system-ui, sans-serif;
  display: flex; flex-direction: column; overflow: hidden;
  -webkit-font-smoothing: antialiased;
}
.topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  padding: 6px 12px; min-height: 42px;
  background: var(--panel); border-bottom: 1px solid var(--border);
  font-size: 12px; flex-shrink: 0;
}
.app-meta { display: flex; align-items: center; gap: 8px; min-width: 0; }
.app-icon { width: 26px; height: 26px; border-radius: 6px; object-fit: cover; border: 1px solid var(--border); background: #08090c; flex-shrink: 0; }
.app-icon.fallback { display: flex; align-items: center; justify-content: center; padding: 4px; }
.pill {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 99px;
  font-size: 10.8px; font-weight: 700; border: 1px solid var(--border); background: var(--card); color: var(--muted); white-space: nowrap;
}
.pill.ok { color: #86efac; border-color: rgba(34, 197, 94, 0.38); background: rgba(34, 197, 94, 0.1); }
.pill.warn { color: #fde68a; border-color: rgba(245, 158, 11, 0.42); background: rgba(245, 158, 11, 0.1); }
.pill.lite { color: #e4e4e7; border-color: rgba(255, 255, 255, 0.22); background: rgba(255, 255, 255, 0.06); }

.tabs { display: flex; gap: 3px; background: #060709; padding: 3px; border-radius: 8px; border: 1px solid var(--border); }
.tab {
  display: inline-flex; align-items: center; gap: 5px;
  background: transparent; color: var(--muted); border: 0; border-radius: 6px;
  padding: 4px 9px; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: 0.15s;
}
.tab:hover { color: #fff; background: rgba(255,255,255,0.05); }
.tab.active { background: linear-gradient(180deg, #ffffff 0%, #dcdce2 100%); color: #09090b; }

.ctrl-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.btn {
  display: inline-flex; align-items: center; gap: 5px;
  background: var(--card); color: var(--text); border: 1px solid var(--border);
  border-radius: 7px; padding: 5px 10px; font-size: 11.6px; font-weight: 600; cursor: pointer; transition: 0.15s; white-space: nowrap;
}
.btn:hover:not(:disabled) { border-color: var(--border-hi); background: var(--card-hi); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-primary { background: linear-gradient(180deg, #ffffff 0%, #e4e4e7 100%); border-color: rgba(255,255,255,0.7); color: #09090b; }
.btn-primary:hover:not(:disabled) { background: #ffffff; }
.btn-danger { background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.38); color: #fca5a5; }
.btn.is-on { border-color: rgba(255,255,255,0.55); background: rgba(255,255,255,0.14); color: #fff; }
select.sel {
  background: #08090c; color: var(--text); border: 1px solid var(--border);
  border-radius: 7px; padding: 4px 8px; font-size: 11.5px; outline: none;
}

.main { flex: 1; position: relative; overflow: hidden; display: flex; flex-direction: column; min-height: 0; }
.view-panel { width: 100%; height: 100%; display: none; min-height: 0; }
.view-panel.active { display: flex; flex-direction: column; }

.setup-wrap {
  max-width: 760px; width: 100%; margin: auto; padding: 20px;
  background: var(--panel); border: 1px solid var(--border); border-radius: 14px;
  display: flex; flex-direction: column; gap: 12px;
}
.stage-area { flex: 1; display: flex; flex-direction: column; min-height: 0; position: relative; background: #030305; }
.live-canvas-box {
  flex: 1; width: 100%; height: 100%; background: #030305;
  display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;
}
.live-canvas-box canvas { max-width: 100%; max-height: 100%; cursor: crosshair; }

.strip-alert {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
  padding: 8px 12px; font-size: 11.8px; line-height: 1.45; border-bottom: 1px solid var(--border);
  background: #090a0e; max-height: 120px; overflow-y: auto; flex-shrink: 0;
}
.strip-alert.warn { background: rgba(245,158,11,0.08); color: #fde68a; border-color: rgba(245,158,11,0.28); }
.strip-alert.err  { background: rgba(239,68,68,0.10); color: #fecaca; border-color: rgba(239,68,68,0.32); }
.strip-alert.info { background: rgba(255,255,255,0.04); color: #e4e4e7; }

.prog-strip {
  display: flex; align-items: center; gap: 10px; padding: 6px 12px;
  background: #08090c; border-bottom: 1px solid var(--border); font-size: 11.8px; flex-shrink: 0;
}
.bar-track { flex: 1; height: 6px; border-radius: 99px; background: #040406; border: 1px solid var(--border); overflow: hidden; }
.bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #52525b, #d4d4d8, #ffffff); transition: width 0.10s linear; }

.screen-frame-wrap { flex: 1; display: flex; flex-direction: column; background: #000; }
.screen-frame-wrap iframe { width: 100%; height: 100%; border: 0; flex: 1; }

.split-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 12px; height: 100%; min-height: 0; overflow: auto; }
@media (max-width: 800px) { .split-grid { grid-template-columns: 1fr; } }
.card-box {
  background: var(--panel); border: 1px solid var(--border); border-radius: 10px;
  padding: 12px; display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: auto;
}
.code-box {
  flex: 1; background: #050507; border: 1px solid var(--border); border-radius: 8px;
  padding: 10px; font-family: var(--mono); font-size: 11.5px; overflow: auto;
  white-space: pre-wrap; color: #d4d4d8; margin: 0;
}
.row-item {
  display: flex; justify-content: space-between; align-items: center; gap: 8px;
  padding: 6px 9px; border-radius: 7px; background: #08090c; border: 1px solid var(--border);
  font-size: 11.8px; font-family: var(--mono);
}
.scan-list { display: flex; flex-wrap: wrap; gap: 6px; }
.spin-ring {
  display: inline-block; width: 11px; height: 11px; border-radius: 50%;
  border: 2px solid rgba(161,161,170,0.35); border-top-color: currentColor;
  animation: omniSpin 0.65s linear infinite; vertical-align: middle;
}
@keyframes omniSpin { to { transform: rotate(360deg); } }

/* omnibox_pardus_header_fix */
html, body {
  font-family: "Inter", "Ubuntu", "Noto Sans", "DejaVu Sans", "Liberation Sans", system-ui, sans-serif !important;
  min-height: 0;
}
.topbar {
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  min-height: 52px;
  position: relative;
  overflow-x: auto;
  overflow-y: visible;
  scrollbar-width: none;
}
.topbar::-webkit-scrollbar { display: none; }
.app-meta {
  min-width: 0;
  flex: 1 1 auto;
  color: var(--text);
}
.app-meta > div { min-width: 0; }
.tabs {
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  flex-wrap: nowrap;
}
.tab { white-space: nowrap; flex-shrink: 0; }
.main {
  flex: 1 1 auto !important;
  min-height: 0 !important;
  justify-content: flex-start !important;
  overflow-y: auto !important;
}
.view-panel {
  min-height: 0 !important;
  height: auto;
  flex: 1 1 auto;
}
.vm-panel {
  margin: 0 auto !important;
  flex-shrink: 0;
}
body.touch-mode .topbar {
  min-height: 62px;
  padding: 10px 14px;
  gap: 12px;
}
body.touch-mode .tab {
  min-height: 44px;
  padding: 8px 14px;
  font-size: 13.5px;
}
body.touch-mode .btn {
  min-height: 44px;
  padding: 8px 14px;
  font-size: 13.5px;
}
body.touch-mode .sel {
  min-height: 44px;
  font-size: 13px;
}

</style>
</head>
<body>

<div class="topbar">
  <div class="app-meta">
    __ICON_HTML__
    <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;">
      <strong style="font-size:12.8px;color:#fff;white-space:nowrap;">__APP_TITLE__</strong>
      <span class="pill lite">__FORMAT__</span>
      __VER_PILL__
      <span class="pill" id="vmTopPill">Kontrol ediliyor</span>
    </div>
  </div>

  <div class="tabs">
    <button class="tab active" onclick="switchView('run', this)">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
      <span>Çalıştır</span>
    </button>
    <button class="tab" onclick="switchView('inspect', this)">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      <span>Manifest &amp; DEX</span>
    </button>
    <button class="tab" onclick="switchView('bundle', this)">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
      <span>Split &amp; OBB</span>
    </button>
    <button class="tab" onclick="switchView('logcat', this)">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
      <span>Logcat</span>
    </button>
  </div>

  <div class="ctrl-row" id="inlineVmCtrls"></div>
</div>

<div class="main">
  <div class="view-panel active" id="view-run"></div>

  <div class="view-panel" id="view-inspect">
    <div class="split-grid">
      <div class="card-box">
        <div style="font-weight:700;font-size:12.5px;">AndroidManifest.xml</div>
        <pre class="code-box" id="manifestBox"></pre>
      </div>
      <div class="card-box">
        <div style="font-weight:700;font-size:12.5px;">DEX Baytkod, URL &amp; Kütüphaneler</div>
        <div id="dexSummaryBox" style="font-size:11.8px;color:var(--muted);"></div>
        <pre class="code-box" id="dexTraceBox"></pre>
      </div>
    </div>
  </div>

  <div class="view-panel" id="view-bundle">
    <div class="split-grid">
      <div class="card-box">
        <div style="font-weight:700;font-size:12.5px;">Paket Katmanları, Split APK &amp; OBB</div>
        <div id="bundleListBox" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
      <div class="card-box">
        <div style="font-weight:700;font-size:12.5px;">Sistemdeki Android Araçları</div>
        <div id="extToolsBox" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    </div>
  </div>

  <div class="view-panel" id="view-logcat">
    <div style="display:flex;flex-direction:column;gap:8px;padding:12px;height:100%;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:700;font-size:12.5px;">Canlı Android Logcat</span>
        <div style="display:flex;gap:6px;">
          <button class="btn" onclick="refreshLogcat()">Yenile</button>
          <button class="btn" onclick="document.getElementById('logcatPre').textContent=''">Temizle</button>
        </div>
      </div>
      <pre class="code-box" id="logcatPre"></pre>
    </div>
  </div>
</div>

<script>
const APP = __APP_JSON__;
let vmStatus = APP.vm_status || {};
let streamWs = null;
let activeInstallEs = null;
let activeInstallPoll = null;
let activeInstallJobId = "";

const ANDROID_LOGO_IMG = `<img src="/static/icons/android.svg" width="14" height="14" alt="" style="display:inline-block;vertical-align:middle;object-fit:contain;" onerror="this.outerHTML='<svg width=14 height=14 viewBox=\\'0 0 24 24\\' fill=\\'#3DDC84\\'><path d=\\'M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z\\'/></svg>'" />`;

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function appendLog(msg) {
  const pre = document.getElementById("logcatPre");
  if (!pre) return;
  pre.textContent += `[${new Date().toLocaleTimeString()}] ${msg}\n`;
  pre.scrollTop = pre.scrollHeight;
}

function stopInstallWatchers() {
  if (activeInstallEs) { try { activeInstallEs.close(); } catch {} activeInstallEs = null; }
  if (activeInstallPoll) { clearInterval(activeInstallPoll); activeInstallPoll = null; }
  activeInstallJobId = "";
}

function switchView(name, btn) {
  document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  document.querySelectorAll(".view-panel").forEach(p => p.classList.remove("active"));
  document.getElementById("view-" + name).classList.add("active");
  if (name === "logcat") refreshLogcat();
}

async function refreshVmStatus() {
  try {
    vmStatus = await (await fetch("/api/android/vm/status")).json();
    updateTopPill();
    fillInspectPanels();
    if (!APP.web_entry_served && !APP.love_entry_served && !APP.swf_entry_served) {
      renderVmStudio();
      if (vmStatus.installing && vmStatus.install_job_id && vmStatus.install_job_id !== activeInstallJobId) {
        attachInstallJobStream(vmStatus.install_job_id);
      }
    }
  } catch {}
}

function updateTopPill() {
  const p = document.getElementById("vmTopPill");
  if (!p) return;
  if (APP.web_entry_served || APP.love_entry_served || APP.swf_entry_served) {
    p.className = "pill ok";
    p.innerHTML = `${ANDROID_LOGO_IMG} <span>Tarayıcı Motoru</span>`;
    return;
  }
  if (!vmStatus.installed) {
    p.className = "pill warn";
    p.innerHTML = `${ANDROID_LOGO_IMG} <span>${vmStatus.installing ? "Kuruluyor..." : "Kurulu Değil"}</span>`;
  } else if (vmStatus.vm_running) {
    p.className = vmStatus.paused ? "pill warn" : "pill ok";
    p.innerHTML = `${ANDROID_LOGO_IMG} <span>${vmStatus.paused ? "Donduruldu" : "Açık (" + esc(vmStatus.serial) + ")"}</span>`;
  } else {
    const accelOk = vmStatus.accel?.ok;
    p.className = accelOk ? "pill ok" : "pill lite";
    p.innerHTML = `${ANDROID_LOGO_IMG} <span>Android ${esc(vmStatus.api_level || '13')}${accelOk ? ' • AEHD/WHPX' : ''}</span>`;
  }
}

function renderBrowserRuntime() {
  const root = document.getElementById("view-run");
  document.getElementById("inlineVmCtrls").innerHTML = "";
  if (APP.web_entry_served) {
    const url = `/sandbox-assets/${APP.session_id}/__android_bundle/web/${APP.web_entry_served}`;
    root.innerHTML = `<div class="screen-frame-wrap"><iframe src="${esc(url)}" allow="autoplay; fullscreen; gamepad"></iframe></div>`;
    return true;
  }
  if (APP.love_entry_served) {
    const loveUrl = `/sandbox-assets/${APP.session_id}/__android_bundle/love/${APP.love_entry_served}`;
    const loveHtml = [
      "<!doctype html><html><head><base href='/vendor/lovejs/'><link rel='stylesheet' href='style.css'>",
      "<style>html,body{margin:0;height:100%;background:#050507;overflow:hidden;}</style></head><body>",
      "<scr" + `ipt src="player.js?g=${encodeURI(loveUrl)}&v=11.5&n=1"></scr` + "ipt></body></html>"
    ].join("");
    root.innerHTML = `<div class="screen-frame-wrap"><iframe srcdoc="${esc(loveHtml)}" allow="autoplay; fullscreen; cross-origin-isolated"></iframe></div>`;
    return true;
  }
  if (APP.swf_entry_served) {
    const swfUrl = `/sandbox-assets/${APP.session_id}/__android_bundle/swf/${APP.swf_entry_served}`;
    const swfHtml = [
      "<!doctype html><html><body style='margin:0;height:100vh;background:#000;overflow:hidden;'><div id='c' style='width:100%;height:100%;'></div>",
      "<scr" + "ipt src='https://unpkg.com/@ruffle-rs/ruffle'></scr" + "ipt>",
      "<scr" + `ipt>window.addEventListener('load',()=>{const p=window.RufflePlayer.newest().createPlayer();p.style.width='100%';p.style.height='100%';document.getElementById('c').appendChild(p);p.load(${JSON.stringify(swfUrl)});});</scr` + "ipt></body></html>"
    ].join("");
    root.innerHTML = `<div class="screen-frame-wrap"><iframe srcdoc="${esc(swfHtml)}" allow="autoplay; fullscreen"></iframe></div>`;
    return true;
  }
  return false;
}

function renderHostScanPills() {
  const hs = vmStatus.host_scan || {};
  const pills = [];
  pills.push(`<span class="pill ${hs.adb ? 'ok' : ''}">ADB: ${hs.adb ? 'Var' : 'Yok'}</span>`);
  pills.push(`<span class="pill ${hs.emulator ? 'ok' : ''}">QEMU Emulator: ${hs.emulator ? 'Var' : 'Yok'}</span>`);
  pills.push(`<span class="pill ${(hs.system_images || []).length ? 'ok' : ''}">Sistem İmajı: ${(hs.system_images || []).length}</span>`);
  pills.push(`<span class="pill ${hs.scrcpy ? 'ok' : ''}">scrcpy: ${hs.scrcpy ? 'Var' : 'Yok'}</span>`);
  (hs.devices || []).forEach(d => pills.push(`<span class="pill ok">${esc(d)}</span>`));
  return `<div class="scan-list">${pills.join("")}</div>`;
}

function applyProgressUI(prog) {
  if (!prog) return;
  const pbox = document.getElementById("vmProgBox");
  const bar = document.getElementById("vmProgBar");
  const msg = document.getElementById("vmProgMsg");
  const pct = document.getElementById("vmProgPct");
  if (pbox) pbox.style.display = "flex";
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, Number(prog.percent || 0)))}%`;
  if (msg && prog.message) msg.textContent = prog.message;
  if (pct) pct.textContent = `${Math.round(Number(prog.percent || 0))}%`;
}

async function saveAndroidVmSettings() {
  const gpu = document.getElementById("selVmGpu")?.value;
  const res = document.getElementById("selVmRes")?.value;
  if (!gpu && !res) return;
  APP.vm_settings = { ...(APP.vm_settings || {}), gpu_mode: gpu || "angle_indirect", resolution: res || "1280x720" };
  try {
    await fetch("/api/settings", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ android_vm: APP.vm_settings })
    });
  } catch {}
}

function renderVmStudio() {
  const root = document.getElementById("view-run");
  const ctrls = document.getElementById("inlineVmCtrls");
  if (renderBrowserRuntime()) return;

  if (!vmStatus.installed) {
    ctrls.innerHTML = "";
    const isInstalling = !!vmStatus.installing;
    const prog = vmStatus.install_progress || {};
    const errMsg = !isInstalling ? (vmStatus.install_error || "") : "";
    root.innerHTML = `
      <div style="flex:1;display:flex;padding:16px;overflow:auto;">
        <div class="setup-wrap">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="/static/icons/android.svg" width="32" height="32" alt="" />
            <div>
              <div style="font-weight:700;font-size:15px;">Android Motoru Kurulumu</div>
              <div style="font-size:12px;color:var(--muted);">Paket: <strong>${esc(APP.title)}</strong> (<code>${esc(APP.package_name)}</code>)</div>
            </div>
          </div>
          ${renderHostScanPills()}
          <div id="vmProgBox" class="prog-strip" style="display:${isInstalling ? 'flex' : 'none'};border:1px solid var(--border);border-radius:8px;">
            <span id="vmProgMsg">${esc(prog.message || 'Hazırlanıyor...')}</span>
            <div class="bar-track"><div class="bar-fill" id="vmProgBar" style="width:${Number(prog.percent || 0)}%;"></div></div>
            <span id="vmProgPct" style="font-family:var(--mono);">${Math.round(Number(prog.percent || 0))}%</span>
          </div>
          <div id="vmErrBox">${errMsg ? `<div class="strip-alert err" style="border-radius:8px;border:1px solid rgba(239,68,68,0.35);">${esc(errMsg)}</div>` : ""}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="btnInstallSdk" ${isInstalling ? "disabled" : ""} onclick="startSdkInstall()">${isInstalling ? '<span class="spin-ring"></span> Kuruluyor...' : 'Eksik Bileşenleri Kur'}</button>
            <button class="btn btn-danger" id="btnCancelInstall" style="display:${isInstalling ? 'inline-flex' : 'none'};" onclick="cancelSdkInstall()">İptal Et</button>
            <button class="btn" onclick="refreshVmStatus()">Yeniden Tara</button>
          </div>
        </div>
      </div>`;
    return;
  }

  const savedVm = APP.vm_settings || {};
  const savedGpu = savedVm.gpu_mode || "angle_indirect";
  const savedRes = savedVm.resolution || (APP.landscape_default ? "1280x720" : "720x1280");

  // Tüm emülatör kontrolleri tek ince üst şeride yerleştirilir (iç içe kutu yok!)
  ctrls.innerHTML = `
    <select class="sel" id="selVmGpu" title="GPU" onchange="saveAndroidVmSettings()">
      <option value="angle_indirect" ${savedGpu === 'angle_indirect' ? 'selected' : ''}>ANGLE D3D</option>
      <option value="host" ${savedGpu === 'host' ? 'selected' : ''}>OpenGL</option>
      <option value="swiftshader_indirect" ${savedGpu === 'swiftshader_indirect' ? 'selected' : ''}>Yazılımsal</option>
    </select>
    <select class="sel" id="selVmRes" title="Çözünürlük" onchange="saveAndroidVmSettings()">
      <option value="1280x720" ${savedRes === '1280x720' ? 'selected' : ''}>1280×720</option>
      <option value="1600x900" ${savedRes === '1600x900' ? 'selected' : ''}>1600×900</option>
      <option value="720x1280" ${savedRes === '720x1280' ? 'selected' : ''}>720×1280</option>
      <option value="1920x1080" ${savedRes === '1920x1080' ? 'selected' : ''}>1920×1080</option>
    </select>
    <button class="btn btn-primary" id="btnVmLaunch" onclick="triggerVmLaunch()">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
      <span>Başlat</span>
    </button>
    <button class="btn" id="btnEmbedStream" onclick="toggleEmbeddedStream()">Canlı Akış</button>
    <button class="btn btn-danger" onclick="stopVmApp()">Durdur</button>
    ${vmStatus.vm_running ? `<button class="btn" onclick="shutdownVm()">VM Kapat</button>` : ""}
  `;

  const accel = vmStatus.accel || {};
  let accelStrip = "";
  if (accel.checked && !accel.ok) {
    accelStrip = `<div class="strip-alert warn">
      <span><strong>Hızlandırma Uyarısı:</strong> ${esc(accel.message)}</span>
      ${vmStatus.has_aehd_installer ? `<button class="btn" onclick="installAehd()">AEHD Kur</button>` : ""}
    </div>`;
  }

  root.innerHTML = `
    <div class="stage-area">
      ${accelStrip}
      <div id="vmProgBox" class="prog-strip" style="display:none;">
        <span id="vmProgMsg">Başlatılıyor...</span>
        <div class="bar-track"><div class="bar-fill" id="vmProgBar"></div></div>
        <span id="vmProgPct" style="font-family:var(--mono);">0%</span>
      </div>
      <div id="vmErrBox"></div>
      <div class="live-canvas-box" id="androidLiveBox">
        <canvas id="androidStreamCanvas" style="display:none;"></canvas>
        <div id="androidStreamPlaceholder" style="color:var(--muted);font-size:12.5px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px;">
          <img src="/static/icons/android.svg" width="38" height="38" alt="" style="opacity:0.75;" />
          <div>${vmStatus.vm_running ? 'Canlı ekranı burada izlemek için üstten <strong>Canlı Akış</strong> düğmesine basın.' : 'Hazır — Üst çubuktan <strong>Başlat</strong> düğmesine basarak uygulamayı açabilirsiniz.'}</div>
        </div>
      </div>
    </div>`;

  if (vmStatus.vm_running) {
    startEmbeddedStream();
  }
}

async function decodeCompressedBmpToBitmap(ab) {
  const ds = new DecompressionStream("deflate");
  const stream = new Blob([ab]).stream().pipeThrough(ds);
  const decompressed = await new Response(stream).blob();
  const bmpBlob = new Blob([decompressed], { type: "image/bmp" });
  return await createImageBitmap(bmpBlob);
}


function applyAndroidStreamCfg() {
  const fps = Number(document.getElementById("selAndroidFps")?.value || 15);
  const q = document.getElementById("selAndroidQ")?.value || "860x520";
  const [max_w, max_h] = q.split("x").map(Number);
  try { localStorage.setItem("omnibox_stream_fps", String(fps)); localStorage.setItem("omnibox_stream_q", q); } catch {}
  if (streamWs && streamWs.readyState === WebSocket.OPEN) {
    streamWs.send(JSON.stringify({ type: "config", fps, max_w: max_w || 860, max_h: max_h || 520 }));
  }
}

function toggleEmbeddedStream() {
  if (streamWs) stopEmbeddedStream();
  else startEmbeddedStream();
}

function stopEmbeddedStream() {
  if (streamWs) { try { streamWs.close(); } catch {} streamWs = null; }
  const c = document.getElementById("androidStreamCanvas");
  const ph = document.getElementById("androidStreamPlaceholder");
  const b = document.getElementById("btnEmbedStream");
  if (c) c.style.display = "none";
  if (ph) ph.style.display = "flex";
  if (b) b.classList.remove("is-on");
}

function startEmbeddedStream() {
  stopEmbeddedStream();
  const c = document.getElementById("androidStreamCanvas");
  const ph = document.getElementById("androidStreamPlaceholder");
  const b = document.getElementById("btnEmbedStream");
  if (!c) return;
  if (b) b.classList.add("is-on");
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const fpsSel = document.getElementById('selAndroidFps')?.value || localStorage.getItem('omnibox_stream_fps') || '15';
  const qSel = document.getElementById('selAndroidQ')?.value || localStorage.getItem('omnibox_stream_q') || '860x520';
  const [mw, mh] = qSel.split('x');
  streamWs = new WebSocket(`${proto}//${location.host}/ws/window-stream/${APP.session_id}?fps=${encodeURIComponent(fpsSel)}&max_w=${encodeURIComponent(mw||'860')}&max_h=${encodeURIComponent(mh||'520')}`);
  let _afCnt = 0, _afT = performance.now();
  streamWs.binaryType = "arraybuffer";
  let busy = false;

  c.onclick = (ev) => {
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height) return;
    fetch(`/api/session/${APP.session_id}/input`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ kind: "tap", rel_x: (ev.clientX - r.left) / r.width, rel_y: (ev.clientY - r.top) / r.height })
    }).catch(() => {});
  };

  streamWs.onmessage = async (ev) => {
    if (busy || !(ev.data instanceof ArrayBuffer)) return;
    busy = true;
    try {
      const bmp = await decodeCompressedBmpToBitmap(ev.data);
      if (c.width !== bmp.width || c.height !== bmp.height) {
        c.width = bmp.width;
        c.height = bmp.height;
      }
      c.getContext("2d").drawImage(bmp, 0, 0);
      bmp.close();
      c.style.display = "block";
      if (ph) ph.style.display = "none";
      _afCnt++; const _nt = performance.now(); if (_nt - _afT >= 1000) { const _b = document.getElementById('androidFpsBadge'); if (_b) _b.textContent = ((_afCnt * 1000) / (_nt - _afT)).toFixed(1) + ' FPS'; _afCnt = 0; _afT = _nt; }
    } catch {} finally {
      busy = false;
    }
  };
  streamWs.onclose = () => { streamWs = null; if (b) b.classList.remove("is-on"); };
}

function resetInstallButtons(errMsg = "") {
  const btn = document.getElementById("btnInstallSdk");
  const cbtn = document.getElementById("btnCancelInstall");
  const ebox = document.getElementById("vmErrBox");
  if (btn) { btn.disabled = false; btn.textContent = "Eksik Bileşenleri Kur"; }
  if (cbtn) cbtn.style.display = "none";
  if (ebox && errMsg) ebox.innerHTML = `<div class="strip-alert err">${esc(errMsg)}</div>`;
}

function attachInstallJobStream(jobId) {
  stopInstallWatchers();
  activeInstallJobId = jobId;

  const btn = document.getElementById("btnInstallSdk");
  const cbtn = document.getElementById("btnCancelInstall");
  const pbox = document.getElementById("vmProgBox");
  const ebox = document.getElementById("vmErrBox");
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin-ring"></span> Kuruluyor...'; }
  if (cbtn) cbtn.style.display = "inline-flex";
  if (pbox) pbox.style.display = "flex";
  if (ebox) ebox.innerHTML = "";

  let finished = false;
  let lastMsg = "";
  activeInstallEs = new EventSource(`/api/jobs/${jobId}/events`);

  activeInstallPoll = setInterval(async () => {
    if (finished) return;
    try {
      const st = await (await fetch("/api/android/vm/status")).json();
      vmStatus = st;
      updateTopPill();
      if (st.installing && st.install_progress) {
        applyProgressUI(st.install_progress);
        if (st.install_progress.message && st.install_progress.message !== lastMsg) {
          lastMsg = st.install_progress.message;
          appendLog(`SDK Kurulum: ${lastMsg}`);
        }
      }
      if (!st.installing && st.installed) {
        finished = true;
        stopInstallWatchers();
        await refreshVmStatus();
      } else if (!st.installing && !st.installed) {
        finished = true;
        stopInstallWatchers();
        resetInstallButtons(st.install_error || "Kurulum tamamlanamadı.");
      }
    } catch {}
  }, 350);

  activeInstallEs.onmessage = async (ev) => {
    const p = JSON.parse(ev.data);
    applyProgressUI(p);
    if (p.message && p.message !== lastMsg) {
      lastMsg = p.message;
      appendLog(`SDK Kurulum: ${p.message}`);
    }
    if (p.stage === "done") {
      finished = true;
      stopInstallWatchers();
      await refreshVmStatus();
    } else if (p.stage === "error") {
      finished = true;
      stopInstallWatchers();
      resetInstallButtons(p.error || p.message || "Kurulum hatası.");
    }
  };

  activeInstallEs.onerror = async () => {
    if (finished) return;
    try {
      const st = await (await fetch("/api/android/vm/status")).json();
      if (!st.installing && st.installed) {
        finished = true;
        stopInstallWatchers();
        await refreshVmStatus();
      } else if (!st.installing && !st.installed) {
        finished = true;
        stopInstallWatchers();
        resetInstallButtons(st.install_error || "Kurulum başarısız oldu.");
      }
    } catch {}
  };
}

async function startSdkInstall() {
  const btn = document.getElementById("btnInstallSdk");
  const cbtn = document.getElementById("btnCancelInstall");
  const ebox = document.getElementById("vmErrBox");
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin-ring"></span> Başlatılıyor...'; }
  if (cbtn) cbtn.style.display = "inline-flex";
  if (ebox) ebox.innerHTML = "";
  try {
    const resp = await fetch("/api/android/vm/install", { method: "POST" });
    const d = await resp.json();
    if (!resp.ok) throw new Error(d.detail || "Kurulum başlatılamadı.");
    attachInstallJobStream(d.job_id);
  } catch (e) {
    resetInstallButtons(e.message);
  }
}

async function cancelSdkInstall() {
  const cbtn = document.getElementById("btnCancelInstall");
  if (cbtn) cbtn.disabled = true;
  try {
    await fetch("/api/android/vm/install/cancel", { method: "POST" });
    appendLog("Android motoru kurulumu iptal edildi.");
  } catch {} finally {
    if (cbtn) cbtn.disabled = false;
  }
}

async function installAehd() {
  const ebox = document.getElementById("vmErrBox");
  try {
    const r = await fetch("/api/android/vm/install-aehd", { method: "POST" });
    const d = await r.json();
    if (!r.ok) throw new Error(d.detail || "AEHD kurulamadı.");
    await refreshVmStatus();
  } catch (e) {
    if (ebox) ebox.innerHTML = `<div class="strip-alert err">${esc(e.message)}</div>`;
  }
}

function triggerVmLaunch() {
  const gpu = document.getElementById("selVmGpu")?.value || "angle_indirect";
  const res = document.getElementById("selVmRes")?.value || "1280x720";
  saveAndroidVmSettings();
  if (window.parent && window.parent !== window && typeof window.parent.launchAndroidVmSession === "function") {
    window.parent.launchAndroidVmSession(false, { gpu_mode: gpu, resolution: res });
  } else {
    executeVmLaunch(gpu, res);
  }
}

async function executeVmLaunch(gpuMode = "angle_indirect", resolution = "1280x720") {
  const btn = document.getElementById("btnVmLaunch");
  const pbox = document.getElementById("vmProgBox");
  const ebox = document.getElementById("vmErrBox");
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin-ring"></span> Açılıyor...'; }
  if (pbox) pbox.style.display = "flex";
  if (ebox) ebox.innerHTML = "";

  try {
    const resp = await fetch(`/api/session/${APP.session_id}/vm-launch`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ gpu_mode: gpuMode, resolution })
    });
    const d = await resp.json();
    if (!resp.ok) throw new Error(d.detail || "Başlatılamadı.");

    const es = new EventSource(`/api/jobs/${d.job_id}/events`);
    es.onmessage = async (ev) => {
      const p = JSON.parse(ev.data);
      const bar = document.getElementById("vmProgBar");
      const msg = document.getElementById("vmProgMsg");
      const pct = document.getElementById("vmProgPct");
      if (bar) bar.style.width = `${p.percent || 0}%`;
      if (msg) msg.textContent = p.message || "";
      if (pct) pct.textContent = `${Math.round(p.percent || 0)}%`;
      appendLog(p.message || "");
      if (p.stage === "done") {
        es.close();
        if (pbox) pbox.style.display = "none";
        await refreshVmStatus();
        startEmbeddedStream();
      } else if (p.stage === "error") {
        es.close();
        if (pbox) pbox.style.display = "none";
        if (btn) { btn.disabled = false; btn.textContent = "Başlat"; }
        if (ebox) ebox.innerHTML = `<div class="strip-alert err"><span>${esc(p.error || p.message)}</span><button class="btn" onclick="this.parentElement.remove()">✕</button></div>`;
      }
    };
    es.onerror = () => {
      es.close();
      if (btn) { btn.disabled = false; btn.textContent = "Başlat"; }
    };
  } catch (e) {
    if (pbox) pbox.style.display = "none";
    if (btn) { btn.disabled = false; btn.textContent = "Başlat"; }
    if (ebox) ebox.innerHTML = `<div class="strip-alert err"><span>${esc(e.message)}</span><button class="btn" onclick="this.parentElement.remove()">✕</button></div>`;
  }
}

async function stopVmApp() {
  stopEmbeddedStream();
  await fetch(`/api/session/${APP.session_id}/vm-stop-app`, { method: "POST" });
  appendLog("Uygulama durduruldu.");
  await refreshVmStatus();
}

async function shutdownVm() {
  stopEmbeddedStream();
  await fetch("/api/android/vm/stop", { method: "POST" });
  appendLog("Android VM kapatıldı.");
  await refreshVmStatus();
}

async function triggerExternalAdb(backend = "auto") {
  if (window.parent && window.parent !== window && typeof window.parent.launchAndroidApk === "function") {
    window.parent.launchAndroidApk(false, backend);
  }
}

async function refreshLogcat() {
  try {
    const d = await (await fetch(`/api/session/${APP.session_id}/vm-logcat`)).json();
    const pre = document.getElementById("logcatPre");
    if (d.logcat) {
      pre.textContent = d.logcat;
      pre.scrollTop = pre.scrollHeight;
    }
  } catch {}
}

window.addEventListener("message", (ev) => {
  if (!ev.data) return;
  if (ev.data.type === "vm_launch_confirmed") {
    executeVmLaunch(ev.data.gpu_mode, ev.data.resolution);
  } else if (ev.data.type === "android_launch_status") {
    appendLog(ev.data.message || "");
  } else if (ev.data.type === "freeze") {
    vmStatus.paused = true;
    updateTopPill();
  } else if (ev.data.type === "unfreeze") {
    vmStatus.paused = false;
    updateTopPill();
  }
});

function fillInspectPanels() {
  document.getElementById("manifestBox").textContent = APP.manifest_xml || "AndroidManifest.xml okunamadı.";
  const di = APP.dex_info || {};
  document.getElementById("dexSummaryBox").innerHTML = `
    DEX: <strong>${di.dex_count || 0}</strong> •
    Sınıf: <strong>${di.class_count || 0}</strong> •
    Metot: <strong>${di.method_count || 0}</strong> •
    Libs: <code>${esc((di.native_libs || []).join(', ') || 'Yok')}</code>
  `;
  const traces = (di.trace_events || []).map(e => `[${e.method}] ${e.op} -> ${e.detail}`).join("\n");
  const urls = (di.detected_urls || []).join("\n");
  const classes = (di.app_classes || []).slice(0, 60).join("\n");
  document.getElementById("dexTraceBox").textContent =
    "=== MainActivity İzleri ===\n" + (traces || "(Yok)") +
    "\n\n=== Algılanan URL'ler ===\n" + (urls || "(Yok)") +
    "\n\n=== Uygulama Sınıfları (İlk 60) ===\n" + (classes || "(Yok)");

  const bList = document.getElementById("bundleListBox");
  const rows = [
    `<div class="row-item"><span>Format / Paket</span><span>${esc(APP.bundle_format)} • ${esc(APP.package_name)}</span></div>`,
    `<div class="row-item"><span>ABIs</span><span>${esc((APP.abis || []).join(', '))}</span></div>`,
  ];
  (APP.split_apks || []).forEach(s => rows.push(`<div class="row-item"><span>Split APK</span><span>${esc(s)}</span></div>`));
  (APP.obb_files || []).forEach(o => rows.push(`<div class="row-item"><span>OBB</span><span>${esc(o)}</span></div>`));
  (APP.permissions || []).forEach(p => rows.push(`<div class="row-item"><span>İzin</span><span>${esc(p)}</span></div>`));
  bList.innerHTML = rows.join("");

  const t = APP.tools || {};
  const hs = vmStatus.host_scan || {};
  document.getElementById("extToolsBox").innerHTML = `
    ${renderHostScanPills()}
    <div class="row-item"><span>SDK Klasörleri</span><span>${esc((hs.sdks || []).join(' | ') || 'Yok')}</span></div>
    <div class="row-item"><span>AVD Profilleri</span><span>${esc((hs.avds || []).map(a => a.name).join(', ') || 'Yok')}</span></div>
    <div class="row-item"><span>Bağlı Cihazlar</span><span class="pill ${(t.devices || []).length ? 'ok' : ''}">${(t.devices || []).length} cihaz</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
      ${t.adb ? `<button class="btn" onclick="triggerExternalAdb('adb')">ADB ile Kur</button>` : ""}
      ${t.wsa ? `<button class="btn" onclick="triggerExternalAdb('wsa')">WSA</button>` : ""}
      ${t.atl ? `<button class="btn" onclick="triggerExternalAdb('atl')">ATL</button>` : ""}
    </div>
  `;
}

updateTopPill();
fillInspectPanels();
renderVmStudio();
if (vmStatus.installing && vmStatus.install_job_id) {
  attachInstallJobStream(vmStatus.install_job_id);
}

/* omnibox_pardus_touch_sync */
(function () {
  try {
    const parentTouch = window.parent && window.parent !== window &&
      window.parent.document && window.parent.document.body &&
      window.parent.document.body.classList.contains("touch-mode");
    const autoTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (parentTouch || autoTouch || (navigator.maxTouchPoints || 0) > 1) {
      document.body.classList.add("touch-mode");
    }
  } catch (e) {}
})();

</script>
</body>
</html>"""


def render_android_player_html(
    session_id: str,
    title: str,
    meta: dict[str, Any],
    bundle_dir: Path,
    tools: dict[str, Any],
    vm_status: Optional[dict[str, Any]] = None,
    vm_settings: Optional[dict[str, Any]] = None,
) -> str:
    manifest_file = bundle_dir / "_manifest.xml"
    manifest_xml = ""
    if manifest_file.is_file():
        try:
            manifest_xml = manifest_file.read_text(encoding="utf-8", errors="replace")
        except Exception:
            manifest_xml = ""

    raw_lbl = str(meta.get("app_label") or "").strip()
    app_label = raw_lbl if (raw_lbl and not raw_lbl.startswith("@0x")) else (str(title or "").strip() or "Android Uygulaması")
    pkg = meta.get("package_name") or "Bilinmiyor"
    ver = meta.get("version_name") or ""
    engine = meta.get("engine") or "Native Android"
    fmt = meta.get("bundle_format") or "APK"
    has_icon = bool(meta.get("has_icon") and (bundle_dir / "__app_icon.png").is_file())
    web_served = meta.get("web_entry_served") or ""
    love_served = meta.get("love_entry_served") or ""
    swf_served = meta.get("swf_entry_served") or ""
    orientation = (meta.get("screen_orientation") or "").lower()
    is_landscape_hint = "landscape" in orientation or bool(love_served) or any(
        k in engine.lower() for k in ("unity", "godot", "unreal", "cocos", "love", "native")
    )

    payload = {
        "session_id": session_id,
        "title": app_label,
        "package_name": pkg,
        "version_name": ver,
        "engine": engine,
        "bundle_format": fmt,
        "abis": meta.get("abis") or [],
        "permissions": meta.get("permissions") or [],
        "main_activity": meta.get("main_activity") or "",
        "split_apks": meta.get("split_apks") or [],
        "obb_files": meta.get("obb_files") or [],
        "dex_info": meta.get("dex_info") or {},
        "web_entry_served": web_served,
        "love_entry_served": love_served,
        "swf_entry_served": swf_served,
        "manifest_xml": manifest_xml,
        "tools": tools,
        "vm_status": vm_status or {},
        "vm_settings": vm_settings or {},
        "landscape_default": is_landscape_hint,
    }

    icon_html = (
        f'<img src="/sandbox-assets/{session_id}/__android_bundle/__app_icon.png" class="app-icon" alt="" />'
        if has_icon
        else '<img src="/static/icons/android.svg" class="app-icon fallback" alt="" />'
    )
    ver_pill = f'<span class="pill">v{html_lib.escape(str(ver))}</span>' if ver else ""

    html = _ANDROID_PLAYER_HTML
    html = html.replace("__ICON_HTML__", icon_html)
    html = html.replace("__APP_TITLE__", html_lib.escape(app_label))
    html = html.replace("__FORMAT__", html_lib.escape(fmt))
    html = html.replace("__ENGINE__", html_lib.escape(engine))
    html = html.replace("__VER_PILL__", ver_pill)
    html = html.replace("__PKG__", html_lib.escape(pkg))
    html = html.replace("__APP_JSON__", _safe_json_for_script(payload))
    return html
