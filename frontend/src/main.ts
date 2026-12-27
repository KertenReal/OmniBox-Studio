import "./styles/main.css";
import { apiJson, esc, fmtSize } from "./api";
import { brandIconHtml, loadIconManifest, uiSvg } from "./icons";
import { initFramelessWindow } from "./windowControls";
import type {
  ActiveSessionItem,
  AppSettings,
  CacheItem,
  DiagnosticsReport,
  HealthInfo,
  InspectResult,
  LocalStats,
  SandboxSession,
  SecretStatus,
  SecurityReport,
  SnapshotItem,
  SystemCapabilities,
} from "./types";

type MainTab = "url" | "local" | "cache" | "active" | "security" | "settings" | "engines" | "stage";
type ToastKind = "ok" | "info" | "warn" | "err";

interface WebkitEntry {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file?: (cb: (f: File) => void) => void;
  createReader?: () => { readEntries: (cb: (entries: WebkitEntry[]) => void) => void };
}

const PRESETS: Array<{ label: string; slug: string; url: string; action?: "local" }> = [
  { label: "Excalidraw", slug: "excalidraw", url: "https://excalidraw.com" },
  { label: "Photopea", slug: "photopea", url: "https://www.photopea.com" },
  { label: "Diagrams.net", slug: "diagramsdotnet", url: "https://app.diagrams.net" },
  { label: "F-Droid", slug: "fdroid", url: "https://f-droid.org/packages/org.fdroid.fdroid/" },
  { label: "Archive.org", slug: "internetarchive", url: "https://archive.org" },
  { label: "GitLab", slug: "gitlab", url: "https://gitlab.com" },
  { label: "Hugging Face", slug: "huggingface", url: "https://huggingface.co" },
  { label: "scoop:7zip", slug: "scoop", url: "scoop:7zip" },
  { label: "Yerel APK / XAPK / EXE", slug: "android", url: "", action: "local" },
];

const ENGINE_CARDS: Array<{ name: string; slug: string; desc: string }> = [
  { name: "Windows / Wine Sandbox", slug: "windows", desc: "Job Object + AppData İzolasyonu" },
  { name: "Linux ELF / Docker", slug: "linux", desc: "Ağsız VNC Konteyner" },
  { name: "Android VM / APK / XAPK", slug: "android", desc: "QEMU + ADB + Split + OBB" },
  { name: "macOS (.app / .dmg)", slug: "apple", desc: "Arşiv İnceleme" },
  { name: "HTML5 / WebGL", slug: "html5", desc: "COOP / SharedArrayBuffer" },
  { name: "WebAssembly / x86 VM", slug: "webassembly", desc: "v86 ISO/IMG & WASM-4" },
  { name: "Godot Engine", slug: "godot", desc: "PCK / WebAssembly" },
  { name: "Unity", slug: "unity", desc: "UnityPlayer / WebGL" },
  { name: "Unreal Engine", slug: "unreal", desc: "Shipping / Pak" },
  { name: "RetroArch (Nostalgist)", slug: "retroarch", desc: "PICO-8, TIC-80, DOOM, Konsollar" },
  { name: "DOSBox / js-dos", slug: "dosbox", desc: "MS-DOS & DOSBox-X" },
  { name: "Ruffle Flash", slug: "ruffle", desc: "SWF WebAssembly" },
  { name: "LÖVE 2D (Love.js)", slug: "love2d", desc: ".love & main.lua" },
  { name: "Java / CheerpJ", slug: "java", desc: "OpenJDK 8/11/17/21 & Yerel JVM" },
  { name: "Python / Pyodide", slug: "python", desc: "Tarayıcı & Pygame Sandbox" },
  { name: "Electron / ASAR", slug: "electron", desc: "Masaüstü Uygulama Çözücü" },
  { name: "Docker Engine", slug: "docker", desc: "Konteyner İzolasyonu" },
  { name: "7-Zip & Evrensel Arşiv", slug: "7zip", desc: "7Z, RAR, ZIP, TAR, MSI, NSIS" },
  { name: "Itch.io", slug: "itchdotio", desc: "Doğrudan & API Entegrasyonu" },
  { name: "Game Jolt", slug: "gamejolt", desc: "Oyun Sayfası & Build Çözücü" },
  { name: "Newgrounds", slug: "newgrounds", desc: "Portal Oyunları (SWF / HTML5)" },
  { name: "GitHub Releases", slug: "github", desc: "Sürüm & Repo Çözücü" },
  { name: "GitLab & Codeberg", slug: "gitlab", desc: "Release & Kaynak Arşivleri" },
  { name: "F-Droid", slug: "fdroid", desc: "Açık Kaynak Android Deposu" },
  { name: "Internet Archive", slug: "internetarchive", desc: "ROM, ISO, Yazılım Arşivi" },
  { name: "Hugging Face", slug: "huggingface", desc: "Spaces & Model/Kod Depoları" },
  { name: "SourceForge", slug: "sourceforge", desc: "Açık Kaynak İndirmeleri" },
  { name: "PyPI & npm", slug: "pypi", desc: "Python (.whl) & Node (.tgz)" },
  { name: "Scoop & WinGet", slug: "scoop", desc: "Taşınabilir Paket Manifestleri" },
  { name: "VirusTotal & Defender", slug: "virustotal", desc: "SHA-256 + MalwareBazaar + PE" },
];

const SOURCE_BRAND_MAP: Record<string, { slug: string; label: string }> = {
  itch: { slug: "itchdotio", label: "itch.io" },
  github: { slug: "github", label: "GitHub" },
  gitlab: { slug: "gitlab", label: "GitLab" },
  fdroid: { slug: "fdroid", label: "F-Droid" },
  archive: { slug: "internetarchive", label: "Archive.org" },
  huggingface: { slug: "huggingface", label: "Hugging Face" },
  scoop: { slug: "scoop", label: "Scoop" },
  winget: { slug: "windows", label: "WinGet" },
  pypi: { slug: "pypi", label: "PyPI" },
  npm: { slug: "npm", label: "npm" },
  sourceforge: { slug: "sourceforge", label: "SourceForge" },
  apkpure: { slug: "android", label: "APKPure" },
  apkmirror: { slug: "android", label: "APKMirror" },
  happymod: { slug: "android", label: "HappyMod" },
  uptodown: { slug: "android", label: "Uptodown" },
  apkvision: { slug: "android", label: "APKVision" },
  playstore: { slug: "android", label: "Google Play" },
  "apk-site": { slug: "android", label: "Android APK" },
  portableapps: { slug: "windows", label: "PortableApps" },
};

function resolveSourceBrand(kind?: string, canonicalUrl?: string): { slug: string; label: string } {
  const k = (kind || "").toLowerCase();
  if (SOURCE_BRAND_MAP[k]) return SOURCE_BRAND_MAP[k];
  const u = (canonicalUrl || "").toLowerCase();
  if (u.includes("excalidraw.com")) return { slug: "excalidraw", label: "Excalidraw" };
  if (u.includes("photopea.com")) return { slug: "photopea", label: "Photopea" };
  if (u.includes("diagrams.net")) return { slug: "diagramsdotnet", label: "Diagrams.net" };
  if (u.includes("itch.io")) return { slug: "itchdotio", label: "itch.io" };
  if (u.includes("github.com")) return { slug: "github", label: "GitHub" };
  if (u.includes("gitlab.com")) return { slug: "gitlab", label: "GitLab" };
  if (u.includes("huggingface.co") || u.includes("hf.space")) return { slug: "huggingface", label: "Hugging Face" };
  if (u.includes("archive.org")) return { slug: "internetarchive", label: "Archive.org" };
  if (u.includes("f-droid.org")) return { slug: "fdroid", label: "F-Droid" };
  return { slug: "html5", label: k || "Kaynak" };
}

function static4DOpenBoxSvg(): string {
  return `
    <svg class="openbox-svg" viewBox="0 0 120 120" aria-hidden="true">
      <polygon points="60,28 24,44 12,26 48,10" fill="rgba(255,255,255,0.10)" stroke="#d4d4d8" stroke-width="1.3" stroke-linejoin="round" />
      <polygon points="60,28 96,44 108,26 72,10" fill="rgba(255,255,255,0.14)" stroke="#f4f4f5" stroke-width="1.3" stroke-linejoin="round" />
      <polygon points="60,28 96,44 60,60 24,44" fill="#06070a" stroke="#71717a" stroke-width="1" />
      <polygon points="51,42 60,38 69,42 60,46" fill="#27272a" stroke="#e4e4e7" stroke-width="0.85" />
      <polygon points="51,42 60,46 60,55 51,51" fill="#18181b" stroke="#a1a1aa" stroke-width="0.85" />
      <polygon points="69,42 60,46 60,55 69,51" fill="#09090b" stroke="#71717a" stroke-width="0.85" />
      <line x1="60" y1="28" x2="60" y2="38" stroke="#52525b" stroke-width="0.8" />
      <line x1="24" y1="44" x2="51" y2="46" stroke="#52525b" stroke-width="0.8" />
      <line x1="96" y1="44" x2="69" y2="46" stroke="#52525b" stroke-width="0.8" />
      <polygon points="24,44 60,60 60,104 24,88" fill="rgba(161,161,170,0.16)" stroke="#e4e4e7" stroke-width="1.35" stroke-linejoin="round" />
      <polygon points="96,44 60,60 60,104 96,88" fill="rgba(63,63,70,0.28)" stroke="#a1a1aa" stroke-width="1.35" stroke-linejoin="round" />
      <polygon points="24,44 60,60 44,75 8,59" fill="rgba(255,255,255,0.16)" stroke="#ffffff" stroke-width="1.35" stroke-linejoin="round" />
      <polygon points="96,44 60,60 76,75 112,59" fill="rgba(212,212,216,0.13)" stroke="#e4e4e7" stroke-width="1.35" stroke-linejoin="round" />
    </svg>
  `;
}

let inspectResult: InspectResult | null = null;
let currentSession: SandboxSession | null = null;
let activeJobEs: EventSource | null = null;
let localStatsTimer: number | null = null;
let localStreamWs: WebSocket | null = null;
let audioWs: WebSocket | null = null;
let audioCtx: AudioContext | null = null;
let heartbeatTimer: number | null = null;
let lastHkTs = 0;

let lastInspectCover = "";

function loadAnimHtml(size = 58): string {
  return `<img src="/static/ob-loadani.svg" class="ob-loadani-img" style="width:${size}px;height:${size}px;" alt="" onerror="if(!this.dataset.f){this.dataset.f='1';this.src='/static/icons/ob-loadani.svg';}else{this.src='/static/logo.svg';}" />`;
}

function resolveSessionThumbHtml(sess: SandboxSession, coverHint = ""): string {
  const meta = sess.extra_meta as Record<string, unknown> | undefined;
  if (sess.kind === "local-android" && meta?.has_icon) {
    return `<img class="stage-tab-thumb" src="/sandbox-assets/${esc(sess.session_id)}/__android_bundle/__app_icon.png" alt="" onerror="this.style.display='none';" />`;
  }
  if (coverHint) {
    return `<img class="stage-tab-thumb" src="${esc(coverHint)}" alt="" onerror="this.style.display='none';" />`;
  }
  const rt = (sess.runtime || "").toLowerCase();
  const slug = rt.includes("android") ? "android"
    : (rt.includes("wine") || rt.includes("windows")) ? "windows"
    : rt.includes("linux") ? "linux"
    : rt.includes("python") || rt === "pyodide" ? "python"
    : rt.includes("java") || rt === "cheerpj" ? "java"
    : rt === "jsdos" ? "dosbox"
    : rt === "ruffle" ? "ruffle"
    : rt === "lovejs" ? "love2d"
    : rt === "nostalgist" || rt === "emulatorjs" ? "retroarch"
    : "html5";
  return brandIconHtml(slug, 15);
}

function initGlobalTooltip(): void {
  if (byId("omniTooltip")) return;
  const tip = document.createElement("div");
  tip.id = "omniTooltip";
  tip.className = "omni-tooltip";
  document.body.appendChild(tip);

  let activeEl: HTMLElement | null = null;
  const hide = () => { activeEl = null; tip.classList.remove("show"); };
  const place = (x: number, y: number) => {
    const pad = 12;
    const tw = tip.offsetWidth || 160;
    const th = tip.offsetHeight || 30;
    const left = Math.min(window.innerWidth - tw - pad, Math.max(pad, x + 12));
    const top = (y + 18 + th > window.innerHeight - pad) ? Math.max(pad, y - th - 10) : (y + 18);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };

  document.addEventListener("mouseover", (ev) => {
    const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-tip], .nav-pill, .row-item strong, .upload-row span, #sessTitle");
    if (!target) { hide(); return; }
    let text = target.getAttribute("data-tip") || "";
    if (!text) {
      const truncated = target.scrollWidth > target.clientWidth + 2;
      if (truncated) text = (target.textContent || "").trim();
    }
    if (!text) { hide(); return; }
    activeEl = target;
    tip.textContent = text;
    tip.classList.add("show");
    place(ev.clientX, ev.clientY);
  });

  document.addEventListener("mousemove", (ev) => {
    if (activeEl) place(ev.clientX, ev.clientY);
  });
  document.addEventListener("mouseout", (ev) => {
    if (activeEl && !activeEl.contains(ev.relatedTarget as Node | null)) hide();
  });
}


