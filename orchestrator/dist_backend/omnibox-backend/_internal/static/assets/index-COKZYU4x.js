(function(){const i=document.createElement("link").relList;if(i&&i.supports&&i.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const c of o.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&n(c)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();async function y(a,i={}){const t=await fetch(a,i),n=(t.headers.get("content-type")||"").toLowerCase();let s={};if(n.includes("application/json"))s=await t.json().catch(()=>({}));else{const o=await t.text().catch(()=>"");try{s=JSON.parse(o)}catch{s={detail:o}}}if(!t.ok)throw new Error(String(s.detail||`HTTP ${t.status}`));return s}function v(a){return String(a??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]||i)}function I(a){return!a||a<=0?"":a>=1024**3?`${(a/1024**3).toFixed(2)} GB`:a>=1024**2?`${(a/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(a/1024))} KB`}let R={};const Y={windows:"⊞",microsoft:"⊞",linux:"🐧",apple:"",android:"🤖",html5:"🌐",excalidraw:"✎",photopea:"◈",diagramsdotnet:"◫",fdroid:"📱",internetarchive:"🏛",gitlab:"🦊",huggingface:"🤗",github:"⌘",itchdotio:"🎮",scoop:"⚡",docker:"🐳",python:"🐍",java:"☕",unity:"❖",godot:"⚙",unreal:"U",retroarch:"🕹",dosbox:"💾",ruffle:"⚡",love2d:"♥",electron:"⚛",virustotal:"🛡"};async function X(){try{const a=await fetch("/static/icons/manifest.json");a.ok&&(R=await a.json())}catch{R={}}}function H(a,i=16){const t=a.toLowerCase().replace(/[^a-z0-9_-]/g,""),n=R[t]||`${t}.svg`,s=Y[t]||t.slice(0,1).toUpperCase();return`<span class="brand-ic" style="width:${i}px;height:${i}px;">
    <img src="/static/icons/${v(n)}" alt="" width="${i}" height="${i}"
      onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
    <span class="ic-fb" style="display:none;">${v(s)}</span>
  </span>`}function G(){var c;const a=(c=window.pywebview)==null?void 0:c.api;if(!a)return;document.body.classList.add("pywebview-mode");const i=document.getElementById("titlebarDrag");i&&(i.onmousedown=l=>{var d,p;l.button!==0||l.detail!==1||(d=l.target)!=null&&d.closest("button, a, input, select, .no-drag")||(l.preventDefault(),(p=a.start_native_drag)==null||p.call(a))},i.ondblclick=l=>{var d;(d=l.target)!=null&&d.closest("button, a, input, select, .no-drag")||a.toggle_maximize().then(p=>{const b=document.getElementById("btnWinMax");b&&(b.textContent=p?"❐":"▢")})}),document.querySelectorAll(".win-edge").forEach(l=>{l.onmousedown=d=>{if(d.button!==0)return;d.preventDefault();const p=l.dataset.edge||"se";a.begin_resize(p);const b=async()=>{window.removeEventListener("mouseup",b);const f=await a.end_resize().catch(()=>a.get_window_state());fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:f})}).catch(()=>{})};window.addEventListener("mouseup",b)}});const t=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),s=document.getElementById("btnWinMax"),o=document.getElementById("btnWinClose");t&&(t.onclick=async()=>{const l=await a.toggle_pin();t.classList.toggle("is-active",!!l)}),n&&(n.onclick=()=>{a.minimize()}),s&&(s.onclick=async()=>{const l=await a.toggle_maximize();s.textContent=l?"❐":"▢"}),o&&(o.onclick=()=>{a.close()})}const Q=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],Z=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}];let g=null,u=null,S=null,B=null,$=null,A=null,w=null,D=null,N=0;function e(a){return document.getElementById(a)}function r(a,i="info"){const t=e("toastStack");if(!t)return;const n=document.createElement("div");n.className=`toast ${i}`,n.textContent=a,t.appendChild(n),window.setTimeout(()=>{n.style.opacity="0",n.style.transition="opacity 0.2s",window.setTimeout(()=>n.remove(),220)},i==="err"?5e3:2800)}async function m(a,i,t){if(a!=null&&a.disabled)return;const n=a?a.innerHTML:"";a&&(a.disabled=!0,a.innerHTML=`<span class="spin"></span> ${v(i)}`);try{await t()}catch(s){r(s.message||"İşlem başarısız.","err")}finally{a&&(a.disabled=!1,a.innerHTML=n)}}function ee(){const a=e("app");a&&(a.innerHTML=`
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
            <span class="brand-sub">Evrensel Sandbox • Freeze • VT Kalkanı</span>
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
              <button class="btn btn-primary" id="btnInspect">🔍 İncele &amp; Aç</button>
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

          <div class="card" id="jobCard" style="display:none;">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;">
              <span id="jobMsg">Hazırlanıyor...</span>
              <span class="mono" id="jobPct">0%</span>
            </div>
            <div class="prog-track"><div class="prog-fill" id="jobFill"></div></div>
            <div class="muted mono" id="jobMeta"></div>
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
              <div style="font-size:26px;margin-bottom:4px;">📦</div>
              <div style="font-weight:700;">Dosya veya klasörü buraya sürükleyip bırakın</div>
              <div class="muted" style="margin-top:4px;">ZIP, 7Z, RAR, APK, XAPK, EXE, ROM, HTML, ISO, SWF, JAR, PY</div>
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
  `)}function U(a){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===a)}),document.querySelectorAll(".tab-sec").forEach(i=>{i.style.display=i.id===`sec-${a}`?"flex":"none",i.style.flexDirection="column",i.style.gap="14px"}),a==="cache"&&z(),a==="active"&&K(),a==="security"&&oe(),a==="engines"&&F()}function te(){const a=e("presetChips");a&&(a.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+Q.map(t=>`
      <button class="chip" data-preset="${v(t.url)}" data-action="${v(t.action||"")}">
        ${H(t.slug,15)}<span>${v(t.label)}</span>
      </button>`).join(""),a.querySelectorAll(".chip").forEach(t=>{t.onclick=()=>{if(t.dataset.action==="local"){U("local"),r("Bilgisayardan Aç sekmesine geçildi.","info");return}const n=e("inpUrl");n&&t.dataset.preset&&(n.value=t.dataset.preset,M(!1))}}));const i=e("engineGrid");i&&(i.innerHTML=Z.map(t=>`
      <div class="row-item">
        <div style="display:flex;align-items:center;gap:10px;">
          ${H(t.slug,22)}
          <div><div style="font-weight:700;">${v(t.name)}</div><div class="muted">${v(t.desc)}</div></div>
        </div>
      </div>`).join(""))}async function M(a=!1){var s;const i=((s=e("inpUrl"))==null?void 0:s.value.trim())||"";if(!i){r("Lütfen bir URL veya kısayol girin.","warn");return}const t=e("btnInspect"),n=e("inspectAlert");n&&(n.innerHTML=""),await m(t,"İnceleniyor...",async()=>{var o,c,l;try{const d=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((c=e("itchApiKeyInputSettings"))==null?void 0:c.value.trim())||"";g=await y("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:i,api_key:d})}),ae(g),r(`İncelendi: ${g.title}`,"ok"),a&&(g.source_kind==="webapp"?await W(g.allows_iframe?"iframe":"window"):(l=g.uploads)!=null&&l.length&&await J())}catch(d){throw e("inspectCard")&&(e("inspectCard").style.display="none"),n&&(n.innerHTML=`<div class="alert err">${v(d.message)}</div>`),d}})}function ae(a){e("inspectCard").style.display="flex";const i=e("insCover");i&&(a.cover_url?(i.src=a.cover_url,i.style.display="block"):i.style.display="none"),e("insTitle").textContent=a.title||a.canonical_url,e("insSub").textContent=a.author||"",e("insKind").textContent=a.source_kind||"paket",e("insNotice").innerHTML=a.notice?`<div class="alert ${a.requires_manual_upload?"warn":"info"}">${v(a.notice)}</div>`:"";const t=a.source_kind==="webapp",n=e("insWebappBtns"),s=e("insUploadsList"),o=e("insLaunchBar");if(t){n.style.display="flex",e("btnOpenIframeApp").style.display=a.allows_iframe?"inline-flex":"none",s.innerHTML="",o.style.display="none";return}n.style.display="none";const c=a.uploads||[];if(!c.length){s.innerHTML="",o.style.display="none";return}const l=a.recommended_upload_id||c[0].id;s.innerHTML=c.map(d=>{const p=d.id===l,b=(d.platforms||[]).map(f=>H(f==="osx"?"apple":f==="html"?"html5":f,14)).join("");return`
      <label class="upload-row ${p?"selected":""}">
        <input type="radio" name="radUp" value="${v(d.id)}" ${p?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${v(d.display_name||d.filename)}</span>
            ${d.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${b}
          </div>
          <div class="muted">${v(d.compat_reason||"")} ${d.size_text?"• "+v(d.size_text):""}</div>
        </div>
      </label>`}).join(""),s.querySelectorAll(".upload-row").forEach(d=>{d.onclick=()=>{s.querySelectorAll(".upload-row").forEach(p=>p.classList.remove("selected")),d.classList.add("selected")}}),o.style.display="flex"}async function W(a){if(!g)return;const i=await y("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:g.canonical_url||g.url,title:g.title,mode:a})});_(i),r(a==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function J(){var o,c,l,d,p,b;if(!((o=g==null?void 0:g.uploads)!=null&&o.length))return;const a=document.querySelector('input[name="radUp"]:checked'),i=g.uploads.find(f=>f.id===(a==null?void 0:a.value))||g.uploads[0],t=e("jobCard");t.style.display="flex",e("jobMsg").textContent="Başlatılıyor...",e("jobPct").textContent="1%",e("jobFill").style.width="1%";const n=((c=e("itchApiKeyInput"))==null?void 0:c.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"",{job_id:s}=await y("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:g.url,upload_id:i.id,api_key:n,direct_url:i.direct_url||"",filename:i.filename||"",runtime_override:((d=e("selRuntimeOverride"))==null?void 0:d.value)||"auto",resolution:((p=e("selResolution"))==null?void 0:p.value)||"1280x720",title:g.title||i.filename,bypass_cache:((b=e("chkBypassCache"))==null?void 0:b.checked)||!1})});r("İndirme ve hazırlık başlatıldı...","info"),S&&S.close(),S=new EventSource(`/api/jobs/${s}/events`),S.onmessage=f=>{const h=JSON.parse(f.data);if(e("jobMsg").textContent=h.message||"",e("jobPct").textContent=`${Math.round(h.percent||0)}%`,e("jobFill").style.width=`${h.percent||0}%`,e("jobMeta").textContent=h.speed_mbps?`Hız: ${h.speed_mbps} MB/s${h.eta_sec!=null?` • Kalan: ${h.eta_sec}s`:""}`:"",h.stage==="done"&&h.session)S==null||S.close(),t.style.display="none",_(h.session),r("Oturum hazır!","ok");else if(h.stage==="error"){S==null||S.close();const x=h.error||h.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${v(x)}</div>`,r(x,"err")}}}function V(){if(B&&(clearInterval(B),B=null),D&&(clearInterval(D),D=null),$){try{$.close()}catch{}$=null}if(A){try{A.close()}catch{}A=null}if(w){try{w.close()}catch{}w=null}}function _(a){V(),u=a,e("headerWrap").style.display="none",e("mainArea").style.display="none",e("workspace").classList.add("open"),e("sessTitle").textContent=a.title,e("sessRtPill").textContent=a.runtime,e("sessEngPill").textContent=a.engine||a.kind,e("snapCnt").textContent=String(a.snapshot_count||0),T(!!a.is_frozen);const i=e("playerIframe"),t=e("localStage"),n=e("rtBar");n.style.display="none",n.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(a.kind)?(i.style.display="none",i.src="about:blank",t.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=a.is_installer&&a.has_7z?"inline-flex":"none",ie()):(t.style.display="none",i.style.display="block",a.kind==="container"?(n.style.display="flex",n.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">🔊 Sesi Aç</button>',e("btnAudioWs").onclick=()=>se(a)):a.runtime==="web-html"&&a.coop_url&&a.coop_url!==a.embed_url&&(n.style.display="flex",n.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${a.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=o=>{i.src=o.target.checked?a.coop_url||"":a.embed_url||""}),i.src=a.kind==="container"?a.vnc_url||"":a.embed_url||""),D=window.setInterval(()=>{u&&fetch(`/api/session/${u.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function ne(){V();const a=u==null?void 0:u.session_id;u=null,e("workspace").classList.remove("open"),e("headerWrap").style.display="block",e("mainArea").style.display="block",a&&fetch(`/api/session/${a}`,{method:"DELETE"}).catch(()=>{}),r("Oturum kapatıldı.","info")}function T(a){u&&(u.is_frozen=a),e("sessFrozenPill").style.display=a?"inline-flex":"none";const i=e("btnFreeze");i&&!i.disabled&&(i.textContent=a?"▶ Devam Et":"❄️ Dondur",i.classList.toggle("btn-warn",a))}function ie(){if(!u)return;const a=u.session_id;B=window.setInterval(async()=>{var o,c;if(u)try{const l=await y(`/api/session/${a}/stats`);if(e("stStatus").textContent=l.running?l.frozen?"Donduruldu":"Çalışıyor":l.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${l.cpu_percent??0}%`,e("stMem").textContent=`${l.memory_mb??0} MB`,e("stPid").textContent=(o=l.pids)!=null&&o.length?`${l.pids[0]}`:"—",e("stUp").textContent=`${l.uptime_sec??0}s`,T(!!l.frozen),l.log_tail){const b=e("localLogPre");b.textContent!==l.log_tail&&(b.textContent=l.log_tail,b.scrollTop=b.scrollHeight)}const d=e("localLoopBox");(c=l.detected_urls)!=null&&c.length&&(d.style.display="block",d.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>🌐 Yerel Sunucu Algılandı: <code>${v(l.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">🪟 Önizle</button>
        </div>`,e("btnLoopOpen").onclick=()=>{y("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l.detected_urls[0]})})});const p=e("localCrashBox");if(l.crashed){p.style.display="block",p.innerHTML=`<div class="alert err">
          <strong>💥 Çökme Kodu: ${v(l.crash_code)}</strong> — ${v(l.crash_diagnosis||"")}
          ${l.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">🔧 Uyumluluk Modunda Aç</button>':""}
        </div>`;const b=e("btnCompatRun");b&&(b.onclick=()=>{e("chkIsolateAppData").checked=!1,q()})}}catch{}},1200);const i=e("localCanvas"),t=e("localHint"),n=location.protocol==="https:"?"wss:":"ws:";$=new WebSocket(`${n}//${location.host}/ws/window-stream/${a}`),$.binaryType="arraybuffer";let s=!1;i.onclick=o=>{const c=i.getBoundingClientRect();!c.width||!c.height||fetch(`/api/session/${a}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(o.clientX-c.left)/c.width,rel_y:(o.clientY-c.top)/c.height})}).catch(()=>{})},$.onmessage=async o=>{var c;if(!(s||!(o.data instanceof ArrayBuffer))){s=!0;try{const l=new DecompressionStream("deflate"),d=await new Response(new Blob([o.data]).stream().pipeThrough(l)).blob(),p=await createImageBitmap(new Blob([d],{type:"image/bmp"}));(i.width!==p.width||i.height!==p.height)&&(i.width=p.width,i.height=p.height),(c=i.getContext("2d"))==null||c.drawImage(p,0,0),p.close(),i.style.display="block",t.style.display="none"}catch{}finally{s=!1}}}}function se(a){const i=e("btnAudioWs");if(A){try{A.close()}catch{}A=null,i&&(i.textContent="🔊 Sesi Aç"),r("Ses kapatıldı.","info");return}w=new AudioContext({sampleRate:44100});let t=w.currentTime+.05;const n=location.protocol==="https:"?"wss:":"ws:";A=new WebSocket(`${n}//${location.host}${a.audio_ws_path}`),A.binaryType="arraybuffer",A.onmessage=s=>{if(!w||!(s.data instanceof ArrayBuffer))return;const o=new Int16Array(s.data),c=Math.floor(o.length/2);if(!c)return;const l=w.createBuffer(2,c,44100),d=l.getChannelData(0),p=l.getChannelData(1);for(let f=0;f<c;f++)d[f]=o[f*2]/32768,p[f]=o[f*2+1]/32768;const b=w.createBufferSource();b.buffer=l,b.connect(w.destination),t<w.currentTime&&(t=w.currentTime+.02),b.start(t),t+=l.duration},i&&(i.textContent="🔇 Sesi Kapat"),r("Ses akışı açıldı.","ok")}async function q(){var i,t,n;if(!u)return;const a=await y(`/api/session/${u.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((i=e("inpExtraArgs"))==null?void 0:i.value)||"",isolate_appdata:((t=e("chkIsolateAppData"))==null?void 0:t.checked)??!0,hang_guard:((n=e("chkHangGuard"))==null?void 0:n.checked)??!0})});r(`Uygulama başlatıldı (PID: ${a.pid}).`,"ok")}function E(a,i){e("modalTitle").textContent=a,e("modalBody").innerHTML=i,e("modalGeneric").classList.add("open")}async function z(){const a=await y("/api/cache");e("cacheTotal").textContent=`(${a.items.length} • ${I(a.total_bytes)||"0 KB"})`;const i=e("cacheList");i.innerHTML=a.items.length?a.items.map(t=>`
    <div class="row-item">
      <div><strong>${v(t.title)}</strong><div class="muted">${v(t.engine||t.runtime)} • ${I(t.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${v(t.cache_key)}">▶ Aç</button>
        <button class="btn btn-sm btn-danger" data-del="${v(t.cache_key)}">🗑</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',i.querySelectorAll("[data-launch]").forEach(t=>{t.onclick=()=>void m(t,"Açılıyor...",async()=>{const n=await y(`/api/cache/launch/${encodeURIComponent(t.dataset.launch)}`,{method:"POST"});_(n),r("Önbellekten açıldı!","ok")})}),i.querySelectorAll("[data-del]").forEach(t=>{t.onclick=()=>void m(t,"...",async()=>{await y(`/api/cache/${encodeURIComponent(t.dataset.del)}`,{method:"DELETE"}),r("Önbellek kaydı silindi.","info"),await z()})})}async function K(){const a=await y("/api/sessions/active"),i=e("activeList");i.innerHTML=a.sessions.length?a.sessions.map(t=>`
    <div class="row-item">
      <div><strong>${v(t.title)}</strong> <span class="pill ${t.running?"ok":""}">${t.running?"Aktif":"Hazır"}</span>
        <div class="muted">${v(t.runtime)} • CPU ${t.cpu_percent}% • ${t.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${v(t.session_id)}">✕</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',i.querySelectorAll("[data-kill]").forEach(t=>{t.onclick=()=>void m(t,"...",async()=>{await y(`/api/session/${encodeURIComponent(t.dataset.kill)}`,{method:"DELETE"}),r("Oturum sonlandırıldı.","info"),await K()})})}async function oe(){const a=await y("/api/security/history");e("secHistList").innerHTML=a.items.slice(0,15).map(i=>`
    <div class="row-item">
      <div><strong>${v(i.filename)}</strong> <span class="pill ${i.verdict==="threat"?"err":i.verdict==="caution"?"warn":"ok"}">${v(i.verdict.toUpperCase())}</span>
        <div class="muted mono">${v(i.sha256.slice(0,24))}...</div></div>
      ${i.gui_url?`<a class="btn btn-sm btn-cyan" href="${v(i.gui_url)}" target="_blank">🌐 VT</a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function F(){const[a,i]=await Promise.all([y("/api/diagnostics/report"),y("/api/system/capabilities")]);e("diagBadge").textContent=String(a.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${i.adb?"Var":"Yok"} • Emulator: ${i.emulator?"Var":"Yok"} • Sistem İmajı: ${(i.system_images||[]).length} • Docker: ${i.docker_available?"Aktif":"Yok"}</div>
    ${a.gaps.map(t=>`<div class="alert warn"><strong>${v(t.area)}</strong>: ${v(t.impact)}</div>`).join("")}
    ${a.events.slice(0,10).map(t=>`<div class="row-item"><span>[${v(t.severity)}] ${v(t.title)}</span><span class="pill">${t.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}function le(){document.querySelectorAll(".nav-pill").forEach(t=>{t.onclick=()=>U(t.dataset.tab||"url")}),e("btnInspect").onclick=()=>void M(!1),e("inpUrl").onkeydown=t=>{t.key==="Enter"&&M(!1)},e("btnOpenWinApp").onclick=()=>void m(e("btnOpenWinApp"),"Açılıyor...",()=>W("window")),e("btnOpenIframeApp").onclick=()=>void m(e("btnOpenIframeApp"),"Açılıyor...",()=>W("iframe")),e("btnLaunchUrl").onclick=()=>void m(e("btnLaunchUrl"),"Başlatılıyor...",()=>J()),e("btnLiveLog").onclick=()=>void m(e("btnLiveLog"),"Log...",async()=>{const t=await y("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",t.open),r(t.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{U("engines"),r("Tanılama ve motor listesi açıldı.","info")},e("btnQuickOpen").onclick=()=>void m(e("btnQuickOpen"),"Seçiliyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});if(!t.path)return;const n=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t.path,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});_(n),r(`Açıldı: ${n.title}`,"ok")}),e("btnHeaderClearCache").onclick=()=>void m(e("btnHeaderClearCache"),"Temizleniyor...",async()=>{const t=await y("/api/cache",{method:"DELETE"});r(`Önbellek temizlendi (${t.removed} öğe).`,"ok")}),e("btnWindowSize").onclick=()=>{var n;const t=((n=e("selResolution"))==null?void 0:n.value)||"1280x720";E("✏️ Pencere & Çözünürlük Boyutu",`
      <div class="quick-try">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(s=>`<button class="btn ${t===s?"btn-primary":""}" data-sz="${s}">${s}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(s=>{s.onclick=()=>void m(s,"Ayarlanıyor...",async()=>{var d,p;const[o,c]=s.dataset.sz.split("x").map(Number);await y("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:o,height:c},launch_defaults:{resolution:s.dataset.sz}})});const l=e("selResolution");l&&Array.from(l.options).some(b=>b.value===s.dataset.sz)&&(l.value=s.dataset.sz),(p=(d=window.pywebview)==null?void 0:d.api)!=null&&p.set_window_size&&await window.pywebview.api.set_window_size(o,c,!0),e("modalGeneric").classList.remove("open"),r(`Pencere boyutu ${s.dataset.sz} olarak ayarlandı.`,"ok")})})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void m(e("btnPickFile"),"Bekleniyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});t.path&&(e("inpLocalPath").value=t.path,r("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void m(e("btnPickFolder"),"Bekleniyor...",async()=>{const t=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});t.path&&(e("inpLocalPath").value=t.path,r("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void m(e("btnOpenLocal"),"Açılıyor...",async()=>{const t=e("inpLocalPath").value.trim();if(!t){r("Önce dosya veya klasör seçin.","warn");return}const n=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});_(n),r(`Açıldı: ${n.title}`,"ok")});const a=e("dropZone"),i=async t=>{r(`Yükleniyor: ${t.name}...`,"info");const n=new FormData;n.append("file",t),n.append("runtime_override",e("selRuntimeOverride").value),n.append("resolution",e("selResolution").value);const s=await y("/api/upload",{method:"POST",body:n});_(s),r(`Hazır: ${s.title}`,"ok")};a.onclick=()=>e("fileUpIn").click(),e("btnUploadFile").onclick=()=>e("fileUpIn").click(),e("btnUploadFolder").onclick=()=>e("folderUpIn").click(),e("fileUpIn").onchange=t=>{var s;const n=(s=t.target.files)==null?void 0:s[0];n&&i(n).catch(o=>r(o.message,"err"))},e("folderUpIn").onchange=async t=>{const n=t.target.files;n!=null&&n.length&&await m(e("btnUploadFolder"),"Yükleniyor...",async()=>{const s=new FormData;for(const c of Array.from(n))s.append("files",c),s.append("rel_paths",c.webkitRelativePath||c.name);s.append("runtime_override",e("selRuntimeOverride").value),s.append("resolution",e("selResolution").value);const o=await y("/api/upload-multi",{method:"POST",body:s});_(o),r("Klasör yüklendi ve açıldı.","ok")})},a.ondragover=t=>{t.preventDefault(),a.classList.add("dragover")},a.ondragleave=()=>a.classList.remove("dragover"),a.ondrop=async t=>{var n,s,o,c,l;t.preventDefault(),a.classList.remove("dragover");try{const d=(n=t.dataTransfer)==null?void 0:n.items,p=d==null?void 0:d[0],b=(s=p==null?void 0:p.webkitGetAsEntry)==null?void 0:s.call(p);if(b!=null&&b.isDirectory&&d){r("Klasör yükleniyor...","info");const h=[],x=async(k,L="")=>{if(k.isFile&&k.file){const C=await new Promise(O=>k.file(O));h.push({file:C,rel:L+C.name})}else if(k.isDirectory&&k.createReader){const C=k.createReader();for(;;){const O=await new Promise(j=>C.readEntries(j));if(!O.length)break;for(const j of O)await x(j,`${L}${k.name}/`)}}};for(let k=0;k<d.length;k++){const L=d[k],C=(o=L.webkitGetAsEntry)==null?void 0:o.call(L);C&&await x(C)}const P=new FormData;h.forEach(k=>{P.append("files",k.file),P.append("rel_paths",k.rel)}),P.append("runtime_override",e("selRuntimeOverride").value),P.append("resolution",e("selResolution").value),_(await y("/api/upload-multi",{method:"POST",body:P})),r("Klasör hazır!","ok");return}const f=(l=(c=t.dataTransfer)==null?void 0:c.files)==null?void 0:l[0];f&&await i(f)}catch(d){r(d.message,"err")}},e("btnRefreshCache").onclick=()=>void m(e("btnRefreshCache"),"...",async()=>{await z(),r("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void m(e("btnClearCache"),"Siliniyor...",async()=>{const t=await y("/api/cache",{method:"DELETE"});await z(),r(`Önbellek temizlendi (${t.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void m(e("btnRefreshActive"),"...",async()=>{await K(),r("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void m(e("btnStopAll"),"Durduruluyor...",async()=>{const t=await y("/api/sessions/stop-all",{method:"POST"});await K(),r(`${t.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void m(e("btnCheckLimits"),"Kontrol...",async()=>{var s,o;const n=`VirusTotal Dakikalık Kullanım: ${((o=(s=(await y("/api/security/limits")).limits)==null?void 0:s.virustotal)==null?void 0:o.local_minute_used)??0}/4`;e("secLimitsBox").textContent=n,r(n,"info")}),e("btnSaveKeys").onclick=()=>void m(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const t=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,n=await y("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:t})});e("vaultPill").textContent=`${[n.has_vt_key,n.has_mb_key,n.has_itch_key].filter(Boolean).length} Anahtar`,r("API anahtarları şifreli kasaya kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void m(e("btnClearKeys"),"Siliniyor...",async()=>{await y("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",r("Kayıtlı tüm API anahtarları temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void m(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const t=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};t.forEach(o=>{var c;n[o]=((c=e(`hk_${o}`))==null?void 0:c.value.trim())||""});const s=await y("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})});r(`Global kısayollar aktif (${s.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void m(e("btnDiagRefresh"),"...",async()=>{await F(),r("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void m(e("btnDiagClear"),"...",async()=>{await y("/api/diagnostics",{method:"DELETE"}),await F(),r("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void m(e("btnRunLocal"),"Başlatılıyor...",q),e("btnStopLocal").onclick=()=>void m(e("btnStopLocal"),"Durduruluyor...",async()=>{u&&(await y(`/api/session/${u.session_id}/stop-local`,{method:"POST"}),r("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void m(e("btnFocusLocal"),"...",async()=>{if(!u)return;const t=await y(`/api/session/${u.session_id}/focus`,{method:"POST"});r(t.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",t.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void m(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{u&&(_(await y(`/api/session/${u.session_id}/unpack-installer`,{method:"POST"})),r("Kurulum paketi 7z ile çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>ne(),e("btnFull").onclick=()=>{var n,s;const t=e("stageWrap");document.fullscreenElement?(s=document.exitFullscreen)==null||s.call(document):(n=t.requestFullscreen)==null||n.call(t)},e("btnVpad").onclick=()=>{const t=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",t),r(t?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var t;u&&(u.kind==="browser"?(t=e("playerIframe").contentWindow)==null||t.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${u.session_id}/screenshot`,"_blank"),r("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void m(e("btnFreeze"),"İşleniyor...",async()=>{var s,o;if(!u)return;const t=u.session_id,n=e("playerIframe");u.is_frozen?(await y(`/api/session/${t}/unfreeze`,{method:"POST"}),T(!1),(s=n.contentWindow)==null||s.postMessage({type:"unfreeze"},"*"),r("Uygulama devam ettirildi.","ok")):(await y(`/api/session/${t}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),T(!0),(o=n.contentWindow)==null||o.postMessage({type:"freeze"},"*"),r("Uygulama donduruldu ve kaydedildi.","warn"))}),e("btnQuickSnap").onclick=()=>void m(e("btnQuickSnap"),"Kaydediliyor...",async()=>{u&&(await y(`/api/session/${u.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),u.snapshot_count=(u.snapshot_count||0)+1,e("snapCnt").textContent=String(u.snapshot_count),r("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void m(e("btnSnapsModal"),"...",async()=>{if(!u)return;const t=await y(`/api/session/${u.session_id}/snapshots`);E("🗂️ Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${u.session_id}/export-saves">⬇ .ZIP İndir</a>
      </div>
      ${t.snapshots.map(n=>`
        <div class="row-item">
          <div><strong>${v(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${I(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${v(n.snapshot_id)}">♻️ Geri Yükle</button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=()=>void m(n,"Yükleniyor...",async()=>{var o;(await y(`/api/session/${u.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((o=e("playerIframe").contentWindow)==null||o.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open"),r("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void m(e("btnFilesModal"),"...",async()=>{if(!u)return;const t=await y(`/api/session/${u.session_id}/files`);E("📁 Dosyalar & Giriş Noktası",`
      ${(u.candidates||[]).map(n=>`
        <div class="row-item"><code>${v(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${v(n.path)}">▶ Buradan Başlat</button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${t.files.map(n=>`<div class="row-item"><span class="mono">${v(n.path)}</span><span class="muted">${I(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=()=>void m(n,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),_(await y(`/api/session/${u.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),r(`Giriş noktası değiştirildi: ${n.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void m(e("btnSecModal"),"Taranıyor...",async()=>{if(!u)return;E("🛡️ Güvenlik Taraması",'<div class="muted"><span class="spin"></span> Dosya taranıyor...</div>');const t=await y("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:u.session_id,use_defender:!0})});u.security_report=t;const n=t.verdict==="threat"?"err":t.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${v(t.verdict.toUpperCase())}</strong> • ${v(t.filename)}<div class="mono">${v(t.sha256)}</div></div>
      ${(t.reasons||[]).map(s=>`<div class="row-item">${v(s)}</div>`).join("")}
      ${t.gui_url?`<a class="btn btn-cyan" href="${v(t.gui_url)}" target="_blank">🌐 VirusTotal Sayfası</a>`:""}
    `,r(`Tarama sonucu: ${t.verdict.toUpperCase()}`,n==="err"?"err":n==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(t=>{const n=t.dataset.key||"",s=o=>{var c;u&&(u.kind==="browser"?(c=e("playerIframe").contentWindow)==null||c.postMessage({type:"retro_key",key:n,down:o},"*"):fetch(`/api/session/${u.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:o})}).catch(()=>{}))};t.addEventListener("pointerdown",o=>{o.preventDefault(),s(!0)}),t.addEventListener("pointerup",o=>{o.preventDefault(),s(!1)}),t.addEventListener("pointercancel",()=>s(!1))})}async function de(){var t,n,s,o,c;await X(),ee(),te(),le(),G(),window.addEventListener("pywebviewready",G),window.addEventListener("unhandledrejection",l=>{var p;const d=((p=l.reason)==null?void 0:p.message)||String(l.reason||"");d&&r(d,"err")}),window.launchAndroidVmSession=(l,d)=>{var p,b;(b=(p=e("playerIframe"))==null?void 0:p.contentWindow)==null||b.postMessage({type:"vm_launch_confirmed",gpu_mode:(d==null?void 0:d.gpu_mode)||"angle_indirect",resolution:(d==null?void 0:d.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(l,d="auto")=>{var p,b,f,h;if(u)try{const x=await y(`/api/session/${u.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:d})});(b=(p=e("playerIframe"))==null?void 0:p.contentWindow)==null||b.postMessage({type:"android_launch_status",message:x.message||x.backend},"*")}catch(x){(h=(f=e("playerIframe"))==null?void 0:f.contentWindow)==null||h.postMessage({type:"android_launch_status",message:x.message},"*")}};try{const l=await y("/api/health");e("hdrVer").textContent=`v${l.version}`,e("diagBadge").textContent=String(l.diagnostics_count||0),e("btnLiveLog").classList.toggle("is-active",!!l.live_log_open)}catch{}try{const l=await y("/api/settings"),d=((n=(t=l.settings)==null?void 0:t.hotkeys)==null?void 0:n.bindings)||{};Object.keys(d).forEach(b=>{const f=e(`hk_${b}`);f&&d[b]&&(f.value=d[b])});const p=[(s=l.secrets)==null?void 0:s.has_vt_key,(o=l.secrets)==null?void 0:o.has_mb_key,(c=l.secrets)==null?void 0:c.has_itch_key].filter(Boolean).length;e("vaultPill").textContent=`${p} Anahtar`}catch{}window.setInterval(async()=>{var l,d,p;try{const b=await y("/api/hotkeys/events");for(const f of b.events)f.ts<=N||(N=f.ts,f.action==="fullscreen"?(l=e("btnFull"))==null||l.click():f.action==="vpad"?(d=e("btnVpad"))==null||d.click():f.action==="freeze"?(T(!0),r("Global kısayol: Donduruldu","warn")):f.action==="unfreeze"?(T(!1),r("Global kısayol: Devam","ok")):f.action==="livelog"&&((p=e("btnLiveLog"))==null||p.classList.toggle("is-active",!!f.open)))}catch{}},700);const a=new URLSearchParams(location.search),i=a.get("url");i&&(e("inpUrl").value=i,await M(a.get("autolaunch")==="1"))}de();
