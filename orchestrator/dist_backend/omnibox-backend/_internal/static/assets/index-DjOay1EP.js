(function(){const i=document.createElement("link").relList;if(i&&i.supports&&i.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const d of o.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&n(d)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();async function p(a,i={}){const t=await fetch(a,i),n=(t.headers.get("content-type")||"").toLowerCase();let s={};if(n.includes("application/json"))s=await t.json().catch(()=>({}));else{const o=await t.text().catch(()=>"");try{s=JSON.parse(o)}catch{s={detail:o}}}if(!t.ok)throw new Error(String(s.detail||`HTTP ${t.status}`));return s}function u(a){return String(a??"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]||i)}function I(a){return!a||a<=0?"":a>=1024**3?`${(a/1024**3).toFixed(2)} GB`:a>=1024**2?`${(a/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(a/1024))} KB`}let K={};const V={windows:"⊞",microsoft:"⊞",linux:"🐧",apple:"",android:"🤖",html5:"🌐",excalidraw:"✎",photopea:"◈",diagramsdotnet:"◫",fdroid:"📱",internetarchive:"🏛",gitlab:"🦊",huggingface:"🤗",github:"⌘",itchdotio:"🎮",scoop:"⚡",docker:"🐳",python:"🐍",java:"☕",unity:"❖",godot:"⚙",unreal:"U",retroarch:"🕹",dosbox:"💾",ruffle:"⚡",love2d:"♥",electron:"⚛",virustotal:"🛡"};async function q(){try{const a=await fetch("/static/icons/manifest.json");a.ok&&(K=await a.json())}catch{K={}}}function z(a,i=16){const t=a.toLowerCase().replace(/[^a-z0-9_-]/g,""),n=K[t]||`${t}.svg`,s=V[t]||t.slice(0,1).toUpperCase();return`<span class="brand-ic" style="width:${i}px;height:${i}px;">
    <img src="/static/icons/${u(n)}" alt="" width="${i}" height="${i}"
      onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
    <span class="ic-fb" style="display:none;">${u(s)}</span>
  </span>`}function U(){var o;const a=(o=window.pywebview)==null?void 0:o.api;if(!a)return;document.body.classList.add("pywebview-mode"),document.querySelectorAll(".win-edge").forEach(d=>{d.addEventListener("pointerdown",async l=>{l.preventDefault();const c=d.dataset.edge||"se",y=l.screenX,b=l.screenY;try{d.setPointerCapture(l.pointerId)}catch{}await a.begin_resize(c);let v=0;const m=k=>{v||(v=requestAnimationFrame(()=>{v=0,a.step_resize(k.screenX-y,k.screenY-b)}))},g=async k=>{v&&cancelAnimationFrame(v),d.removeEventListener("pointermove",m),d.removeEventListener("pointerup",g),d.removeEventListener("pointercancel",g);try{d.releasePointerCapture(k.pointerId)}catch{}await a.end_resize();const h=await a.get_window_state();fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:h})}).catch(()=>{})};d.addEventListener("pointermove",m),d.addEventListener("pointerup",g),d.addEventListener("pointercancel",g)})});const i=document.getElementById("btnWinPin"),t=document.getElementById("btnWinMin"),n=document.getElementById("btnWinMax"),s=document.getElementById("btnWinClose");i==null||i.addEventListener("click",async()=>{const d=await a.toggle_pin();i.classList.toggle("is-active",!!d)}),t==null||t.addEventListener("click",()=>{a.minimize()}),n==null||n.addEventListener("click",async()=>{const d=await a.toggle_maximize();n.textContent=d?"❐":"▢"}),s==null||s.addEventListener("click",()=>{a.close()})}const Y=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],X=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}];let f=null,r=null,x=null,O=null,C=null,S=null,w=null,E=null,F=0;function e(a){return document.getElementById(a)}function Q(){const a=e("app");a&&(a.innerHTML=`
    <div class="win-edge edge-n" data-edge="n"></div>
    <div class="win-edge edge-s" data-edge="s"></div>
    <div class="win-edge edge-w" data-edge="w"></div>
    <div class="win-edge edge-e" data-edge="e"></div>
    <div class="win-edge edge-nw" data-edge="nw"></div>
    <div class="win-edge edge-ne" data-edge="ne"></div>
    <div class="win-edge edge-sw" data-edge="sw"></div>
    <div class="win-edge edge-se" data-edge="se"></div>

    <div class="header-wrap" id="headerWrap">
      <div class="header-titlebar">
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
          <span class="muted" id="hdrStatusHint"></span>
        </div>

        <nav class="nav-pills no-drag">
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
        <!-- 1. WEB & URL -->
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

        <!-- 2. BİLGİSAYARDAN AÇ -->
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

        <!-- 3. KÜTÜPHANE -->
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

        <!-- 4. ÇALIŞANLAR -->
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

        <!-- 5. GÜVENLİK & VT -->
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

        <!-- 6. AYARLAR -->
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

        <!-- 7. DESTEK & MOTORLAR -->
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

    <!-- ÇALIŞMA ALANI -->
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
  `)}function R(a){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===a)}),document.querySelectorAll(".tab-sec").forEach(i=>{i.style.display=i.id===`sec-${a}`?"flex":"none",i.style.flexDirection="column",i.style.gap="14px"}),a==="cache"&&D(),a==="active"&&M(),a==="security"&&ie(),a==="engines"&&W()}function Z(){const a=e("presetChips");a&&(a.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+Y.map(t=>`
      <button class="chip" data-preset="${u(t.url)}" data-action="${u(t.action||"")}">
        ${z(t.slug,15)}<span>${u(t.label)}</span>
      </button>`).join(""),a.querySelectorAll(".chip").forEach(t=>{t.onclick=()=>{if(t.dataset.action==="local"){R("local");return}const n=e("inpUrl");n&&t.dataset.preset&&(n.value=t.dataset.preset,B(!1))}}));const i=e("engineGrid");i&&(i.innerHTML=X.map(t=>`
      <div class="row-item">
        <div style="display:flex;align-items:center;gap:10px;">
          ${z(t.slug,22)}
          <div><div style="font-weight:700;">${u(t.name)}</div><div class="muted">${u(t.desc)}</div></div>
        </div>
      </div>`).join(""))}async function B(a=!1){var s,o,d,l;const i=((s=e("inpUrl"))==null?void 0:s.value.trim())||"";if(!i)return;const t=e("btnInspect"),n=e("inspectAlert");n&&(n.innerHTML=""),t&&(t.disabled=!0,t.textContent="⏳ İnceleniyor...");try{const c=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((d=e("itchApiKeyInputSettings"))==null?void 0:d.value.trim())||"";f=await p("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:i,api_key:c})}),ee(f),a&&(f.source_kind==="webapp"?await H(f.allows_iframe?"iframe":"window"):(l=f.uploads)!=null&&l.length&&await N())}catch(c){e("inspectCard")&&(e("inspectCard").style.display="none"),n&&(n.innerHTML=`<div class="alert err">${u(c.message)}</div>`)}finally{t&&(t.disabled=!1,t.textContent="🔍 İncele & Aç")}}function ee(a){e("inspectCard").style.display="flex";const i=e("insCover");i&&(a.cover_url?(i.src=a.cover_url,i.style.display="block"):i.style.display="none"),e("insTitle").textContent=a.title||a.canonical_url,e("insSub").textContent=a.author||"",e("insKind").textContent=a.source_kind||"paket",e("insNotice").innerHTML=a.notice?`<div class="alert ${a.requires_manual_upload?"warn":"info"}">${u(a.notice)}</div>`:"";const t=a.source_kind==="webapp",n=e("insWebappBtns"),s=e("insUploadsList"),o=e("insLaunchBar");if(t){n.style.display="flex",e("btnOpenIframeApp").style.display=a.allows_iframe?"inline-flex":"none",s.innerHTML="",o.style.display="none";return}n.style.display="none";const d=a.uploads||[];if(!d.length){s.innerHTML="",o.style.display="none";return}const l=a.recommended_upload_id||d[0].id;s.innerHTML=d.map(c=>{const y=c.id===l,b=(c.platforms||[]).map(v=>z(v==="osx"?"apple":v==="html"?"html5":v,14)).join("");return`
      <label class="upload-row ${y?"selected":""}">
        <input type="radio" name="radUp" value="${u(c.id)}" ${y?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${u(c.display_name||c.filename)}</span>
            ${c.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${b}
          </div>
          <div class="muted">${u(c.compat_reason||"")} ${c.size_text?"• "+u(c.size_text):""}</div>
        </div>
      </label>`}).join(""),s.querySelectorAll(".upload-row").forEach(c=>{c.onclick=()=>{s.querySelectorAll(".upload-row").forEach(y=>y.classList.remove("selected")),c.classList.add("selected")}}),o.style.display="flex"}async function H(a){if(!f)return;const i=await p("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:f.canonical_url||f.url,title:f.title,mode:a})});_(i)}async function N(){var o,d,l,c,y,b;if(!((o=f==null?void 0:f.uploads)!=null&&o.length))return;const a=document.querySelector('input[name="radUp"]:checked'),i=f.uploads.find(v=>v.id===(a==null?void 0:a.value))||f.uploads[0],t=e("jobCard");t.style.display="flex",e("jobMsg").textContent="Başlatılıyor...",e("jobPct").textContent="1%",e("jobFill").style.width="1%";const n=((d=e("itchApiKeyInput"))==null?void 0:d.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"",{job_id:s}=await p("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:f.url,upload_id:i.id,api_key:n,direct_url:i.direct_url||"",filename:i.filename||"",runtime_override:((c=e("selRuntimeOverride"))==null?void 0:c.value)||"auto",resolution:((y=e("selResolution"))==null?void 0:y.value)||"1280x720",title:f.title||i.filename,bypass_cache:((b=e("chkBypassCache"))==null?void 0:b.checked)||!1})});x&&x.close(),x=new EventSource(`/api/jobs/${s}/events`),x.onmessage=v=>{const m=JSON.parse(v.data);e("jobMsg").textContent=m.message||"",e("jobPct").textContent=`${Math.round(m.percent||0)}%`,e("jobFill").style.width=`${m.percent||0}%`,e("jobMeta").textContent=m.speed_mbps?`Hız: ${m.speed_mbps} MB/s${m.eta_sec!=null?` • Kalan: ${m.eta_sec}s`:""}`:"",m.stage==="done"&&m.session?(x==null||x.close(),t.style.display="none",_(m.session)):m.stage==="error"&&(x==null||x.close(),e("inspectAlert").innerHTML=`<div class="alert err">${u(m.error||m.message)}</div>`)}}function G(){if(O&&(clearInterval(O),O=null),E&&(clearInterval(E),E=null),C){try{C.close()}catch{}C=null}if(S){try{S.close()}catch{}S=null}if(w){try{w.close()}catch{}w=null}}function _(a){G(),r=a,e("headerWrap").style.display="none",e("mainArea").style.display="none",e("workspace").classList.add("open"),e("sessTitle").textContent=a.title,e("sessRtPill").textContent=a.runtime,e("sessEngPill").textContent=a.engine||a.kind,e("snapCnt").textContent=String(a.snapshot_count||0),T(!!a.is_frozen);const i=e("playerIframe"),t=e("localStage"),n=e("rtBar");n.style.display="none",n.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(a.kind)?(i.style.display="none",i.src="about:blank",t.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=a.is_installer&&a.has_7z?"inline-flex":"none",ae()):(t.style.display="none",i.style.display="block",a.kind==="container"?(n.style.display="flex",n.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">🔊 Sesi Aç</button>',e("btnAudioWs").onclick=()=>ne(a)):a.runtime==="web-html"&&a.coop_url&&a.coop_url!==a.embed_url&&(n.style.display="flex",n.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${a.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=o=>{i.src=o.target.checked?a.coop_url||"":a.embed_url||""}),i.src=a.kind==="container"?a.vnc_url||"":a.embed_url||""),E=window.setInterval(()=>{r&&fetch(`/api/session/${r.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function te(){G();const a=r==null?void 0:r.session_id;r=null,e("workspace").classList.remove("open"),e("headerWrap").style.display="block",e("mainArea").style.display="block",a&&fetch(`/api/session/${a}`,{method:"DELETE"}).catch(()=>{})}function T(a){r&&(r.is_frozen=a),e("sessFrozenPill").style.display=a?"inline-flex":"none";const i=e("btnFreeze");i&&(i.textContent=a?"▶ Devam Et":"❄️ Dondur",i.classList.toggle("btn-warn",a))}function ae(){if(!r)return;const a=r.session_id;O=window.setInterval(async()=>{var o,d;if(r)try{const l=await p(`/api/session/${a}/stats`);if(e("stStatus").textContent=l.running?l.frozen?"Donduruldu":"Çalışıyor":l.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${l.cpu_percent??0}%`,e("stMem").textContent=`${l.memory_mb??0} MB`,e("stPid").textContent=(o=l.pids)!=null&&o.length?`${l.pids[0]}`:"—",e("stUp").textContent=`${l.uptime_sec??0}s`,T(!!l.frozen),l.log_tail){const b=e("localLogPre");b.textContent!==l.log_tail&&(b.textContent=l.log_tail,b.scrollTop=b.scrollHeight)}const c=e("localLoopBox");(d=l.detected_urls)!=null&&d.length&&(c.style.display="block",c.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>🌐 Yerel Sunucu Algılandı: <code>${u(l.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">🪟 Önizle</button>
        </div>`,e("btnLoopOpen").onclick=()=>{p("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l.detected_urls[0]})})});const y=e("localCrashBox");if(l.crashed){y.style.display="block",y.innerHTML=`<div class="alert err">
          <strong>💥 Çökme Kodu: ${u(l.crash_code)}</strong> — ${u(l.crash_diagnosis||"")}
          ${l.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">🔧 Uyumluluk Modunda Aç</button>':""}
        </div>`;const b=e("btnCompatRun");b&&(b.onclick=()=>{e("chkIsolateAppData").checked=!1,J()})}}catch{}},1200);const i=e("localCanvas"),t=e("localHint"),n=location.protocol==="https:"?"wss:":"ws:";C=new WebSocket(`${n}//${location.host}/ws/window-stream/${a}`),C.binaryType="arraybuffer";let s=!1;i.onclick=o=>{const d=i.getBoundingClientRect();!d.width||!d.height||fetch(`/api/session/${a}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(o.clientX-d.left)/d.width,rel_y:(o.clientY-d.top)/d.height})}).catch(()=>{})},C.onmessage=async o=>{var d;if(!(s||!(o.data instanceof ArrayBuffer))){s=!0;try{const l=new DecompressionStream("deflate"),c=await new Response(new Blob([o.data]).stream().pipeThrough(l)).blob(),y=await createImageBitmap(new Blob([c],{type:"image/bmp"}));(i.width!==y.width||i.height!==y.height)&&(i.width=y.width,i.height=y.height),(d=i.getContext("2d"))==null||d.drawImage(y,0,0),y.close(),i.style.display="block",t.style.display="none"}catch{}finally{s=!1}}}}function ne(a){const i=e("btnAudioWs");if(S){try{S.close()}catch{}S=null,i&&(i.textContent="🔊 Sesi Aç");return}w=new AudioContext({sampleRate:44100});let t=w.currentTime+.05;const n=location.protocol==="https:"?"wss:":"ws:";S=new WebSocket(`${n}//${location.host}${a.audio_ws_path}`),S.binaryType="arraybuffer",S.onmessage=s=>{if(!w||!(s.data instanceof ArrayBuffer))return;const o=new Int16Array(s.data),d=Math.floor(o.length/2);if(!d)return;const l=w.createBuffer(2,d,44100),c=l.getChannelData(0),y=l.getChannelData(1);for(let v=0;v<d;v++)c[v]=o[v*2]/32768,y[v]=o[v*2+1]/32768;const b=w.createBufferSource();b.buffer=l,b.connect(w.destination),t<w.currentTime&&(t=w.currentTime+.02),b.start(t),t+=l.duration},i&&(i.textContent="🔇 Sesi Kapat")}async function J(){var a,i,t;r&&await p(`/api/session/${r.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((a=e("inpExtraArgs"))==null?void 0:a.value)||"",isolate_appdata:((i=e("chkIsolateAppData"))==null?void 0:i.checked)??!0,hang_guard:((t=e("chkHangGuard"))==null?void 0:t.checked)??!0})})}function P(a,i){e("modalTitle").textContent=a,e("modalBody").innerHTML=i,e("modalGeneric").classList.add("open")}async function D(){const a=await p("/api/cache");e("cacheTotal").textContent=`(${a.items.length} • ${I(a.total_bytes)||"0 KB"})`;const i=e("cacheList");i.innerHTML=a.items.length?a.items.map(t=>`
    <div class="row-item">
      <div><strong>${u(t.title)}</strong><div class="muted">${u(t.engine||t.runtime)} • ${I(t.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${u(t.cache_key)}">▶ Aç</button>
        <button class="btn btn-sm btn-danger" data-del="${u(t.cache_key)}">🗑</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',i.querySelectorAll("[data-launch]").forEach(t=>{t.onclick=async()=>{const n=await p(`/api/cache/launch/${encodeURIComponent(t.dataset.launch)}`,{method:"POST"});_(n)}}),i.querySelectorAll("[data-del]").forEach(t=>{t.onclick=async()=>{await p(`/api/cache/${encodeURIComponent(t.dataset.del)}`,{method:"DELETE"}),D()}})}async function M(){const a=await p("/api/sessions/active"),i=e("activeList");i.innerHTML=a.sessions.length?a.sessions.map(t=>`
    <div class="row-item">
      <div><strong>${u(t.title)}</strong> <span class="pill ${t.running?"ok":""}">${t.running?"Aktif":"Hazır"}</span>
        <div class="muted">${u(t.runtime)} • CPU ${t.cpu_percent}% • ${t.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${u(t.session_id)}">✕</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',i.querySelectorAll("[data-kill]").forEach(t=>{t.onclick=async()=>{await p(`/api/session/${encodeURIComponent(t.dataset.kill)}`,{method:"DELETE"}),M()}})}async function ie(){const a=await p("/api/security/history");e("secHistList").innerHTML=a.items.slice(0,15).map(i=>`
    <div class="row-item">
      <div><strong>${u(i.filename)}</strong> <span class="pill ${i.verdict==="threat"?"err":i.verdict==="caution"?"warn":"ok"}">${u(i.verdict.toUpperCase())}</span>
        <div class="muted mono">${u(i.sha256.slice(0,24))}...</div></div>
      ${i.gui_url?`<a class="btn btn-sm btn-cyan" href="${u(i.gui_url)}" target="_blank">🌐 VT</a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function W(){const[a,i]=await Promise.all([p("/api/diagnostics/report"),p("/api/system/capabilities")]);e("diagBadge").textContent=String(a.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${i.adb?"Var":"Yok"} • Emulator: ${i.emulator?"Var":"Yok"} • Sistem İmajı: ${(i.system_images||[]).length} • Docker: ${i.docker_available?"Aktif":"Yok"}</div>
    ${a.gaps.map(t=>`<div class="alert warn"><strong>${u(t.area)}</strong>: ${u(t.impact)}</div>`).join("")}
    ${a.events.slice(0,10).map(t=>`<div class="row-item"><span>[${u(t.severity)}] ${u(t.title)}</span><span class="pill">${t.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}function se(){document.querySelectorAll(".nav-pill").forEach(t=>{t.onclick=()=>R(t.dataset.tab||"url")}),e("btnInspect").onclick=()=>void B(!1),e("inpUrl").onkeydown=t=>{t.key==="Enter"&&B(!1)},e("btnOpenWinApp").onclick=()=>void H("window"),e("btnOpenIframeApp").onclick=()=>void H("iframe"),e("btnLaunchUrl").onclick=()=>void N(),e("btnLiveLog").onclick=async()=>{const t=await p("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",t.open)},e("btnDiagQuick").onclick=()=>R("engines"),e("btnQuickOpen").onclick=async()=>{const t=await p("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});if(!t.path)return;const n=await p("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t.path,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});_(n)},e("btnHeaderClearCache").onclick=async()=>{const t=await p("/api/cache",{method:"DELETE"});e("hdrStatusHint").textContent=`Önbellek temizlendi (${t.removed})`,window.setTimeout(()=>{e("hdrStatusHint").textContent=""},2500)},e("btnWindowSize").onclick=()=>{var n;const t=((n=e("selResolution"))==null?void 0:n.value)||"1280x720";P("✏️ Pencere & Çözünürlük Boyutu",`
      <div class="quick-try">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(s=>`<button class="btn ${t===s?"btn-primary":""}" data-sz="${s}">${s}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(s=>{s.onclick=async()=>{var l,c;const[o,d]=s.dataset.sz.split("x").map(Number);await p("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:o,height:d},launch_defaults:{resolution:s.dataset.sz}})}),(c=(l=window.pywebview)==null?void 0:l.api)!=null&&c.resize_window&&await window.pywebview.api.resize_window(o,d),e("modalGeneric").classList.remove("open")}})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=async()=>{const t=await p("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});t.path&&(e("inpLocalPath").value=t.path)},e("btnPickFolder").onclick=async()=>{const t=await p("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});t.path&&(e("inpLocalPath").value=t.path)},e("btnOpenLocal").onclick=async()=>{const t=e("inpLocalPath").value.trim();t&&_(await p("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})}))};const a=e("dropZone"),i=async t=>{const n=new FormData;n.append("file",t),n.append("runtime_override",e("selRuntimeOverride").value),n.append("resolution",e("selResolution").value),_(await p("/api/upload",{method:"POST",body:n}))};a.onclick=()=>e("fileUpIn").click(),e("btnUploadFile").onclick=()=>e("fileUpIn").click(),e("btnUploadFolder").onclick=()=>e("folderUpIn").click(),e("fileUpIn").onchange=t=>{var s;const n=(s=t.target.files)==null?void 0:s[0];n&&i(n)},e("folderUpIn").onchange=async t=>{const n=t.target.files;if(!(n!=null&&n.length))return;const s=new FormData;for(const o of Array.from(n))s.append("files",o),s.append("rel_paths",o.webkitRelativePath||o.name);s.append("runtime_override",e("selRuntimeOverride").value),s.append("resolution",e("selResolution").value),_(await p("/api/upload-multi",{method:"POST",body:s}))},a.ondragover=t=>{t.preventDefault(),a.classList.add("dragover")},a.ondragleave=()=>a.classList.remove("dragover"),a.ondrop=async t=>{var l,c,y,b,v;t.preventDefault(),a.classList.remove("dragover");const n=(l=t.dataTransfer)==null?void 0:l.items,s=n==null?void 0:n[0],o=(c=s==null?void 0:s.webkitGetAsEntry)==null?void 0:c.call(s);if(o!=null&&o.isDirectory&&n){const m=[],g=async(h,L="")=>{if(h.isFile&&h.file){const A=await new Promise($=>h.file($));m.push({file:A,rel:L+A.name})}else if(h.isDirectory&&h.createReader){const A=h.createReader();for(;;){const $=await new Promise(j=>A.readEntries(j));if(!$.length)break;for(const j of $)await g(j,`${L}${h.name}/`)}}};for(let h=0;h<n.length;h++){const L=n[h],A=(y=L.webkitGetAsEntry)==null?void 0:y.call(L);A&&await g(A)}const k=new FormData;m.forEach(h=>{k.append("files",h.file),k.append("rel_paths",h.rel)}),k.append("runtime_override",e("selRuntimeOverride").value),k.append("resolution",e("selResolution").value),_(await p("/api/upload-multi",{method:"POST",body:k}));return}const d=(v=(b=t.dataTransfer)==null?void 0:b.files)==null?void 0:v[0];d&&i(d)},e("btnRefreshCache").onclick=()=>void D(),e("btnClearCache").onclick=async()=>{await p("/api/cache",{method:"DELETE"}),D()},e("btnRefreshActive").onclick=()=>void M(),e("btnStopAll").onclick=async()=>{await p("/api/sessions/stop-all",{method:"POST"}),M()},e("btnCheckLimits").onclick=async()=>{var n,s;const t=await p("/api/security/limits");e("secLimitsBox").textContent=`VirusTotal Dakikalık Kullanım: ${((s=(n=t.limits)==null?void 0:n.virustotal)==null?void 0:s.local_minute_used)??0}/4`},e("btnSaveKeys").onclick=async()=>{const t=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,n=await p("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:t})});e("vaultPill").textContent=`${[n.has_vt_key,n.has_mb_key,n.has_itch_key].filter(Boolean).length} Anahtar`},e("btnClearKeys").onclick=async()=>{await p("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar"},e("btnSaveHotkeys").onclick=async()=>{const t=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};t.forEach(s=>{var o;n[s]=((o=e(`hk_${s}`))==null?void 0:o.value.trim())||""}),await p("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})})},e("btnDiagRefresh").onclick=()=>void W(),e("btnDiagClear").onclick=async()=>{await p("/api/diagnostics",{method:"DELETE"}),W()},e("btnRunLocal").onclick=()=>void J(),e("btnStopLocal").onclick=async()=>{r&&await p(`/api/session/${r.session_id}/stop-local`,{method:"POST"})},e("btnFocusLocal").onclick=async()=>{r&&await p(`/api/session/${r.session_id}/focus`,{method:"POST"})},e("btnUnpackInst").onclick=async()=>{r&&_(await p(`/api/session/${r.session_id}/unpack-installer`,{method:"POST"}))},e("btnCloseSess").onclick=()=>te(),e("btnFull").onclick=()=>{var n,s;const t=e("stageWrap");document.fullscreenElement?(s=document.exitFullscreen)==null||s.call(document):(n=t.requestFullscreen)==null||n.call(t)},e("btnVpad").onclick=()=>{const t=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",t)},e("btnShot").onclick=()=>{var t;r&&(r.kind==="browser"?(t=e("playerIframe").contentWindow)==null||t.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${r.session_id}/screenshot`,"_blank"))},e("btnFreeze").onclick=async()=>{var s,o;if(!r)return;const t=r.session_id,n=e("playerIframe");r.is_frozen?(await p(`/api/session/${t}/unfreeze`,{method:"POST"}),T(!1),(s=n.contentWindow)==null||s.postMessage({type:"unfreeze"},"*")):(await p(`/api/session/${t}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),T(!0),(o=n.contentWindow)==null||o.postMessage({type:"freeze"},"*"))},e("btnQuickSnap").onclick=async()=>{r&&(await p(`/api/session/${r.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),r.snapshot_count=(r.snapshot_count||0)+1,e("snapCnt").textContent=String(r.snapshot_count))},e("btnSnapsModal").onclick=async()=>{if(!r)return;const t=await p(`/api/session/${r.session_id}/snapshots`);P("🗂️ Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${r.session_id}/export-saves">⬇ .ZIP İndir</a>
      </div>
      ${t.snapshots.map(n=>`
        <div class="row-item">
          <div><strong>${u(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${I(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${u(n.snapshot_id)}">♻️ Geri Yükle</button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=async()=>{var o;(await p(`/api/session/${r.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((o=e("playerIframe").contentWindow)==null||o.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open")}})},e("btnFilesModal").onclick=async()=>{if(!r)return;const t=await p(`/api/session/${r.session_id}/files`);P("📁 Dosyalar & Giriş Noktası",`
      ${(r.candidates||[]).map(n=>`
        <div class="row-item"><code>${u(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${u(n.path)}">▶ Buradan Başlat</button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${t.files.map(n=>`<div class="row-item"><span class="mono">${u(n.path)}</span><span class="muted">${I(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=async()=>{e("modalGeneric").classList.remove("open"),_(await p(`/api/session/${r.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})}))}})},e("btnSecModal").onclick=async()=>{if(!r)return;P("🛡️ Güvenlik Taraması",'<div class="muted">Dosya taranıyor...</div>');const t=await p("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:r.session_id,use_defender:!0})});r.security_report=t;const n=t.verdict==="threat"?"err":t.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${u(t.verdict.toUpperCase())}</strong> • ${u(t.filename)}<div class="mono">${u(t.sha256)}</div></div>
      ${(t.reasons||[]).map(s=>`<div class="row-item">${u(s)}</div>`).join("")}
      ${t.gui_url?`<a class="btn btn-cyan" href="${u(t.gui_url)}" target="_blank">🌐 VirusTotal Sayfası</a>`:""}
    `},document.querySelectorAll(".vpad-btn").forEach(t=>{const n=t.dataset.key||"",s=o=>{var d;r&&(r.kind==="browser"?(d=e("playerIframe").contentWindow)==null||d.postMessage({type:"retro_key",key:n,down:o},"*"):fetch(`/api/session/${r.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:o})}).catch(()=>{}))};t.addEventListener("pointerdown",o=>{o.preventDefault(),s(!0)}),t.addEventListener("pointerup",o=>{o.preventDefault(),s(!1)}),t.addEventListener("pointercancel",()=>s(!1))})}async function oe(){var t,n,s,o,d;await q(),Q(),Z(),se(),U(),window.addEventListener("pywebviewready",U),window.launchAndroidVmSession=(l,c)=>{var y,b;(b=(y=e("playerIframe"))==null?void 0:y.contentWindow)==null||b.postMessage({type:"vm_launch_confirmed",gpu_mode:(c==null?void 0:c.gpu_mode)||"angle_indirect",resolution:(c==null?void 0:c.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(l,c="auto")=>{var y,b,v,m;if(r)try{const g=await p(`/api/session/${r.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:c})});(b=(y=e("playerIframe"))==null?void 0:y.contentWindow)==null||b.postMessage({type:"android_launch_status",message:g.message||g.backend},"*")}catch(g){(m=(v=e("playerIframe"))==null?void 0:v.contentWindow)==null||m.postMessage({type:"android_launch_status",message:g.message},"*")}};try{const l=await p("/api/health");e("hdrVer").textContent=`v${l.version}`,e("diagBadge").textContent=String(l.diagnostics_count||0),e("btnLiveLog").classList.toggle("is-active",!!l.live_log_open)}catch{}try{const l=await p("/api/settings"),c=((n=(t=l.settings)==null?void 0:t.hotkeys)==null?void 0:n.bindings)||{};Object.keys(c).forEach(b=>{const v=e(`hk_${b}`);v&&c[b]&&(v.value=c[b])});const y=[(s=l.secrets)==null?void 0:s.has_vt_key,(o=l.secrets)==null?void 0:o.has_mb_key,(d=l.secrets)==null?void 0:d.has_itch_key].filter(Boolean).length;e("vaultPill").textContent=`${y} Anahtar`}catch{}window.setInterval(async()=>{var l,c,y;try{const b=await p("/api/hotkeys/events");for(const v of b.events)v.ts<=F||(F=v.ts,v.action==="fullscreen"?(l=e("btnFull"))==null||l.click():v.action==="vpad"?(c=e("btnVpad"))==null||c.click():v.action==="freeze"?T(!0):v.action==="unfreeze"?T(!1):v.action==="livelog"&&((y=e("btnLiveLog"))==null||y.classList.toggle("is-active",!!v.open)))}catch{}},700);const a=new URLSearchParams(location.search),i=a.get("url");i&&(e("inpUrl").value=i,await B(a.get("autolaunch")==="1"))}oe();