function byId<T extends HTMLElement = HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function showToast(msg: string, kind: ToastKind = "info"): void {
  const stack = byId("toastStack");
  if (!stack) return;
  while (stack.children.length >= 4) stack.firstElementChild?.remove();
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.textContent = msg;
  stack.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.2s";
    window.setTimeout(() => el.remove(), 220);
  }, kind === "err" ? 5000 : 2800);
}

async function withBusy(btn: HTMLButtonElement | null, busyText: string, fn: () => Promise<void>): Promise<void> {
  if (btn?.disabled) return;
  const lbl = btn?.querySelector<HTMLElement>(".btn-lbl");
  const origHtml = lbl ? lbl.innerHTML : (btn ? btn.innerHTML : "");
  if (btn) {
    btn.disabled = true;
    const html = `<span class="spin"></span> ${esc(busyText)}`;
    if (lbl) lbl.innerHTML = html;
    else btn.innerHTML = html;
  }
  try {
    await fn();
  } catch (e) {
    showToast((e as Error).message || "İşlem başarısız.", "err");
  } finally {
    if (btn) {
      btn.disabled = false;
      if (lbl) lbl.innerHTML = origHtml;
      else btn.innerHTML = origHtml;
    }
  }
}

function renderShell(): void {
  const root = byId("app");
  if (!root) return;
  root.innerHTML = `
    <div class="header-wrap" id="headerWrap">
      <div class="win-top-resize-guard"></div>
      <div class="header-titlebar">
        <div class="titlebar-drag-area">
          <img class="brand-logo" src="/static/logo.svg" alt="OmniBox" />
          <div class="brand-title-row">
            <span class="brand-title">OmniBox Studio</span>
            <span class="pill ver" id="hdrVer">1.0.3</span>
          </div>
        </div>
        <div class="win-ctrls">
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">${uiSvg("pin", 12)}</button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="3" y1="8" x2="13" y2="8"/></svg></button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg></button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">${uiSvg("close", 12)}</button>
        </div>
      </div>
      <div class="header-toolbar">
        <div class="quick-tools">
          <button class="btn btn-sm" id="btnLiveLog">${uiSvg("terminal")} <span>Log</span></button>
          <button class="btn btn-sm btn-ok" id="btnHdrUpdate" style="display:none;"></button>
          <button class="btn btn-sm" id="btnDiagQuick">${uiSvg("stethoscope")} <span>Rapor (<span id="diagBadge">0</span>)</span></button>
          
        </div>

        <nav class="nav-pills">
          <button class="nav-pill nav-pill-stage" id="navStagePill" data-tab="stage" style="display:none;"></button>
          <button class="nav-pill active" data-tab="url">${uiSvg("globe")} <span>Web &amp; URL</span></button>
          <button class="nav-pill" data-tab="local">${uiSvg("folder")} <span>Bilgisayardan Aç</span></button>
          <button class="nav-pill" data-tab="cache">${uiSvg("library")} <span>Kütüphane</span></button>
          <button class="nav-pill" data-tab="active">${uiSvg("activity")} <span>Çalışanlar</span></button>
          <button class="nav-pill" data-tab="security">${uiSvg("shield")} <span>Güvenlik &amp; VT</span></button>
          <button class="nav-pill" data-tab="settings">${uiSvg("settings")} <span>Ayarlar</span></button>
          <button class="nav-pill" data-tab="engines">${uiSvg("tools")} <span>Destek &amp; Motorlar</span></button>
        </nav>
      </div>
    </div>

    <main class="main-area" id="mainArea">
      <div class="view-wrap">
        <section class="tab-sec" id="sec-url">
          <div class="card">
            <h2 class="card-title">Herhangi Bir URL, Web, Oyun veya Uygulama Aç</h2>
            <div class="muted">Excalidraw, Photopea gibi canlı web uygulamaları, Google Play, APKPure/F-Droid Android paketleri, itch.io, Game Jolt, Newgrounds (oyun), GitHub Releases veya doğrudan dosya linklerini yapıştırın.</div>

            <div class="url-bar">
              <input type="text" id="inpUrl" placeholder="URL veya paket kısayolu (ör. scoop:7zip, pypi:pygame, winget:VideoLAN)..." />
              <select id="selRuntimeOverride">
                <option value="auto">Motor: Otomatik</option>
                <option value="web-html">HTML5 / WebGL</option>
                <option value="docker-wine">Windows (.exe)</option>
                <option value="docker-linux">Linux (ELF/AppImage)</option>
                <option value="local-android">Android (APK/XAPK)</option>
                <option value="emulatorjs">EmulatorJS</option>
                <option value="nostalgist">RetroArch (Nostalgist)</option>
                <option value="jsdos">MS-DOS (js-dos)</option>
                <option value="ruffle">Flash (Ruffle)</option>
                <option value="lovejs">LÖVE 2D</option>
                <option value="cheerpj">Java (CheerpJ)</option>
                <option value="local-java">Java (Yerel JVM)</option>
                <option value="v86">x86 VM (v86)</option>
                <option value="pyodide">Python (Pyodide)</option>
                <option value="local-python">Python (Yerel)</option>
                <option value="local-web-js">Medya / Belge</option>
              </select>
              <select id="selResolution">
                <option value="1280x720">1280×720</option>
                <option value="1600x900">1600×900</option>
                <option value="1920x1080">1920×1080</option>
                <option value="1024x768">1024×768</option>
              </select>

              <button class="btn btn-primary btn-hyper" id="btnInspect">
                <div class="tess-backdrop"></div>
                <svg class="tess-grid" viewBox="0 0 160 54" preserveAspectRatio="none" aria-hidden="true">
                  <polygon class="tg-out" points="3,3 157,3 157,51 3,51" />
                  <polygon class="tg-in" points="26,13 134,13 134,41 26,41" />
                  <polygon class="tg-core" points="48,19 112,19 112,35 48,35" />
                  <line class="tg-ray" x1="3" y1="3" x2="26" y2="13" />
                  <line class="tg-ray" x1="157" y1="3" x2="134" y2="13" />
                  <line class="tg-ray" x1="157" y1="51" x2="134" y2="41" />
                  <line class="tg-ray" x1="3" y1="51" x2="26" y2="41" />
                  <line class="tg-ray" x1="26" y1="13" x2="48" y2="19" />
                  <line class="tg-ray" x1="134" y1="13" x2="112" y2="19" />
                  <line class="tg-ray" x1="134" y1="41" x2="112" y2="35" />
                  <line class="tg-ray" x1="26" y1="41" x2="48" y2="35" />
                </svg>
                <span class="btn-lbl">${uiSvg("tesseract", 15)} <span>Çözümle &amp; Başlat</span></span>
              </button>
            </div>

            <div class="quick-try" id="presetChips"></div>

            <details class="adv-box">
              <summary>Itch.io API Anahtarı &amp; Önbellek Seçenekleri</summary>
              <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
                <input type="password" id="itchApiKeyInput" placeholder="Itch.io API Anahtarı (isteğe bağlı)..." style="max-width:340px;" autocomplete="off" />
                <label class="chk"><input type="checkbox" id="chkBypassCache" /> Önbelleği atla (yeniden indir)</label>
              </div>
            </details>
          </div>

          <div id="inspectAlert"></div>

          <div class="loader-stage" id="inspectLoaderCard" style="display:none;">
            <div class="tess-loader-box">${loadAnimHtml(58)}</div>
            <div class="loader-info">
              <div class="loader-top">
                <span class="loader-title" id="insLoadTitle">Bağlantı ve paket yapısı çözümleniyor...</span>
                <span class="pill cyan">Analiz</span>
              </div>
              <div class="muted mono" id="insLoadUrl" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
              <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
            </div>
          </div>

          <div class="card" id="inspectCard" style="display:none;">
            <div id="insHeroArea"></div>
            <div id="insNotice"></div>
            <div id="insWebappBtns" style="display:none;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="btnOpenWinApp">${uiSvg("window")} <span>Uygulama Penceresinde Aç</span></button>
              <button class="btn btn-cyan" id="btnOpenIframeApp">${uiSvg("display")} <span>Gömülü Aç</span></button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">${uiSvg("play")} <span>İndir &amp; Başlat</span></button>
            </div>
          </div>

          <div class="loader-stage" id="jobCard" style="display:none;">
            <div class="tess-loader-box">${loadAnimHtml(58)}</div>
            <div class="loader-info">
              <div class="loader-top">
                <span class="loader-title" id="jobMsg">Hazırlanıyor...</span>
                <span class="loader-pct" id="jobPct">0%</span>
              </div>
              <div class="step-pills">
                <span class="step-pill" id="stStep1">1. Çözümle</span>
                <span class="step-pill" id="stStep2">2. İndirme</span>
                <span class="step-pill" id="stStep3">3. Çıkarım</span>
                <span class="step-pill" id="stStep4">4. Motor & Açılış</span>
              </div>
              <div class="prog-track"><div class="prog-fill" id="jobFill"></div></div>
              <div class="muted mono" id="jobMeta"></div>
            </div>
          </div>
        </section>

        <section class="tab-sec" id="sec-local" style="display:none;">
          <div class="card">
            <h2 class="card-title">Bilgisayardan Dosya veya Klasör Aç</h2>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="text" id="inpLocalPath" placeholder="Dosya (.exe, .apk, .xapk, .zip, .iso) veya klasör yolu..." style="flex:1;" />
              <button class="btn" id="btnPickFile">${uiSvg("file")} <span>Dosya Seç</span></button>
              <button class="btn" id="btnPickFolder">${uiSvg("folder")} <span>Klasör Seç</span></button>
              <button class="btn btn-primary" id="btnOpenLocal">${uiSvg("play")} <span>Başlat</span></button>
            </div>
            <div class="dropzone" id="dropZone">
              ${static4DOpenBoxSvg()}
              <div style="font-weight:700;font-size:13.8px;">Dosya veya klasörü buraya sürükleyip bırakın</div>
              <div class="muted">ZIP, 7Z, RAR, APK, XAPK, EXE, ROM, HTML, ISO, SWF, JAR, PY</div>
            </div>
            <input type="file" id="fileUpIn" style="display:none;" />
            <input type="file" id="folderUpIn" webkitdirectory multiple style="display:none;" />
            </div>
        </section>

        <section class="tab-sec" id="sec-cache" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Kütüphane <span class="muted mono" id="cacheTotal"></span></span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshCache">${uiSvg("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">${uiSvg("trash")} <span>Temizle</span></button>
              </div>
            </div>
            <div id="cacheList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-active" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Çalışan Oturumlar</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshActive">${uiSvg("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">${uiSvg("stop")} <span>Tümünü Durdur</span></button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Güvenlik Kalkanı &amp; API Kotası</span>
              <button class="btn btn-sm btn-cyan" id="btnCheckLimits">${uiSvg("shield")} <span>Kota Kontrolü</span></button>
            </div>
            <div id="secLimitsBox" class="alert info">Oturum açıkken üstteki Güvenlik düğmesinden SHA-256, PE, Windows Defender ve VirusTotal taraması başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Önizleme &amp; Kurulum Sihirbazı</span>
              <button class="btn btn-sm btn-cyan" id="btnOpenWizard">${uiSvg("tools")} <span>Bileşen &amp; Kurulum Sihirbazı</span></button>
            </div>
            <label class="chk">
              <input type="checkbox" id="chkCoverOverlay" />
              İncelenen uygulama bilgilerini kapak görselinin <strong>üzerinde cam adacık</strong> olarak göster (kapalıysa görselin altında gösterilir)
            </label>
          </div>

          <div class="card">
            <div class="card-h"><span>Şifreli API Anahtar Kasası</span><span class="pill ok" id="vaultPill">Hazır</span></div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
              <input type="password" id="vtApiKeyInput" placeholder="VirusTotal API Anahtarı..." autocomplete="off" />
              <input type="password" id="mbApiKeyInput" placeholder="MalwareBazaar Auth-Key..." autocomplete="off" />
              <input type="password" id="itchApiKeyInputSettings" placeholder="Itch.io API Anahtarı..." autocomplete="off" />
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary" id="btnSaveKeys">${uiSvg("save")} <span>Kaydet</span></button>
              <button class="btn btn-danger" id="btnClearKeys">${uiSvg("trash")} <span>Temizle</span></button>
            </div>
          </div>

          <div class="card">
            <div class="card-h">
              <span>Global Kısayollar</span>
              <label class="chk"><input type="checkbox" id="chkHotkeysEnabled" checked /> Aktif</label>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;">
              <div><div class="muted">Freeze / Devam</div><input type="text" id="hk_freeze" value="Ctrl+Shift+Alt+F" /></div>
              <div><div class="muted">Anlık Kayıt</div><input type="text" id="hk_snapshot" value="Ctrl+Shift+Alt+S" /></div>
              <div><div class="muted">Tam Ekran</div><input type="text" id="hk_fullscreen" value="Ctrl+Shift+Alt+Enter" /></div>
              <div><div class="muted">Sanal Kol</div><input type="text" id="hk_vpad" value="Ctrl+Shift+Alt+G" /></div>
              <div><div class="muted">Canlı Log</div><input type="text" id="hk_livelog" value="Ctrl+Shift+Alt+L" /></div>
              <div><div class="muted">Acil Durdur</div><input type="text" id="hk_panic_stop" value="Ctrl+Shift+Alt+X" /></div>
              <div><div class="muted">OmniBox Öne Al</div><input type="text" id="hk_focus_omnibox" value="Ctrl+Shift+Alt+O" /></div>
            </div>
            <button class="btn btn-cyan" id="btnSaveHotkeys" style="align-self:flex-start;">${uiSvg("apply")} <span>Uygula</span></button>
          </div>
          <div class="card" id="githubUpdaterCard">
            <div class="card-h">
              <span>${uiSvg("download")} GitHub Güncelleme &amp; Değişiklik Logları</span>
              <span class="pill" id="updStatePill">Hazır</span>
            </div>
            <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;">
              <div>
                <div class="muted">GitHub Deposu (kullanici/depo)</div>
                <input type="text" id="updRepo" placeholder="kullaniciadi/OmniBoxStudio" autocomplete="off" />
              </div>
              <div>
                <div class="muted">Güncelleme Kanalı</div>
                <select id="updChannel">
                  <option value="releases">Releases (Sürümler)</option>
                  <option value="branch">Ana Dal (Commits)</option>
                </select>
              </div>
              <div>
                <div class="muted">Dal (Branch)</div>
                <input type="text" id="updBranch" value="main" placeholder="main" />
              </div>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <input type="password" id="updToken" placeholder="GitHub Token (sadece private depo için)" autocomplete="off" style="flex:1;min-width:220px;" />
              <label class="chk"><input type="checkbox" id="updAutoCheck" checked /> Açılışta kontrol et</label>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn" id="btnUpdSave">${uiSvg("save")} <span>Kaydet</span></button>
              <button class="btn btn-cyan" id="btnUpdCheck">${uiSvg("refresh")} <span>Güncellemeleri Kontrol Et</span></button>
              <button class="btn btn-primary" id="btnUpdApply" style="display:none;">${uiSvg("download")} <span>Güncelle</span></button>
              <button class="btn btn-warn" id="btnUpdRollback" style="display:none;">${uiSvg("restore")} <span>Yedekten Geri Al</span></button>
            </div>
            <div id="updInfoBox" class="muted"></div>
            <div id="updLogBox" class="upd-log-list"></div>
          </div>

        </section>

        <section class="tab-sec" id="sec-engines" style="display:none;">
          <div class="card">
            <div class="card-h"><span>Desteklenen Platformlar &amp; Motorlar</span></div>
            <div class="grid-cards" id="engineGrid"></div>
          </div>
          <div class="card">
            <div class="card-h">
              <span>Sistem Tanılama &amp; Hata Raporu</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnDiagRefresh">${uiSvg("refresh")} <span>Yenile</span></button>
                <a class="btn btn-sm btn-cyan" href="/api/diagnostics/download?fmt=md">${uiSvg("download")} <span>.MD İndir</span></a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">${uiSvg("trash")} <span>Temizle</span></button>
              </div>
            </div>
            <div id="diagBody" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
        </section>
      </div>
    </main>

    <section class="workspace" id="workspace">
      <div class="sess-bar">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap;">
          <strong id="sessTitle"></strong>
          <span class="pill cyan" id="sessRtPill"></span>
          <span class="pill" id="sessEngPill"></span>
          <span class="pill warn" id="sessFrozenPill" style="display:none;">Donduruldu</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-cyan" id="btnSecModal">${uiSvg("shield")} <span>Güvenlik</span></button>
          <button class="btn btn-sm" id="btnFreeze">${uiSvg("freeze")} <span>Dondur</span></button>
          <button class="btn btn-sm" id="btnQuickSnap">${uiSvg("save")} <span>Kaydet</span></button>
          <button class="btn btn-sm" id="btnSnapsModal">${uiSvg("snapshots")} <span>Kayıtlar (<span id="snapCnt">0</span>)</span></button>
          <button class="btn btn-sm" id="btnVpad">${uiSvg("vpad")} <span>Kol</span></button>
          <button class="btn btn-sm" id="btnShot">${uiSvg("camera")} <span>Görüntü</span></button>
          <button class="btn btn-sm" id="btnFilesModal">${uiSvg("files")} <span>Dosyalar</span></button>
          <button class="btn btn-sm" id="btnFull">${uiSvg("fullscreen")} <span>Tam Ekran</span></button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">${uiSvg("close")} <span>Kapat</span></button>
        </div>
      </div>
      <div class="rt-bar" id="rtBar" style="display:none;"></div>
      <div class="stage" id="stageWrap">
        <iframe id="playerIframe" style="display:none;" allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write"></iframe>
        <div class="local-stage" id="localStage" style="display:none;">
          <div id="localCrashBox" style="display:none;"></div>
          <div id="localLoopBox" style="display:none;"></div>
          <div class="card" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 16px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="btnRunLocal">${uiSvg("play")} <span>Başlat</span></button>
              <button class="btn btn-danger" id="btnStopLocal">${uiSvg("stop")} <span>Durdur</span></button>
              <button class="btn" id="btnFocusLocal">${uiSvg("open")} <span>Öne Al</span></button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">${uiSvg("library")} <span>Kurulumu Aç (7z)</span></button>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <label class="chk"><input type="checkbox" id="chkIsolateAppData" checked /> AppData İzolasyonu</label>
              <label class="chk"><input type="checkbox" id="chkHangGuard" checked /> Donma Koruması</label>
              <input type="text" id="inpExtraArgs" placeholder="Ek argümanlar..." style="width:180px;padding:6px 10px;" />
            </div>
          </div>
          <div class="stat-grid">
            <div class="stat-card"><div class="muted">Durum</div><div class="mono" id="stStatus">Bekliyor</div></div>
            <div class="stat-card"><div class="muted">CPU</div><div class="mono" id="stCpu">0%</div></div>
            <div class="stat-card"><div class="muted">Bellek</div><div class="mono" id="stMem">0 MB</div></div>
            <div class="stat-card"><div class="muted">PID</div><div class="mono" id="stPid">—</div></div>
            <div class="stat-card"><div class="muted">Süre</div><div class="mono" id="stUp">0s</div></div>
          </div>
          <div class="local-split">
            <div class="preview-wrap"><div class="preview-toolbar"><span class="muted">Canlı Önizleme</span><div class="preview-ctrls"><select id="selStreamFps" title="Önizleme Kare Hızı"><option value="10">10 FPS (Tasarruf)</option><option value="15">15 FPS (Normal)</option><option value="30">30 FPS (Akıcı)</option><option value="60">60 FPS (Oyun)</option></select><select id="selStreamQ" title="Önizleme Kalitesi"><option value="640x360">640×360</option><option value="860x520">860×520</option><option value="1280x720">1280×720</option></select><button class="btn btn-sm mouse-mode-btn is-active" id="btnMouseLeft" title="Sol Tık">Sol</button><button class="btn btn-sm mouse-mode-btn" id="btnMouseRight" title="Sağ Tık">Sağ</button><span class="pill cyan mono" id="streamFpsBadge">— FPS</span></div></div><div class="preview-box"><canvas id="localCanvas" style="display:none;"></canvas><span id="localHint" class="muted">Canlı pencere akışı</span></div></div>
            <pre class="log-pre" id="localLogPre"></pre>
          </div>
        </div>

        <div class="vpad" id="vpadOverlay">
          <div class="vpad-pad">
            <div class="vpad-dpad">
              <div></div><button class="vpad-btn" data-key="ArrowUp">▲</button><div></div>
              <button class="vpad-btn" data-key="ArrowLeft">◀</button><div></div><button class="vpad-btn" data-key="ArrowRight">▶</button>
              <div></div><button class="vpad-btn" data-key="ArrowDown">▼</button><div></div>
            </div>
          </div>
          <div class="vpad-pad" style="align-items:center;">
            <button class="vpad-btn" style="width:auto;padding:0 10px;font-size:11px;" data-key="Shift">SELECT</button>
            <button class="vpad-btn" style="width:auto;padding:0 10px;font-size:11px;" data-key="Enter">START</button>
            <button class="vpad-btn" data-key="z">B</button>
            <button class="vpad-btn" data-key="x">A</button>
          </div>
        </div>
      </div>
    </section>

    <div class="modal-bg" id="modalGeneric">
      <div class="modal">
        <div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">${uiSvg("close")}</button></div>
        <div class="modal-b" id="modalBody"></div>
      </div>
    </div>

    <div class="toast-stack" id="toastStack"></div>
  `;
}

