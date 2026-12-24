(function(){const i=document.createElement("link").relList;if(i&&i.supports&&i.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();async function y(a,i={}){const t=await fetch(a,i),n=(t.headers.get("content-type")||"").toLowerCase();let s={};if(n.includes("application/json"))s=await t.json().catch(()=>({}));else{const o=await t.text().catch(()=>"");try{s=JSON.parse(o)}catch{s={detail:o}}}if(!t.ok)throw new Error(String(s.detail||`HTTP ${t.status}`));return s}function v(a){return String(a??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]||i)}function P(a){return!a||a<=0?"":a>=1024**3?`${(a/1024**3).toFixed(2)} GB`:a>=1024**2?`${(a/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(a/1024))} KB`}let R={};const Q={windows:"⊞",microsoft:"⊞",linux:"🐧",apple:"",android:"🤖",html5:"🌐",excalidraw:"✎",photopea:"◈",diagramsdotnet:"◫",fdroid:"📱",internetarchive:"🏛",gitlab:"🦊",huggingface:"🤗",github:"⌘",itchdotio:"🎮",scoop:"⚡",docker:"🐳",python:"🐍",java:"☕",unity:"❖",godot:"⚙",unreal:"U",retroarch:"🕹",dosbox:"💾",ruffle:"⚡",love2d:"♥",electron:"⚛",virustotal:"🛡"};async function Z(){try{const a=await fetch("/static/icons/manifest.json");a.ok&&(R=await a.json())}catch{R={}}}function U(a,i=16){const t=a.toLowerCase().replace(/[^a-z0-9_-]/g,""),n=R[t]||`${t}.svg`,s=Q[t]||t.slice(0,1).toUpperCase();return`<span class="brand-ic" style="width:${i}px;height:${i}px;">
    <img src="/static/icons/${v(n)}" alt="" width="${i}" height="${i}"
      onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
    <span class="ic-fb" style="display:none;">${v(s)}</span>
  </span>`}function N(){var r;const a=(r=window.pywebview)==null?void 0:r.api;if(!a)return;document.body.classList.add("pywebview-mode");const i=document.getElementById("titlebarDrag");i&&(i.onmousedown=l=>{var d,p;l.button!==0||l.detail!==1||(d=l.target)!=null&&d.closest("button, a, input, select, .no-drag")||(l.preventDefault(),(p=a.start_native_drag)==null||p.call(a))},i.ondblclick=l=>{var d;(d=l.target)!=null&&d.closest("button, a, input, select, .no-drag")||a.toggle_maximize().then(p=>{const b=document.getElementById("btnWinMax");b&&(b.textContent=p?"❐":"▢")})}),document.querySelectorAll(".win-edge").forEach(l=>{l.onmousedown=d=>{if(d.button!==0)return;d.preventDefault();const p=l.dataset.edge||"se";a.begin_resize(p);const b=async()=>{window.removeEventListener("mouseup",b);const f=await a.end_resize().catch(()=>a.get_window_state());fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:f})}).catch(()=>{})};window.addEventListener("mouseup",b)}});const t=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),s=document.getElementById("btnWinMax"),o=document.getElementById("btnWinClose");t&&(t.onclick=async()=>{const l=await a.toggle_pin();t.classList.toggle("is-active",!!l)}),n&&(n.onclick=()=>{a.minimize()}),s&&(s.onclick=async()=>{const l=await a.toggle_maximize();s.textContent=l?"❐":"▢"}),o&&(o.onclick=()=>{a.close()})}const ee=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],te=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}];function M(a=""){return`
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
  `}let g=null,u=null,S=null,D=null,T=null,L=null,x=null,z=null,J=0;function e(a){return document.getElementById(a)}function c(a,i="info"){const t=e("toastStack");if(!t)return;const n=document.createElement("div");n.className=`toast ${i}`,n.textContent=a,t.appendChild(n),window.setTimeout(()=>{n.style.opacity="0",n.style.transition="opacity 0.2s",window.setTimeout(()=>n.remove(),220)},i==="err"?5e3:2800)}async function m(a,i,t){if(a!=null&&a.disabled)return;const n=a==null?void 0:a.querySelector(".btn-lbl"),s=n?n.innerHTML:a?a.innerHTML:"";if(a){a.disabled=!0;const o=`<span class="spin"></span> ${v(i)}`;n?n.innerHTML=o:a.innerHTML=o}try{await t()}catch(o){c(o.message||"İşlem başarısız.","err")}finally{a&&(a.disabled=!1,n?n.innerHTML=s:a.innerHTML=s)}}function ae(){const a=e("app");a&&(a.innerHTML=`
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
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">📌</button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült">—</button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt">▢</button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">✕</button>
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
                <svg class="hyper-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <rect class="h-outer" x="2" y="2" width="96" height="96" rx="5" vector-effect="non-scaling-stroke" />
                  <rect class="h-mid" x="10" y="15" width="80" height="70" rx="3" vector-effect="non-scaling-stroke" />
                  <rect class="h-core" x="18" y="26" width="64" height="48" rx="2" vector-effect="non-scaling-stroke" />
                  <line class="h-ray" x1="2" y1="2" x2="18" y2="26" vector-effect="non-scaling-stroke" />
                  <line class="h-ray" x1="98" y1="2" x2="82" y2="26" vector-effect="non-scaling-stroke" />
                  <line class="h-ray" x1="98" y1="98" x2="82" y2="74" vector-effect="non-scaling-stroke" />
                  <line class="h-ray" x1="2" y1="98" x2="18" y2="74" vector-effect="non-scaling-stroke" />
                </svg>
                <span class="btn-lbl">🔍 İncele &amp; Aç</span>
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
            <div class="tess-loader-box">${M()}</div>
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
            <div class="card-h">
              <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                <img id="insCover" src="" alt="" style="width:48px;height:48px;border-radius:10px;object-fit:cover;display:none;border:1px solid var(--border);" />
                <div style="min-width:0;">
                  <div id="insTitle" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
                  <div class="muted" id="insSub"></div>
                </div>
              </div>
              <span class="pill cyan" id="insKind"></span>
            </div>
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

          <div class="loader-stage" id="jobCard" style="display:none;">
            <div class="tess-loader-box">${M()}</div>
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
              <div class="tess-drop-wrap">${M("tess-drop")}</div>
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
  `)}function W(a){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===a)}),document.querySelectorAll(".tab-sec").forEach(i=>{const t=i.id===`sec-${a}`;i.style.display=t?"flex":"none",i.style.flexDirection="column",i.style.gap="14px",i.classList.remove("tab-enter"),t&&(i.offsetWidth,i.classList.add("tab-enter"))}),a==="cache"&&K(),a==="active"&&j(),a==="security"&&de(),a==="engines"&&G()}function ne(){const a=e("presetChips");a&&(a.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+ee.map(t=>`
      <button class="chip" data-preset="${v(t.url)}" data-action="${v(t.action||"")}">
        ${U(t.slug,15)}<span>${v(t.label)}</span>
      </button>`).join(""),a.querySelectorAll(".chip").forEach(t=>{t.onclick=()=>{if(t.dataset.action==="local"){W("local"),c("Bilgisayardan Aç sekmesine geçildi.","info");return}const n=e("inpUrl");n&&t.dataset.preset&&(n.value=t.dataset.preset,I(!1))}}));const i=e("engineGrid");i&&(i.innerHTML=te.map((t,n)=>`
      <div class="engine-tile" style="--i:${n}">
        <div class="tile-corners" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        ${U(t.slug,22)}
        <div><div style="font-weight:700;">${v(t.name)}</div><div class="muted">${v(t.desc)}</div></div>
      </div>`).join(""))}async function I(a=!1){var o;const i=((o=e("inpUrl"))==null?void 0:o.value.trim())||"";if(!i){c("Lütfen bir URL veya kısayol girin.","warn");return}const t=e("btnInspect"),n=e("inspectAlert"),s=e("inspectLoaderCard");n&&(n.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),s&&(e("insLoadUrl").textContent=i,s.style.display="flex"),await m(t,"İnceleniyor...",async()=>{var r,l,d;try{const p=((r=e("itchApiKeyInput"))==null?void 0:r.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"";g=await y("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:i,api_key:p})}),s&&(s.style.display="none"),ie(g),c(`İncelendi: ${g.title}`,"ok"),a&&(g.source_kind==="webapp"?await F(g.allows_iframe?"iframe":"window"):(d=g.uploads)!=null&&d.length&&await q())}catch(p){throw s&&(s.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),n&&(n.innerHTML=`<div class="alert err">${v(p.message)}</div>`),p}})}function ie(a){e("inspectCard").style.display="flex";const i=e("insCover");i&&(a.cover_url?(i.src=a.cover_url,i.style.display="block"):i.style.display="none"),e("insTitle").textContent=a.title||a.canonical_url,e("insSub").textContent=a.author||"",e("insKind").textContent=a.source_kind||"paket",e("insNotice").innerHTML=a.notice?`<div class="alert ${a.requires_manual_upload?"warn":"info"}">${v(a.notice)}</div>`:"";const t=a.source_kind==="webapp",n=e("insWebappBtns"),s=e("insUploadsList"),o=e("insLaunchBar");if(t){n.style.display="flex",e("btnOpenIframeApp").style.display=a.allows_iframe?"inline-flex":"none",s.innerHTML="",o.style.display="none";return}n.style.display="none";const r=a.uploads||[];if(!r.length){s.innerHTML="",o.style.display="none";return}const l=a.recommended_upload_id||r[0].id;s.innerHTML=r.map((d,p)=>{const b=d.id===l,f=(d.platforms||[]).map(h=>U(h==="osx"?"apple":h==="html"?"html5":h,14)).join("");return`
      <label class="upload-row ${b?"selected":""}" style="--i:${p}">
        <input type="radio" name="radUp" value="${v(d.id)}" ${b?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${v(d.display_name||d.filename)}</span>
            ${d.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${f}
          </div>
          <div class="muted">${v(d.compat_reason||"")} ${d.size_text?"• "+v(d.size_text):""}</div>
        </div>
      </label>`}).join(""),s.querySelectorAll(".upload-row").forEach(d=>{d.onclick=()=>{s.querySelectorAll(".upload-row").forEach(p=>p.classList.remove("selected")),d.classList.add("selected")}}),o.style.display="flex"}function V(a){const t=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(a));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([s,o])=>{const r=e(s);r&&(r.classList.remove("active","done"),a==="cache_hit"?r.classList.add(o>=4?"active":"done"):t>o?r.classList.add("done"):(t===o||o===2&&t===3)&&r.classList.add("active"))})}async function F(a){if(!g)return;const i=await y("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:g.canonical_url||g.url,title:g.title,mode:a})});_(i),c(a==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function q(){var o,r,l,d,p,b;if(!((o=g==null?void 0:g.uploads)!=null&&o.length))return;const a=document.querySelector('input[name="radUp"]:checked'),i=g.uploads.find(f=>f.id===(a==null?void 0:a.value))||g.uploads[0],t=e("jobCard");t.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",V("resolving");const n=((r=e("itchApiKeyInput"))==null?void 0:r.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"",{job_id:s}=await y("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:g.url,upload_id:i.id,api_key:n,direct_url:i.direct_url||"",filename:i.filename||"",runtime_override:((d=e("selRuntimeOverride"))==null?void 0:d.value)||"auto",resolution:((p=e("selResolution"))==null?void 0:p.value)||"1280x720",title:g.title||i.filename,bypass_cache:((b=e("chkBypassCache"))==null?void 0:b.checked)||!1})});c("İndirme ve hazırlık başlatıldı...","info"),S&&S.close(),S=new EventSource(`/api/jobs/${s}/events`),S.onmessage=f=>{const h=JSON.parse(f.data);V(h.stage),e("jobMsg").textContent=h.message||"",e("jobPct").textContent=`${Math.round(h.percent||0)}%`,e("jobFill").style.width=`${h.percent||0}%`;const w=[];if(h.speed_mbps&&w.push(`⚡ ${h.speed_mbps} MB/s`),h.eta_sec!=null&&w.push(`⏱ Kalan: ${h.eta_sec}s`),h.downloaded_bytes&&w.push(`📦 ${P(h.downloaded_bytes)}${h.total_bytes?" / "+P(h.total_bytes):""}`),e("jobMeta").textContent=w.join("   •   "),h.stage==="done"&&h.session)S==null||S.close(),t.style.display="none",_(h.session),c("Oturum hazır!","ok");else if(h.stage==="error"){S==null||S.close();const A=h.error||h.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${v(A)}</div>`,c(A,"err")}}}function Y(){if(D&&(clearInterval(D),D=null),z&&(clearInterval(z),z=null),T){try{T.close()}catch{}T=null}if(L){try{L.close()}catch{}L=null}if(x){try{x.close()}catch{}x=null}}function _(a){Y(),u=a,e("headerWrap").style.display="none",e("mainArea").style.display="none",e("workspace").classList.add("open"),e("sessTitle").textContent=a.title,e("sessRtPill").textContent=a.runtime,e("sessEngPill").textContent=a.engine||a.kind,e("snapCnt").textContent=String(a.snapshot_count||0),O(!!a.is_frozen);const i=e("playerIframe"),t=e("localStage"),n=e("rtBar");n.style.display="none",n.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(a.kind)?(i.style.display="none",i.src="about:blank",t.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=a.is_installer&&a.has_7z?"inline-flex":"none",oe()):(t.style.display="none",i.style.display="block",a.kind==="container"?(n.style.display="flex",n.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">🔊 Sesi Aç</button>',e("btnAudioWs").onclick=()=>le(a)):a.runtime==="web-html"&&a.coop_url&&a.coop_url!==a.embed_url&&(n.style.display="flex",n.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${a.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=o=>{i.src=o.target.checked?a.coop_url||"":a.embed_url||""}),i.src=a.kind==="container"?a.vnc_url||"":a.embed_url||""),z=window.setInterval(()=>{u&&fetch(`/api/session/${u.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function se(){Y();const a=u==null?void 0:u.session_id;u=null,e("workspace").classList.remove("open","is-frozen-fx"),e("headerWrap").style.display="block",e("mainArea").style.display="block",a&&fetch(`/api/session/${a}`,{method:"DELETE"}).catch(()=>{}),c("Oturum kapatıldı.","info")}function O(a){var t;u&&(u.is_frozen=a),e("sessFrozenPill").style.display=a?"inline-flex":"none",(t=e("workspace"))==null||t.classList.toggle("is-frozen-fx",a);const i=e("btnFreeze");i&&!i.disabled&&(i.textContent=a?"▶ Devam Et":"❄️ Dondur",i.classList.toggle("btn-warn",a))}function oe(){if(!u)return;const a=u.session_id;D=window.setInterval(async()=>{var o,r;if(u)try{const l=await y(`/api/session/${a}/stats`);if(e("stStatus").textContent=l.running?l.frozen?"Donduruldu":"Çalışıyor":l.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${l.cpu_percent??0}%`,e("stMem").textContent=`${l.memory_mb??0} MB`,e("stPid").textContent=(o=l.pids)!=null&&o.length?`${l.pids[0]}`:"—",e("stUp").textContent=`${l.uptime_sec??0}s`,O(!!l.frozen),l.log_tail){const b=e("localLogPre");b.textContent!==l.log_tail&&(b.textContent=l.log_tail,b.scrollTop=b.scrollHeight)}const d=e("localLoopBox");(r=l.detected_urls)!=null&&r.length&&(d.style.display="block",d.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>🌐 Yerel Sunucu Algılandı: <code>${v(l.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">🪟 Önizle</button>
        </div>`,e("btnLoopOpen").onclick=()=>{y("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l.detected_urls[0]})})});const p=e("localCrashBox");if(l.crashed){p.style.display="block",p.innerHTML=`<div class="alert err">
          <strong>💥 Çökme Kodu: ${v(l.crash_code)}</strong> — ${v(l.crash_diagnosis||"")}
          ${l.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">🔧 Uyumluluk Modunda Aç</button>':""}
        </div>`;const b=e("btnCompatRun");b&&(b.onclick=()=>{e("chkIsolateAppData").checked=!1,X()})}}catch{}},1200);const i=e("localCanvas"),t=e("localHint"),n=location.protocol==="https:"?"wss:":"ws:";T=new WebSocket(`${n}//${location.host}/ws/window-stream/${a}`),T.binaryType="arraybuffer";let s=!1;i.onclick=o=>{const r=i.getBoundingClientRect();!r.width||!r.height||fetch(`/api/session/${a}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(o.clientX-r.left)/r.width,rel_y:(o.clientY-r.top)/r.height})}).catch(()=>{})},T.onmessage=async o=>{var r;if(!(s||!(o.data instanceof ArrayBuffer))){s=!0;try{const l=new DecompressionStream("deflate"),d=await new Response(new Blob([o.data]).stream().pipeThrough(l)).blob(),p=await createImageBitmap(new Blob([d],{type:"image/bmp"}));(i.width!==p.width||i.height!==p.height)&&(i.width=p.width,i.height=p.height),(r=i.getContext("2d"))==null||r.drawImage(p,0,0),p.close(),i.style.display="block",t.style.display="none"}catch{}finally{s=!1}}}}function le(a){const i=e("btnAudioWs");if(L){try{L.close()}catch{}L=null,i&&(i.textContent="🔊 Sesi Aç"),c("Ses kapatıldı.","info");return}x=new AudioContext({sampleRate:44100});let t=x.currentTime+.05;const n=location.protocol==="https:"?"wss:":"ws:";L=new WebSocket(`${n}//${location.host}${a.audio_ws_path}`),L.binaryType="arraybuffer",L.onmessage=s=>{if(!x||!(s.data instanceof ArrayBuffer))return;const o=new Int16Array(s.data),r=Math.floor(o.length/2);if(!r)return;const l=x.createBuffer(2,r,44100),d=l.getChannelData(0),p=l.getChannelData(1);for(let f=0;f<r;f++)d[f]=o[f*2]/32768,p[f]=o[f*2+1]/32768;const b=x.createBufferSource();b.buffer=l,b.connect(x.destination),t<x.currentTime&&(t=x.currentTime+.02),b.start(t),t+=l.duration},i&&(i.textContent="🔇 Sesi Kapat"),c("Ses akışı açıldı.","ok")}async function X(){var i,t,n;if(!u)return;const a=await y(`/api/session/${u.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((i=e("inpExtraArgs"))==null?void 0:i.value)||"",isolate_appdata:((t=e("chkIsolateAppData"))==null?void 0:t.checked)??!0,hang_guard:((n=e("chkHangGuard"))==null?void 0:n.checked)??!0})});c(`Uygulama başlatıldı (PID: ${a.pid}).`,"ok")}function B(a,i){e("modalTitle").textContent=a,e("modalBody").innerHTML=i;const t=e("modalGeneric");t.classList.add("open");const n=t.querySelector(".modal");n&&(n.classList.remove("modal-pop"),n.offsetWidth,n.classList.add("modal-pop"))}async function K(){const a=await y("/api/cache");e("cacheTotal").textContent=`(${a.items.length} • ${P(a.total_bytes)||"0 KB"})`;const i=e("cacheList");i.innerHTML=a.items.length?a.items.map((t,n)=>`
    <div class="row-item" style="--i:${n}">
      <div><strong>${v(t.title)}</strong><div class="muted">${v(t.engine||t.runtime)} • ${P(t.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${v(t.cache_key)}">▶ Aç</button>
        <button class="btn btn-sm btn-danger" data-del="${v(t.cache_key)}">🗑</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',i.querySelectorAll("[data-launch]").forEach(t=>{t.onclick=()=>void m(t,"Açılıyor...",async()=>{const n=await y(`/api/cache/launch/${encodeURIComponent(t.dataset.launch)}`,{method:"POST"});_(n),c("Önbellekten açıldı!","ok")})}),i.querySelectorAll("[data-del]").forEach(t=>{t.onclick=()=>void m(t,"...",async()=>{await y(`/api/cache/${encodeURIComponent(t.dataset.del)}`,{method:"DELETE"}),c("Önbellek kaydı silindi.","info"),await K()})})}async function j(){const a=await y("/api/sessions/active"),i=e("activeList");i.innerHTML=a.sessions.length?a.sessions.map((t,n)=>`
    <div class="row-item" style="--i:${n}">
      <div><strong>${v(t.title)}</strong> <span class="pill ${t.running?"ok":""}">${t.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${v(t.runtime)} • CPU ${t.cpu_percent}% • ${t.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${v(t.session_id)}">✕</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',i.querySelectorAll("[data-kill]").forEach(t=>{t.onclick=()=>void m(t,"...",async()=>{await y(`/api/session/${encodeURIComponent(t.dataset.kill)}`,{method:"DELETE"}),c("Oturum sonlandırıldı.","info"),await j()})})}async function de(){const a=await y("/api/security/history");e("secHistList").innerHTML=a.items.slice(0,15).map((i,t)=>`
    <div class="row-item" style="--i:${t}">
      <div><strong>${v(i.filename)}</strong> <span class="pill ${i.verdict==="threat"?"err":i.verdict==="caution"?"warn":"ok"}">${v(i.verdict.toUpperCase())}</span>
        <div class="muted mono">${v(i.sha256.slice(0,24))}...</div></div>
      ${i.gui_url?`<a class="btn btn-sm btn-cyan" href="${v(i.gui_url)}" target="_blank">🌐 VT</a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function G(){const[a,i]=await Promise.all([y("/api/diagnostics/report"),y("/api/system/capabilities")]);e("diagBadge").textContent=String(a.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${i.adb?"Var":"Yok"} • Emulator: ${i.emulator?"Var":"Yok"} • Sistem İmajı: ${(i.system_images||[]).length} • Docker: ${i.docker_available?"Aktif":"Yok"}</div>
    ${a.gaps.map(t=>`<div class="alert warn"><strong>${v(t.area)}</strong>: ${v(t.impact)}</div>`).join("")}
    ${a.events.slice(0,10).map((t,n)=>`<div class="row-item" style="--i:${n}"><span>[${v(t.severity)}] ${v(t.title)}</span><span class="pill">${t.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}function re(){document.querySelectorAll(".nav-pill").forEach(t=>{t.onclick=()=>W(t.dataset.tab||"url")}),e("btnInspect").onclick=()=>void I(!1),e("inpUrl").onkeydown=t=>{t.key==="Enter"&&I(!1)},e("btnOpenWinApp").onclick=()=>void m(e("btnOpenWinApp"),"Açılıyor...",()=>F("window")),e("btnOpenIframeApp").onclick=()=>void m(e("btnOpenIframeApp"),"Açılıyor...",()=>F("iframe")),e("btnLaunchUrl").onclick=()=>void m(e("btnLaunchUrl"),"Başlatılıyor...",()=>q()),e("btnLiveLog").onclick=()=>void m(e("btnLiveLog"),"Log...",async()=>{const t=await y("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",t.open),c(t.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{W("engines"),c("Tanılama ve motor listesi açıldı.","info")},e("btnQuickOpen").onclick=()=>void m(e("btnQuickOpen"),"Seçiliyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});if(!t.path)return;const n=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t.path,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});_(n),c(`Açıldı: ${n.title}`,"ok")}),e("btnHeaderClearCache").onclick=()=>void m(e("btnHeaderClearCache"),"Temizleniyor...",async()=>{const t=await y("/api/cache",{method:"DELETE"});c(`Önbellek temizlendi (${t.removed} öğe).`,"ok")}),e("btnWindowSize").onclick=()=>{var n;const t=((n=e("selResolution"))==null?void 0:n.value)||"1280x720";B("✏️ Pencere & Çözünürlük Boyutu",`
      <div class="quick-try">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(s=>`<button class="btn ${t===s?"btn-primary":""}" data-sz="${s}">${s}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(s=>{s.onclick=()=>void m(s,"Ayarlanıyor...",async()=>{var d,p;const[o,r]=s.dataset.sz.split("x").map(Number);await y("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:o,height:r},launch_defaults:{resolution:s.dataset.sz}})});const l=e("selResolution");l&&Array.from(l.options).some(b=>b.value===s.dataset.sz)&&(l.value=s.dataset.sz),(p=(d=window.pywebview)==null?void 0:d.api)!=null&&p.set_window_size&&await window.pywebview.api.set_window_size(o,r,!0),e("modalGeneric").classList.remove("open"),c(`Pencere boyutu ${s.dataset.sz} olarak ayarlandı.`,"ok")})})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void m(e("btnPickFile"),"Bekleniyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});t.path&&(e("inpLocalPath").value=t.path,c("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void m(e("btnPickFolder"),"Bekleniyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});t.path&&(e("inpLocalPath").value=t.path,c("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void m(e("btnOpenLocal"),"Açılıyor...",async()=>{const t=e("inpLocalPath").value.trim();if(!t){c("Önce dosya veya klasör seçin.","warn");return}const n=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});_(n),c(`Açıldı: ${n.title}`,"ok")});const a=e("dropZone"),i=async t=>{c(`Yükleniyor: ${t.name}...`,"info");const n=new FormData;n.append("file",t),n.append("runtime_override",e("selRuntimeOverride").value),n.append("resolution",e("selResolution").value);const s=await y("/api/upload",{method:"POST",body:n});_(s),c(`Hazır: ${s.title}`,"ok")};a.onclick=()=>e("fileUpIn").click(),e("btnUploadFile").onclick=()=>e("fileUpIn").click(),e("btnUploadFolder").onclick=()=>e("folderUpIn").click(),e("fileUpIn").onchange=t=>{var s;const n=(s=t.target.files)==null?void 0:s[0];n&&i(n).catch(o=>c(o.message,"err"))},e("folderUpIn").onchange=async t=>{const n=t.target.files;n!=null&&n.length&&await m(e("btnUploadFolder"),"Yükleniyor...",async()=>{const s=new FormData;for(const r of Array.from(n))s.append("files",r),s.append("rel_paths",r.webkitRelativePath||r.name);s.append("runtime_override",e("selRuntimeOverride").value),s.append("resolution",e("selResolution").value);const o=await y("/api/upload-multi",{method:"POST",body:s});_(o),c("Klasör yüklendi ve açıldı.","ok")})},a.ondragover=t=>{t.preventDefault(),a.classList.add("dragover")},a.ondragleave=()=>a.classList.remove("dragover"),a.ondrop=async t=>{var n,s,o,r,l;t.preventDefault(),a.classList.remove("dragover");try{const d=(n=t.dataTransfer)==null?void 0:n.items,p=d==null?void 0:d[0],b=(s=p==null?void 0:p.webkitGetAsEntry)==null?void 0:s.call(p);if(b!=null&&b.isDirectory&&d){c("Klasör yükleniyor...","info");const h=[],w=async(k,$="")=>{if(k.isFile&&k.file){const C=await new Promise(E=>k.file(E));h.push({file:C,rel:$+C.name})}else if(k.isDirectory&&k.createReader){const C=k.createReader();for(;;){const E=await new Promise(H=>C.readEntries(H));if(!E.length)break;for(const H of E)await w(H,`${$}${k.name}/`)}}};for(let k=0;k<d.length;k++){const $=d[k],C=(o=$.webkitGetAsEntry)==null?void 0:o.call($);C&&await w(C)}const A=new FormData;h.forEach(k=>{A.append("files",k.file),A.append("rel_paths",k.rel)}),A.append("runtime_override",e("selRuntimeOverride").value),A.append("resolution",e("selResolution").value),_(await y("/api/upload-multi",{method:"POST",body:A})),c("Klasör hazır!","ok");return}const f=(l=(r=t.dataTransfer)==null?void 0:r.files)==null?void 0:l[0];f&&await i(f)}catch(d){c(d.message,"err")}},e("btnRefreshCache").onclick=()=>void m(e("btnRefreshCache"),"...",async()=>{await K(),c("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void m(e("btnClearCache"),"Siliniyor...",async()=>{const t=await y("/api/cache",{method:"DELETE"});await K(),c(`Önbellek temizlendi (${t.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void m(e("btnRefreshActive"),"...",async()=>{await j(),c("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void m(e("btnStopAll"),"Durduruluyor...",async()=>{const t=await y("/api/sessions/stop-all",{method:"POST"});await j(),c(`${t.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void m(e("btnCheckLimits"),"Kontrol...",async()=>{var s,o;const n=`VirusTotal Dakikalık Kullanım: ${((o=(s=(await y("/api/security/limits")).limits)==null?void 0:s.virustotal)==null?void 0:o.local_minute_used)??0}/4`;e("secLimitsBox").textContent=n,c(n,"info")}),e("btnSaveKeys").onclick=()=>void m(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const t=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,n=await y("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:t})});e("vaultPill").textContent=`${[n.has_vt_key,n.has_mb_key,n.has_itch_key].filter(Boolean).length} Anahtar`,c("API anahtarları şifreli kasaya kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void m(e("btnClearKeys"),"Siliniyor...",async()=>{await y("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",c("Kayıtlı tüm API anahtarları temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void m(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const t=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};t.forEach(o=>{var r;n[o]=((r=e(`hk_${o}`))==null?void 0:r.value.trim())||""});const s=await y("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})});c(`Global kısayollar aktif (${s.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void m(e("btnDiagRefresh"),"...",async()=>{await G(),c("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void m(e("btnDiagClear"),"...",async()=>{await y("/api/diagnostics",{method:"DELETE"}),await G(),c("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void m(e("btnRunLocal"),"Başlatılıyor...",X),e("btnStopLocal").onclick=()=>void m(e("btnStopLocal"),"Durduruluyor...",async()=>{u&&(await y(`/api/session/${u.session_id}/stop-local`,{method:"POST"}),c("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void m(e("btnFocusLocal"),"...",async()=>{if(!u)return;const t=await y(`/api/session/${u.session_id}/focus`,{method:"POST"});c(t.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",t.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void m(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{u&&(_(await y(`/api/session/${u.session_id}/unpack-installer`,{method:"POST"})),c("Kurulum paketi 7z ile çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>se(),e("btnFull").onclick=()=>{var n,s;const t=e("stageWrap");document.fullscreenElement?(s=document.exitFullscreen)==null||s.call(document):(n=t.requestFullscreen)==null||n.call(t)},e("btnVpad").onclick=()=>{const t=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",t),c(t?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var t;u&&(u.kind==="browser"?(t=e("playerIframe").contentWindow)==null||t.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${u.session_id}/screenshot`,"_blank"),c("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void m(e("btnFreeze"),"İşleniyor...",async()=>{var s,o;if(!u)return;const t=u.session_id,n=e("playerIframe");u.is_frozen?(await y(`/api/session/${t}/unfreeze`,{method:"POST"}),O(!1),(s=n.contentWindow)==null||s.postMessage({type:"unfreeze"},"*"),c("Uygulama devam ettirildi.","ok")):(await y(`/api/session/${t}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),O(!0),(o=n.contentWindow)==null||o.postMessage({type:"freeze"},"*"),c("Uygulama donduruldu ve kaydedildi.","warn"))}),e("btnQuickSnap").onclick=()=>void m(e("btnQuickSnap"),"Kaydediliyor...",async()=>{u&&(await y(`/api/session/${u.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),u.snapshot_count=(u.snapshot_count||0)+1,e("snapCnt").textContent=String(u.snapshot_count),c("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void m(e("btnSnapsModal"),"...",async()=>{if(!u)return;const t=await y(`/api/session/${u.session_id}/snapshots`);B("🗂️ Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${u.session_id}/export-saves">⬇ .ZIP İndir</a>
      </div>
      ${t.snapshots.map((n,s)=>`
        <div class="row-item" style="--i:${s}">
          <div><strong>${v(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${P(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${v(n.snapshot_id)}">♻️ Geri Yükle</button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=()=>void m(n,"Yükleniyor...",async()=>{var o;(await y(`/api/session/${u.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((o=e("playerIframe").contentWindow)==null||o.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open"),c("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void m(e("btnFilesModal"),"...",async()=>{if(!u)return;const t=await y(`/api/session/${u.session_id}/files`);B("📁 Dosyalar & Giriş Noktası",`
      ${(u.candidates||[]).map((n,s)=>`
        <div class="row-item" style="--i:${s}"><code>${v(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${v(n.path)}">▶ Buradan Başlat</button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${t.files.map((n,s)=>`<div class="row-item" style="--i:${s}"><span class="mono">${v(n.path)}</span><span class="muted">${P(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=()=>void m(n,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),_(await y(`/api/session/${u.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),c(`Giriş noktası değiştirildi: ${n.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void m(e("btnSecModal"),"Taranıyor...",async()=>{if(!u)return;B("🛡️ Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${M()}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Windows Defender &amp; VirusTotal Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const t=await y("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:u.session_id,use_defender:!0})});u.security_report=t;const n=t.verdict==="threat"?"err":t.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${v(t.verdict.toUpperCase())}</strong> • ${v(t.filename)}<div class="mono">${v(t.sha256)}</div></div>
      ${(t.reasons||[]).map((s,o)=>`<div class="row-item" style="--i:${o}">${v(s)}</div>`).join("")}
      ${t.gui_url?`<a class="btn btn-cyan" href="${v(t.gui_url)}" target="_blank">🌐 VirusTotal Sayfası</a>`:""}
    `,c(`Tarama sonucu: ${t.verdict.toUpperCase()}`,n==="err"?"err":n==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(t=>{const n=t.dataset.key||"",s=o=>{var r;u&&(u.kind==="browser"?(r=e("playerIframe").contentWindow)==null||r.postMessage({type:"retro_key",key:n,down:o},"*"):fetch(`/api/session/${u.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:o})}).catch(()=>{}))};t.addEventListener("pointerdown",o=>{o.preventDefault(),s(!0)}),t.addEventListener("pointerup",o=>{o.preventDefault(),s(!1)}),t.addEventListener("pointercancel",()=>s(!1))})}async function ce(){var t,n,s,o,r;await Z(),ae(),ne(),re(),N(),window.addEventListener("pywebviewready",N),window.addEventListener("unhandledrejection",l=>{var p;const d=((p=l.reason)==null?void 0:p.message)||String(l.reason||"");d&&c(d,"err")}),window.launchAndroidVmSession=(l,d)=>{var p,b;(b=(p=e("playerIframe"))==null?void 0:p.contentWindow)==null||b.postMessage({type:"vm_launch_confirmed",gpu_mode:(d==null?void 0:d.gpu_mode)||"angle_indirect",resolution:(d==null?void 0:d.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(l,d="auto")=>{var p,b,f,h;if(u)try{const w=await y(`/api/session/${u.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:d})});(b=(p=e("playerIframe"))==null?void 0:p.contentWindow)==null||b.postMessage({type:"android_launch_status",message:w.message||w.backend},"*")}catch(w){(h=(f=e("playerIframe"))==null?void 0:f.contentWindow)==null||h.postMessage({type:"android_launch_status",message:w.message},"*")}};try{const l=await y("/api/health");e("hdrVer").textContent=`v${l.version}`,e("diagBadge").textContent=String(l.diagnostics_count||0),e("btnLiveLog").classList.toggle("is-active",!!l.live_log_open)}catch{}try{const l=await y("/api/settings"),d=((n=(t=l.settings)==null?void 0:t.hotkeys)==null?void 0:n.bindings)||{};Object.keys(d).forEach(b=>{const f=e(`hk_${b}`);f&&d[b]&&(f.value=d[b])});const p=[(s=l.secrets)==null?void 0:s.has_vt_key,(o=l.secrets)==null?void 0:o.has_mb_key,(r=l.secrets)==null?void 0:r.has_itch_key].filter(Boolean).length;e("vaultPill").textContent=`${p} Anahtar`}catch{}window.setInterval(async()=>{var l,d,p;try{const b=await y("/api/hotkeys/events");for(const f of b.events)f.ts<=J||(J=f.ts,f.action==="fullscreen"?(l=e("btnFull"))==null||l.click():f.action==="vpad"?(d=e("btnVpad"))==null||d.click():f.action==="freeze"?(O(!0),c("Global kısayol: Donduruldu","warn")):f.action==="unfreeze"?(O(!1),c("Global kısayol: Devam","ok")):f.action==="livelog"&&((p=e("btnLiveLog"))==null||p.classList.toggle("is-active",!!f.open)))}catch{}},700);const a=new URLSearchParams(location.search),i=a.get("url");i&&(e("inpUrl").value=i,await I(a.get("autolaunch")==="1"))}ce();
