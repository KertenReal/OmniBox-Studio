(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const c of o.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&i(c)}).observe(document,{childList:!0,subtree:!0});function n(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(s){if(s.ep)return;s.ep=!0;const o=n(s);fetch(s.href,o)}})();async function r(a,t={}){const n=await fetch(a,t),i=(n.headers.get("content-type")||"").toLowerCase();let s={};if(i.includes("application/json"))s=await n.json().catch(()=>({}));else{const o=await n.text().catch(()=>"");try{s=JSON.parse(o)}catch{s={detail:o}}}if(!n.ok)throw new Error(String(s.detail||`HTTP ${n.status}`));return s}function v(a){return String(a??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]||t)}function B(a){return!a||a<=0?"":a>=1024**3?`${(a/1024**3).toFixed(2)} GB`:a>=1024**2?`${(a/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(a/1024))} KB`}let z={};const V={windows:"⊞",microsoft:"⊞",linux:"🐧",apple:"",android:"🤖",html5:"🌐",excalidraw:"✎",photopea:"◈",diagramsdotnet:"◫",fdroid:"📱",internetarchive:"🏛",gitlab:"🦊",huggingface:"🤗",github:"⌘",itchdotio:"🎮",scoop:"⚡",docker:"🐳",python:"🐍",java:"☕",unity:"❖",godot:"⚙",unreal:"U",retroarch:"🕹",dosbox:"💾",ruffle:"⚡",love2d:"♥",electron:"⚛",virustotal:"🛡"};async function q(){try{const a=await fetch("/static/icons/manifest.json");a.ok&&(z=await a.json())}catch{z={}}}function K(a,t=16){const n=a.toLowerCase().replace(/[^a-z0-9_-]/g,""),i=z[n]||`${n}.svg`,s=V[n]||n.slice(0,1).toUpperCase();return`<span class="brand-ic" style="width:${t}px;height:${t}px;">
    <img src="/static/icons/${v(i)}" alt="" width="${t}" height="${t}"
      onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
    <span class="ic-fb" style="display:none;">${v(s)}</span>
  </span>`}function W(){var o;const a=(o=window.pywebview)==null?void 0:o.api;if(!a)return;document.body.classList.add("pywebview-mode"),document.querySelectorAll(".win-edge").forEach(c=>{c.addEventListener("mousedown",async l=>{l.preventDefault();const p=c.dataset.edge||"se";await a.begin_resize(p);const y=()=>{a.step_resize(0,0)},u=async()=>{window.removeEventListener("mousemove",y),window.removeEventListener("mouseup",u),await a.end_resize();const b=await a.get_window_state();fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:b})}).catch(()=>{})};window.addEventListener("mousemove",y),window.addEventListener("mouseup",u)})});const t=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),i=document.getElementById("btnWinMax"),s=document.getElementById("btnWinClose");t==null||t.addEventListener("click",async()=>{const c=await a.toggle_pin();t.classList.toggle("is-active",!!c)}),n==null||n.addEventListener("click",()=>{a.minimize()}),i==null||i.addEventListener("click",async()=>{const c=await a.toggle_maximize();i.textContent=c?"❐":"▢"}),s==null||s.addEventListener("click",()=>{a.close()})}const Y=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"Scoop: 7zip",slug:"scoop",url:"scoop:7zip"}],Q=[{name:"Windows / Wine",slug:"windows",kind:"Masaüstü Sandbox"},{name:"Linux ELF / Docker",slug:"linux",kind:"Konteyner"},{name:"Android VM / APK",slug:"android",kind:"QEMU / ADB"},{name:"macOS Paket Bilgi",slug:"apple",kind:"İnceleme"},{name:"HTML5 / WebGL",slug:"html5",kind:"Tarayıcı"},{name:"Godot Engine",slug:"godot",kind:"Oyun Motoru"},{name:"Unity",slug:"unity",kind:"Oyun Motoru"},{name:"Unreal Engine",slug:"unreal",kind:"Oyun Motoru"},{name:"RetroArch",slug:"retroarch",kind:"Emülatör"},{name:"DOSBox / js-dos",slug:"dosbox",kind:"MS-DOS"},{name:"Ruffle Flash",slug:"ruffle",kind:"SWF"},{name:"LÖVE 2D",slug:"love2d",kind:"Lua 2D"},{name:"Java / CheerpJ",slug:"java",kind:"JVM"},{name:"Python / Pyodide",slug:"python",kind:"WASM / Yerel"},{name:"Docker",slug:"docker",kind:"İzolasyon"},{name:"VirusTotal",slug:"virustotal",kind:"Güvenlik"}];let $=null,m=null,d=null,w=null,O=null,L=null,k=null,h=null,P=null,U=0;function e(a){return document.getElementById(a)}function X(){const a=e("app");a&&(a.innerHTML=`
    <div class="win-edge edge-n" data-edge="n"></div>
    <div class="win-edge edge-s" data-edge="s"></div>
    <div class="win-edge edge-w" data-edge="w"></div>
    <div class="win-edge edge-e" data-edge="e"></div>
    <div class="win-edge edge-nw" data-edge="nw"></div>
    <div class="win-edge edge-ne" data-edge="ne"></div>
    <div class="win-edge edge-sw" data-edge="sw"></div>
    <div class="win-edge edge-se" data-edge="se"></div>

    <header class="topbar">
      <div class="brand">
        <img class="brand-mark" src="/static/logo.svg" alt="" />
        <span class="brand-name">OmniBox</span>
        <span class="ver-tag" id="hdrVer">v1.3.0</span>
      </div>

      <nav class="nav-pills no-drag">
        <button class="nav-pill active" data-tab="url">Web &amp; URL</button>
        <button class="nav-pill" data-tab="local">Yerel</button>
        <button class="nav-pill" data-tab="cache">Kütüphane</button>
        <button class="nav-pill" data-tab="active">Çalışanlar</button>
        <button class="nav-pill" data-tab="security">Güvenlik</button>
        <button class="nav-pill" data-tab="settings">Ayarlar</button>
        <button class="nav-pill" data-tab="engines">Motorlar</button>
      </nav>

      <div class="top-tools">
        <button class="btn btn-sm" id="btnLiveLog">Log</button>
        <button class="btn btn-sm" id="btnDiagQuick">Rapor <span id="diagBadge">0</span></button>
        <button class="btn btn-sm" id="btnWindowSize">Boyut</button>
        <div class="win-ctrls">
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">📌</button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült">—</button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt">▢</button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">✕</button>
        </div>
      </div>
    </header>

    <main class="main-area" id="mainArea">
      <div class="view-wrap">
        <!-- TAB: URL -->
        <section class="tab-sec" id="sec-url">
          <div class="card">
            <div class="url-bar">
              <input type="text" id="inpUrl" placeholder="URL, paket veya kısayol (ör. scoop:7zip)..." />
              <select id="selRuntimeOverride">
                <option value="auto">Motor: Otomatik</option>
                <option value="web-html">HTML5 / WebGL</option>
                <option value="docker-wine">Windows (.exe)</option>
                <option value="docker-linux">Linux (ELF/AppImage)</option>
                <option value="local-android">Android (APK/XAPK)</option>
                <option value="emulatorjs">EmulatorJS</option>
                <option value="nostalgist">RetroArch</option>
                <option value="jsdos">MS-DOS</option>
                <option value="ruffle">Ruffle Flash</option>
                <option value="lovejs">LÖVE 2D</option>
                <option value="cheerpj">CheerpJ</option>
                <option value="local-java">Yerel Java</option>
                <option value="v86">v86 x86 VM</option>
                <option value="pyodide">Pyodide</option>
                <option value="local-python">Yerel Python</option>
                <option value="local-web-js">Medya / Belge</option>
              </select>
              <select id="selResolution">
                <option value="1280x720">1280×720</option>
                <option value="1600x900">1600×900</option>
                <option value="1920x1080">1920×1080</option>
                <option value="1024x768">1024×768</option>
              </select>
              <button class="btn btn-primary" id="btnInspect">İncele</button>
            </div>

            <div class="chip-row" id="presetChips"></div>

            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <label class="chk"><input type="checkbox" id="chkBypassCache" /> Önbelleği atla</label>
              <span class="muted">Destek: WebApp, GitHub, GitLab, F-Droid, Archive, Hugging Face, Itch.io</span>
            </div>
          </div>

          <div id="inspectAlert"></div>

          <div class="card" id="inspectCard" style="display:none;">
            <div class="card-h">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <img id="insCover" src="" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;display:none;border:1px solid var(--border);" />
                <div style="min-width:0;">
                  <div id="insTitle" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
                  <div class="muted" id="insSub"></div>
                </div>
              </div>
              <span class="pill cyan" id="insKind"></span>
            </div>
            <div id="insNotice"></div>
            <div id="insWebappBtns" style="display:none;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="btnOpenWinApp">Uygulama Penceresinde Aç</button>
              <button class="btn" id="btnOpenIframeApp">Gömülü Aç</button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">İndir ve Başlat</button>
            </div>
          </div>

          <div class="card" id="jobCard" style="display:none;">
            <div style="display:flex;justify-content:space-between;font-size:12px;">
              <span id="jobMsg">Hazırlanıyor...</span>
              <span class="mono" id="jobPct">0%</span>
            </div>
            <div class="prog-track"><div class="prog-fill" id="jobFill"></div></div>
            <div class="muted mono" id="jobMeta"></div>
          </div>
        </section>

        <!-- TAB: LOCAL -->
        <section class="tab-sec" id="sec-local" style="display:none;">
          <div class="card">
            <div class="card-h"><span>Bilgisayardan Aç</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="text" id="inpLocalPath" placeholder="Dosya (.exe, .apk, .zip, .iso, .rom) veya klasör yolu..." style="flex:1;" />
              <button class="btn" id="btnPickFile">Dosya Seç</button>
              <button class="btn" id="btnPickFolder">Klasör Seç</button>
              <button class="btn btn-primary" id="btnOpenLocal">Başlat</button>
            </div>
            <div class="dropzone" id="dropZone">
              <div style="font-weight:600;">Dosya veya klasörü buraya sürükleyin</div>
              <div class="muted" style="margin-top:4px;">ZIP, 7Z, RAR, APK, XAPK, EXE, ROM, HTML, ISO, JAR, PY</div>
            </div>
            <input type="file" id="fileUpIn" style="display:none;" />
            <input type="file" id="folderUpIn" webkitdirectory multiple style="display:none;" />
          </div>
        </section>

        <!-- TAB: CACHE -->
        <section class="tab-sec" id="sec-cache" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Önbellek <span class="muted mono" id="cacheTotal"></span></span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshCache">Yenile</button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">Temizle</button>
              </div>
            </div>
            <div id="cacheList" style="display:flex;flex-direction:column;gap:6px;"></div>
          </div>
        </section>

        <!-- TAB: ACTIVE -->
        <section class="tab-sec" id="sec-active" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Çalışan Oturumlar</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshActive">Yenile</button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">Tümünü Durdur</button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:6px;"></div>
          </div>
        </section>

        <!-- TAB: SECURITY -->
        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Güvenlik &amp; API Kotası</span>
              <button class="btn btn-sm" id="btnCheckLimits">Kota Kontrolü</button>
            </div>
            <div id="secLimitsBox" class="muted">Aktif oturumlarda Güvenlik düğmesiyle tarama başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:6px;"></div>
          </div>
        </section>

        <!-- TAB: SETTINGS -->
        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h"><span>Şifreli API Anahtar Kasası</span><span class="pill ok" id="vaultPill">Hazır</span></div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
              <input type="password" id="vtApiKeyInput" placeholder="VirusTotal API Anahtarı..." autocomplete="off" />
              <input type="password" id="mbApiKeyInput" placeholder="MalwareBazaar Auth-Key..." autocomplete="off" />
              <input type="password" id="itchApiKeyInput" placeholder="Itch.io API Anahtarı..." autocomplete="off" />
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary" id="btnSaveKeys">Kaydet</button>
              <button class="btn btn-danger" id="btnClearKeys">Temizle</button>
            </div>
          </div>

          <div class="card">
            <div class="card-h">
              <span>Global Kısayollar</span>
              <label class="chk"><input type="checkbox" id="chkHotkeysEnabled" checked /> Aktif</label>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;">
              <div><div class="muted">Dondur</div><input type="text" id="hk_freeze" value="Ctrl+Shift+Alt+F" /></div>
              <div><div class="muted">Kaydet</div><input type="text" id="hk_snapshot" value="Ctrl+Shift+Alt+S" /></div>
              <div><div class="muted">Tam Ekran</div><input type="text" id="hk_fullscreen" value="Ctrl+Shift+Alt+Enter" /></div>
              <div><div class="muted">Sanal Kol</div><input type="text" id="hk_vpad" value="Ctrl+Shift+Alt+G" /></div>
              <div><div class="muted">Canlı Log</div><input type="text" id="hk_livelog" value="Ctrl+Shift+Alt+L" /></div>
              <div><div class="muted">Acil Durdur</div><input type="text" id="hk_panic_stop" value="Ctrl+Shift+Alt+X" /></div>
              <div><div class="muted">Öne Al</div><input type="text" id="hk_focus_omnibox" value="Ctrl+Shift+Alt+O" /></div>
            </div>
            <button class="btn" id="btnSaveHotkeys" style="align-self:flex-start;">Kısayolları Uygula</button>
          </div>
        </section>

        <!-- TAB: ENGINES & DIAGNOSTICS -->
        <section class="tab-sec" id="sec-engines" style="display:none;">
          <div class="card">
            <div class="card-h"><span>Desteklenen Platformlar &amp; Motorlar</span></div>
            <div class="grid-cards" id="engineGrid"></div>
          </div>
          <div class="card">
            <div class="card-h">
              <span>Sistem Tanılama</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnDiagRefresh">Yenile</button>
                <a class="btn btn-sm" href="/api/diagnostics/download?fmt=md">.MD İndir</a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">Temizle</button>
              </div>
            </div>
            <div id="diagBody" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
        </section>
      </div>
    </main>

    <!-- ACTIVE WORKSPACE -->
    <section class="workspace" id="workspace">
      <div class="sess-bar">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap;">
          <strong id="sessTitle"></strong>
          <span class="pill cyan" id="sessRtPill"></span>
          <span class="pill" id="sessEngPill"></span>
          <span class="pill warn" id="sessFrozenPill" style="display:none;">Donduruldu</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm" id="btnSecModal">Güvenlik</button>
          <button class="btn btn-sm" id="btnFreeze">Dondur</button>
          <button class="btn btn-sm" id="btnQuickSnap">Kaydet</button>
          <button class="btn btn-sm" id="btnSnapsModal">Kayıtlar (<span id="snapCnt">0</span>)</button>
          <button class="btn btn-sm" id="btnVpad">Kol</button>
          <button class="btn btn-sm" id="btnShot">Görüntü</button>
          <button class="btn btn-sm" id="btnFilesModal">Dosyalar</button>
          <button class="btn btn-sm" id="btnFull">Tam Ekran</button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">Kapat</button>
        </div>
      </div>
      <div class="rt-bar" id="rtBar" style="display:none;"></div>
      <div class="stage" id="stageWrap">
        <iframe id="playerIframe" style="display:none;" allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write"></iframe>
        <div class="local-stage" id="localStage" style="display:none;">
          <div id="localCrashBox" style="display:none;"></div>
          <div id="localLoopBox" style="display:none;"></div>
          <div class="card" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="btnRunLocal">Başlat</button>
              <button class="btn btn-danger" id="btnStopLocal">Durdur</button>
              <button class="btn" id="btnFocusLocal">Öne Al</button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">Kurulumu Aç (7z)</button>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <label class="chk"><input type="checkbox" id="chkIsolateAppData" checked /> AppData İzolasyonu</label>
              <label class="chk"><input type="checkbox" id="chkHangGuard" checked /> Donma Koruması</label>
              <input type="text" id="inpExtraArgs" placeholder="Argümanlar..." style="width:170px;" />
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
            <button class="vpad-btn" style="width:auto;padding:0 10px;font-size:11px;" data-key="Shift">SEL</button>
            <button class="vpad-btn" style="width:auto;padding:0 10px;font-size:11px;" data-key="Enter">START</button>
            <button class="vpad-btn" data-key="z">B</button>
            <button class="vpad-btn" data-key="x">A</button>
          </div>
        </div>
      </div>
    </section>

    <!-- MODALS -->
    <div class="modal-bg" id="modalGeneric"><div class="modal"><div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">✕</button></div><div class="modal-b" id="modalBody"></div></div></div>
  `)}function F(a){document.querySelectorAll(".nav-pill").forEach(t=>{t.classList.toggle("active",t.dataset.tab===a)}),document.querySelectorAll(".tab-sec").forEach(t=>{t.style.display=t.id===`sec-${a}`?"flex":"none",t.style.flexDirection="column",t.style.gap="14px"}),a==="cache"&&I(),a==="active"&&j(),a==="security"&&ie(),a==="engines"&&H()}function Z(){const a=e("presetChips");a&&(a.innerHTML=Y.map(n=>`
      <button class="chip" data-preset="${v(n.url)}">
        ${K(n.slug,15)}<span>${v(n.label)}</span>
      </button>`).join(""),a.querySelectorAll(".chip").forEach(n=>{n.onclick=()=>{const i=e("inpUrl");i&&n.dataset.preset&&(i.value=n.dataset.preset,M(!1))}}));const t=e("engineGrid");t&&(t.innerHTML=Q.map(n=>`
      <div class="row-item">
        <div style="display:flex;align-items:center;gap:9px;">
          ${K(n.slug,20)}
          <div><div style="font-weight:600;">${v(n.name)}</div><div class="muted">${v(n.kind)}</div></div>
        </div>
      </div>`).join(""))}async function M(a=!1){var s,o,c;const t=((s=e("inpUrl"))==null?void 0:s.value.trim())||"";if(!t)return;const n=e("btnInspect"),i=e("inspectAlert");i&&(i.innerHTML=""),n&&(n.disabled=!0,n.textContent="İnceleniyor...");try{const l=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||"";m=await r("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:t,api_key:l})}),ee(m),a&&(m.source_kind==="webapp"?await R(m.allows_iframe?"iframe":"window"):(c=m.uploads)!=null&&c.length&&await G())}catch(l){e("inspectCard")&&(e("inspectCard").style.display="none"),i&&(i.innerHTML=`<div class="alert err">${v(l.message)}</div>`)}finally{n&&(n.disabled=!1,n.textContent="İncele")}}function ee(a){e("inspectCard").style.display="flex";const t=e("insCover");t&&(a.cover_url?(t.src=a.cover_url,t.style.display="block"):t.style.display="none"),e("insTitle").textContent=a.title||a.canonical_url,e("insSub").textContent=a.author||"",e("insKind").textContent=a.source_kind||"paket",e("insNotice").innerHTML=a.notice?`<div class="alert ${a.requires_manual_upload?"warn":"info"}">${v(a.notice)}</div>`:"";const n=a.source_kind==="webapp",i=e("insWebappBtns"),s=e("insUploadsList"),o=e("insLaunchBar");if(n){i.style.display="flex",e("btnOpenIframeApp").style.display=a.allows_iframe?"inline-flex":"none",s.innerHTML="",o.style.display="none";return}i.style.display="none";const c=a.uploads||[];if(!c.length){s.innerHTML="",o.style.display="none";return}const l=a.recommended_upload_id||c[0].id;s.innerHTML=c.map(p=>{const y=p.id===l,u=(p.platforms||[]).map(b=>K(b==="osx"?"apple":b==="html"?"html5":b,13)).join("");return`
      <label class="upload-row ${y?"selected":""}">
        <input type="radio" name="radUp" value="${v(p.id)}" ${y?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${v(p.display_name||p.filename)}</span>
            ${p.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${u}
          </div>
          <div class="muted">${v(p.compat_reason||"")} ${p.size_text?"• "+v(p.size_text):""}</div>
        </div>
      </label>`}).join(""),s.querySelectorAll(".upload-row").forEach(p=>{p.onclick=()=>{s.querySelectorAll(".upload-row").forEach(y=>y.classList.remove("selected")),p.classList.add("selected")}}),o.style.display="flex"}async function R(a){if(!m)return;const t=await r("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:m.canonical_url||m.url,title:m.title,mode:a})});x(t)}async function G(){var s,o,c,l,p;if(!((s=m==null?void 0:m.uploads)!=null&&s.length))return;const a=document.querySelector('input[name="radUp"]:checked'),t=m.uploads.find(y=>y.id===(a==null?void 0:a.value))||m.uploads[0],n=e("jobCard");n.style.display="flex",e("jobMsg").textContent="Başlatılıyor...",e("jobPct").textContent="1%",e("jobFill").style.width="1%";const{job_id:i}=await r("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:m.url,upload_id:t.id,api_key:((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||"",direct_url:t.direct_url||"",filename:t.filename||"",runtime_override:((c=e("selRuntimeOverride"))==null?void 0:c.value)||"auto",resolution:((l=e("selResolution"))==null?void 0:l.value)||"1280x720",title:m.title||t.filename,bypass_cache:((p=e("chkBypassCache"))==null?void 0:p.checked)||!1})});w&&w.close(),w=new EventSource(`/api/jobs/${i}/events`),w.onmessage=y=>{const u=JSON.parse(y.data);e("jobMsg").textContent=u.message||"",e("jobPct").textContent=`${Math.round(u.percent||0)}%`,e("jobFill").style.width=`${u.percent||0}%`,e("jobMeta").textContent=u.speed_mbps?`${u.speed_mbps} MB/s`:"",u.stage==="done"&&u.session?(w==null||w.close(),n.style.display="none",x(u.session)):u.stage==="error"&&(w==null||w.close(),e("inspectAlert").innerHTML=`<div class="alert err">${v(u.error||u.message)}</div>`)}}function N(){if(O&&(clearInterval(O),O=null),P&&(clearInterval(P),P=null),L){try{L.close()}catch{}L=null}if(k){try{k.close()}catch{}k=null}if(h){try{h.close()}catch{}h=null}}function x(a){N(),d=a,e("mainArea").style.display="none",e("workspace").classList.add("open"),e("sessTitle").textContent=a.title,e("sessRtPill").textContent=a.runtime,e("sessEngPill").textContent=a.engine||a.kind,e("snapCnt").textContent=String(a.snapshot_count||0),C(!!a.is_frozen);const t=e("playerIframe"),n=e("localStage"),i=e("rtBar");i.style.display="none",i.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(a.kind)?(t.style.display="none",t.src="about:blank",n.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=a.is_installer&&a.has_7z?"inline-flex":"none",ne()):(n.style.display="none",t.style.display="block",a.kind==="container"?(i.style.display="flex",i.innerHTML='<button class="btn btn-sm" id="btnAudioWs">Sesi Aç</button>',e("btnAudioWs").onclick=()=>ae(a)):a.runtime==="web-html"&&a.coop_url&&a.coop_url!==a.embed_url&&(i.style.display="flex",i.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${a.auto_coop?"checked":""} /> COOP / SharedArrayBuffer</label>`,e("chkCoop").onchange=o=>{t.src=o.target.checked?a.coop_url||"":a.embed_url||""}),t.src=a.kind==="container"?a.vnc_url||"":a.embed_url||""),P=window.setInterval(()=>{d&&fetch(`/api/session/${d.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function te(){N();const a=d==null?void 0:d.session_id;d=null,e("workspace").classList.remove("open"),e("mainArea").style.display="flex",a&&fetch(`/api/session/${a}`,{method:"DELETE"}).catch(()=>{})}function C(a){d&&(d.is_frozen=a),e("sessFrozenPill").style.display=a?"inline-flex":"none";const t=e("btnFreeze");t&&(t.textContent=a?"Devam Et":"Dondur",t.classList.toggle("btn-warn",a))}function ne(){if(!d)return;const a=d.session_id;O=window.setInterval(async()=>{var o,c;if(d)try{const l=await r(`/api/session/${a}/stats`);if(e("stStatus").textContent=l.running?l.frozen?"Donduruldu":"Çalışıyor":l.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${l.cpu_percent??0}%`,e("stMem").textContent=`${l.memory_mb??0} MB`,e("stPid").textContent=(o=l.pids)!=null&&o.length?`${l.pids[0]}`:"—",e("stUp").textContent=`${l.uptime_sec??0}s`,C(!!l.frozen),l.log_tail){const u=e("localLogPre");u.textContent!==l.log_tail&&(u.textContent=l.log_tail,u.scrollTop=u.scrollHeight)}const p=e("localLoopBox");(c=l.detected_urls)!=null&&c.length&&(p.style.display="block",p.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu: <code>${v(l.detected_urls[0])}</code></span>
          <button class="btn btn-sm" id="btnLoopOpen">Önizle</button>
        </div>`,e("btnLoopOpen").onclick=()=>{r("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l.detected_urls[0]})})});const y=e("localCrashBox");if(l.crashed){y.style.display="block",y.innerHTML=`<div class="alert err">
          <strong>Çökme Kodu: ${v(l.crash_code)}</strong> — ${v(l.crash_diagnosis||"")}
          ${l.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>':""}
        </div>`;const u=e("btnCompatRun");u&&(u.onclick=()=>{e("chkIsolateAppData").checked=!1,J()})}}catch{}},1200);const t=e("localCanvas"),n=e("localHint"),i=location.protocol==="https:"?"wss:":"ws:";L=new WebSocket(`${i}//${location.host}/ws/window-stream/${a}`),L.binaryType="arraybuffer";let s=!1;t.onclick=o=>{const c=t.getBoundingClientRect();!c.width||!c.height||fetch(`/api/session/${a}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(o.clientX-c.left)/c.width,rel_y:(o.clientY-c.top)/c.height})}).catch(()=>{})},L.onmessage=async o=>{var c;if(!(s||!(o.data instanceof ArrayBuffer))){s=!0;try{const l=new DecompressionStream("deflate"),p=await new Response(new Blob([o.data]).stream().pipeThrough(l)).blob(),y=await createImageBitmap(new Blob([p],{type:"image/bmp"}));(t.width!==y.width||t.height!==y.height)&&(t.width=y.width,t.height=y.height),(c=t.getContext("2d"))==null||c.drawImage(y,0,0),y.close(),t.style.display="block",n.style.display="none"}catch{}finally{s=!1}}}}function ae(a){const t=e("btnAudioWs");if(k){try{k.close()}catch{}k=null,t&&(t.textContent="Sesi Aç");return}h=new AudioContext({sampleRate:44100});let n=h.currentTime+.05;const i=location.protocol==="https:"?"wss:":"ws:";k=new WebSocket(`${i}//${location.host}${a.audio_ws_path}`),k.binaryType="arraybuffer",k.onmessage=s=>{if(!h||!(s.data instanceof ArrayBuffer))return;const o=new Int16Array(s.data),c=Math.floor(o.length/2);if(!c)return;const l=h.createBuffer(2,c,44100),p=l.getChannelData(0),y=l.getChannelData(1);for(let b=0;b<c;b++)p[b]=o[b*2]/32768,y[b]=o[b*2+1]/32768;const u=h.createBufferSource();u.buffer=l,u.connect(h.destination),n<h.currentTime&&(n=h.currentTime+.02),u.start(n),n+=l.duration},t&&(t.textContent="Sesi Kapat")}async function J(){var a,t,n;d&&await r(`/api/session/${d.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((a=e("inpExtraArgs"))==null?void 0:a.value)||"",isolate_appdata:((t=e("chkIsolateAppData"))==null?void 0:t.checked)??!0,hang_guard:((n=e("chkHangGuard"))==null?void 0:n.checked)??!0})})}function E(a,t){e("modalTitle").textContent=a,e("modalBody").innerHTML=t,e("modalGeneric").classList.add("open")}async function I(){const a=await r("/api/cache");e("cacheTotal").textContent=`(${a.items.length} • ${B(a.total_bytes)||"0 KB"})`;const t=e("cacheList");t.innerHTML=a.items.length?a.items.map(n=>`
    <div class="row-item">
      <div><strong>${v(n.title)}</strong><div class="muted">${v(n.engine||n.runtime)} • ${B(n.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${v(n.cache_key)}">Aç</button>
        <button class="btn btn-sm btn-danger" data-del="${v(n.cache_key)}">Sil</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',t.querySelectorAll("[data-launch]").forEach(n=>{n.onclick=async()=>{const i=await r(`/api/cache/launch/${encodeURIComponent(n.dataset.launch)}`,{method:"POST"});x(i)}}),t.querySelectorAll("[data-del]").forEach(n=>{n.onclick=async()=>{await r(`/api/cache/${encodeURIComponent(n.dataset.del)}`,{method:"DELETE"}),I()}})}async function j(){const a=await r("/api/sessions/active"),t=e("activeList");t.innerHTML=a.sessions.length?a.sessions.map(n=>`
    <div class="row-item">
      <div><strong>${v(n.title)}</strong> <span class="pill ${n.running?"ok":""}">${n.running?"Aktif":"Hazır"}</span>
        <div class="muted">${v(n.runtime)} • CPU ${n.cpu_percent}% • ${n.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${v(n.session_id)}">Kapat</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',t.querySelectorAll("[data-kill]").forEach(n=>{n.onclick=async()=>{await r(`/api/session/${encodeURIComponent(n.dataset.kill)}`,{method:"DELETE"}),j()}})}async function ie(){const a=await r("/api/security/history");e("secHistList").innerHTML=a.items.slice(0,15).map(t=>`
    <div class="row-item">
      <div><strong>${v(t.filename)}</strong> <span class="pill ${t.verdict==="threat"?"err":t.verdict==="caution"?"warn":"ok"}">${v(t.verdict.toUpperCase())}</span>
        <div class="muted mono">${v(t.sha256.slice(0,24))}...</div></div>
      ${t.gui_url?`<a class="btn btn-sm" href="${v(t.gui_url)}" target="_blank">VT</a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function H(){const[a,t]=await Promise.all([r("/api/diagnostics/report"),r("/api/system/capabilities")]);e("diagBadge").textContent=String(a.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${t.adb?"Var":"Yok"} • Emulator: ${t.emulator?"Var":"Yok"} • Sistem İmajı: ${(t.system_images||[]).length} • Docker: ${t.docker_available?"Aktif":"Yok"}</div>
    ${a.gaps.map(n=>`<div class="alert warn"><strong>${v(n.area)}</strong>: ${v(n.impact)}</div>`).join("")}
    ${a.events.slice(0,10).map(n=>`<div class="row-item"><span>[${v(n.severity)}] ${v(n.title)}</span><span class="pill">${n.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}function se(){document.querySelectorAll(".nav-pill").forEach(t=>{t.onclick=()=>F(t.dataset.tab||"url")}),e("btnInspect").onclick=()=>void M(!1),e("inpUrl").onkeydown=t=>{t.key==="Enter"&&M(!1)},e("btnOpenWinApp").onclick=()=>void R("window"),e("btnOpenIframeApp").onclick=()=>void R("iframe"),e("btnLaunchUrl").onclick=()=>void G(),e("btnLiveLog").onclick=async()=>{const t=await r("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",t.open)},e("btnDiagQuick").onclick=()=>F("engines"),e("btnWindowSize").onclick=()=>{var n;const t=((n=e("selResolution"))==null?void 0:n.value)||"1280x720";E("Pencere Boyutu",`
      <div class="chip-row">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(i=>`<button class="btn ${t===i?"btn-primary":""}" data-sz="${i}">${i}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(i=>{i.onclick=async()=>{var c,l;const[s,o]=i.dataset.sz.split("x").map(Number);await r("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:s,height:o},launch_defaults:{resolution:i.dataset.sz}})}),(l=(c=window.pywebview)==null?void 0:c.api)!=null&&l.resize_window&&await window.pywebview.api.resize_window(s,o),e("modalGeneric").classList.remove("open")}})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=async()=>{const t=await r("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});t.path&&(e("inpLocalPath").value=t.path)},e("btnPickFolder").onclick=async()=>{const t=await r("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});t.path&&(e("inpLocalPath").value=t.path)},e("btnOpenLocal").onclick=async()=>{const t=e("inpLocalPath").value.trim();if(!t)return;const n=await r("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});x(n)};const a=e("dropZone");a.onclick=()=>e("fileUpIn").click(),e("fileUpIn").onchange=async t=>{var s;const n=(s=t.target.files)==null?void 0:s[0];if(!n)return;const i=new FormData;i.append("file",n),i.append("runtime_override",e("selRuntimeOverride").value),i.append("resolution",e("selResolution").value),x(await r("/api/upload",{method:"POST",body:i}))},a.ondragover=t=>{t.preventDefault(),a.classList.add("dragover")},a.ondragleave=()=>a.classList.remove("dragover"),a.ondrop=async t=>{var c,l,p,y,u;t.preventDefault(),a.classList.remove("dragover");const n=(c=t.dataTransfer)==null?void 0:c.items,i=n==null?void 0:n[0],s=(l=i==null?void 0:i.webkitGetAsEntry)==null?void 0:l.call(i);if(s!=null&&s.isDirectory&&n){const b=[],A=async(f,S="")=>{if(f.isFile&&f.file){const _=await new Promise(T=>f.file(T));b.push({file:_,rel:S+_.name})}else if(f.isDirectory&&f.createReader){const _=f.createReader();for(;;){const T=await new Promise(D=>_.readEntries(D));if(!T.length)break;for(const D of T)await A(D,`${S}${f.name}/`)}}};for(let f=0;f<n.length;f++){const S=n[f],_=(p=S.webkitGetAsEntry)==null?void 0:p.call(S);_&&await A(_)}const g=new FormData;b.forEach(f=>{g.append("files",f.file),g.append("rel_paths",f.rel)}),g.append("runtime_override",e("selRuntimeOverride").value),g.append("resolution",e("selResolution").value),x(await r("/api/upload-multi",{method:"POST",body:g}));return}const o=(u=(y=t.dataTransfer)==null?void 0:y.files)==null?void 0:u[0];if(o){const b=new FormData;b.append("file",o),b.append("runtime_override",e("selRuntimeOverride").value),b.append("resolution",e("selResolution").value),x(await r("/api/upload",{method:"POST",body:b}))}},e("btnRefreshCache").onclick=()=>void I(),e("btnClearCache").onclick=async()=>{await r("/api/cache",{method:"DELETE"}),I()},e("btnRefreshActive").onclick=()=>void j(),e("btnStopAll").onclick=async()=>{await r("/api/sessions/stop-all",{method:"POST"}),j()},e("btnCheckLimits").onclick=async()=>{var n,i;const t=await r("/api/security/limits");e("secLimitsBox").textContent=`VirusTotal Dakikalık: ${((i=(n=t.limits)==null?void 0:n.virustotal)==null?void 0:i.local_minute_used)??0}/4`},e("btnSaveKeys").onclick=async()=>{const t=await r("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:e("itchApiKeyInput").value.trim()||null})});e("vaultPill").textContent=`${[t.has_vt_key,t.has_mb_key,t.has_itch_key].filter(Boolean).length} Anahtar`},e("btnClearKeys").onclick=async()=>{await r("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar"},e("btnSaveHotkeys").onclick=async()=>{const t=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};t.forEach(i=>{var s;n[i]=((s=e(`hk_${i}`))==null?void 0:s.value.trim())||""}),await r("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})})},e("btnDiagRefresh").onclick=()=>void H(),e("btnDiagClear").onclick=async()=>{await r("/api/diagnostics",{method:"DELETE"}),H()},e("btnRunLocal").onclick=()=>void J(),e("btnStopLocal").onclick=async()=>{d&&await r(`/api/session/${d.session_id}/stop-local`,{method:"POST"})},e("btnFocusLocal").onclick=async()=>{d&&await r(`/api/session/${d.session_id}/focus`,{method:"POST"})},e("btnUnpackInst").onclick=async()=>{d&&x(await r(`/api/session/${d.session_id}/unpack-installer`,{method:"POST"}))},e("btnCloseSess").onclick=()=>te(),e("btnFull").onclick=()=>{var n,i;const t=e("stageWrap");document.fullscreenElement?(i=document.exitFullscreen)==null||i.call(document):(n=t.requestFullscreen)==null||n.call(t)},e("btnVpad").onclick=()=>{const t=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",t)},e("btnShot").onclick=()=>{var t;d&&(d.kind==="browser"?(t=e("playerIframe").contentWindow)==null||t.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${d.session_id}/screenshot`,"_blank"))},e("btnFreeze").onclick=async()=>{var i,s;if(!d)return;const t=d.session_id,n=e("playerIframe");d.is_frozen?(await r(`/api/session/${t}/unfreeze`,{method:"POST"}),C(!1),(i=n.contentWindow)==null||i.postMessage({type:"unfreeze"},"*")):(await r(`/api/session/${t}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),C(!0),(s=n.contentWindow)==null||s.postMessage({type:"freeze"},"*"))},e("btnQuickSnap").onclick=async()=>{d&&(await r(`/api/session/${d.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),d.snapshot_count=(d.snapshot_count||0)+1,e("snapCnt").textContent=String(d.snapshot_count))},e("btnSnapsModal").onclick=async()=>{if(!d)return;const t=await r(`/api/session/${d.session_id}/snapshots`);E("Durum Kayıtları",`
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${d.session_id}/export-saves">.ZIP İndir</a>
      </div>
      ${t.snapshots.map(n=>`
        <div class="row-item">
          <div><strong>${v(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${B(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${v(n.snapshot_id)}">Yükle</button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=async()=>{var s;(await r(`/api/session/${d.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((s=e("playerIframe").contentWindow)==null||s.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open")}})},e("btnFilesModal").onclick=async()=>{if(!d)return;const t=await r(`/api/session/${d.session_id}/files`);E("Dosyalar & Giriş Noktası",`
      ${(d.candidates||[]).map(n=>`
        <div class="row-item"><code>${v(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${v(n.path)}">Buradan Başlat</button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${t.files.map(n=>`<div class="row-item"><span class="mono">${v(n.path)}</span><span class="muted">${B(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=async()=>{e("modalGeneric").classList.remove("open"),x(await r(`/api/session/${d.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})}))}})},e("btnSecModal").onclick=async()=>{if(!d)return;E("Güvenlik Taraması",'<div class="muted">Taranıyor...</div>');const t=await r("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:d.session_id,use_defender:!0})});d.security_report=t;const n=t.verdict==="threat"?"err":t.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${v(t.verdict.toUpperCase())}</strong> • ${v(t.filename)}<div class="mono">${v(t.sha256)}</div></div>
      ${(t.reasons||[]).map(i=>`<div class="row-item">${v(i)}</div>`).join("")}
      ${t.gui_url?`<a class="btn btn-cyan" href="${v(t.gui_url)}" target="_blank">VirusTotal Sayfası</a>`:""}
    `},document.querySelectorAll(".vpad-btn").forEach(t=>{const n=t.dataset.key||"",i=s=>{var o;d&&(d.kind==="browser"?(o=e("playerIframe").contentWindow)==null||o.postMessage({type:"retro_key",key:n,down:s},"*"):fetch(`/api/session/${d.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:s})}).catch(()=>{}))};t.addEventListener("pointerdown",s=>{s.preventDefault(),i(!0)}),t.addEventListener("pointerup",s=>{s.preventDefault(),i(!1)}),t.addEventListener("pointercancel",()=>i(!1))})}async function oe(){var n,i,s,o,c;await q(),X(),Z(),se(),W(),window.addEventListener("pywebviewready",W),window.launchAndroidVmSession=(l,p)=>{var y,u;(u=(y=e("playerIframe"))==null?void 0:y.contentWindow)==null||u.postMessage({type:"vm_launch_confirmed",gpu_mode:(p==null?void 0:p.gpu_mode)||"angle_indirect",resolution:(p==null?void 0:p.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(l,p="auto")=>{var y,u,b,A;if(d)try{const g=await r(`/api/session/${d.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:p})});(u=(y=e("playerIframe"))==null?void 0:y.contentWindow)==null||u.postMessage({type:"android_launch_status",message:g.message||g.backend},"*")}catch(g){(A=(b=e("playerIframe"))==null?void 0:b.contentWindow)==null||A.postMessage({type:"android_launch_status",message:g.message},"*")}};try{$=await r("/api/health"),e("hdrVer").textContent=`v${$.version}`,e("diagBadge").textContent=String($.diagnostics_count||0),e("btnLiveLog").classList.toggle("is-active",!!$.live_log_open)}catch{}try{const l=await r("/api/settings"),p=((i=(n=l.settings)==null?void 0:n.hotkeys)==null?void 0:i.bindings)||{};Object.keys(p).forEach(u=>{const b=e(`hk_${u}`);b&&p[u]&&(b.value=p[u])});const y=[(s=l.secrets)==null?void 0:s.has_vt_key,(o=l.secrets)==null?void 0:o.has_mb_key,(c=l.secrets)==null?void 0:c.has_itch_key].filter(Boolean).length;e("vaultPill").textContent=`${y} Anahtar`}catch{}window.setInterval(async()=>{var l,p,y;try{const u=await r("/api/hotkeys/events");for(const b of u.events)b.ts<=U||(U=b.ts,b.action==="fullscreen"?(l=e("btnFull"))==null||l.click():b.action==="vpad"?(p=e("btnVpad"))==null||p.click():b.action==="freeze"?C(!0):b.action==="unfreeze"?C(!1):b.action==="livelog"&&((y=e("btnLiveLog"))==null||y.classList.toggle("is-active",!!b.open)))}catch{}},700);const a=new URLSearchParams(location.search),t=a.get("url");t&&(e("inpUrl").value=t,await M(a.get("autolaunch")==="1"))}oe();