function setTab(tab: MainTab): void {
  document.querySelectorAll<HTMLButtonElement>(".nav-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });

  const mainArea = byId("mainArea")!;
  const ws = byId("workspace")!;

  if (tab === "stage") {
    if (!currentSession) { setTab("url"); return; }
    mainArea.style.display = "none";
    ws.classList.add("open");
    return;
  }

  ws.classList.remove("open");
  mainArea.style.display = "block";
  document.querySelectorAll<HTMLElement>(".tab-sec").forEach((s) => {
    const active = s.id === `sec-${tab}`;
    s.style.display = active ? "flex" : "none";
    s.style.flexDirection = "column";
    s.style.gap = "14px";
  });
  if (tab === "cache") void refreshCache();
  if (tab === "active") void refreshActive();
  if (tab === "security") void refreshSecurityTab();
  if (tab === "engines") void refreshEnginesAndDiag();
}

function renderPresetsAndEngines(): void {
  const row = byId("presetChips");
  if (row) {
    row.innerHTML = `<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>` + PRESETS.map((p) => `
      <button class="chip" data-preset="${esc(p.url)}" data-action="${esc(p.action || "")}">
        ${brandIconHtml(p.slug, 15)}<span>${esc(p.label)}</span>
      </button>`).join("");
    row.querySelectorAll<HTMLButtonElement>(".chip").forEach((b) => {
      b.onclick = () => {
        if (b.dataset.action === "local") {
          setTab("local");
          showToast("Bilgisayardan Aç sekmesine geçildi.", "info");
          return;
        }
        const inp = byId<HTMLInputElement>("inpUrl");
        if (inp && b.dataset.preset) {
          inp.value = b.dataset.preset;
          void runInspect(false);
        }
      };
    });
  }
  const grid = byId("engineGrid");
  if (grid) {
    grid.innerHTML = ENGINE_CARDS.map((e, idx) => `
      <div class="row-item" style="--i:${idx}">
        <div style="display:flex;align-items:center;gap:10px;">
          ${brandIconHtml(e.slug, 22)}
          <div><div style="font-weight:700;">${esc(e.name)}</div><div class="muted">${esc(e.desc)}</div></div>
        </div>
      </div>`).join("");
  }
}

async function runInspect(autoLaunch = false): Promise<void> {
  const url = byId<HTMLInputElement>("inpUrl")?.value.trim() || "";
  if (!url) {
    showToast("Lütfen bir URL veya kısayol girin.", "warn");
    return;
  }
  const btn = byId<HTMLButtonElement>("btnInspect");
  const alertEl = byId("inspectAlert");
  const loaderCard = byId("inspectLoaderCard");
  if (alertEl) alertEl.innerHTML = "";
  if (byId("inspectCard")) byId("inspectCard")!.style.display = "none";
  if (loaderCard) {
    byId("insLoadUrl")!.textContent = url;
    loaderCard.style.display = "flex";
  }

  await withBusy(btn, "Çözümleniyor...", async () => {
    try {
      const apiKey = byId<HTMLInputElement>("itchApiKeyInput")?.value.trim()
        || byId<HTMLInputElement>("itchApiKeyInputSettings")?.value.trim() || "";
      const _ac = new AbortController();
      const _at = window.setTimeout(() => _ac.abort(), 40000);
      try {
        inspectResult = await apiJson<InspectResult>("/api/inspect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, api_key: apiKey }),
          signal: _ac.signal,
        });
      } finally { window.clearTimeout(_at); }
      if (loaderCard) loaderCard.style.display = "none";
      renderInspectCard(inspectResult);
      showToast(`Çözümlendi: ${inspectResult.title}`, "ok");
      if (autoLaunch) {
        if (inspectResult.source_kind === "webapp") {
          await launchWebApp(inspectResult.allows_iframe ? "iframe" : "window");
        } else if (inspectResult.uploads?.length) {
          await launchSelectedUrl();
        }
      }
    } catch (e) {
      if (loaderCard) loaderCard.style.display = "none";
      if (byId("inspectCard")) byId("inspectCard")!.style.display = "none";
      if (alertEl) alertEl.innerHTML = `<div class="alert err">${esc((e as Error).message)}</div>`;
      throw e;
    }
  });
}

