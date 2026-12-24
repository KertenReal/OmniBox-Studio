(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=t(i);fetch(i.href,o)}})();async function y(a,s={}){const t=await fetch(a,s),n=(t.headers.get("content-type")||"").toLowerCase();let i={};if(n.includes("application/json"))i=await t.json().catch(()=>({}));else{const o=await t.text().catch(()=>"");try{i=JSON.parse(o)}catch{i={detail:o}}}if(!t.ok)throw new Error(String(i.detail||`HTTP ${t.status}`));return i}function c(a){return String(a??"").replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]||s)}function P(a){return!a||a<=0?"":a>=1024**3?`${(a/1024**3).toFixed(2)} GB`:a>=1024**2?`${(a/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(a/1024))} KB`}let U={};const ae={windows:"⊞",microsoft:"⊞",linux:"🐧",apple:"",android:"🤖",html5:"🌐",excalidraw:"✎",photopea:"◈",diagramsdotnet:"◫",fdroid:"📱",internetarchive:"🏛",gitlab:"🦊",huggingface:"🤗",github:"⌘",itchdotio:"🎮",scoop:"⚡",docker:"🐳",python:"🐍",java:"☕",unity:"❖",godot:"⚙",unreal:"U",retroarch:"🕹",dosbox:"💾",ruffle:"⚡",love2d:"♥",electron:"⚛",virustotal:"🛡"};async function ne(){try{const a=await fetch("/static/icons/manifest.json");a.ok&&(U=await a.json())}catch{U={}}}function I(a,s=16){const t=a.toLowerCase().replace(/[^a-z0-9_-]/g,""),n=U[t]||`${t}.svg`,i=ae[t]||t.slice(0,1).toUpperCase();return`<span class="brand-ic" style="width:${s}px;height:${s}px;">
    <img src="/static/icons/${c(n)}" alt="" width="${s}" height="${s}"
      onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
    <span class="ic-fb" style="display:none;">${c(i)}</span>
  </span>`}function G(){var r;const a=(r=window.pywebview)==null?void 0:r.api;if(!a)return;document.body.classList.add("pywebview-mode");const s=document.getElementById("titlebarDrag");s&&(s.onmousedown=l=>{var g,b;l.button!==0||l.detail!==1||(g=l.target)!=null&&g.closest("button, a, input, select, .no-drag")||(l.preventDefault(),(b=a.start_native_drag)==null||b.call(a))},s.ondblclick=l=>{var g;(g=l.target)!=null&&g.closest("button, a, input, select, .no-drag")||a.toggle_maximize().then(b=>{const v=document.getElementById("btnWinMax");v&&(v.innerHTML=b?'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>':'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>')})}),document.querySelectorAll(".win-edge").forEach(l=>{l.onmousedown=g=>{if(g.button!==0)return;g.preventDefault();const b=l.dataset.edge||"se";a.begin_resize(b);const v=async()=>{window.removeEventListener("mouseup",v);const f=await a.end_resize().catch(()=>a.get_window_state());fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:f})}).catch(()=>{})};window.addEventListener("mouseup",v)}});const t=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),i=document.getElementById("btnWinMax"),o=document.getElementById("btnWinClose");t&&(t.onclick=async()=>{const l=await a.toggle_pin();t.classList.toggle("is-active",!!l)}),n&&(n.onclick=()=>{a.minimize()}),i&&(i.onclick=async()=>{const l=await a.toggle_maximize();i.innerHTML=l?'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>':'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>'}),o&&(o.onclick=()=>{a.close()})}const ie=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],se=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}],N={itch:{slug:"itchdotio",label:"itch.io"},github:{slug:"github",label:"GitHub"},gitlab:{slug:"gitlab",label:"GitLab"},fdroid:{slug:"fdroid",label:"F-Droid"},archive:{slug:"internetarchive",label:"Archive.org"},huggingface:{slug:"huggingface",label:"Hugging Face"},scoop:{slug:"scoop",label:"Scoop"},winget:{slug:"windows",label:"WinGet"},pypi:{slug:"pypi",label:"PyPI"},npm:{slug:"npm",label:"npm"},sourceforge:{slug:"sourceforge",label:"SourceForge"},apkpure:{slug:"android",label:"APKPure"},apkmirror:{slug:"android",label:"APKMirror"},happymod:{slug:"android",label:"HappyMod"},uptodown:{slug:"android",label:"Uptodown"},apkvision:{slug:"android",label:"APKVision"},playstore:{slug:"android",label:"Google Play"},"apk-site":{slug:"android",label:"Android APK"},portableapps:{slug:"windows",label:"PortableApps"}};function oe(a,s){const t=(a||"").toLowerCase();if(N[t])return N[t];const n=(s||"").toLowerCase();return n.includes("excalidraw.com")?{slug:"excalidraw",label:"Excalidraw"}:n.includes("photopea.com")?{slug:"photopea",label:"Photopea"}:n.includes("diagrams.net")?{slug:"diagramsdotnet",label:"Diagrams.net"}:n.includes("itch.io")?{slug:"itchdotio",label:"itch.io"}:n.includes("github.com")?{slug:"github",label:"GitHub"}:n.includes("gitlab.com")?{slug:"gitlab",label:"GitLab"}:n.includes("huggingface.co")||n.includes("hf.space")?{slug:"huggingface",label:"Hugging Face"}:n.includes("archive.org")?{slug:"internetarchive",label:"Archive.org"}:n.includes("f-droid.org")?{slug:"fdroid",label:"F-Droid"}:{slug:"html5",label:t||"Kaynak"}}function q(a=""){return`
    <svg class="tess-svg ${a}" viewBox="0 0 120 120" aria-hidden="true">
      <g class="tc-l tc-l1">
        <polygon points="15,30 77,41 77,103 15,92" fill="rgba(255,255,255,0.06)" stroke="#f4f4f5" stroke-width="1.25" />
        <polygon points="43,14 105,25 105,87 43,76" fill="none" stroke="#d4d4d8" stroke-width="1.05" stroke-opacity="0.7" />
        <polygon points="15,30 43,14 105,25 77,41" fill="rgba(255,255,255,0.09)" stroke="#ffffff" stroke-width="1.15" />
        <polygon points="77,41 105,25 105,87 77,103" fill="rgba(212,212,216,0.08)" stroke="#e4e4e7" stroke-width="1.05" />
      </g>
      <g class="tc-l tc-l2">
        <polygon points="24,36 73,45 73,94 24,85" fill="rgba(180,180,190,0.10)" stroke="#a1a1aa" stroke-width="1.0" />
        <polygon points="46,24 95,33 95,82 46,73" fill="none" stroke="#a1a1aa" stroke-width="0.9" stroke-opacity="0.65" />
      </g>
      <g class="tc-l tc-l3">
        <polygon points="34,43 69,50 69,85 34,78" fill="rgba(100,100,110,0.18)" stroke="#71717a" stroke-width="0.9" />
        <polygon points="49,34 84,41 84,76 49,69" fill="none" stroke="#71717a" stroke-width="0.8" stroke-opacity="0.65" />
      </g>
      <g class="tc-l tc-l4">
        <polygon points="44,50 65,54 65,75 44,71" fill="rgba(40,40,46,0.34)" stroke="#52525b" stroke-width="0.8" />
      </g>
      <g stroke="#e4e4e7" stroke-width="0.85" stroke-opacity="0.65">
        <line class="tc-ray" x1="15" y1="30" x2="54" y2="57" />
        <line class="tc-ray" x1="77" y1="41" x2="62" y2="59" />
        <line class="tc-ray" x1="77" y1="103" x2="62" y2="66" />
        <line class="tc-ray" x1="15" y1="92" x2="54" y2="64" />
        <line class="tc-ray" x1="43" y1="14" x2="56" y2="55" />
        <line class="tc-ray" x1="105" y1="25" x2="64" y2="57" />
        <line class="tc-ray" x1="105" y1="87" x2="64" y2="64" />
        <line class="tc-ray" x1="43" y1="76" x2="56" y2="62" />
      </g>
      <g class="tc-core">
        <polygon points="53,57 62,59 62,67 53,65" fill="#050507" stroke="#e4e4e7" stroke-width="0.8" />
        <polygon points="56,55 65,57 62,59 53,57" fill="#18181b" stroke="#ffffff" stroke-width="0.7" />
        <polygon points="62,59 65,57 65,65 62,67" fill="#09090b" stroke="#d4d4d8" stroke-width="0.7" />
      </g>
    </svg>
  `}function le(){return`
    <svg class="openbox-svg" viewBox="0 0 120 120" aria-hidden="true">
      <!-- Arka açılan 2 üst kapak kanadı -->
      <polygon points="60,28 24,44 12,26 48,10" fill="rgba(255,255,255,0.10)" stroke="#d4d4d8" stroke-width="1.3" stroke-linejoin="round" />
      <polygon points="60,28 96,44 108,26 72,10" fill="rgba(255,255,255,0.14)" stroke="#f4f4f5" stroke-width="1.3" stroke-linejoin="round" />

      <!-- Kutu içi karanlık derinlik + içteki 4D çekirdek küp -->
      <polygon points="60,28 96,44 60,60 24,44" fill="#06070a" stroke="#71717a" stroke-width="1" />
      <polygon points="51,42 60,38 69,42 60,46" fill="#27272a" stroke="#e4e4e7" stroke-width="0.85" />
      <polygon points="51,42 60,46 60,55 51,51" fill="#18181b" stroke="#a1a1aa" stroke-width="0.85" />
      <polygon points="69,42 60,46 60,55 69,51" fill="#09090b" stroke="#71717a" stroke-width="0.85" />
      <line x1="60" y1="28" x2="60" y2="38" stroke="#52525b" stroke-width="0.8" />
      <line x1="24" y1="44" x2="51" y2="46" stroke="#52525b" stroke-width="0.8" />
      <line x1="96" y1="44" x2="69" y2="46" stroke="#52525b" stroke-width="0.8" />

      <!-- Kutu gövdesi (ön sol ve ön sağ yüz) -->
      <polygon points="24,44 60,60 60,104 24,88" fill="rgba(161,161,170,0.16)" stroke="#e4e4e7" stroke-width="1.35" stroke-linejoin="round" />
      <polygon points="96,44 60,60 60,104 96,88" fill="rgba(63,63,70,0.28)" stroke="#a1a1aa" stroke-width="1.35" stroke-linejoin="round" />

      <!-- Ön açılan 2 üst kapak kanadı -->
      <polygon points="24,44 60,60 44,75 8,59" fill="rgba(255,255,255,0.16)" stroke="#ffffff" stroke-width="1.35" stroke-linejoin="round" />
      <polygon points="96,44 60,60 76,75 112,59" fill="rgba(212,212,216,0.13)" stroke="#e4e4e7" stroke-width="1.35" stroke-linejoin="round" />
    </svg>
  `}let w=null,p=null,L=null,z=null,T=null,C=null,_=null,D=null,J=0;function e(a){return document.getElementById(a)}function d(a,s="info"){const t=e("toastStack");if(!t)return;const n=document.createElement("div");n.className=`toast ${s}`,n.textContent=a,t.appendChild(n),window.setTimeout(()=>{n.style.opacity="0",n.style.transition="opacity 0.2s",window.setTimeout(()=>n.remove(),220)},s==="err"?5e3:2800)}async function h(a,s,t){if(a!=null&&a.disabled)return;const n=a==null?void 0:a.querySelector(".btn-lbl"),i=n?n.innerHTML:a?a.innerHTML:"";if(a){a.disabled=!0;const o=`<span class="spin"></span> ${c(s)}`;n?n.innerHTML=o:a.innerHTML=o}try{await t()}catch(o){d(o.message||"İşlem başarısız.","err")}finally{a&&(a.disabled=!1,n?n.innerHTML=i:a.innerHTML=i)}}function re(){const a=e("app");a&&(a.innerHTML=`
    <div class="win-edge edge-n" data-edge="n"></div>
    <div class="win-edge edge-s" data-edge="s"></div>
    <div class="win-edge edge-w" data-edge="w"></div>
    <div class="win-edge edge-e" data-edge="e"></div>
    <div class="win-edge edge-nw" data-edge="nw"></div>
    <div class="win-edge edge-ne" data-edge="ne"></div>
    <div class="win-edge edge-sw" data-edge="sw"></div>
    <div class="win-edge edge-se" data-edge="se"></div>

    <div class="header-wrap" id="headerWrap">
      <div class="header-titlebar" id="titlebarDrag">
        <div class="brand-area">
          <img class="brand-logo" src="/static/logo.svg" alt="OmniBox" />
          <div class="brand-title-row">
            <span class="brand-title">OmniBox Studio</span>
            <span class="pill ver" id="hdrVer">v1.3.0</span>
          </div>
        </div>

        <div class="win-ctrls">
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M9.828.722a.5.5 0 0 1 .354.146l4.95 4.95a.5.5 0 0 1 0 .707c-.48.48-1.072.588-1.503.588-.177 0-.335-.018-.46-.039l-3.134 3.134a5.927 5.927 0 0 1 .16 1.013c.046.702-.032 1.687-.72 2.375a.5.5 0 0 1-.707 0l-2.829-2.828-3.182 3.182c-.195.195-1.219.902-1.414.707-.195-.195.512-1.22.707-1.414l3.182-3.182-2.828-2.829a.5.5 0 0 1 0-.707c.688-.688 1.673-.767 2.375-.72a5.922 5.922 0 0 1 1.013.16l3.134-3.133a2.772 2.772 0 0 1-.04-.461c0-.43.108-1.022.589-1.503a.5.5 0 0 1 .353-.146z"/></svg>
          </button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="2" y1="8" x2="14" y2="8" stroke-linecap="round"/></svg>
          </button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>
          </button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="3.5" y1="3.5" x2="12.5" y2="12.5"/><line x1="12.5" y1="3.5" x2="3.5" y2="12.5"/></svg>
          </button>
        </div>
      </div>

      <div class="header-toolbar">
        <div class="quick-tools">
          <button class="btn btn-sm" id="btnLiveLog">🖥️ Log</button>
          <button class="btn btn-sm" id="btnDiagQuick">🩺 Rapor (<span id="diagBadge">0</span>)</button>
          <button class="btn btn-sm" id="btnQuickOpen">📁 Aç</button>
          <button class="btn btn-sm" id="btnWindowSize">✏️ Boyut</button>
          <button class="btn btn-sm" id="btnHeaderClearCache">🧹 Önbellek</button>
        </div>

        <nav class="nav-pills">
          <button class="nav-pill" id="navStagePill" data-tab="stage" style="display:none;"><span class="live-dot"></span> Aktif Oyun</button>
          <button class="nav-pill active" data-tab="url">🌐 Web &amp; URL</button>
          <button class="nav-pill" data-tab="local">📁 Bilgisayardan Aç</button>
          <button class="nav-pill" data-tab="cache">📚 Kütüphane</button>
          <button class="nav-pill" data-tab="active">⚡ Çalışanlar</button>
          <button class="nav-pill" data-tab="security">🛡️ Güvenlik &amp; VT</button>
          <button class="nav-pill" data-tab="settings">⚙️ Ayarlar</button>
          <button class="nav-pill" data-tab="engines">🛠️ Destek &amp; Motorlar</button>
        </nav>
      </div>
    </div>

    <main class="main-area" id="mainArea">
      <div class="view-wrap">
        <section class="tab-sec" id="sec-url">
          <div class="card">
            <h2 class="card-title">Herhangi Bir URL, Web Uygulaması veya Oyun Aç</h2>
            <div class="muted">Excalidraw, Photopea, Diagrams.net gibi canlı web uygulamaları, itch.io, GitHub Releases veya doğrudan dosya linklerini yapıştırın.</div>

            <div class="url-bar">
              <input type="text" id="inpUrl" placeholder="URL (GitHub, GitLab, Archive.org, Hugging Face, SourceForge, PyPI, F-Droid, WebApp) veya scoop:7zip / winget:VideoLAN..." />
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
                <option value="800x600">800×600</option>
              </select>
              <button class="btn btn-primary btn-hyper" id="btnInspect">
                <svg class="hyper-svg" viewBox="0 0 160 54" preserveAspectRatio="none" aria-hidden="true">
                  <!-- Gerçek 3B Perspektif Tesseract Prizma -->
                  <polygon class="hp-back" points="16,4 156,9 156,43 16,38" vector-effect="non-scaling-stroke" />
                  <polygon class="hp-front" points="4,10 144,15 144,49 4,44" vector-effect="non-scaling-stroke" />
                  <polygon class="hp-mid" points="22,14 136,18 136,42 22,38" vector-effect="non-scaling-stroke" />
                  <polygon class="hp-core" points="44,20 114,22 114,34 44,32" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="4" y1="10" x2="44" y2="20" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="144" y1="15" x2="114" y2="22" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="144" y1="49" x2="114" y2="34" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="4" y1="44" x2="44" y2="32" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="16" y1="4" x2="44" y2="20" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="156" y1="9" x2="114" y2="22" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="156" y1="43" x2="114" y2="34" vector-effect="non-scaling-stroke" />
                  <line class="hp-ray" x1="16" y1="38" x2="44" y2="32" vector-effect="non-scaling-stroke" />
                </svg>
                <span class="btn-lbl">⚡ Çözümle &amp; Başlat</span>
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
            <div class="tess-loader-box">${q()}</div>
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
              <button class="btn btn-primary" id="btnOpenWinApp">🪟 İzole Uygulama Penceresinde Aç</button>
              <button class="btn btn-cyan" id="btnOpenIframeApp">📺 Gömülü Çerçevede Aç</button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">▶ İndir &amp; Başlat</button>
            </div>
          </div>

          <!-- En alt yükleme alanı: kullanıcının kendi /static/logo.svg dosyasıyla -->
          <div class="loader-stage" id="jobCard" style="display:none;">
            <div class="tess-loader-box"><img src="/static/logo.svg" class="user-logo-loader" alt="" /></div>
            <div class="loader-info">
              <div class="loader-top">
                <span class="loader-title" id="jobMsg">Hazırlanıyor...</span>
                <span class="loader-pct" id="jobPct">0%</span>
              </div>
              <div class="step-pills">
                <span class="step-pill" id="stStep1">1. Çözümleme</span>
                <span class="step-pill" id="stStep2">2. İndirme</span>
                <span class="step-pill" id="stStep3">3. Çıkarım</span>
                <span class="step-pill" id="stStep4">4. Başlatma</span>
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
              <input type="text" id="inpLocalPath" placeholder="C:\\Oyunlar\\oyun.exe, .apk, .xapk, .zip, .iso veya klasör yolu..." style="flex:1;" />
              <button class="btn" id="btnPickFile">📄 Dosya Seç</button>
              <button class="btn" id="btnPickFolder">📁 Klasör Seç</button>
              <button class="btn btn-primary" id="btnOpenLocal">▶ Başlat</button>
            </div>
            <div class="dropzone" id="dropZone">
              <div class="dz-corners" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
              ${le()}
              <div style="font-weight:700;font-size:13.8px;">Dosya veya klasörü buraya sürükleyip bırakın</div>
              <div class="muted">ZIP, 7Z, RAR, APK, XAPK, EXE, ROM, HTML, ISO, SWF, JAR, PY</div>
            </div>
            <input type="file" id="fileUpIn" style="display:none;" />
            <input type="file" id="folderUpIn" webkitdirectory multiple style="display:none;" />
            <div style="display:flex;gap:8px;">
              <button class="btn" id="btnUploadFile">📄 Dosya Yükle</button>
              <button class="btn" id="btnUploadFolder">📁 Klasör Yükle</button>
            </div>
          </div>
        </section>

        <section class="tab-sec" id="sec-cache" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>📚 Önbellek Kütüphanesi <span class="muted mono" id="cacheTotal"></span></span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshCache">🔄 Yenile</button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">🧹 Tümünü Temizle</button>
              </div>
            </div>
            <div id="cacheList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-active" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>⚡ Aktif Oturumlar</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshActive">🔄 Yenile</button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">⏹ Tümünü Durdur</button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>🛡️ Güvenlik Kalkanı &amp; VirusTotal / MalwareBazaar Kotası</span>
              <button class="btn btn-sm btn-cyan" id="btnCheckLimits">📊 Kota Kontrolü</button>
            </div>
            <div id="secLimitsBox" class="alert info">Oturum açıkken üstteki 🛡️ Güvenlik düğmesinden SHA-256, PE, Windows Defender ve VirusTotal taraması başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h"><span>🎨 Arayüz &amp; Önizleme Görünümü</span></div>
            <label class="chk">
              <input type="checkbox" id="chkCoverOverlay" />
              İncelenen uygulama bilgilerini kapak görselinin <strong>üzerinde cam adacık</strong> olarak göster (kapalıysa görselin altında gösterilir)
            </label>
          </div>

          <div class="card">
            <div class="card-h"><span>🔐 Şifreli API Anahtar Kasası (DPAPI / HMAC-CTR)</span><span class="pill ok" id="vaultPill">Hazır</span></div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
              <input type="password" id="vtApiKeyInput" placeholder="VirusTotal API Anahtarı..." autocomplete="off" />
              <input type="password" id="mbApiKeyInput" placeholder="MalwareBazaar Auth-Key..." autocomplete="off" />
              <input type="password" id="itchApiKeyInputSettings" placeholder="Itch.io API Anahtarı..." autocomplete="off" />
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary" id="btnSaveKeys">💾 Anahtarları Şifreli Kaydet</button>
              <button class="btn btn-danger" id="btnClearKeys">🗑 Temizle</button>
            </div>
          </div>

          <div class="card">
            <div class="card-h">
              <span>⌨️ Global Kısayollar (Tam Ekran Oyun/VM İçindeyken Çalışır)</span>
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
            <button class="btn btn-cyan" id="btnSaveHotkeys" style="align-self:flex-start;">⌨️ Kısayolları Kaydet ve Uygula</button>
          </div>
        </section>

        <section class="tab-sec" id="sec-engines" style="display:none;">
          <div class="card">
            <div class="card-h"><span>🛠️ Desteklenen Platformlar &amp; Çalıştırma Motorları</span></div>
            <div class="grid-cards" id="engineGrid"></div>
          </div>
          <div class="card">
            <div class="card-h">
              <span>🩺 Sistem Tanılama &amp; Hata Raporu</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnDiagRefresh">🔄 Yenile</button>
                <a class="btn btn-sm btn-cyan" href="/api/diagnostics/download?fmt=md">⬇ .MD İndir</a>
                <a class="btn btn-sm" href="/api/diagnostics/download?fmt=txt">⬇ .TXT İndir</a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">🧹 Temizle</button>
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
          <span class="pill warn" id="sessFrozenPill" style="display:none;">❄️ Donduruldu</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-cyan" id="btnSecModal">🛡️ Güvenlik</button>
          <button class="btn btn-sm" id="btnFreeze">❄️ Dondur</button>
          <button class="btn btn-sm" id="btnQuickSnap">💾 Kaydet</button>
          <button class="btn btn-sm" id="btnSnapsModal">🗂️ Kayıtlar (<span id="snapCnt">0</span>)</button>
          <button class="btn btn-sm" id="btnVpad">🎮 Kol</button>
          <button class="btn btn-sm" id="btnShot">📷 Görüntü</button>
          <button class="btn btn-sm" id="btnFilesModal">📁 Dosyalar</button>
          <button class="btn btn-sm" id="btnFull">⛶ Tam Ekran</button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">✕ Kapat</button>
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
              <button class="btn btn-primary" id="btnRunLocal">▶ Uygulamayı Başlat</button>
              <button class="btn btn-danger" id="btnStopLocal">⏹ Durdur</button>
              <button class="btn" id="btnFocusLocal">🪟 Öne Al</button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">📦 Kurulumu Aç (7z)</button>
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
            <div class="preview-box"><canvas id="localCanvas" style="display:none;"></canvas><span id="localHint" class="muted">Canlı pencere akışı</span></div>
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
        <div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">✕</button></div>
        <div class="modal-b" id="modalBody"></div>
      </div>
    </div>

    <div class="toast-stack" id="toastStack"></div>
  `)}function O(a){document.querySelectorAll(".nav-pill").forEach(n=>{n.classList.toggle("active",n.dataset.tab===a)});const s=e("mainArea"),t=e("workspace");if(a==="stage"){if(!p){O("url");return}s.style.display="none",t.classList.add("open");return}t.classList.remove("open"),s.style.display="block",document.querySelectorAll(".tab-sec").forEach(n=>{const i=n.id===`sec-${a}`;n.style.display=i?"flex":"none",n.style.flexDirection="column",n.style.gap="14px",n.classList.remove("tab-enter"),i&&(n.offsetWidth,n.classList.add("tab-enter"))}),a==="cache"&&j(),a==="active"&&H(),a==="security"&&ye(),a==="engines"&&W()}function de(){const a=e("presetChips");a&&(a.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+ie.map(t=>`
      <button class="chip" data-preset="${c(t.url)}" data-action="${c(t.action||"")}">
        ${I(t.slug,15)}<span>${c(t.label)}</span>
      </button>`).join(""),a.querySelectorAll(".chip").forEach(t=>{t.onclick=()=>{if(t.dataset.action==="local"){O("local"),d("Bilgisayardan Aç sekmesine geçildi.","info");return}const n=e("inpUrl");n&&t.dataset.preset&&(n.value=t.dataset.preset,K(!1))}}));const s=e("engineGrid");s&&(s.innerHTML=se.map((t,n)=>`
      <div class="engine-tile" style="--i:${n}">
        <div class="tile-corners" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        ${I(t.slug,22)}
        <div><div style="font-weight:700;">${c(t.name)}</div><div class="muted">${c(t.desc)}</div></div>
      </div>`).join(""))}async function K(a=!1){var o;const s=((o=e("inpUrl"))==null?void 0:o.value.trim())||"";if(!s){d("Lütfen bir URL veya paket kısayolu girin.","warn");return}const t=e("btnInspect"),n=e("inspectAlert"),i=e("inspectLoaderCard");n&&(n.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),i&&(e("insLoadUrl").textContent=s,i.style.display="flex"),await h(t,"Çözümleniyor...",async()=>{var r,l,g;try{const b=((r=e("itchApiKeyInput"))==null?void 0:r.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"";w=await y("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:s,api_key:b})}),i&&(i.style.display="none"),Y(w),d(`İncelendi: ${w.title}`,"ok"),a&&(w.source_kind==="webapp"?await F(w.allows_iframe?"iframe":"window"):(g=w.uploads)!=null&&g.length&&await X())}catch(b){throw i&&(i.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),n&&(n.innerHTML=`<div class="alert err">${c(b.message)}</div>`),b}})}function Y(a){var f;e("inspectCard").style.display="flex";const s=e("insHeroArea"),t=oe(a.source_kind,a.canonical_url||a.url),n=((f=e("chkCoverOverlay"))==null?void 0:f.checked)??!1,i=`
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${c(a.title||a.canonical_url)}</div>
        ${a.author?`<div class="muted" style="margin-top:2px;">${c(a.author)}</div>`:""}
      </div>
      <span class="pill cyan" title="${c(t.label)}">
        ${I(t.slug,15)}
        <span>${c(t.label)}</span>
      </span>
    </div>`;a.cover_url?s.innerHTML=`
      <div class="inspect-hero ${n?"glass-overlay":""}" style="display:flex;flex-direction:column;gap:${n?"0":"12px"};${n?"":"border:0;background:transparent;"}">
        <img class="hero-img" src="${c(a.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${i}
      </div>`:s.innerHTML=i,e("insNotice").innerHTML=a.notice?`<div class="alert ${a.requires_manual_upload?"warn":"info"}">${c(a.notice)}</div>`:"";const o=a.source_kind==="webapp",r=e("insWebappBtns"),l=e("insUploadsList"),g=e("insLaunchBar");if(o){r.style.display="flex",e("btnOpenIframeApp").style.display=a.allows_iframe?"inline-flex":"none",l.innerHTML="",g.style.display="none";return}r.style.display="none";const b=a.uploads||[];if(!b.length){l.innerHTML="",g.style.display="none";return}const v=a.recommended_upload_id||b[0].id;l.innerHTML=b.map((u,m)=>{const x=u.id===v,k=(u.platforms||[]).map(S=>I(S==="osx"?"apple":S==="html"?"html5":S,14)).join("");return`
      <label class="upload-row ${x?"selected":""}" style="--i:${m}">
        <input type="radio" name="radUp" value="${c(u.id)}" ${x?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${c(u.display_name||u.filename)}</span>
            ${u.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${k}
          </div>
          <div class="muted">${c(u.compat_reason||"")} ${u.size_text?"• "+c(u.size_text):""}</div>
        </div>
      </label>`}).join(""),l.querySelectorAll(".upload-row").forEach(u=>{u.onclick=()=>{l.querySelectorAll(".upload-row").forEach(m=>m.classList.remove("selected")),u.classList.add("selected")}}),g.style.display="flex"}function V(a){const t=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(a));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([i,o])=>{const r=e(i);r&&(r.classList.remove("active","done"),a==="cache_hit"?r.classList.add(o>=4?"active":"done"):t>o?r.classList.add("done"):(t===o||o===2&&t===3)&&r.classList.add("active"))})}async function F(a){if(!w)return;const s=await y("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:w.canonical_url||w.url,title:w.title,mode:a})});A(s),d(a==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function X(){var o,r,l,g,b,v;if(!((o=w==null?void 0:w.uploads)!=null&&o.length))return;const a=document.querySelector('input[name="radUp"]:checked'),s=w.uploads.find(f=>f.id===(a==null?void 0:a.value))||w.uploads[0],t=e("jobCard");t.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",V("resolving");const n=((r=e("itchApiKeyInput"))==null?void 0:r.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"",{job_id:i}=await y("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:w.url,upload_id:s.id,api_key:n,direct_url:s.direct_url||"",filename:s.filename||"",runtime_override:((g=e("selRuntimeOverride"))==null?void 0:g.value)||"auto",resolution:((b=e("selResolution"))==null?void 0:b.value)||"1280x720",title:w.title||s.filename,bypass_cache:((v=e("chkBypassCache"))==null?void 0:v.checked)||!1})});d("İndirme ve hazırlık başlatıldı...","info"),L&&L.close(),L=new EventSource(`/api/jobs/${i}/events`),L.onmessage=f=>{const u=JSON.parse(f.data);V(u.stage),e("jobMsg").textContent=u.message||"",e("jobPct").textContent=`${Math.round(u.percent||0)}%`,e("jobFill").style.width=`${u.percent||0}%`;const m=[];if(u.speed_mbps&&m.push(`⚡ ${u.speed_mbps} MB/s`),u.eta_sec!=null&&m.push(`⏱ Kalan: ${u.eta_sec}s`),u.downloaded_bytes&&m.push(`📦 ${P(u.downloaded_bytes)}${u.total_bytes?" / "+P(u.total_bytes):""}`),e("jobMeta").textContent=m.join("   •   "),u.stage==="done"&&u.session)L==null||L.close(),t.style.display="none",A(u.session),d("Oturum hazır!","ok");else if(u.stage==="error"){L==null||L.close();const x=u.error||u.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${c(x)}</div>`,d(x,"err")}}}function Q(){if(z&&(clearInterval(z),z=null),D&&(clearInterval(D),D=null),T){try{T.close()}catch{}T=null}if(C){try{C.close()}catch{}C=null}if(_){try{_.close()}catch{}_=null}}function A(a){Q(),p=a;const s=e("navStagePill");s.style.display="inline-flex",s.innerHTML=`<span class="live-dot"></span> ${c(a.title.slice(0,18))}`,O("stage"),e("sessTitle").textContent=a.title,e("sessRtPill").textContent=a.runtime,e("sessEngPill").textContent=a.engine||a.kind,e("snapCnt").textContent=String(a.snapshot_count||0),B(!!a.is_frozen);const t=e("playerIframe"),n=e("localStage"),i=e("rtBar");i.style.display="none",i.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(a.kind)?(t.style.display="none",t.src="about:blank",n.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=a.is_installer&&a.has_7z?"inline-flex":"none",pe()):(n.style.display="none",t.style.display="block",a.kind==="container"?(i.style.display="flex",i.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">🔊 Sesi Aç</button>',e("btnAudioWs").onclick=()=>ue(a)):a.runtime==="web-html"&&a.coop_url&&a.coop_url!==a.embed_url&&(i.style.display="flex",i.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${a.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=r=>{t.src=r.target.checked?a.coop_url||"":a.embed_url||""}),t.src=a.kind==="container"?a.vnc_url||"":a.embed_url||""),D=window.setInterval(()=>{p&&fetch(`/api/session/${p.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function Z(){if(!document.body.classList.contains("is-stage-fullscreen"))return;document.body.classList.remove("is-stage-fullscreen");const a=e("btnFull");a&&(a.textContent="⛶ Tam Ekran",a.classList.remove("is-active"))}function ee(){var t;const a=!document.body.classList.contains("is-stage-fullscreen");document.body.classList.toggle("is-stage-fullscreen",a);const s=e("btnFull");s&&(s.textContent=a?"◱ Normal":"⛶ Tam Ekran",s.classList.toggle("is-active",a)),a&&((t=window.pywebview)!=null&&t.api)&&window.pywebview.api.get_window_state().then(n=>{var i,o;n.maximized||(o=(i=window.pywebview)==null?void 0:i.api)==null||o.toggle_maximize()})}function ce(){Z(),Q();const a=p==null?void 0:p.session_id;p=null,e("workspace").classList.remove("open","is-frozen-fx"),e("navStagePill").style.display="none",O("url"),a&&fetch(`/api/session/${a}`,{method:"DELETE"}).catch(()=>{}),d("Oturum kapatıldı.","info")}function B(a){var t;p&&(p.is_frozen=a),e("sessFrozenPill").style.display=a?"inline-flex":"none",(t=e("workspace"))==null||t.classList.toggle("is-frozen-fx",a);const s=e("btnFreeze");s&&!s.disabled&&(s.textContent=a?"▶ Devam Et":"❄️ Dondur",s.classList.toggle("btn-warn",a))}function pe(){if(!p)return;const a=p.session_id;z=window.setInterval(async()=>{var o,r;if(p)try{const l=await y(`/api/session/${a}/stats`);if(e("stStatus").textContent=l.running?l.frozen?"Donduruldu":"Çalışıyor":l.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${l.cpu_percent??0}%`,e("stMem").textContent=`${l.memory_mb??0} MB`,e("stPid").textContent=(o=l.pids)!=null&&o.length?`${l.pids[0]}`:"—",e("stUp").textContent=`${l.uptime_sec??0}s`,B(!!l.frozen),l.log_tail){const v=e("localLogPre");v.textContent!==l.log_tail&&(v.textContent=l.log_tail,v.scrollTop=v.scrollHeight)}const g=e("localLoopBox");(r=l.detected_urls)!=null&&r.length&&(g.style.display="block",g.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>🌐 Yerel Sunucu Algılandı: <code>${c(l.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">🪟 Önizle</button>
        </div>`,e("btnLoopOpen").onclick=()=>{y("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l.detected_urls[0]})})});const b=e("localCrashBox");if(l.crashed){b.style.display="block",b.innerHTML=`<div class="alert err">
          <strong>💥 Çökme Kodu: ${c(l.crash_code)}</strong> — ${c(l.crash_diagnosis||"")}
          ${l.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">🔧 Uyumluluk Modunda Aç</button>':""}
        </div>`;const v=e("btnCompatRun");v&&(v.onclick=()=>{e("chkIsolateAppData").checked=!1,te()})}}catch{}},1200);const s=e("localCanvas"),t=e("localHint"),n=location.protocol==="https:"?"wss:":"ws:";T=new WebSocket(`${n}//${location.host}/ws/window-stream/${a}`),T.binaryType="arraybuffer";let i=!1;s.onclick=o=>{const r=s.getBoundingClientRect();!r.width||!r.height||fetch(`/api/session/${a}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(o.clientX-r.left)/r.width,rel_y:(o.clientY-r.top)/r.height})}).catch(()=>{})},T.onmessage=async o=>{var r;if(!(i||!(o.data instanceof ArrayBuffer))){i=!0;try{const l=new DecompressionStream("deflate"),g=await new Response(new Blob([o.data]).stream().pipeThrough(l)).blob(),b=await createImageBitmap(new Blob([g],{type:"image/bmp"}));(s.width!==b.width||s.height!==b.height)&&(s.width=b.width,s.height=b.height),(r=s.getContext("2d"))==null||r.drawImage(b,0,0),b.close(),s.style.display="block",t.style.display="none"}catch{}finally{i=!1}}}}function ue(a){const s=e("btnAudioWs");if(C){try{C.close()}catch{}C=null,s&&(s.textContent="🔊 Sesi Aç"),d("Ses kapatıldı.","info");return}_=new AudioContext({sampleRate:44100});let t=_.currentTime+.05;const n=location.protocol==="https:"?"wss:":"ws:";C=new WebSocket(`${n}//${location.host}${a.audio_ws_path}`),C.binaryType="arraybuffer",C.onmessage=i=>{if(!_||!(i.data instanceof ArrayBuffer))return;const o=new Int16Array(i.data),r=Math.floor(o.length/2);if(!r)return;const l=_.createBuffer(2,r,44100),g=l.getChannelData(0),b=l.getChannelData(1);for(let f=0;f<r;f++)g[f]=o[f*2]/32768,b[f]=o[f*2+1]/32768;const v=_.createBufferSource();v.buffer=l,v.connect(_.destination),t<_.currentTime&&(t=_.currentTime+.02),v.start(t),t+=l.duration},s&&(s.textContent="🔇 Sesi Kapat"),d("Ses akışı açıldı.","ok")}async function te(){var s,t,n;if(!p)return;const a=await y(`/api/session/${p.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((s=e("inpExtraArgs"))==null?void 0:s.value)||"",isolate_appdata:((t=e("chkIsolateAppData"))==null?void 0:t.checked)??!0,hang_guard:((n=e("chkHangGuard"))==null?void 0:n.checked)??!0})});d(`Uygulama başlatıldı (PID: ${a.pid}).`,"ok")}function M(a,s){e("modalTitle").textContent=a,e("modalBody").innerHTML=s;const t=e("modalGeneric");t.classList.add("open");const n=t.querySelector(".modal");n&&(n.classList.remove("modal-pop"),n.offsetWidth,n.classList.add("modal-pop"))}async function j(){const a=await y("/api/cache");e("cacheTotal").textContent=`(${a.items.length} • ${P(a.total_bytes)||"0 KB"})`;const s=e("cacheList");s.innerHTML=a.items.length?a.items.map((t,n)=>`
    <div class="row-item" style="--i:${n}">
      <div><strong>${c(t.title)}</strong><div class="muted">${c(t.engine||t.runtime)} • ${P(t.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${c(t.cache_key)}">▶ Aç</button>
        <button class="btn btn-sm btn-danger" data-del="${c(t.cache_key)}">🗑</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',s.querySelectorAll("[data-launch]").forEach(t=>{t.onclick=()=>void h(t,"Açılıyor...",async()=>{const n=await y(`/api/cache/launch/${encodeURIComponent(t.dataset.launch)}`,{method:"POST"});A(n),d("Önbellekten açıldı!","ok")})}),s.querySelectorAll("[data-del]").forEach(t=>{t.onclick=()=>void h(t,"...",async()=>{await y(`/api/cache/${encodeURIComponent(t.dataset.del)}`,{method:"DELETE"}),d("Önbellek kaydı silindi.","info"),await j()})})}async function H(){const a=await y("/api/sessions/active"),s=e("activeList");s.innerHTML=a.sessions.length?a.sessions.map((t,n)=>`
    <div class="row-item" style="--i:${n}">
      <div><strong>${c(t.title)}</strong> <span class="pill ${t.running?"ok":""}">${t.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${c(t.runtime)} • CPU ${t.cpu_percent}% • ${t.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${c(t.session_id)}">✕</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',s.querySelectorAll("[data-kill]").forEach(t=>{t.onclick=()=>void h(t,"...",async()=>{await y(`/api/session/${encodeURIComponent(t.dataset.kill)}`,{method:"DELETE"}),d("Oturum sonlandırıldı.","info"),await H()})})}async function ye(){const a=await y("/api/security/history");e("secHistList").innerHTML=a.items.slice(0,15).map((s,t)=>`
    <div class="row-item" style="--i:${t}">
      <div><strong>${c(s.filename)}</strong> <span class="pill ${s.verdict==="threat"?"err":s.verdict==="caution"?"warn":"ok"}">${c(s.verdict.toUpperCase())}</span>
        <div class="muted mono">${c(s.sha256.slice(0,24))}...</div></div>
      ${s.gui_url?`<a class="btn btn-sm btn-cyan" href="${c(s.gui_url)}" target="_blank">🌐 VT</a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function W(){const[a,s]=await Promise.all([y("/api/diagnostics/report"),y("/api/system/capabilities")]);e("diagBadge").textContent=String(a.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${s.adb?"Var":"Yok"} • Emulator: ${s.emulator?"Var":"Yok"} • Sistem İmajı: ${(s.system_images||[]).length} • Docker: ${s.docker_available?"Aktif":"Yok"}</div>
    ${a.gaps.map(t=>`<div class="alert warn"><strong>${c(t.area)}</strong>: ${c(t.impact)}</div>`).join("")}
    ${a.events.slice(0,10).map((t,n)=>`<div class="row-item" style="--i:${n}"><span>[${c(t.severity)}] ${c(t.title)}</span><span class="pill">${t.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}function ve(){document.querySelectorAll(".nav-pill").forEach(t=>{t.onclick=()=>O(t.dataset.tab||"url")}),e("chkCoverOverlay").onchange=t=>{const n=t.target.checked;fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ui_prefs:{controls:{chkCoverOverlay:n}}})}).catch(()=>{}),w&&Y(w),d(n?"Önizleme bilgileri görsel üstü cam adacığa alındı.":"Önizleme bilgileri görsel altına alındı.","info")},e("btnInspect").onclick=()=>void K(!1),e("inpUrl").onkeydown=t=>{t.key==="Enter"&&K(!1)},e("btnOpenWinApp").onclick=()=>void h(e("btnOpenWinApp"),"Açılıyor...",()=>F("window")),e("btnOpenIframeApp").onclick=()=>void h(e("btnOpenIframeApp"),"Açılıyor...",()=>F("iframe")),e("btnLaunchUrl").onclick=()=>void h(e("btnLaunchUrl"),"Başlatılıyor...",()=>X()),e("btnLiveLog").onclick=()=>void h(e("btnLiveLog"),"Log...",async()=>{const t=await y("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",t.open),d(t.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{O("engines"),d("Tanılama ve motor listesi açıldı.","info")},e("btnQuickOpen").onclick=()=>void h(e("btnQuickOpen"),"Seçiliyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});if(!t.path)return;const n=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t.path,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});A(n),d(`Açıldı: ${n.title}`,"ok")}),e("btnHeaderClearCache").onclick=()=>void h(e("btnHeaderClearCache"),"Temizleniyor...",async()=>{const t=await y("/api/cache",{method:"DELETE"});d(`Önbellek temizlendi (${t.removed} öğe).`,"ok")}),e("btnWindowSize").onclick=()=>{var n;const t=((n=e("selResolution"))==null?void 0:n.value)||"1280x720";M("✏️ Pencere & Çözünürlük Boyutu",`
      <div class="quick-try">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(i=>`<button class="btn ${t===i?"btn-primary":""}" data-sz="${i}">${i}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(i=>{i.onclick=()=>void h(i,"Ayarlanıyor...",async()=>{var g,b;const[o,r]=i.dataset.sz.split("x").map(Number);await y("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:o,height:r},launch_defaults:{resolution:i.dataset.sz}})});const l=e("selResolution");l&&Array.from(l.options).some(v=>v.value===i.dataset.sz)&&(l.value=i.dataset.sz),(b=(g=window.pywebview)==null?void 0:g.api)!=null&&b.set_window_size&&await window.pywebview.api.set_window_size(o,r,!0),e("modalGeneric").classList.remove("open"),d(`Pencere boyutu ${i.dataset.sz} olarak ayarlandı.`,"ok")})})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void h(e("btnPickFile"),"Bekleniyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});t.path&&(e("inpLocalPath").value=t.path,d("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void h(e("btnPickFolder"),"Bekleniyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});t.path&&(e("inpLocalPath").value=t.path,d("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void h(e("btnOpenLocal"),"Açılıyor...",async()=>{const t=e("inpLocalPath").value.trim();if(!t){d("Önce dosya veya klasör seçin.","warn");return}const n=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});A(n),d(`Açıldı: ${n.title}`,"ok")});const a=e("dropZone"),s=async t=>{d(`Yükleniyor: ${t.name}...`,"info");const n=new FormData;n.append("file",t),n.append("runtime_override",e("selRuntimeOverride").value),n.append("resolution",e("selResolution").value);const i=await y("/api/upload",{method:"POST",body:n});A(i),d(`Hazır: ${i.title}`,"ok")};a.onclick=()=>e("fileUpIn").click(),e("btnUploadFile").onclick=()=>e("fileUpIn").click(),e("btnUploadFolder").onclick=()=>e("folderUpIn").click(),e("fileUpIn").onchange=t=>{var i;const n=(i=t.target.files)==null?void 0:i[0];n&&s(n).catch(o=>d(o.message,"err"))},e("folderUpIn").onchange=async t=>{const n=t.target.files;n!=null&&n.length&&await h(e("btnUploadFolder"),"Yükleniyor...",async()=>{const i=new FormData;for(const r of Array.from(n))i.append("files",r),i.append("rel_paths",r.webkitRelativePath||r.name);i.append("runtime_override",e("selRuntimeOverride").value),i.append("resolution",e("selResolution").value);const o=await y("/api/upload-multi",{method:"POST",body:i});A(o),d("Klasör yüklendi ve açıldı.","ok")})},a.ondragover=t=>{t.preventDefault(),a.classList.add("dragover")},a.ondragleave=()=>a.classList.remove("dragover"),a.ondrop=async t=>{var n,i,o,r,l;t.preventDefault(),a.classList.remove("dragover");try{const g=(n=t.dataTransfer)==null?void 0:n.items,b=g==null?void 0:g[0],v=(i=b==null?void 0:b.webkitGetAsEntry)==null?void 0:i.call(b);if(v!=null&&v.isDirectory&&g){d("Klasör yükleniyor...","info");const u=[],m=async(k,S="")=>{if(k.isFile&&k.file){const $=await new Promise(E=>k.file(E));u.push({file:$,rel:S+$.name})}else if(k.isDirectory&&k.createReader){const $=k.createReader();for(;;){const E=await new Promise(R=>$.readEntries(R));if(!E.length)break;for(const R of E)await m(R,`${S}${k.name}/`)}}};for(let k=0;k<g.length;k++){const S=g[k],$=(o=S.webkitGetAsEntry)==null?void 0:o.call(S);$&&await m($)}const x=new FormData;u.forEach(k=>{x.append("files",k.file),x.append("rel_paths",k.rel)}),x.append("runtime_override",e("selRuntimeOverride").value),x.append("resolution",e("selResolution").value),A(await y("/api/upload-multi",{method:"POST",body:x})),d("Klasör hazır!","ok");return}const f=(l=(r=t.dataTransfer)==null?void 0:r.files)==null?void 0:l[0];f&&await s(f)}catch(g){d(g.message,"err")}},e("btnRefreshCache").onclick=()=>void h(e("btnRefreshCache"),"...",async()=>{await j(),d("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void h(e("btnClearCache"),"Siliniyor...",async()=>{const t=await y("/api/cache",{method:"DELETE"});await j(),d(`Önbellek temizlendi (${t.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void h(e("btnRefreshActive"),"...",async()=>{await H(),d("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void h(e("btnStopAll"),"Durduruluyor...",async()=>{const t=await y("/api/sessions/stop-all",{method:"POST"});await H(),d(`${t.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void h(e("btnCheckLimits"),"Kontrol...",async()=>{var i,o;const n=`VirusTotal Dakikalık Kullanım: ${((o=(i=(await y("/api/security/limits")).limits)==null?void 0:i.virustotal)==null?void 0:o.local_minute_used)??0}/4`;e("secLimitsBox").textContent=n,d(n,"info")}),e("btnSaveKeys").onclick=()=>void h(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const t=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,n=await y("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:t})});e("vaultPill").textContent=`${[n.has_vt_key,n.has_mb_key,n.has_itch_key].filter(Boolean).length} Anahtar`,d("API anahtarları şifreli kasaya kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void h(e("btnClearKeys"),"Siliniyor...",async()=>{await y("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",d("Kayıtlı tüm API anahtarları temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void h(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const t=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};t.forEach(o=>{var r;n[o]=((r=e(`hk_${o}`))==null?void 0:r.value.trim())||""});const i=await y("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})});d(`Global kısayollar aktif (${i.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void h(e("btnDiagRefresh"),"...",async()=>{await W(),d("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void h(e("btnDiagClear"),"...",async()=>{await y("/api/diagnostics",{method:"DELETE"}),await W(),d("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void h(e("btnRunLocal"),"Başlatılıyor...",te),e("btnStopLocal").onclick=()=>void h(e("btnStopLocal"),"Durduruluyor...",async()=>{p&&(await y(`/api/session/${p.session_id}/stop-local`,{method:"POST"}),d("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void h(e("btnFocusLocal"),"...",async()=>{if(!p)return;const t=await y(`/api/session/${p.session_id}/focus`,{method:"POST"});d(t.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",t.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void h(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{p&&(A(await y(`/api/session/${p.session_id}/unpack-installer`,{method:"POST"})),d("Kurulum paketi 7z ile çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>ce(),e("btnFull").onclick=()=>ee(),window.addEventListener("keydown",t=>{t.key==="Escape"&&document.body.classList.contains("is-stage-fullscreen")&&Z()}),e("btnVpad").onclick=()=>{const t=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",t),d(t?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var t;p&&(p.kind==="browser"?(t=e("playerIframe").contentWindow)==null||t.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${p.session_id}/screenshot`,"_blank"),d("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void h(e("btnFreeze"),"İşleniyor...",async()=>{var i,o;if(!p)return;const t=p.session_id,n=e("playerIframe");p.is_frozen?(await y(`/api/session/${t}/unfreeze`,{method:"POST"}),B(!1),(i=n.contentWindow)==null||i.postMessage({type:"unfreeze"},"*"),d("Uygulama devam ettirildi.","ok")):(await y(`/api/session/${t}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),B(!0),(o=n.contentWindow)==null||o.postMessage({type:"freeze"},"*"),d("Uygulama donduruldu ve kaydedildi.","warn"))}),e("btnQuickSnap").onclick=()=>void h(e("btnQuickSnap"),"Kaydediliyor...",async()=>{p&&(await y(`/api/session/${p.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),p.snapshot_count=(p.snapshot_count||0)+1,e("snapCnt").textContent=String(p.snapshot_count),d("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void h(e("btnSnapsModal"),"...",async()=>{if(!p)return;const t=await y(`/api/session/${p.session_id}/snapshots`);M("🗂️ Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${p.session_id}/export-saves">⬇ .ZIP İndir</a>
      </div>
      ${t.snapshots.map((n,i)=>`
        <div class="row-item" style="--i:${i}">
          <div><strong>${c(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${P(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${c(n.snapshot_id)}">♻️ Geri Yükle</button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=()=>void h(n,"Yükleniyor...",async()=>{var o;(await y(`/api/session/${p.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((o=e("playerIframe").contentWindow)==null||o.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open"),d("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void h(e("btnFilesModal"),"...",async()=>{if(!p)return;const t=await y(`/api/session/${p.session_id}/files`);M("📁 Dosyalar & Giriş Noktası",`
      ${(p.candidates||[]).map((n,i)=>`
        <div class="row-item" style="--i:${i}"><code>${c(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${c(n.path)}">▶ Buradan Başlat</button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${t.files.map((n,i)=>`<div class="row-item" style="--i:${i}"><span class="mono">${c(n.path)}</span><span class="muted">${P(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=()=>void h(n,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),A(await y(`/api/session/${p.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),d(`Giriş noktası değiştirildi: ${n.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void h(e("btnSecModal"),"Taranıyor...",async()=>{if(!p)return;M("🛡️ Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${q()}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Windows Defender &amp; VirusTotal Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const t=await y("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:p.session_id,use_defender:!0})});p.security_report=t;const n=t.verdict==="threat"?"err":t.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${c(t.verdict.toUpperCase())}</strong> • ${c(t.filename)}<div class="mono">${c(t.sha256)}</div></div>
      ${(t.reasons||[]).map((i,o)=>`<div class="row-item" style="--i:${o}">${c(i)}</div>`).join("")}
      ${t.gui_url?`<a class="btn btn-cyan" href="${c(t.gui_url)}" target="_blank">🌐 VirusTotal Sayfası</a>`:""}
    `,d(`Tarama sonucu: ${t.verdict.toUpperCase()}`,n==="err"?"err":n==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(t=>{const n=t.dataset.key||"",i=o=>{var r;p&&(p.kind==="browser"?(r=e("playerIframe").contentWindow)==null||r.postMessage({type:"retro_key",key:n,down:o},"*"):fetch(`/api/session/${p.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:o})}).catch(()=>{}))};t.addEventListener("pointerdown",o=>{o.preventDefault(),i(!0)}),t.addEventListener("pointerup",o=>{o.preventDefault(),i(!1)}),t.addEventListener("pointercancel",()=>i(!1))})}async function be(){var t,n,i,o,r,l,g,b;await ne(),re(),de(),ve(),G(),window.addEventListener("pywebviewready",G),window.addEventListener("unhandledrejection",v=>{var u;const f=((u=v.reason)==null?void 0:u.message)||String(v.reason||"");f&&d(f,"err")}),window.launchAndroidVmSession=(v,f)=>{var u,m;(m=(u=e("playerIframe"))==null?void 0:u.contentWindow)==null||m.postMessage({type:"vm_launch_confirmed",gpu_mode:(f==null?void 0:f.gpu_mode)||"angle_indirect",resolution:(f==null?void 0:f.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(v,f="auto")=>{var u,m,x,k;if(p)try{const S=await y(`/api/session/${p.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:f})});(m=(u=e("playerIframe"))==null?void 0:u.contentWindow)==null||m.postMessage({type:"android_launch_status",message:S.message||S.backend},"*")}catch(S){(k=(x=e("playerIframe"))==null?void 0:x.contentWindow)==null||k.postMessage({type:"android_launch_status",message:S.message},"*")}};try{const v=await y("/api/health");e("hdrVer").textContent=`v${v.version}`,e("diagBadge").textContent=String(v.diagnostics_count||0),e("btnLiveLog").classList.toggle("is-active",!!v.live_log_open)}catch{}try{const v=await y("/api/settings"),f=((n=(t=v.settings)==null?void 0:t.hotkeys)==null?void 0:n.bindings)||{};Object.keys(f).forEach(x=>{const k=e(`hk_${x}`);k&&f[x]&&(k.value=f[x])});const u=[(i=v.secrets)==null?void 0:i.has_vt_key,(o=v.secrets)==null?void 0:o.has_mb_key,(r=v.secrets)==null?void 0:r.has_itch_key].filter(Boolean).length;e("vaultPill").textContent=`${u} Anahtar`;const m=!!((b=(g=(l=v.settings)==null?void 0:l.ui_prefs)==null?void 0:g.controls)!=null&&b.chkCoverOverlay);e("chkCoverOverlay").checked=m}catch{}window.setInterval(async()=>{var v,f;try{const u=await y("/api/hotkeys/events");for(const m of u.events)m.ts<=J||(J=m.ts,m.action==="fullscreen"?ee():m.action==="vpad"?(v=e("btnVpad"))==null||v.click():m.action==="freeze"?(B(!0),d("Global kısayol: Donduruldu","warn")):m.action==="unfreeze"?(B(!1),d("Global kısayol: Devam","ok")):m.action==="livelog"&&((f=e("btnLiveLog"))==null||f.classList.toggle("is-active",!!m.open)))}catch{}},700);const a=new URLSearchParams(location.search),s=a.get("url");s&&(e("inpUrl").value=s,await K(a.get("autolaunch")==="1"))}be();