function renderInspectCard(d: InspectResult): void {
  byId("inspectCard")!.style.display = "flex";
  const hero = byId("insHeroArea")!;
  const brand = resolveSourceBrand(d.source_kind, d.canonical_url || d.url);
  const overlayOnImg = byId<HTMLInputElement>("chkCoverOverlay")?.checked ?? false;

  const metaBarHtml = `
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(d.title || d.canonical_url)}</div>
        ${d.author ? `<div class="muted" style="margin-top:2px;">${esc(d.author)}</div>` : ""}
      </div>
      <span class="pill cyan" title="${esc(brand.label)}">
        ${brandIconHtml(brand.slug, 15)}
        <span>${esc(brand.label)}</span>
      </span>
    </div>`;

  if (d.cover_url) {
    hero.innerHTML = `
      <div class="inspect-hero ${overlayOnImg ? "glass-overlay" : ""}" style="display:flex;flex-direction:column;gap:${overlayOnImg ? "0" : "12px"};${overlayOnImg ? "" : "border:0;background:transparent;"}">
        <img class="hero-img" src="${esc(d.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${metaBarHtml}
      </div>`;
  } else {
    hero.innerHTML = metaBarHtml;
  }

  byId("insNotice")!.innerHTML = d.notice ? `<div class="alert ${d.requires_manual_upload ? "warn" : "info"}">${esc(d.notice)}</div>` : "";

  const isWeb = d.source_kind === "webapp";
  const webBtns = byId("insWebappBtns")!;
  const upList = byId("insUploadsList")!;
  const launchBar = byId("insLaunchBar")!;

  if (isWeb) {
    webBtns.style.display = "flex";
    byId("btnOpenIframeApp")!.style.display = d.allows_iframe ? "inline-flex" : "none";
    upList.innerHTML = "";
    launchBar.style.display = "none";
    return;
  }

  webBtns.style.display = "none";
  const ups = d.uploads || [];
  if (!ups.length) {
    upList.innerHTML = "";
    launchBar.style.display = "none";
    return;
  }

  const rec = d.recommended_upload_id || ups[0].id;
  upList.innerHTML = ups.map((u, idx) => {
    const sel = u.id === rec;
    const platIcons = (u.platforms || []).map((p) => brandIconHtml(p === "osx" ? "apple" : p === "html" ? "html5" : p, 14)).join("");
    return `
      <label class="upload-row ${sel ? "selected" : ""}" style="--i:${idx}">
        <input type="radio" name="radUp" value="${esc(u.id)}" ${sel ? "checked" : ""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${esc(u.display_name || u.filename)}</span>
            ${u.is_recommended ? '<span class="pill ok">Önerilen</span>' : ""}
            ${platIcons}
          </div>
          <div class="muted">${esc(u.compat_reason || "")} ${u.size_text ? "• " + esc(u.size_text) : ""}</div>
        </div>
      </label>`;
  }).join("");

  upList.querySelectorAll<HTMLLabelElement>(".upload-row").forEach((lbl) => {
    lbl.onclick = () => {
      upList.querySelectorAll(".upload-row").forEach((n) => n.classList.remove("selected"));
      lbl.classList.add("selected");
    };
  });
  launchBar.style.display = "flex";
}

function updateJobSteps(stage: string): void {
  const order = ["resolving", "downloading", "extracting", "inspecting", "starting", "done"];
  const idx = Math.max(0, order.indexOf(stage));
  const map: Array<[string, number]> = [["stStep1", 0], ["stStep2", 1], ["stStep3", 2], ["stStep4", 4]];
  map.forEach(([id, th]) => {
    const el = byId(id);
    if (!el) return;
    el.classList.remove("active", "done");
    if (stage === "cache_hit") {
      el.classList.add(th >= 4 ? "active" : "done");
    } else if (idx > th) {
      el.classList.add("done");
    } else if (idx === th || (th === 2 && idx === 3)) {
      el.classList.add("active");
    }
  });
}

async function launchWebApp(mode: "window" | "iframe"): Promise<void> {
  if (!inspectResult) return;
  lastInspectCover = inspectResult.cover_url || "";
  const sess = await apiJson<SandboxSession>("/api/open-webapp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: inspectResult.canonical_url || inspectResult.url, title: inspectResult.title, mode }),
  });
  openWorkspace(sess);
  showToast(mode === "window" ? "İzole uygulama penceresi hazır." : "Web uygulaması açıldı.", "ok");
}

async function launchSelectedUrl(): Promise<void> {
  if (!inspectResult?.uploads?.length) return;
  lastInspectCover = inspectResult.cover_url || "";
  const checked = document.querySelector<HTMLInputElement>('input[name="radUp"]:checked');
  const up = inspectResult.uploads.find((x) => x.id === checked?.value) || inspectResult.uploads[0];

  const jobCard = byId("jobCard")!;
  jobCard.style.display = "flex";
  byId("jobMsg")!.textContent = "Bağlantı hazırlanıyor...";
  byId("jobPct")!.textContent = "2%";
  byId("jobFill")!.style.width = "2%";
  byId("jobMeta")!.textContent = "";
  updateJobSteps("resolving");

  const apiKey = byId<HTMLInputElement>("itchApiKeyInput")?.value.trim()
    || byId<HTMLInputElement>("itchApiKeyInputSettings")?.value.trim() || "";

  const { job_id } = await apiJson<{ job_id: string }>("/api/launch-async", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: inspectResult.url,
      upload_id: up.id,
      api_key: apiKey,
      direct_url: up.direct_url || "",
      filename: up.filename || "",
      runtime_override: byId<HTMLSelectElement>("selRuntimeOverride")?.value || "auto",
      resolution: byId<HTMLSelectElement>("selResolution")?.value || "1280x720",
      title: inspectResult.title || up.filename,
      bypass_cache: byId<HTMLInputElement>("chkBypassCache")?.checked || false,
    }),
  });

  showToast("İndirme ve hazırlık başlatıldı...", "info");
  if (activeJobEs) activeJobEs.close();
  activeJobEs = new EventSource(`/api/jobs/${job_id}/events`);
  activeJobEs.onerror = () => { activeJobEs?.close(); activeJobEs = null; };
  activeJobEs.onmessage = (ev) => {
    const d = JSON.parse(ev.data) as {
      stage: string;
      message: string;
      percent: number;
      speed_mbps?: number;
      eta_sec?: number;
      downloaded_bytes?: number;
      total_bytes?: number;
      session?: SandboxSession;
      error?: string;
    };
    updateJobSteps(d.stage);
    byId("jobMsg")!.textContent = d.message || "";
    byId("jobPct")!.textContent = `${Number(d.percent || 0).toFixed(1)}%`;
    byId("jobFill")!.style.width = `${d.percent || 0}%`;
    const parts: string[] = [];
    if (d.speed_mbps) parts.push(`${Number(d.speed_mbps).toFixed(2)} MB/s`);
    if (d.eta_sec != null) parts.push(`Kalan: ${Number(d.eta_sec).toFixed(1)}s`);
    if (d.downloaded_bytes) {
      parts.push(`${fmtSize(d.downloaded_bytes)}${d.total_bytes ? " / " + fmtSize(d.total_bytes) : ""}`);
    }
    byId("jobMeta")!.textContent = parts.join("   •   ");

    if (d.stage === "done" && d.session) {
      activeJobEs?.close();
      jobCard.style.display = "none";
      openWorkspace(d.session);
      showToast("Oturum hazır!", "ok");
    } else if (d.stage === "error") {
      activeJobEs?.close();
      const err = d.error || d.message || "Başlatılamadı";
      byId("inspectAlert")!.innerHTML = `<div class="alert err">${esc(err)}</div>`;
      showToast(err, "err");
    }
  };
}

function clearWorkspaceLoops(): void {
  if (localStatsTimer) { clearInterval(localStatsTimer); localStatsTimer = null; }
  if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
  if (localStreamWs) { try { localStreamWs.close(); } catch {} localStreamWs = null; }
  if (audioWs) { try { audioWs.close(); } catch {} audioWs = null; }
  if (audioCtx) { try { void audioCtx.close(); } catch {} audioCtx = null; }
}

function openWorkspace(sess: SandboxSession): void {
  clearWorkspaceLoops();
  currentSession = sess;

  const stagePill = byId("navStagePill")!;
  stagePill.style.display = "inline-flex";
  const coverHint = (inspectResult && inspectResult.cover_url && (inspectResult.title === sess.title || sess.kind === "local-webapp")) ? inspectResult.cover_url : lastInspectCover;
  lastInspectCover = "";
  const shortName = sess.title.length > 20 ? sess.title.slice(0, 20) + "…" : sess.title;
  stagePill.setAttribute("data-tip", sess.title);
  stagePill.innerHTML = `${resolveSessionThumbHtml(sess, coverHint)} <span>${esc(shortName)}</span>`;
  setTab("stage");

  byId("sessTitle")!.textContent = sess.title;
  byId("sessTitle")!.setAttribute("data-tip", sess.title);
  byId("sessRtPill")!.textContent = sess.runtime;
  byId("sessEngPill")!.textContent = sess.engine || sess.kind;
  byId("snapCnt")!.textContent = String(sess.snapshot_count || 0);
  updateFreezeState(!!sess.is_frozen);

  const iframe = byId<HTMLIFrameElement>("playerIframe")!;
  const localStage = byId("localStage")!;
  const rtBar = byId("rtBar")!;
  rtBar.style.display = "none";
  rtBar.innerHTML = "";

  const isLocal = ["local-windows", "local-java", "local-python", "local-webapp"].includes(sess.kind);
  if (isLocal) {
    iframe.style.display = "none";
    iframe.src = "about:blank";
    localStage.style.display = "flex";
    byId("localCrashBox")!.style.display = "none";
    byId("localLoopBox")!.style.display = "none";
    byId("btnUnpackInst")!.style.display = (sess.is_installer && sess.has_7z) ? "inline-flex" : "none";
    startLocalLoops();
  } else {
    localStage.style.display = "none";
    iframe.style.display = "block";
    if (sess.kind === "container") {
      rtBar.style.display = "flex";
      rtBar.innerHTML = `<button class="btn btn-sm btn-cyan" id="btnAudioWs">Sesi Aç</button>`;
      byId("btnAudioWs")!.onclick = () => toggleAudioWs(sess);
    } else if (sess.runtime === "web-html" && sess.coop_url && sess.coop_url !== sess.embed_url) {
      rtBar.style.display = "flex";
      rtBar.innerHTML = `<label class="chk"><input type="checkbox" id="chkCoop" ${sess.auto_coop ? "checked" : ""} /> COOP / SharedArrayBuffer İzolasyonu</label>`;
      byId<HTMLInputElement>("chkCoop")!.onchange = (e) => {
        iframe.src = (e.target as HTMLInputElement).checked ? (sess.coop_url || "") : (sess.embed_url || "");
      };
    }
    iframe.src = sess.kind === "container" ? (sess.vnc_url || "") : (sess.embed_url || "");
  }

  heartbeatTimer = window.setInterval(() => {
    if (!currentSession) return;
    fetch(`/api/session/${currentSession.session_id}/heartbeat`, { method: "POST" }).catch(() => {});
  }, 3000);
}

function exitStageFullscreen(): void {
  if (!document.body.classList.contains("is-stage-fullscreen")) return;
  document.body.classList.remove("is-stage-fullscreen");
  const btn = byId("btnFull");
  if (btn) {
    btn.innerHTML = `${uiSvg("fullscreen")} <span>Tam Ekran</span>`;
    btn.classList.remove("is-active");
  }
}

function toggleStageFullscreen(): void {
  const entering = !document.body.classList.contains("is-stage-fullscreen");
  document.body.classList.toggle("is-stage-fullscreen", entering);
  const btn = byId("btnFull");
  if (btn) {
    btn.innerHTML = entering ? `${uiSvg("fullscreen")} <span>Normal</span>` : `${uiSvg("fullscreen")} <span>Tam Ekran</span>`;
    btn.classList.toggle("is-active", entering);
  }
}

function closeWorkspaceUI(): void {
  exitStageFullscreen();
  clearWorkspaceLoops();
  const sid = currentSession?.session_id;
  currentSession = null;
  byId("workspace")!.classList.remove("open");
  byId("navStagePill")!.style.display = "none";
  setTab("url");
  if (sid) fetch(`/api/session/${sid}`, { method: "DELETE" }).catch(() => {});
  showToast("Oturum kapatıldı.", "info");
}

function updateFreezeState(frozen: boolean): void {
  if (currentSession) currentSession.is_frozen = frozen;
  byId("sessFrozenPill")!.style.display = frozen ? "inline-flex" : "none";
  const btn = byId<HTMLButtonElement>("btnFreeze");
  if (btn && !btn.disabled) {
    btn.innerHTML = frozen ? `${uiSvg("play")} <span>Devam Et</span>` : `${uiSvg("freeze")} <span>Dondur</span>`;
    btn.classList.toggle("btn-warn", frozen);
  }
}

function startLocalLoops(): void {
  if (!currentSession) return;
  const sid = currentSession.session_id;
  localStatsTimer = window.setInterval(async () => {
    if (!currentSession || document.hidden) return;
    try {
      const s = await apiJson<LocalStats>(`/api/session/${sid}/stats`);
      byId("stStatus")!.textContent = s.running ? (s.frozen ? "Donduruldu" : "Çalışıyor") : (s.crashed ? "Çöktü" : "Kapalı");
      byId("stCpu")!.textContent = `${s.cpu_percent ?? 0}%`;
      byId("stMem")!.textContent = `${s.memory_mb ?? 0} MB`;
      byId("stPid")!.textContent = s.pids?.length ? `${s.pids[0]}` : "—";
      byId("stUp")!.textContent = `${s.uptime_sec ?? 0}s`;
      updateFreezeState(!!s.frozen);
      if (s.log_tail) {
        const pre = byId("localLogPre")!;
        if (pre.textContent !== s.log_tail) {
          pre.textContent = s.log_tail;
          pre.scrollTop = pre.scrollHeight;
        }
      }
      const lb = byId("localLoopBox")!;
      if (s.detected_urls?.length) {
        lb.style.display = "block";
        lb.innerHTML = `<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu Algılandı: <code>${esc(s.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">${uiSvg("window")} <span>Önizle</span></button>
        </div>`;
        byId("btnLoopOpen")!.onclick = () => {
          void apiJson("/api/open-loopback-webapp", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: s.detected_urls![0] }),
          });
        };
      }
      const cb = byId("localCrashBox")!;
      if (s.crashed) {
        cb.style.display = "block";
        cb.innerHTML = `<div class="alert err">
          <strong>Çökme Kodu: ${esc(s.crash_code)}</strong> — ${esc(s.crash_diagnosis || "")}
          ${s.suggest_compat ? `<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>` : ""}
        </div>`;
        const b = byId("btnCompatRun");
        if (b) b.onclick = () => { byId<HTMLInputElement>("chkIsolateAppData")!.checked = false; void runLocalProcess(); };
      }
    } catch {}
  }, 600);

  const canvas = byId<HTMLCanvasElement>("localCanvas")!;
  const hint = byId("localHint")!;
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const savedFps = localStorage.getItem("omnibox_stream_fps") || "15";
  const savedQ = localStorage.getItem("omnibox_stream_q") || "860x520";
  const fpsEl = byId<HTMLSelectElement>("selStreamFps");
  const qEl = byId<HTMLSelectElement>("selStreamQ");
  if (fpsEl) fpsEl.value = savedFps;
  if (qEl) qEl.value = savedQ;
  const sendStreamCfg = () => {
    const f = Number(byId<HTMLSelectElement>("selStreamFps")?.value || 15);
    const q = byId<HTMLSelectElement>("selStreamQ")?.value || "860x520";
    const [mw, mh] = q.split("x").map(Number);
    try { localStorage.setItem("omnibox_stream_fps", String(f)); localStorage.setItem("omnibox_stream_q", q); } catch {}
    if (localStreamWs && localStreamWs.readyState === WebSocket.OPEN) {
      localStreamWs.send(JSON.stringify({ type: "config", fps: f, max_w: mw || 860, max_h: mh || 520 }));
    }
    showToast(`Önizleme: ${f} FPS • ${q}`, "info");
  };
  if (fpsEl) fpsEl.onchange = sendStreamCfg;
  if (qEl) qEl.onchange = sendStreamCfg;
  const [initW, initH] = savedQ.split("x");
  localStreamWs = new WebSocket(`${proto}//${location.host}/ws/window-stream/${sid}?fps=${encodeURIComponent(savedFps)}&max_w=${encodeURIComponent(initW || "860")}&max_h=${encodeURIComponent(initH || "520")}`);
  let _streamFrames = 0;
  let _streamFpsT = performance.now();
  localStreamWs.binaryType = "arraybuffer";
  let busy = false;
  let mouseBtnMode: "left" | "right" = "left";
  const bML = byId("btnMouseLeft");
  const bMR = byId("btnMouseRight");
  if (bML && bMR) {
    bML.onclick = () => { mouseBtnMode = "left"; bML.classList.add("is-active"); bMR.classList.remove("is-active"); };
    bMR.onclick = () => { mouseBtnMode = "right"; bMR.classList.add("is-active"); bML.classList.remove("is-active"); };
  }
  const sendMouse = (action: string, ev: MouseEvent | PointerEvent | WheelEvent, btn: "left" | "right" = mouseBtnMode, deltaY = 0) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const rx = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    const ry = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
    fetch(`/api/session/${sid}/input`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "mouse", action, button: btn, rel_x: rx, rel_y: ry, delta_y: deltaY }),
    }).catch(() => {});
  };
  let _mDown = false;
  let _lastMoveT = 0;
  let _swipeStart: { x: number; y: number; t: number } | null = null;
  canvas.oncontextmenu = (ev) => { ev.preventDefault(); sendMouse("right_click", ev, "right"); };
  canvas.onpointerdown = (ev) => {
    ev.preventDefault();
    try { canvas.setPointerCapture(ev.pointerId); } catch {}
    _mDown = true;
    const b: "left" | "right" = ev.button === 2 ? "right" : mouseBtnMode;
    const r = canvas.getBoundingClientRect();
    _swipeStart = { x: (ev.clientX - r.left) / Math.max(1, r.width), y: (ev.clientY - r.top) / Math.max(1, r.height), t: performance.now() };
    sendMouse("down", ev, b);
  };
  canvas.onpointermove = (ev) => {
    const nowT = performance.now();
    if (nowT - _lastMoveT < 33) return;
    _lastMoveT = nowT;
    if (_mDown || ev.pointerType === "mouse") sendMouse("move", ev, _mDown ? mouseBtnMode : "left");
  };
  canvas.onpointerup = (ev) => {
    if (!_mDown) return;
    _mDown = false;
    const b: "left" | "right" = ev.button === 2 ? "right" : mouseBtnMode;
    try { canvas.releasePointerCapture(ev.pointerId); } catch {}
    sendMouse("up", ev, b);
    _swipeStart = null;
  };
  canvas.onpointercancel = (ev) => {
    if (!_mDown) return;
    _mDown = false;
    sendMouse("up", ev, mouseBtnMode);
    _swipeStart = null;
  };
  canvas.onwheel = (ev) => {
    ev.preventDefault();
    sendMouse("wheel", ev, "left", ev.deltaY);
  };
  localStreamWs.onmessage = async (ev) => {
    if (busy || document.hidden || !(ev.data instanceof ArrayBuffer)) return;
    busy = true;
    try {
      const ds = new DecompressionStream("deflate");
      const decomp = await new Response(new Blob([ev.data]).stream().pipeThrough(ds)).blob();
      const bmp = await createImageBitmap(new Blob([decomp], { type: "image/bmp" }));
      if (canvas.width !== bmp.width || canvas.height !== bmp.height) {
        canvas.width = bmp.width; canvas.height = bmp.height;
      }
      canvas.getContext("2d")?.drawImage(bmp, 0, 0);
      bmp.close();
      canvas.style.display = "block";
      hint.style.display = "none";
      _streamFrames++;
      const _fpsNow = performance.now();
      if (_fpsNow - _streamFpsT >= 1000) {
        const _badge = byId("streamFpsBadge");
        if (_badge) _badge.textContent = `${((_streamFrames * 1000) / (_fpsNow - _streamFpsT)).toFixed(1)} FPS`;
        _streamFrames = 0;
        _streamFpsT = _fpsNow;
      }
    } catch {} finally { busy = false; }
  };
}

function toggleAudioWs(sess: SandboxSession): void {
  const btn = byId("btnAudioWs");
  if (audioWs) {
    try { audioWs.close(); } catch {}
    audioWs = null;
    if (btn) btn.textContent = "Sesi Aç";
    showToast("Ses kapatıldı.", "info");
    return;
  }
  audioCtx = new AudioContext({ sampleRate: 44100 });
  let nextT = audioCtx.currentTime + 0.05;
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  audioWs = new WebSocket(`${proto}//${location.host}${sess.audio_ws_path}`);
  audioWs.binaryType = "arraybuffer";
  audioWs.onmessage = (ev) => {
    if (!audioCtx || !(ev.data instanceof ArrayBuffer)) return;
    const i16 = new Int16Array(ev.data);
    const frames = Math.floor(i16.length / 2);
    if (!frames) return;
    const buf = audioCtx.createBuffer(2, frames, 44100);
    const l = buf.getChannelData(0), r = buf.getChannelData(1);
    for (let i = 0; i < frames; i++) { l[i] = i16[i * 2] / 32768; r[i] = i16[i * 2 + 1] / 32768; }
    const src = audioCtx.createBufferSource();
    src.buffer = buf; src.connect(audioCtx.destination);
    if (nextT < audioCtx.currentTime) nextT = audioCtx.currentTime + 0.02;
    src.start(nextT); nextT += buf.duration;
  };
  if (btn) btn.textContent = "Sesi Kapat";
  showToast("Ses akışı açıldı.", "ok");
}

async function runLocalProcess(): Promise<void> {
  if (!currentSession) return;
  const res = await apiJson<{ pid: number }>(`/api/session/${currentSession.session_id}/run-local`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      extra_args: byId<HTMLInputElement>("inpExtraArgs")?.value || "",
      isolate_appdata: byId<HTMLInputElement>("chkIsolateAppData")?.checked ?? true,
      hang_guard: byId<HTMLInputElement>("chkHangGuard")?.checked ?? true,
    }),
  });
  showToast(`Uygulama başlatıldı (PID: ${res.pid}).`, "ok");
}

function openModal(title: string, html: string): void {
  byId("modalTitle")!.textContent = title;
  byId("modalBody")!.innerHTML = html;
  byId("modalGeneric")!.classList.add("open");
}

async function refreshCache(): Promise<void> {
  const d = await apiJson<{ items: CacheItem[]; total_bytes: number }>("/api/cache");
  byId("cacheTotal")!.textContent = `(${d.items.length} • ${fmtSize(d.total_bytes) || "0 KB"})`;
  const box = byId("cacheList")!;
  box.innerHTML = d.items.length ? d.items.map((it) => `
    <div class="row-item">
      <div><strong>${esc(it.title)}</strong><div class="muted">${esc(it.engine || it.runtime)} • ${fmtSize(it.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${esc(it.cache_key)}">${uiSvg("play")} <span>Aç</span></button>
        <button class="btn btn-sm btn-danger" data-del="${esc(it.cache_key)}">${uiSvg("trash")}</button>
      </div>
    </div>`).join("") : `<div class="muted">Önbellek boş.</div>`;
  box.querySelectorAll<HTMLButtonElement>("[data-launch]").forEach((b) => {
    b.onclick = () => void withBusy(b, "Açılıyor...", async () => {
      const s = await apiJson<SandboxSession>(`/api/cache/launch/${encodeURIComponent(b.dataset.launch!)}`, { method: "POST" });
      openWorkspace(s);
      showToast("Önbellekten açıldı!", "ok");
    });
  });
  box.querySelectorAll<HTMLButtonElement>("[data-del]").forEach((b) => {
    b.onclick = () => void withBusy(b, "...", async () => {
      await apiJson(`/api/cache/${encodeURIComponent(b.dataset.del!)}`, { method: "DELETE" });
      showToast("Önbellek kaydı silindi.", "info");
      await refreshCache();
    });
  });
}

async function refreshActive(): Promise<void> {
  const d = await apiJson<{ sessions: ActiveSessionItem[] }>("/api/sessions/active");
  const box = byId("activeList")!;
  box.innerHTML = d.sessions.length ? d.sessions.map((s) => `
    <div class="row-item">
      <div><strong>${esc(s.title)}</strong> <span class="pill ${s.running ? "ok" : ""}">${s.running ? '<span class="live-dot"></span> Aktif' : "Hazır"}</span>
        <div class="muted">${esc(s.runtime)} • CPU ${s.cpu_percent}% • ${s.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${esc(s.session_id)}">${uiSvg("close")}</button>
    </div>`).join("") : `<div class="muted">Aktif oturum yok.</div>`;
  box.querySelectorAll<HTMLButtonElement>("[data-kill]").forEach((b) => {
    b.onclick = () => void withBusy(b, "...", async () => {
      await apiJson(`/api/session/${encodeURIComponent(b.dataset.kill!)}`, { method: "DELETE" });
      showToast("Oturum sonlandırıldı.", "info");
      await refreshActive();
    });
  });
}

async function refreshSecurityTab(): Promise<void> {
  const h = await apiJson<{ items: SecurityReport[] }>("/api/security/history");
  byId("secHistList")!.innerHTML = h.items.slice(0, 15).map((it) => `
    <div class="row-item">
      <div><strong>${esc(it.filename)}</strong> <span class="pill ${it.verdict === "threat" ? "err" : it.verdict === "caution" ? "warn" : "ok"}">${esc(it.verdict.toUpperCase())}</span>
        <div class="muted mono">${esc(it.sha256.slice(0, 24))}...</div></div>
      ${it.gui_url ? `<a class="btn btn-sm btn-cyan" href="${esc(it.gui_url)}" target="_blank">${uiSvg("open")} <span>VT</span></a>` : ""}
    </div>`).join("") || `<div class="muted">Henüz tarama geçmişi yok.</div>`;
}

async function refreshEnginesAndDiag(): Promise<void> {
  const [diag, caps] = await Promise.all([
    apiJson<DiagnosticsReport>("/api/diagnostics/report"),
    apiJson<SystemCapabilities>("/api/system/capabilities"),
  ]);
  byId("diagBadge")!.textContent = String(diag.events.length);
  byId("diagBody")!.innerHTML = `
    <div class="alert info">ADB: ${caps.adb ? "Var" : "Yok"} • Emulator: ${caps.emulator ? "Var" : "Yok"} • Sistem İmajı: ${(caps.system_images || []).length} • Docker: ${caps.docker_available ? "Aktif" : "Yok"}</div>
    ${diag.gaps.map((g) => `<div class="alert warn"><strong>${esc(g.area)}</strong>: ${esc(g.impact)}</div>`).join("")}
    ${diag.events.slice(0, 10).map((e) => `<div class="row-item"><span>[${esc(e.severity)}] ${esc(e.title)}</span><span class="pill">${e.count}x</span></div>`).join("") || '<div class="muted">Kayıtlı hata yok.</div>'}
  `;
}

/* --- BİLEŞEN VE KURULUM SİHİRBAZI --- */
async function openInstallerWizard(force = false): Promise<void> {
  const hasSeen = localStorage.getItem("omnibox_wizard_seen");
  if (!force && hasSeen === "true") return;

  const st = await apiJson<Record<string, boolean>>("/api/installer/status").catch(() => ({} as Record<string, boolean>));

  openModal("OmniBox Studio — Ön Kurulum & Bileşen Sihirbazı", `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="muted">
        OmniBox Studio'nun tüm oyun ve uygulamaları tam hızda ve donanım hızlandırmalı açabilmesi için aşağıdaki motorları seçip otomatik kurabilirsiniz. Yönetici izni gerekirse Windows onay penceresi çıkar.
      </div>

      <div class="preset-grid">
        <label class="preset-card ${st.android ? '' : 'selected'}">
          <input type="checkbox" name="setupComp" value="android" ${st.android ? '' : 'checked'} />
          <div class="preset-info">
            <div class="preset-name">${brandIconHtml("android", 15)} Android VM &amp; Emulator ${st.android ? '<span class="pill ok">Kurulu</span>' : ''}</div>
            <div class="preset-desc">Gerçek Android 13 QEMU çekirdeği, Google imajı ve ADB araçları. (APK/XAPK desteği)</div>
          </div>
        </label>

        <label class="preset-card ${st.aehd ? '' : 'selected'}">
          <input type="checkbox" name="setupComp" value="aehd" ${st.aehd ? '' : 'checked'} />
          <div class="preset-info">
            <div class="preset-name">${uiSvg("activity")} AEHD Hızlandırıcı Sürücü <span class="admin-badge">UAC İzni</span> ${st.aehd ? '<span class="pill ok">Aktif</span>' : ''}</div>
            <div class="preset-desc">Intel &amp; AMD işlemcilerde emülatörü donanım hızında 60 FPS çalıştıran çekirdek sürücüsü.</div>
          </div>
        </label>

        <label class="preset-card ${st.sevenzip ? '' : 'selected'}">
          <input type="checkbox" name="setupComp" value="sevenzip" ${st.sevenzip ? '' : 'checked'} />
          <div class="preset-info">
            <div class="preset-name">${uiSvg("library")} 7-Zip &amp; Evrensel Arşivleyici ${st.sevenzip ? '<span class="pill ok">Kurulu</span>' : ''}</div>
            <div class="preset-desc">Tüm RAR, 7Z, TAR ve Inno/NSIS kurulum paketlerini saniyeler içinde açar.</div>
          </div>
        </label>

        <label class="preset-card ${st.java ? '' : 'selected'}">
          <input type="checkbox" name="setupComp" value="java" ${st.java ? '' : 'checked'} />
          <div class="preset-info">
            <div class="preset-name">${brandIconHtml("java", 15)} Java JRE (Temurin 17) <span class="admin-badge">Winget</span> ${st.java ? '<span class="pill ok">Kurulu</span>' : ''}</div>
            <div class="preset-desc">Masaüstü .jar oyunlarını ve Minecraft/Mindustry gibi oyunları doğrudan donanımda açar.</div>
          </div>
        </label>
      </div>

      <div class="loader-stage" id="wizProgBox" style="display:none;padding:12px;">
        <div class="tess-loader-box">${loadAnimHtml(56)}</div>
        <div class="loader-info">
          <div class="loader-top">
            <span class="loader-title" id="wizMsg">Hazırlanıyor...</span>
            <span class="loader-pct" id="wizPct">0%</span>
          </div>
          <div class="prog-track"><div class="prog-fill" id="wizFill"></div></div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px;">
        <label class="chk"><input type="checkbox" id="chkDontShowWizard" checked /> Bir daha otomatik gösterme</label>
        <div style="display:flex;gap:8px;">
          <button class="btn" id="btnSkipWizard">Şimdilik Atla</button>
          <button class="btn btn-primary" id="btnStartWizardSetup">${uiSvg("play")} Seçilenleri Otomatik Kur</button>
        </div>
      </div>
    </div>
  `);

  const btnSkip = byId("btnSkipWizard");
  if (btnSkip) {
    btnSkip.onclick = () => {
      const chk = byId<HTMLInputElement>("chkDontShowWizard");
      if (chk?.checked) {
        localStorage.setItem("omnibox_wizard_seen", "true");
      }
      byId("modalGeneric")?.classList.remove("open");
    };
  }

  const btnStart = byId<HTMLButtonElement>("btnStartWizardSetup");
  if (btnStart) {
    btnStart.onclick = async () => {
      const selected = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="setupComp"]:checked')).map((el) => el.value);
      if (!selected.length) {
        showToast("Lütfen kurulacak en az bir bileşen seçin.", "warn");
        return;
      }
      const chk = byId<HTMLInputElement>("chkDontShowWizard");
      if (chk?.checked) {
        localStorage.setItem("omnibox_wizard_seen", "true");
      }

      const pBox = byId("wizProgBox")!;
      const pMsg = byId("wizMsg")!;
      const pPct = byId("wizPct")!;
      const pFill = byId("wizFill")!;

      btnStart.disabled = true;
      pBox.style.display = "flex";
      pMsg.textContent = "Kurulum başlatılıyor...";

      try {
        const res = await apiJson<{ job_id: string }>("/api/installer/install", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ components: selected }),
        });

        const es = new EventSource(`/api/jobs/${res.job_id}/events`);
        es.onmessage = (ev) => {
          const d = JSON.parse(ev.data);
          pMsg.textContent = d.message || "";
          pPct.textContent = `${Number(d.percent || 0).toFixed(1)}%`;
          pFill.style.width = `${d.percent || 0}%`;

          if (d.stage === "done") {
            es.close();
            showToast("Tüm bileşenler başarıyla kuruldu!", "ok");
            setTimeout(() => { byId("modalGeneric")?.classList.remove("open"); }, 600);
          } else if (d.stage === "error") {
            es.close();
            btnStart.disabled = false;
            showToast(d.error || "Kurulum hatası.", "err");
          }
        };
        es.onerror = () => { es.close(); btnStart.disabled = false; };
      } catch (e) {
        btnStart.disabled = false;
        showToast((e as Error).message, "err");
      }
    };
  }
}

function wireEvents(): void {
  document.querySelectorAll<HTMLButtonElement>(".nav-pill").forEach((b) => {
    b.onclick = () => setTab((b.dataset.tab as MainTab) || "url");
  });

  const btnOpenWiz = byId("btnOpenWizard");
  if (btnOpenWiz) {
    btnOpenWiz.onclick = () => void openInstallerWizard(true);
  }

  const chkCov = byId<HTMLInputElement>("chkCoverOverlay");
  if (chkCov) {
    chkCov.onchange = (e) => {
      const val = (e.target as HTMLInputElement).checked;
      fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ui_prefs: { controls: { chkCoverOverlay: val } } }),
      }).catch(() => {});
      if (inspectResult) renderInspectCard(inspectResult);
      showToast(val ? "Önizleme görsel üstü cam adacığa alındı." : "Önizleme görsel altına alındı.", "info");
    };
  }

  byId("btnInspect")!.onclick = () => void runInspect(false);
  byId("inpUrl")!.onkeydown = (e) => { if (e.key === "Enter") void runInspect(false); };
  byId("btnOpenWinApp")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnOpenWinApp"), "Açılıyor...", () => launchWebApp("window"));
  byId("btnOpenIframeApp")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnOpenIframeApp"), "Açılıyor...", () => launchWebApp("iframe"));
  byId("btnLaunchUrl")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnLaunchUrl"), "Başlatılıyor...", () => launchSelectedUrl());

  byId("btnLiveLog")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnLiveLog"), "Log...", async () => {
    const d = await apiJson<{ open: boolean }>("/api/console-log/toggle", { method: "POST" });
    byId("btnLiveLog")!.classList.toggle("is-active", d.open);
    showToast(d.open ? "Canlı log penceresi açıldı." : "Canlı log penceresi gizlendi.", "info");
  });
  byId("btnDiagQuick")!.onclick = () => {
    setTab("engines");
    showToast("Tanılama ve motor listesi açıldı.", "info");
  };
  byId("modalClose")!.onclick = () => byId("modalGeneric")!.classList.remove("open");

  byId("btnPickFile")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnPickFile"), "Bekleniyor...", async () => {
    const d = await apiJson<{ path: string }>("/api/browse-local", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "file" }) });
    if (d.path) {
      byId<HTMLInputElement>("inpLocalPath")!.value = d.path;
      showToast("Dosya seçildi.", "info");
    }
  });
  byId("btnPickFolder")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnPickFolder"), "Bekleniyor...", async () => {
    const d = await apiJson<{ path: string }>("/api/browse-local", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "folder" }) });
    if (d.path) {
      byId<HTMLInputElement>("inpLocalPath")!.value = d.path;
      showToast("Klasör seçildi.", "info");
    }
  });
  byId("btnOpenLocal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnOpenLocal"), "Açılıyor...", async () => {
    const path = byId<HTMLInputElement>("inpLocalPath")!.value.trim();
    if (!path) { showToast("Önce dosya veya klasör seçin.", "warn"); return; }
    const sess = await apiJson<SandboxSession>("/api/open-local-path", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, runtime_override: byId<HTMLSelectElement>("selRuntimeOverride")!.value, resolution: byId<HTMLSelectElement>("selResolution")!.value }),
    });
    openWorkspace(sess);
    showToast(`Açıldı: ${sess.title}`, "ok");
  });

  const dz = byId("dropZone")!;
  const uploadSingle = async (f: File) => {
    showToast(`Yükleniyor: ${f.name}...`, "info");
    const fd = new FormData();
    fd.append("file", f);
    fd.append("runtime_override", byId<HTMLSelectElement>("selRuntimeOverride")!.value);
    fd.append("resolution", byId<HTMLSelectElement>("selResolution")!.value);
    const sess = await apiJson<SandboxSession>("/api/upload", { method: "POST", body: fd });
    openWorkspace(sess);
    showToast(`Hazır: ${sess.title}`, "ok");
  };
  dz.onclick = () => byId<HTMLInputElement>("fileUpIn")!.click();
    byId<HTMLInputElement>("fileUpIn")!.onchange = (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (f) void uploadSingle(f).catch((err) => showToast((err as Error).message, "err"));
  };
  byId<HTMLInputElement>("folderUpIn")!.onchange = async (e) => {
    const fl = (e.target as HTMLInputElement).files;
    if (!fl?.length) return;
    await withBusy(byId<HTMLButtonElement>("btnUploadFolder"), "Yükleniyor...", async () => {
      const fd = new FormData();
      for (const f of Array.from(fl)) { fd.append("files", f); fd.append("rel_paths", f.webkitRelativePath || f.name); }
      fd.append("runtime_override", byId<HTMLSelectElement>("selRuntimeOverride")!.value);
      fd.append("resolution", byId<HTMLSelectElement>("selResolution")!.value);
      const sess = await apiJson<SandboxSession>("/api/upload-multi", { method: "POST", body: fd });
      openWorkspace(sess);
      showToast("Klasör yüklendi ve açıldı.", "ok");
    });
  };
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("dragover"); };
  dz.ondragleave = () => dz.classList.remove("dragover");
  dz.ondrop = async (e) => {
    e.preventDefault(); dz.classList.remove("dragover");
    try {
      const items = e.dataTransfer?.items;
      const first = items?.[0] as unknown as { webkitGetAsEntry?: () => WebkitEntry | null } | undefined;
      const entry = first?.webkitGetAsEntry?.();
      if (entry?.isDirectory && items) {
        showToast("Klasör yükleniyor...", "info");
        const files: Array<{ file: File; rel: string }> = [];
        const walk = async (en: WebkitEntry, pref = ""): Promise<void> => {
          if (en.isFile && en.file) {
            const f = await new Promise<File>((res) => en.file!(res));
            files.push({ file: f, rel: pref + f.name });
          } else if (en.isDirectory && en.createReader) {
            const reader = en.createReader();
            while (true) {
              const batch = await new Promise<WebkitEntry[]>((res) => reader.readEntries(res));
              if (!batch.length) break;
              for (const sub of batch) await walk(sub, `${pref}${en.name}/`);
            }
          }
        };
        for (let i = 0; i < items.length; i++) {
          const it = items[i] as unknown as { webkitGetAsEntry?: () => WebkitEntry | null };
          const en = it.webkitGetAsEntry?.();
          if (en) await walk(en);
        }
        const fd = new FormData();
        files.forEach((x) => { fd.append("files", x.file); fd.append("rel_paths", x.rel); });
        fd.append("runtime_override", byId<HTMLSelectElement>("selRuntimeOverride")!.value);
        fd.append("resolution", byId<HTMLSelectElement>("selResolution")!.value);
        openWorkspace(await apiJson<SandboxSession>("/api/upload-multi", { method: "POST", body: fd }));
        showToast("Klasör hazır!", "ok");
        return;
      }
      const f = e.dataTransfer?.files?.[0];
      if (f) await uploadSingle(f);
    } catch (err) {
      showToast((err as Error).message, "err");
    }
  };

  byId("btnRefreshCache")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnRefreshCache"), "...", async () => { await refreshCache(); showToast("Kütüphane güncellendi.", "info"); });
  byId("btnClearCache")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnClearCache"), "Siliniyor...", async () => {
    const r = await apiJson<{ removed: number }>("/api/cache", { method: "DELETE" });
    await refreshCache();
    showToast(`Önbellek temizlendi (${r.removed} öğe).`, "ok");
  });
  byId("btnRefreshActive")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnRefreshActive"), "...", async () => { await refreshActive(); showToast("Liste yenilendi.", "info"); });
  byId("btnStopAll")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnStopAll"), "Durduruluyor...", async () => {
    const r = await apiJson<{ stopped: number }>("/api/sessions/stop-all", { method: "POST" });
    await refreshActive();
    showToast(`${r.stopped} aktif oturum durduruldu.`, "warn");
  });
  byId("btnCheckLimits")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnCheckLimits"), "Kontrol...", async () => {
    const d = await apiJson<{ limits: { virustotal?: { local_minute_used?: number } } }>("/api/security/limits");
    const txt = `VirusTotal Dakikalık: ${d.limits?.virustotal?.local_minute_used ?? 0}/4`;
    byId("secLimitsBox")!.textContent = txt;
    showToast(txt, "info");
  });
  byId("btnSaveKeys")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnSaveKeys"), "Kaydediliyor...", async () => {
    const itchVal = byId<HTMLInputElement>("itchApiKeyInputSettings")!.value.trim() || byId<HTMLInputElement>("itchApiKeyInput")!.value.trim() || null;
    const st = await apiJson<SecretStatus>("/api/security/keys", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vt_api_key: byId<HTMLInputElement>("vtApiKeyInput")!.value.trim() || null,
        mb_api_key: byId<HTMLInputElement>("mbApiKeyInput")!.value.trim() || null,
        itch_api_key: itchVal,
      }),
    });
    byId("vaultPill")!.textContent = `${[st.has_vt_key, st.has_mb_key, st.has_itch_key].filter(Boolean).length} Anahtar`;
    showToast("API anahtarları kaydedildi.", "ok");
  });
  byId("btnClearKeys")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnClearKeys"), "Siliniyor...", async () => {
    await apiJson("/api/security/keys", { method: "DELETE" });
    byId("vaultPill")!.textContent = "0 Anahtar";
    showToast("Anahtarlar temizlendi.", "warn");
  });
  byId("btnSaveHotkeys")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnSaveHotkeys"), "Uygulanıyor...", async () => {
    const keys = ["freeze", "snapshot", "fullscreen", "vpad", "livelog", "panic_stop", "focus_omnibox"];
    const bindings: Record<string, string> = {};
    keys.forEach((k) => { bindings[k] = byId<HTMLInputElement>(`hk_${k}`)?.value.trim() || ""; });
    const res = await apiJson<{ registered: string[] }>("/api/hotkeys/register", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: byId<HTMLInputElement>("chkHotkeysEnabled")!.checked, bindings }),
    });
    showToast(`Global kısayollar aktif (${res.registered.length} adet).`, "ok");
  });
  byId("btnDiagRefresh")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnDiagRefresh"), "...", async () => { await refreshEnginesAndDiag(); showToast("Tanılama yenilendi.", "info"); });
  byId("btnDiagClear")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnDiagClear"), "...", async () => {
    await apiJson("/api/diagnostics", { method: "DELETE" });
    await refreshEnginesAndDiag();
    showToast("Tanılama kayıtları temizlendi.", "ok");
  });

  byId("btnRunLocal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnRunLocal"), "Başlatılıyor...", runLocalProcess);
  byId("btnStopLocal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnStopLocal"), "Durduruluyor...", async () => {
    if (!currentSession) return;
    await apiJson(`/api/session/${currentSession.session_id}/stop-local`, { method: "POST" });
    showToast("Süreç durduruldu.", "warn");
  });
  byId("btnFocusLocal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnFocusLocal"), "...", async () => {
    if (!currentSession) return;
    const r = await apiJson<{ focused: boolean }>(`/api/session/${currentSession.session_id}/focus`, { method: "POST" });
    showToast(r.focused ? "Pencere öne getirildi." : "Açık pencere bulunamadı.", r.focused ? "info" : "warn");
  });
  byId("btnUnpackInst")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnUnpackInst"), "Çıkarılıyor...", async () => {
    if (!currentSession) return;
    openWorkspace(await apiJson<SandboxSession>(`/api/session/${currentSession.session_id}/unpack-installer`, { method: "POST" }));
    showToast("Kurulum paketi çıkarıldı.", "ok");
  });
  byId("btnCloseSess")!.onclick = () => closeWorkspaceUI();
  byId("btnFull")!.onclick = () => toggleStageFullscreen();
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("is-stage-fullscreen")) {
      exitStageFullscreen();
    }
  });
  byId("btnVpad")!.onclick = () => {
    const open = byId("vpadOverlay")!.classList.toggle("open");
    byId("btnVpad")!.classList.toggle("is-active", open);
    showToast(open ? "Sanal kol açıldı." : "Sanal kol gizlendi.", "info");
  };
  byId("btnShot")!.onclick = () => {
    if (!currentSession) return;
    if (currentSession.kind === "browser") byId<HTMLIFrameElement>("playerIframe")!.contentWindow?.postMessage({ type: "screenshot" }, "*");
    else window.open(`/api/session/${currentSession.session_id}/screenshot`, "_blank");
    showToast("Ekran görüntüsü alındı.", "ok");
  };
  byId("btnFreeze")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnFreeze"), "İşleniyor...", async () => {
    if (!currentSession) return;
    const sid = currentSession.session_id;
    const iframe = byId<HTMLIFrameElement>("playerIframe")!;
    if (currentSession.is_frozen) {
      await apiJson(`/api/session/${sid}/unfreeze`, { method: "POST" });
      updateFreezeState(false);
      iframe.contentWindow?.postMessage({ type: "unfreeze" }, "*");
      showToast("Uygulama devam ettirildi.", "ok");
    } else {
      await apiJson(`/api/session/${sid}/freeze`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label: "Freeze" }) });
      updateFreezeState(true);
      iframe.contentWindow?.postMessage({ type: "freeze" }, "*");
      showToast("Uygulama donduruldu.", "warn");
    }
  });
  byId("btnQuickSnap")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnQuickSnap"), "Kaydediliyor...", async () => {
    if (!currentSession) return;
    await apiJson(`/api/session/${currentSession.session_id}/snapshots`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label: "Hızlı Kayıt" }) });
    currentSession.snapshot_count = (currentSession.snapshot_count || 0) + 1;
    byId("snapCnt")!.textContent = String(currentSession.snapshot_count);
    showToast("Durum kaydı oluşturuldu.", "ok");
  });
  byId("btnSnapsModal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnSnapsModal"), "...", async () => {
    if (!currentSession) return;
    const d = await apiJson<{ snapshots: SnapshotItem[] }>(`/api/session/${currentSession.session_id}/snapshots`);
    openModal("Durum Kayıtları", `
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${currentSession.session_id}/export-saves">${uiSvg("download")} <span>.ZIP İndir</span></a>
      </div>
      ${d.snapshots.map((s) => `
        <div class="row-item">
          <div><strong>${esc(s.label)}</strong><div class="muted">${new Date(s.created_at * 1000).toLocaleString()} • ${fmtSize(s.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${esc(s.snapshot_id)}">${uiSvg("restore")} <span>Geri Yükle</span></button>
        </div>`).join("") || '<div class="muted">Kayıt yok.</div>'}
    `);
    byId("modalBody")!.querySelectorAll<HTMLButtonElement>("[data-res]").forEach((b) => {
      b.onclick = () => void withBusy(b, "Yükleniyor...", async () => {
        const res = await apiJson<{ has_emu_state?: boolean }>(`/api/session/${currentSession!.session_id}/snapshots/${encodeURIComponent(b.dataset.res!)}/restore`, { method: "POST" });
        if (res.has_emu_state) byId<HTMLIFrameElement>("playerIframe")!.contentWindow?.postMessage({ type: "restore_emu_state", snapshot_id: b.dataset.res }, "*");
        byId("modalGeneric")!.classList.remove("open");
        showToast("Kayıt geri yüklendi.", "ok");
      });
    });
  });
  byId("btnFilesModal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnFilesModal"), "...", async () => {
    if (!currentSession) return;
    const d = await apiJson<{ files: Array<{ path: string; size: number }> }>(`/api/session/${currentSession.session_id}/files`);
    openModal("Dosyalar & Giriş Noktası", `
      ${(currentSession.candidates || []).map((c) => `
        <div class="row-item"><code>${esc(c.path)}</code><button class="btn btn-sm btn-primary" data-ent="${esc(c.path)}">${uiSvg("play")} <span>Başlat</span></button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${d.files.map((f) => `<div class="row-item"><span class="mono">${esc(f.path)}</span><span class="muted">${fmtSize(f.size)}</span></div>`).join("")}
      </div>
    `);
    byId("modalBody")!.querySelectorAll<HTMLButtonElement>("[data-ent]").forEach((b) => {
      b.onclick = () => void withBusy(b, "Açılıyor...", async () => {
        byId("modalGeneric")!.classList.remove("open");
        openWorkspace(await apiJson<SandboxSession>(`/api/session/${currentSession!.session_id}/relaunch`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entrypoint: b.dataset.ent, runtime: byId<HTMLSelectElement>("selRuntimeOverride")!.value, resolution: byId<HTMLSelectElement>("selResolution")!.value }),
        }));
        showToast(`Giriş noktası değiştirildi: ${b.dataset.ent}`, "ok");
      });
    });
  });
  byId("btnSecModal")!.onclick = () => void withBusy(byId<HTMLButtonElement>("btnSecModal"), "Taranıyor...", async () => {
    if (!currentSession) return;
    openModal("Güvenlik Taraması", `
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${loadAnimHtml(56)}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Defender &amp; VT Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);
    const r = await apiJson<SecurityReport>("/api/security/scan", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: currentSession.session_id, use_defender: true }),
    });
    currentSession.security_report = r;
    const cls = r.verdict === "threat" ? "err" : r.verdict === "caution" ? "warn" : "ok";
    byId("modalBody")!.innerHTML = `
      <div class="alert ${cls}"><strong>${esc(r.verdict.toUpperCase())}</strong> • ${esc(r.filename)}<div class="mono">${esc(r.sha256)}</div></div>
      ${(r.reasons || []).map((x) => `<div class="row-item">${esc(x)}</div>`).join("")}
      ${r.gui_url ? `<a class="btn btn-cyan" href="${esc(r.gui_url)}" target="_blank">${uiSvg("open")} <span>VirusTotal Sayfası</span></a>` : ""}
    `;
    showToast(`Tarama: ${r.verdict.toUpperCase()}`, cls === "err" ? "err" : cls === "warn" ? "warn" : "ok");
  });

  const activePadPointers = new Map<number, string>();
  const dispatchPadKey = (key: string, down: boolean) => {
    if (!currentSession) return;
    const codeMap: Record<string, string> = {
      ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowLeft: "ArrowLeft", ArrowRight: "ArrowRight",
      Enter: "Enter", Shift: "ShiftLeft", " ": "Space", z: "KeyZ", x: "KeyX", a: "KeyA", b: "KeyB",
    };
    const kcMap: Record<string, number> = {
      ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39,
      Enter: 13, Shift: 16, " ": 32, z: 90, x: 88, a: 65, b: 66,
    };
    if (currentSession.kind === "browser") {
      const ifr = byId<HTMLIFrameElement>("playerIframe");
      const cw = ifr?.contentWindow;
      cw?.postMessage({ type: "retro_key", key, down }, "*");
      try {
        if (cw?.document) {
          const ev = new KeyboardEvent(down ? "keydown" : "keyup", {
            key, code: codeMap[key] || key, keyCode: kcMap[key] || 0, which: kcMap[key] || 0, bubbles: true, cancelable: true,
          });
          (cw.document.activeElement || cw.document.body || cw.document).dispatchEvent(ev);
        }
      } catch {}
    } else {
      fetch(`/api/session/${currentSession.session_id}/input`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "key", key, down }),
      }).catch(() => {});
    }
  };
  document.querySelectorAll<HTMLButtonElement>(".vpad-btn").forEach((btn) => {
    const key = btn.dataset.key || "";
    btn.onpointerdown = (e) => {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch {}
      activePadPointers.set(e.pointerId, key);
      btn.classList.add("is-pressed");
      dispatchPadKey(key, true);
    };
    const release = (e: PointerEvent) => {
      if (!activePadPointers.has(e.pointerId)) return;
      const k = activePadPointers.get(e.pointerId)!;
      activePadPointers.delete(e.pointerId);
      btn.classList.remove("is-pressed");
      dispatchPadKey(k, false);
    };
    btn.onpointerup = release;
    btn.onpointercancel = release;
  });
}


interface UpdaterRelease { tag: string; name: string; published_at: string; body: string; html_url: string; }
interface UpdaterCommit { sha: string; message: string; author: string; date: string; html_url: string; }
interface UpdaterStatus {
  current_version: string;
  repo: string;
  channel: string;
  branch: string;
  auto_check: boolean;
  has_token: boolean;
  token_masked: string;
  latest_version: string;
  update_available: boolean;
  last_check: number;
  last_error: string;
  releases: UpdaterRelease[];
  commits: UpdaterCommit[];
  backups: Array<{ name: string }>;
}

function renderUpdaterStatus(st: UpdaterStatus): void {
  const repoEl = byId<HTMLInputElement>("updRepo");
  const chEl = byId<HTMLSelectElement>("updChannel");
  const brEl = byId<HTMLInputElement>("updBranch");
  const autoEl = byId<HTMLInputElement>("updAutoCheck");
  const tokEl = byId<HTMLInputElement>("updToken");
  const pill = byId("updStatePill");
  const applyBtn = byId<HTMLButtonElement>("btnUpdApply");
  const rbBtn = byId<HTMLButtonElement>("btnUpdRollback");
  const hdrBtn = byId<HTMLButtonElement>("btnHdrUpdate");
  const infoBox = byId("updInfoBox");
  const logBox = byId("updLogBox");

  if (repoEl && st.repo && !repoEl.matches(":focus")) repoEl.value = st.repo;
  if (chEl && (st.channel === "releases" || st.channel === "branch")) chEl.value = st.channel;
  if (brEl && st.branch && !brEl.matches(":focus")) brEl.value = st.branch;
  if (autoEl) autoEl.checked = st.auto_check !== false;
  if (tokEl && st.has_token) tokEl.placeholder = `Kayıtlı token (${st.token_masked})`;

  if (rbBtn) rbBtn.style.display = (st.backups && st.backups.length > 0) ? "inline-flex" : "none";
  if (applyBtn) {
    applyBtn.style.display = st.update_available ? "inline-flex" : "none";
    if (st.latest_version) applyBtn.innerHTML = `${uiSvg("download")} <span>Güncelle (${esc(st.latest_version)})</span>`;
  }
  if (hdrBtn) {
    hdrBtn.style.display = st.update_available ? "inline-flex" : "none";
    if (st.latest_version) hdrBtn.innerHTML = `${uiSvg("download")} <span>${esc(st.latest_version)}</span>`;
  }
  if (pill) {
    if (st.last_error) {
      pill.className = "pill err";
      pill.textContent = "Hata";
    } else if (st.update_available) {
      pill.className = "pill ok";
      pill.textContent = `Yeni: ${st.latest_version}`;
    } else if (st.last_check > 0) {
      pill.className = "pill cyan";
      pill.textContent = `Güncel (${st.current_version})`;
    } else {
      pill.className = "pill";
      pill.textContent = `${st.current_version}`;
    }
  }
  if (infoBox) {
    const dt = st.last_check > 0 ? new Date(st.last_check * 1000).toLocaleString() : "Henüz kontrol edilmedi";
    infoBox.innerHTML = st.last_error
      ? `<div class="alert err">${esc(st.last_error)}</div>`
      : `Mevcut: <strong>${esc(st.current_version)}</strong> • Son kontrol: ${esc(dt)}`;
  }
  if (logBox) {
    const parts: string[] = [];
    if (st.releases && st.releases.length > 0) {
      parts.push(`<div class="muted" style="font-weight:700;margin-top:4px;">Sürüm Notları (Releases)</div>`);
      for (const rel of st.releases) {
        const dStr = rel.published_at ? new Date(rel.published_at).toLocaleDateString() : "";
        parts.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <strong>${esc(rel.name || rel.tag)}</strong>
              <span class="muted mono">${esc(rel.tag)} ${dStr ? "• " + esc(dStr) : ""}</span>
            </div>
            <pre class="upd-body">${esc(rel.body || "(Açıklama yok)")}</pre>
            ${rel.html_url ? `<a class="btn btn-sm" href="${esc(rel.html_url)}" target="_blank">${uiSvg("open")} <span>GitHub'da Aç</span></a>` : ""}
          </div>
        `);
      }
    }
    if (st.commits && st.commits.length > 0) {
      parts.push(`<div class="muted" style="font-weight:700;margin-top:6px;">Son Değişiklikler (Commits)</div>`);
      for (const cm of st.commits.slice(0, 12)) {
        const dStr = cm.date ? new Date(cm.date).toLocaleString() : "";
        parts.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <span class="pill mono">${esc(cm.sha)}</span>
              <span class="muted">${esc(cm.author)} ${dStr ? "• " + esc(dStr) : ""}</span>
            </div>
            <div style="font-size:12px;white-space:pre-wrap;">${esc(cm.message)}</div>
          </div>
        `);
      }
    }
    logBox.innerHTML = parts.length > 0 ? parts.join("") : `<div class="muted">Güncelleme loglarını görmek için depo adını girip kontrol edin.</div>`;
  }
}

function wireUpdaterEvents(): void {
  const hdrBtn = byId<HTMLButtonElement>("btnHdrUpdate");
  if (hdrBtn) hdrBtn.onclick = () => setTab("settings");

  const saveBtn = byId<HTMLButtonElement>("btnUpdSave");
  if (saveBtn) {
    saveBtn.onclick = () => void withBusy(saveBtn, "Kaydediliyor...", async () => {
      const tokVal = byId<HTMLInputElement>("updToken")?.value.trim() || "";
      const st = await apiJson<UpdaterStatus>("/api/updater/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repo: byId<HTMLInputElement>("updRepo")?.value.trim() || "",
          channel: byId<HTMLSelectElement>("updChannel")?.value || "releases",
          branch: byId<HTMLInputElement>("updBranch")?.value.trim() || "main",
          auto_check: byId<HTMLInputElement>("updAutoCheck")?.checked ?? true,
          github_token: tokVal ? tokVal : null,
        }),
      });
      renderUpdaterStatus(st);
      showToast("GitHub güncelleme ayarları kaydedildi.", "ok");
    });
  }

  const checkBtn = byId<HTMLButtonElement>("btnUpdCheck");
  if (checkBtn) {
    checkBtn.onclick = () => void withBusy(checkBtn, "Kontrol...", async () => {
      const repoVal = byId<HTMLInputElement>("updRepo")?.value.trim() || "";
      if (repoVal) {
        await apiJson("/api/updater/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            repo: repoVal,
            channel: byId<HTMLSelectElement>("updChannel")?.value || "releases",
            branch: byId<HTMLInputElement>("updBranch")?.value.trim() || "main",
            auto_check: byId<HTMLInputElement>("updAutoCheck")?.checked ?? true,
            github_token: byId<HTMLInputElement>("updToken")?.value.trim() || null,
          }),
        });
      }
      const st = await apiJson<UpdaterStatus>("/api/updater/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo: repoVal }),
      });
      renderUpdaterStatus(st);
      showToast(st.update_available ? `Yeni sürüm var: ${st.latest_version}` : "Uygulama güncel!", st.update_available ? "ok" : "info");
    });
  }

  const applyBtn = byId<HTMLButtonElement>("btnUpdApply");
  if (applyBtn) {
    applyBtn.onclick = () => void withBusy(applyBtn, "Güncelleniyor...", async () => {
      const res = await apiJson<{ version: string; files_updated: number; build_note?: string }>("/api/updater/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      showToast(`Güncellendi (${res.version}, ${res.files_updated} dosya). Uygulamayı yeniden başlatın!`, "ok");
      const st = await apiJson<UpdaterStatus>("/api/updater/status");
      renderUpdaterStatus(st);
    });
  }

  const rbBtn = byId<HTMLButtonElement>("btnUpdRollback");
  if (rbBtn) {
    rbBtn.onclick = () => void withBusy(rbBtn, "Geri alınıyor...", async () => {
      const res = await apiJson<{ backup_name: string; files_restored: number }>("/api/updater/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      showToast(`Yedekten geri yüklendi (${res.files_restored} dosya). Yeniden başlatın!`, "warn");
    });
  }
}

async function initUpdaterUI(): Promise<void> {
  try {
    const st = await apiJson<UpdaterStatus>("/api/updater/status");
    renderUpdaterStatus(st);
    if (st.repo && st.auto_check) {
      const fresh = await apiJson<UpdaterStatus>("/api/updater/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      renderUpdaterStatus(fresh);
    }
  } catch {}
}


async function boot(): Promise<void> {
  window.addEventListener("error", (ev) => {
    const msg = ev.message || "Arayüz hatası";
    try { showToast(msg, "err"); } catch {}
    console.error("[OmniBox UI ERR]", msg, ev.error);
  });
  window.addEventListener("unhandledrejection", (ev) => {
    const msg = (ev.reason as Error)?.message || String(ev.reason || "");
    if (msg) {
      try { showToast(msg, "err"); } catch {}
      console.error("[OmniBox PROMISE ERR]", msg);
    }
  });

  try { await loadIconManifest(); } catch (e) { console.error(e); }
  try { renderShell(); } catch (e) { console.error(e); }
  try { initFramelessWindow(); } catch (e) { console.error("initFramelessWindow:", e); }
  try { renderPresetsAndEngines(); } catch (e) { console.error("renderPresetsAndEngines:", e); }
  try { wireEvents(); } catch (e) { console.error("wireEvents:", e); try { showToast("Olay bağlama hatası: " + String(e), "err"); } catch {} }
  try { wireUpdaterEvents(); } catch (e) { console.error("wireUpdaterEvents:", e); }
  try { initGlobalTooltip(); } catch (e) { console.error("initGlobalTooltip:", e); }

  // Yedek delegasyon: Sekme & pencere tuşları hiçbir koşulda susmasın
  document.addEventListener("click", (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    const pill = target.closest(".nav-pill") as HTMLButtonElement | null;
    if (pill && pill.dataset.tab) {
      try { setTab(pill.dataset.tab as MainTab); } catch {}
    }
  });

  try { await loadIconManifest(); } catch (e) { console.error(e); }
  try { renderShell(); } catch (e) { console.error(e); }
  try { initFramelessWindow(); } catch (e) { console.error("initFramelessWindow:", e); }
  try { renderPresetsAndEngines(); } catch (e) { console.error("renderPresetsAndEngines:", e); }
  try { wireEvents(); } catch (e) { console.error("wireEvents:", e); try { showToast("Olay bağlama hatası: " + String(e), "err"); } catch {} }
  try { wireUpdaterEvents(); } catch (e) { console.error("wireUpdaterEvents:", e); }
  try { initGlobalTooltip(); } catch (e) { console.error("initGlobalTooltip:", e); }

  // Yedek delegasyon: Sekme & pencere tuşları hiçbir koşulda susmasın
  document.addEventListener("click", (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    const pill = target.closest(".nav-pill") as HTMLButtonElement | null;
    if (pill && pill.dataset.tab) {
      try { setTab(pill.dataset.tab as MainTab); } catch {}
    }
  });

  window.launchAndroidVmSession = (_skip, opts) => {
    byId<HTMLIFrameElement>("playerIframe")?.contentWindow?.postMessage({
      type: "vm_launch_confirmed",
      gpu_mode: opts?.gpu_mode || "angle_indirect",
      resolution: opts?.resolution || "1280x720",
    }, "*");
  };
  window.launchAndroidApk = async (_skip, backend = "auto") => {
    if (!currentSession) return;
    try {
      const r = await apiJson<{ message?: string; backend?: string }>(`/api/session/${currentSession.session_id}/android-launch`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backend }),
      });
      byId<HTMLIFrameElement>("playerIframe")?.contentWindow?.postMessage({ type: "android_launch_status", message: r.message || r.backend }, "*");
    } catch (e) {
      byId<HTMLIFrameElement>("playerIframe")?.contentWindow?.postMessage({ type: "android_launch_status", message: (e as Error).message }, "*");
    }
  };

  try {
    const h = await apiJson<HealthInfo>("/api/health");
    const elVer = byId("hdrVer");
    if (elVer) elVer.textContent = `${h.version}`;
    const elBadge = byId("diagBadge");
    if (elBadge) elBadge.textContent = String(h.diagnostics_count || 0);
    const btnLog = byId("btnLiveLog");
    if (btnLog) btnLog.classList.toggle("is-active", !!h.live_log_open);
  } catch {}

  try {
    const st = await apiJson<{ settings: AppSettings; secrets: SecretStatus }>("/api/settings");
    const b = st.settings?.hotkeys?.bindings || {};
    Object.keys(b).forEach((k) => {
      const el = byId<HTMLInputElement>(`hk_${k}`);
      if (el && b[k]) el.value = b[k];
    });
    const cnt = [st.secrets?.has_vt_key, st.secrets?.has_mb_key, st.secrets?.has_itch_key].filter(Boolean).length;
    const elVault = byId("vaultPill");
    if (elVault) elVault.textContent = `${cnt} Anahtar`;
    const covOverlay = Boolean(st.settings?.ui_prefs?.controls?.chkCoverOverlay);
    const elCov = byId<HTMLInputElement>("chkCoverOverlay");
    if (elCov) elCov.checked = covOverlay;
  } catch {}

  window.setInterval(async () => {
    try {
      const d = await apiJson<{ events: Array<{ action: string; ts: number; open?: boolean }> }>("/api/hotkeys/events");
      for (const ev of d.events) {
        if (ev.ts <= lastHkTs) continue;
        lastHkTs = ev.ts;
        if (ev.action === "fullscreen") toggleStageFullscreen();
        else if (ev.action === "vpad") byId("btnVpad")?.click();
        else if (ev.action === "freeze") { updateFreezeState(true); showToast("Global kısayol: Donduruldu", "warn"); }
        else if (ev.action === "unfreeze") { updateFreezeState(false); showToast("Global kısayol: Devam", "ok"); }
        else if (ev.action === "livelog") byId("btnLiveLog")?.classList.toggle("is-active", !!ev.open);
      }
    } catch {}
  }, 700);

  const qp = new URLSearchParams(location.search);
  const u = qp.get("url");
  if (u) {
    const inp = byId<HTMLInputElement>("inpUrl");
    if (inp) inp.value = u;
    await runInspect(qp.get("autolaunch") === "1");
  }

  setTimeout(() => { void initUpdaterUI(); }, 300);
  setTimeout(() => { void openInstallerWizard(false); }, 650);
}

void boot();
