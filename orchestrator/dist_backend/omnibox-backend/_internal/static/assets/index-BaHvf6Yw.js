(function(){const l=document.createElement("link").relList;if(l&&l.supports&&l.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const o of s.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function n(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(a){if(a.ep)return;a.ep=!0;const s=n(a);fetch(a.href,s)}})();async function y(t,l={}){const n=await fetch(t,l),i=(n.headers.get("content-type")||"").toLowerCase();let a={};if(i.includes("application/json"))a=await n.json().catch(()=>({}));else{const s=await n.text().catch(()=>"");try{a=JSON.parse(s)}catch{a={detail:s}}}if(!n.ok)throw new Error(String(a.detail||`HTTP ${n.status}`));return a}function g(t){return String(t??"").replace(/[&<>"']/g,l=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[l]||l)}function M(t){return!t||t<=0?"":t>=1024**3?`${(t/1024**3).toFixed(2)} GB`:t>=1024**2?`${(t/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(t/1024))} KB`}let G={};async function se(){try{const t=await fetch("/static/icons/manifest.json");t.ok&&(G=await t.json())}catch{G={}}}function B(t,l=16){const n=t.toLowerCase().replace(/[^a-z0-9_-]/g,""),i=G[n]||`${n}.svg`;return`<span class="brand-ic" style="width:${l}px;height:${l}px;">
    <img src="/static/icons/${g(i)}" alt="" width="${l}" height="${l}"
      onerror="this.style.display='none';" />
  </span>`}function d(t,l=14){const n=l,i=`width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-ic"`,a=`width="${n}" height="${n}" viewBox="0 0 24 24" fill="currentColor" class="ui-ic"`;switch(t){case"globe":return`<svg ${i}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>`;case"folder":return`<svg ${i}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;case"file":return`<svg ${i}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;case"library":return`<svg ${i}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;case"activity":return`<svg ${i}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;case"shield":return`<svg ${i}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"settings":return`<svg ${i}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;case"tools":return`<svg ${i}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;case"terminal":return`<svg ${i}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;case"stethoscope":return`<svg ${i}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/></svg>`;case"open":return`<svg ${i}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;case"window":return`<svg ${i}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>`;case"display":return`<svg ${i}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;case"resize":return`<svg ${i}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;case"broom":return`<svg ${i}><path d="m18 15-6-6"/><path d="m14 19-3-3"/><path d="m9 22 12-12a3 3 0 0 0-4.24-4.24L4.76 17.76a3 3 0 0 0 4.24 4.24Z"/></svg>`;case"play":return`<svg ${a}><polygon points="5 3 19 12 5 21 5 3"/></svg>`;case"stop":return`<svg ${a}><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;case"freeze":return`<svg ${i}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>`;case"save":return`<svg ${i}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`;case"snapshots":return`<svg ${i}><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>`;case"vpad":return`<svg ${i}><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`;case"camera":return`<svg ${i}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;case"files":return`<svg ${i}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;case"fullscreen":return`<svg ${i}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;case"close":return`<svg ${i}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;case"trash":return`<svg ${i}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;case"restore":return`<svg ${i}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;case"download":return`<svg ${i}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;case"refresh":return`<svg ${i}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;case"key":return`<svg ${i}><path d="m21 2-2 2m-1.5 1.5L16 7l-2-2-1.5 1.5 2 2-7.5 7.5a4.95 4.95 0 0 1-7 0 4.95 4.95 0 0 1 0-7L7.5 4l2 2 1.5-1.5L9 2.5 10.5 1 12 2.5l1.5-1.5 2 2 1.5-1.5 2 2Z"/></svg>`;case"tesseract":return`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="ui-ic">
        <rect x="2" y="2" width="20" height="20" rx="3" stroke-opacity="0.85"/>
        <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke-opacity="0.6"/>
        <line x1="2" y1="2" x2="6.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="2" x2="17.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="22" x2="17.5" y2="17.5" stroke-opacity="0.8"/>
        <line x1="2" y1="22" x2="6.5" y2="17.5" stroke-opacity="0.8"/>
      </svg>`;default:return`<svg ${i}><circle cx="12" cy="12" r="10"/></svg>`}}function ie(){const t=window.desktopAPI,l=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),i=document.getElementById("btnWinMax"),a=document.getElementById("btnWinClose"),s='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',o='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';if(t){document.body.classList.add("desktop-shell-mode"),l&&(l.onclick=async()=>{const r=await t.togglePin();l.classList.toggle("is-active",!!r)}),n&&(n.onclick=()=>{t.minimize()}),i&&(i.onclick=async()=>{const r=await t.toggleMaximize();i.innerHTML=r?o:s}),a&&(a.onclick=()=>{t.close()});return}}const le=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],oe=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}],J={itch:{slug:"itchdotio",label:"itch.io"},github:{slug:"github",label:"GitHub"},gitlab:{slug:"gitlab",label:"GitLab"},fdroid:{slug:"fdroid",label:"F-Droid"},archive:{slug:"internetarchive",label:"Archive.org"},huggingface:{slug:"huggingface",label:"Hugging Face"},scoop:{slug:"scoop",label:"Scoop"},winget:{slug:"windows",label:"WinGet"},pypi:{slug:"pypi",label:"PyPI"},npm:{slug:"npm",label:"npm"},sourceforge:{slug:"sourceforge",label:"SourceForge"},apkpure:{slug:"android",label:"APKPure"},apkmirror:{slug:"android",label:"APKMirror"},happymod:{slug:"android",label:"HappyMod"},uptodown:{slug:"android",label:"Uptodown"},apkvision:{slug:"android",label:"APKVision"},playstore:{slug:"android",label:"Google Play"},"apk-site":{slug:"android",label:"Android APK"},portableapps:{slug:"windows",label:"PortableApps"}};function re(t,l){const n=(t||"").toLowerCase();if(J[n])return J[n];const i=(l||"").toLowerCase();return i.includes("excalidraw.com")?{slug:"excalidraw",label:"Excalidraw"}:i.includes("photopea.com")?{slug:"photopea",label:"Photopea"}:i.includes("diagrams.net")?{slug:"diagramsdotnet",label:"Diagrams.net"}:i.includes("itch.io")?{slug:"itchdotio",label:"itch.io"}:i.includes("github.com")?{slug:"github",label:"GitHub"}:i.includes("gitlab.com")?{slug:"gitlab",label:"GitLab"}:i.includes("huggingface.co")||i.includes("hf.space")?{slug:"huggingface",label:"Hugging Face"}:i.includes("archive.org")?{slug:"internetarchive",label:"Archive.org"}:i.includes("f-droid.org")?{slug:"fdroid",label:"F-Droid"}:{slug:"html5",label:n||"Kaynak"}}function de(){return`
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
  `}let x=null,b=null,_=null,j=null,O=null,T=null,L=null,K=null,q=0;function e(t){return document.getElementById(t)}function p(t,l="info"){const n=e("toastStack");if(!n)return;const i=document.createElement("div");i.className=`toast ${l}`,i.textContent=t,n.appendChild(i),window.setTimeout(()=>{i.style.opacity="0",i.style.transition="opacity 0.2s",window.setTimeout(()=>i.remove(),220)},l==="err"?5e3:2800)}async function f(t,l,n){if(t!=null&&t.disabled)return;const i=t==null?void 0:t.querySelector(".btn-lbl"),a=i?i.innerHTML:t?t.innerHTML:"";if(t){t.disabled=!0;const s=`<span class="spin"></span> ${g(l)}`;i?i.innerHTML=s:t.innerHTML=s}try{await n()}catch(s){p(s.message||"İşlem başarısız.","err")}finally{t&&(t.disabled=!1,i?i.innerHTML=a:t.innerHTML=a)}}function ce(){const t=e("app");t&&(t.innerHTML=`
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
          <button class="btn btn-sm" id="btnLiveLog">${d("terminal")} <span>Log</span></button>
          <button class="btn btn-sm" id="btnDiagQuick">${d("stethoscope")} <span>Rapor (<span id="diagBadge">0</span>)</span></button>
          <button class="btn btn-sm" id="btnQuickOpen">${d("open")} <span>Aç</span></button>
          <button class="btn btn-sm" id="btnWindowSize">${d("resize")} <span>Boyut</span></button>
          <button class="btn btn-sm" id="btnHeaderClearCache">${d("broom")} <span>Önbellek</span></button>
        </div>

        <nav class="nav-pills">
          <button class="nav-pill" id="navStagePill" data-tab="stage" style="display:none;"><span class="live-dot"></span> Aktif Oyun</button>
          <button class="nav-pill active" data-tab="url">${d("globe")} <span>Web &amp; URL</span></button>
          <button class="nav-pill" data-tab="local">${d("folder")} <span>Bilgisayardan Aç</span></button>
          <button class="nav-pill" data-tab="cache">${d("library")} <span>Kütüphane</span></button>
          <button class="nav-pill" data-tab="active">${d("activity")} <span>Çalışanlar</span></button>
          <button class="nav-pill" data-tab="security">${d("shield")} <span>Güvenlik &amp; VT</span></button>
          <button class="nav-pill" data-tab="settings">${d("settings")} <span>Ayarlar</span></button>
          <button class="nav-pill" data-tab="engines">${d("tools")} <span>Destek &amp; Motorlar</span></button>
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
                <span class="btn-lbl">${d("tesseract",15)} <span>Çözümle &amp; Başlat</span></span>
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
            <div class="tess-loader-box">${d("tesseract",38)}</div>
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
              <button class="btn btn-primary" id="btnOpenWinApp">${d("window")} <span>Uygulama Penceresinde Aç</span></button>
              <button class="btn btn-cyan" id="btnOpenIframeApp">${d("display")} <span>Gömülü Aç</span></button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">${d("play")} <span>İndir &amp; Başlat</span></button>
            </div>
          </div>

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
              <input type="text" id="inpLocalPath" placeholder="Dosya (.exe, .apk, .xapk, .zip, .iso) veya klasör yolu..." style="flex:1;" />
              <button class="btn" id="btnPickFile">${d("file")} <span>Dosya Seç</span></button>
              <button class="btn" id="btnPickFolder">${d("folder")} <span>Klasör Seç</span></button>
              <button class="btn btn-primary" id="btnOpenLocal">${d("play")} <span>Başlat</span></button>
            </div>
            <div class="dropzone" id="dropZone">
              ${de()}
              <div style="font-weight:700;font-size:13.8px;">Dosya veya klasörü buraya sürükleyip bırakın</div>
              <div class="muted">ZIP, 7Z, RAR, APK, XAPK, EXE, ROM, HTML, ISO, SWF, JAR, PY</div>
            </div>
            <input type="file" id="fileUpIn" style="display:none;" />
            <input type="file" id="folderUpIn" webkitdirectory multiple style="display:none;" />
            <div style="display:flex;gap:8px;">
              <button class="btn" id="btnUploadFile">${d("file")} <span>Dosya Yükle</span></button>
              <button class="btn" id="btnUploadFolder">${d("folder")} <span>Klasör Yükle</span></button>
            </div>
          </div>
        </section>

        <section class="tab-sec" id="sec-cache" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Kütüphane <span class="muted mono" id="cacheTotal"></span></span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="btnRefreshCache">${d("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">${d("trash")} <span>Temizle</span></button>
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
                <button class="btn btn-sm" id="btnRefreshActive">${d("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">${d("stop")} <span>Tümünü Durdur</span></button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Güvenlik Kalkanı &amp; API Kotası</span>
              <button class="btn btn-sm btn-cyan" id="btnCheckLimits">${d("shield")} <span>Kota Kontrolü</span></button>
            </div>
            <div id="secLimitsBox" class="alert info">Oturum açıkken üstteki Güvenlik düğmesinden SHA-256, PE, Windows Defender ve VirusTotal taraması başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Önizleme &amp; Kurulum Sihirbazı</span>
              <button class="btn btn-sm btn-cyan" id="btnOpenWizard">${d("tools")} <span>Bileşen &amp; Kurulum Sihirbazı</span></button>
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
              <button class="btn btn-primary" id="btnSaveKeys">${d("save")} <span>Kaydet</span></button>
              <button class="btn btn-danger" id="btnClearKeys">${d("trash")} <span>Temizle</span></button>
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
            <button class="btn btn-cyan" id="btnSaveHotkeys" style="align-self:flex-start;">${d("key")} <span>Uygula</span></button>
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
                <button class="btn btn-sm" id="btnDiagRefresh">${d("refresh")} <span>Yenile</span></button>
                <a class="btn btn-sm btn-cyan" href="/api/diagnostics/download?fmt=md">${d("download")} <span>.MD İndir</span></a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">${d("trash")} <span>Temizle</span></button>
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
          <button class="btn btn-sm btn-cyan" id="btnSecModal">${d("shield")} <span>Güvenlik</span></button>
          <button class="btn btn-sm" id="btnFreeze">${d("freeze")} <span>Dondur</span></button>
          <button class="btn btn-sm" id="btnQuickSnap">${d("save")} <span>Kaydet</span></button>
          <button class="btn btn-sm" id="btnSnapsModal">${d("snapshots")} <span>Kayıtlar (<span id="snapCnt">0</span>)</span></button>
          <button class="btn btn-sm" id="btnVpad">${d("vpad")} <span>Kol</span></button>
          <button class="btn btn-sm" id="btnShot">${d("camera")} <span>Görüntü</span></button>
          <button class="btn btn-sm" id="btnFilesModal">${d("files")} <span>Dosyalar</span></button>
          <button class="btn btn-sm" id="btnFull">${d("fullscreen")} <span>Tam Ekran</span></button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">${d("close")} <span>Kapat</span></button>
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
              <button class="btn btn-primary" id="btnRunLocal">${d("play")} <span>Başlat</span></button>
              <button class="btn btn-danger" id="btnStopLocal">${d("stop")} <span>Durdur</span></button>
              <button class="btn" id="btnFocusLocal">${d("open")} <span>Öne Al</span></button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">${d("library")} <span>Kurulumu Aç (7z)</span></button>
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
        <div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">${d("close")}</button></div>
        <div class="modal-b" id="modalBody"></div>
      </div>
    </div>

    <div class="toast-stack" id="toastStack"></div>
  `)}function E(t){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===t)});const l=e("mainArea"),n=e("workspace");if(t==="stage"){if(!b){E("url");return}l.style.display="none",n.classList.add("open");return}n.classList.remove("open"),l.style.display="block",document.querySelectorAll(".tab-sec").forEach(i=>{const a=i.id===`sec-${t}`;i.style.display=a?"flex":"none",i.style.flexDirection="column",i.style.gap="14px"}),t==="cache"&&W(),t==="active"&&U(),t==="security"&&be(),t==="engines"&&N()}function pe(){const t=e("presetChips");t&&(t.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+le.map(n=>`
      <button class="chip" data-preset="${g(n.url)}" data-action="${g(n.action||"")}">
        ${B(n.slug,15)}<span>${g(n.label)}</span>
      </button>`).join(""),t.querySelectorAll(".chip").forEach(n=>{n.onclick=()=>{if(n.dataset.action==="local"){E("local"),p("Bilgisayardan Aç sekmesine geçildi.","info");return}const i=e("inpUrl");i&&n.dataset.preset&&(i.value=n.dataset.preset,R(!1))}}));const l=e("engineGrid");l&&(l.innerHTML=oe.map((n,i)=>`
      <div class="row-item" style="--i:${i}">
        <div style="display:flex;align-items:center;gap:10px;">
          ${B(n.slug,22)}
          <div><div style="font-weight:700;">${g(n.name)}</div><div class="muted">${g(n.desc)}</div></div>
        </div>
      </div>`).join(""))}async function R(t=!1){var s;const l=((s=e("inpUrl"))==null?void 0:s.value.trim())||"";if(!l){p("Lütfen bir URL veya kısayol girin.","warn");return}const n=e("btnInspect"),i=e("inspectAlert"),a=e("inspectLoaderCard");i&&(i.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),a&&(e("insLoadUrl").textContent=l,a.style.display="flex"),await f(n,"Çözümleniyor...",async()=>{var o,r,h;try{const k=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((r=e("itchApiKeyInputSettings"))==null?void 0:r.value.trim())||"";x=await y("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l,api_key:k})}),a&&(a.style.display="none"),Q(x),p(`Çözümlendi: ${x.title}`,"ok"),t&&(x.source_kind==="webapp"?await V(x.allows_iframe?"iframe":"window"):(h=x.uploads)!=null&&h.length&&await X())}catch(k){throw a&&(a.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),i&&(i.innerHTML=`<div class="alert err">${g(k.message)}</div>`),k}})}function Q(t){var v;e("inspectCard").style.display="flex";const l=e("insHeroArea"),n=re(t.source_kind,t.canonical_url||t.url),i=((v=e("chkCoverOverlay"))==null?void 0:v.checked)??!1,a=`
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${g(t.title||t.canonical_url)}</div>
        ${t.author?`<div class="muted" style="margin-top:2px;">${g(t.author)}</div>`:""}
      </div>
      <span class="pill cyan" title="${g(n.label)}">
        ${B(n.slug,15)}
        <span>${g(n.label)}</span>
      </span>
    </div>`;t.cover_url?l.innerHTML=`
      <div class="inspect-hero ${i?"glass-overlay":""}" style="display:flex;flex-direction:column;gap:${i?"0":"12px"};${i?"":"border:0;background:transparent;"}">
        <img class="hero-img" src="${g(t.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${a}
      </div>`:l.innerHTML=a,e("insNotice").innerHTML=t.notice?`<div class="alert ${t.requires_manual_upload?"warn":"info"}">${g(t.notice)}</div>`:"";const s=t.source_kind==="webapp",o=e("insWebappBtns"),r=e("insUploadsList"),h=e("insLaunchBar");if(s){o.style.display="flex",e("btnOpenIframeApp").style.display=t.allows_iframe?"inline-flex":"none",r.innerHTML="",h.style.display="none";return}o.style.display="none";const k=t.uploads||[];if(!k.length){r.innerHTML="",h.style.display="none";return}const u=t.recommended_upload_id||k[0].id;r.innerHTML=k.map((c,m)=>{const w=c.id===u,A=(c.platforms||[]).map($=>B($==="osx"?"apple":$==="html"?"html5":$,14)).join("");return`
      <label class="upload-row ${w?"selected":""}" style="--i:${m}">
        <input type="radio" name="radUp" value="${g(c.id)}" ${w?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${g(c.display_name||c.filename)}</span>
            ${c.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${A}
          </div>
          <div class="muted">${g(c.compat_reason||"")} ${c.size_text?"• "+g(c.size_text):""}</div>
        </div>
      </label>`}).join(""),r.querySelectorAll(".upload-row").forEach(c=>{c.onclick=()=>{r.querySelectorAll(".upload-row").forEach(m=>m.classList.remove("selected")),c.classList.add("selected")}}),h.style.display="flex"}function Y(t){const n=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(t));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([a,s])=>{const o=e(a);o&&(o.classList.remove("active","done"),t==="cache_hit"?o.classList.add(s>=4?"active":"done"):n>s?o.classList.add("done"):(n===s||s===2&&n===3)&&o.classList.add("active"))})}async function V(t){if(!x)return;const l=await y("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:x.canonical_url||x.url,title:x.title,mode:t})});C(l),p(t==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function X(){var s,o,r,h,k,u;if(!((s=x==null?void 0:x.uploads)!=null&&s.length))return;const t=document.querySelector('input[name="radUp"]:checked'),l=x.uploads.find(v=>v.id===(t==null?void 0:t.value))||x.uploads[0],n=e("jobCard");n.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",Y("resolving");const i=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((r=e("itchApiKeyInputSettings"))==null?void 0:r.value.trim())||"",{job_id:a}=await y("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:x.url,upload_id:l.id,api_key:i,direct_url:l.direct_url||"",filename:l.filename||"",runtime_override:((h=e("selRuntimeOverride"))==null?void 0:h.value)||"auto",resolution:((k=e("selResolution"))==null?void 0:k.value)||"1280x720",title:x.title||l.filename,bypass_cache:((u=e("chkBypassCache"))==null?void 0:u.checked)||!1})});p("İndirme ve hazırlık başlatıldı...","info"),_&&_.close(),_=new EventSource(`/api/jobs/${a}/events`),_.onmessage=v=>{const c=JSON.parse(v.data);Y(c.stage),e("jobMsg").textContent=c.message||"",e("jobPct").textContent=`${Math.round(c.percent||0)}%`,e("jobFill").style.width=`${c.percent||0}%`;const m=[];if(c.speed_mbps&&m.push(`${c.speed_mbps} MB/s`),c.eta_sec!=null&&m.push(`Kalan: ${c.eta_sec}s`),c.downloaded_bytes&&m.push(`${M(c.downloaded_bytes)}${c.total_bytes?" / "+M(c.total_bytes):""}`),e("jobMeta").textContent=m.join("   •   "),c.stage==="done"&&c.session)_==null||_.close(),n.style.display="none",C(c.session),p("Oturum hazır!","ok");else if(c.stage==="error"){_==null||_.close();const w=c.error||c.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${g(w)}</div>`,p(w,"err")}}}function Z(){if(j&&(clearInterval(j),j=null),K&&(clearInterval(K),K=null),O){try{O.close()}catch{}O=null}if(T){try{T.close()}catch{}T=null}if(L){try{L.close()}catch{}L=null}}function C(t){Z(),b=t;const l=e("navStagePill");l.style.display="inline-flex",l.innerHTML=`<span class="live-dot"></span> ${g(t.title.slice(0,18))}`,E("stage"),e("sessTitle").textContent=t.title,e("sessRtPill").textContent=t.runtime,e("sessEngPill").textContent=t.engine||t.kind,e("snapCnt").textContent=String(t.snapshot_count||0),D(!!t.is_frozen);const n=e("playerIframe"),i=e("localStage"),a=e("rtBar");a.style.display="none",a.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(t.kind)?(n.style.display="none",n.src="about:blank",i.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=t.is_installer&&t.has_7z?"inline-flex":"none",ve()):(i.style.display="none",n.style.display="block",t.kind==="container"?(a.style.display="flex",a.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">Sesi Aç</button>',e("btnAudioWs").onclick=()=>ye(t)):t.runtime==="web-html"&&t.coop_url&&t.coop_url!==t.embed_url&&(a.style.display="flex",a.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${t.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=o=>{n.src=o.target.checked?t.coop_url||"":t.embed_url||""}),n.src=t.kind==="container"?t.vnc_url||"":t.embed_url||""),K=window.setInterval(()=>{b&&fetch(`/api/session/${b.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function ee(){if(!document.body.classList.contains("is-stage-fullscreen"))return;document.body.classList.remove("is-stage-fullscreen");const t=e("btnFull");t&&(t.innerHTML=`${d("fullscreen")} <span>Tam Ekran</span>`,t.classList.remove("is-active"))}function te(){const t=!document.body.classList.contains("is-stage-fullscreen");document.body.classList.toggle("is-stage-fullscreen",t);const l=e("btnFull");l&&(l.innerHTML=t?`${d("fullscreen")} <span>Normal</span>`:`${d("fullscreen")} <span>Tam Ekran</span>`,l.classList.toggle("is-active",t))}function ue(){ee(),Z();const t=b==null?void 0:b.session_id;b=null,e("workspace").classList.remove("open"),e("navStagePill").style.display="none",E("url"),t&&fetch(`/api/session/${t}`,{method:"DELETE"}).catch(()=>{}),p("Oturum kapatıldı.","info")}function D(t){b&&(b.is_frozen=t),e("sessFrozenPill").style.display=t?"inline-flex":"none";const l=e("btnFreeze");l&&!l.disabled&&(l.innerHTML=t?`${d("play")} <span>Devam Et</span>`:`${d("freeze")} <span>Dondur</span>`,l.classList.toggle("btn-warn",t))}function ve(){if(!b)return;const t=b.session_id;j=window.setInterval(async()=>{var s,o;if(b)try{const r=await y(`/api/session/${t}/stats`);if(e("stStatus").textContent=r.running?r.frozen?"Donduruldu":"Çalışıyor":r.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${r.cpu_percent??0}%`,e("stMem").textContent=`${r.memory_mb??0} MB`,e("stPid").textContent=(s=r.pids)!=null&&s.length?`${r.pids[0]}`:"—",e("stUp").textContent=`${r.uptime_sec??0}s`,D(!!r.frozen),r.log_tail){const u=e("localLogPre");u.textContent!==r.log_tail&&(u.textContent=r.log_tail,u.scrollTop=u.scrollHeight)}const h=e("localLoopBox");(o=r.detected_urls)!=null&&o.length&&(h.style.display="block",h.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu Algılandı: <code>${g(r.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">${d("window")} <span>Önizle</span></button>
        </div>`,e("btnLoopOpen").onclick=()=>{y("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:r.detected_urls[0]})})});const k=e("localCrashBox");if(r.crashed){k.style.display="block",k.innerHTML=`<div class="alert err">
          <strong>Çökme Kodu: ${g(r.crash_code)}</strong> — ${g(r.crash_diagnosis||"")}
          ${r.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>':""}
        </div>`;const u=e("btnCompatRun");u&&(u.onclick=()=>{e("chkIsolateAppData").checked=!1,ae()})}}catch{}},1200);const l=e("localCanvas"),n=e("localHint"),i=location.protocol==="https:"?"wss:":"ws:";O=new WebSocket(`${i}//${location.host}/ws/window-stream/${t}`),O.binaryType="arraybuffer";let a=!1;l.onclick=s=>{const o=l.getBoundingClientRect();!o.width||!o.height||fetch(`/api/session/${t}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(s.clientX-o.left)/o.width,rel_y:(s.clientY-o.top)/o.height})}).catch(()=>{})},O.onmessage=async s=>{var o;if(!(a||!(s.data instanceof ArrayBuffer))){a=!0;try{const r=new DecompressionStream("deflate"),h=await new Response(new Blob([s.data]).stream().pipeThrough(r)).blob(),k=await createImageBitmap(new Blob([h],{type:"image/bmp"}));(l.width!==k.width||l.height!==k.height)&&(l.width=k.width,l.height=k.height),(o=l.getContext("2d"))==null||o.drawImage(k,0,0),k.close(),l.style.display="block",n.style.display="none"}catch{}finally{a=!1}}}}function ye(t){const l=e("btnAudioWs");if(T){try{T.close()}catch{}T=null,l&&(l.textContent="Sesi Aç"),p("Ses kapatıldı.","info");return}L=new AudioContext({sampleRate:44100});let n=L.currentTime+.05;const i=location.protocol==="https:"?"wss:":"ws:";T=new WebSocket(`${i}//${location.host}${t.audio_ws_path}`),T.binaryType="arraybuffer",T.onmessage=a=>{if(!L||!(a.data instanceof ArrayBuffer))return;const s=new Int16Array(a.data),o=Math.floor(s.length/2);if(!o)return;const r=L.createBuffer(2,o,44100),h=r.getChannelData(0),k=r.getChannelData(1);for(let v=0;v<o;v++)h[v]=s[v*2]/32768,k[v]=s[v*2+1]/32768;const u=L.createBufferSource();u.buffer=r,u.connect(L.destination),n<L.currentTime&&(n=L.currentTime+.02),u.start(n),n+=r.duration},l&&(l.textContent="Sesi Kapat"),p("Ses akışı açıldı.","ok")}async function ae(){var l,n,i;if(!b)return;const t=await y(`/api/session/${b.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((l=e("inpExtraArgs"))==null?void 0:l.value)||"",isolate_appdata:((n=e("chkIsolateAppData"))==null?void 0:n.checked)??!0,hang_guard:((i=e("chkHangGuard"))==null?void 0:i.checked)??!0})});p(`Uygulama başlatıldı (PID: ${t.pid}).`,"ok")}function I(t,l){e("modalTitle").textContent=t,e("modalBody").innerHTML=l,e("modalGeneric").classList.add("open")}async function W(){const t=await y("/api/cache");e("cacheTotal").textContent=`(${t.items.length} • ${M(t.total_bytes)||"0 KB"})`;const l=e("cacheList");l.innerHTML=t.items.length?t.items.map(n=>`
    <div class="row-item">
      <div><strong>${g(n.title)}</strong><div class="muted">${g(n.engine||n.runtime)} • ${M(n.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${g(n.cache_key)}">${d("play")} <span>Aç</span></button>
        <button class="btn btn-sm btn-danger" data-del="${g(n.cache_key)}">${d("trash")}</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',l.querySelectorAll("[data-launch]").forEach(n=>{n.onclick=()=>void f(n,"Açılıyor...",async()=>{const i=await y(`/api/cache/launch/${encodeURIComponent(n.dataset.launch)}`,{method:"POST"});C(i),p("Önbellekten açıldı!","ok")})}),l.querySelectorAll("[data-del]").forEach(n=>{n.onclick=()=>void f(n,"...",async()=>{await y(`/api/cache/${encodeURIComponent(n.dataset.del)}`,{method:"DELETE"}),p("Önbellek kaydı silindi.","info"),await W()})})}async function U(){const t=await y("/api/sessions/active"),l=e("activeList");l.innerHTML=t.sessions.length?t.sessions.map(n=>`
    <div class="row-item">
      <div><strong>${g(n.title)}</strong> <span class="pill ${n.running?"ok":""}">${n.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${g(n.runtime)} • CPU ${n.cpu_percent}% • ${n.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${g(n.session_id)}">${d("close")}</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',l.querySelectorAll("[data-kill]").forEach(n=>{n.onclick=()=>void f(n,"...",async()=>{await y(`/api/session/${encodeURIComponent(n.dataset.kill)}`,{method:"DELETE"}),p("Oturum sonlandırıldı.","info"),await U()})})}async function be(){const t=await y("/api/security/history");e("secHistList").innerHTML=t.items.slice(0,15).map(l=>`
    <div class="row-item">
      <div><strong>${g(l.filename)}</strong> <span class="pill ${l.verdict==="threat"?"err":l.verdict==="caution"?"warn":"ok"}">${g(l.verdict.toUpperCase())}</span>
        <div class="muted mono">${g(l.sha256.slice(0,24))}...</div></div>
      ${l.gui_url?`<a class="btn btn-sm btn-cyan" href="${g(l.gui_url)}" target="_blank">${d("open")} <span>VT</span></a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function N(){const[t,l]=await Promise.all([y("/api/diagnostics/report"),y("/api/system/capabilities")]);e("diagBadge").textContent=String(t.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${l.adb?"Var":"Yok"} • Emulator: ${l.emulator?"Var":"Yok"} • Sistem İmajı: ${(l.system_images||[]).length} • Docker: ${l.docker_available?"Aktif":"Yok"}</div>
    ${t.gaps.map(n=>`<div class="alert warn"><strong>${g(n.area)}</strong>: ${g(n.impact)}</div>`).join("")}
    ${t.events.slice(0,10).map(n=>`<div class="row-item"><span>[${g(n.severity)}] ${g(n.title)}</span><span class="pill">${n.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}async function ne(t=!1){const l=localStorage.getItem("omnibox_wizard_seen");if(!t&&l==="true")return;const n=await y("/api/installer/status").catch(()=>({}));I("OmniBox Studio — Ön Kurulum &amp; Bileşen Sihirbazı",`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="muted">
        OmniBox Studio'nun tüm oyun ve uygulamaları tam hızda ve donanım hızlandırmalı açabilmesi için aşağıdaki motorları seçip otomatik kurabilirsiniz. Yönetici izni gerekirse Windows onay penceresi çıkar.
      </div>

      <div class="preset-grid">
        <label class="preset-card ${n.android?"":"selected"}">
          <input type="checkbox" name="setupComp" value="android" ${n.android?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${B("android",15)} Android VM &amp; Emulator ${n.android?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Gerçek Android 13 QEMU çekirdeği, Google imajı ve ADB araçları. (APK/XAPK desteği)</div>
          </div>
        </label>

        <label class="preset-card ${n.aehd?"":"selected"}">
          <input type="checkbox" name="setupComp" value="aehd" ${n.aehd?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${d("activity")} AEHD Hızlandırıcı Sürücü <span class="admin-badge">UAC İzni</span> ${n.aehd?'<span class="pill ok">Aktif</span>':""}</div>
            <div class="preset-desc">Intel &amp; AMD işlemcilerde emülatörü donanım hızında 60 FPS çalıştıran çekirdek sürücüsü.</div>
          </div>
        </label>

        <label class="preset-card ${n.sevenzip?"":"selected"}">
          <input type="checkbox" name="setupComp" value="sevenzip" ${n.sevenzip?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${d("library")} 7-Zip &amp; Evrensel Arşivleyici ${n.sevenzip?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Tüm RAR, 7Z, TAR ve Inno/NSIS kurulum paketlerini saniyeler içinde açar.</div>
          </div>
        </label>

        <label class="preset-card ${n.java?"":"selected"}">
          <input type="checkbox" name="setupComp" value="java" ${n.java?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${B("java",15)} Java JRE (Temurin 17) <span class="admin-badge">Winget</span> ${n.java?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Masaüstü .jar oyunlarını ve Minecraft/Mindustry gibi oyunları doğrudan donanımda açar.</div>
          </div>
        </label>
      </div>

      <div class="loader-stage" id="wizProgBox" style="display:none;padding:12px;">
        <div class="tess-loader-box">${d("tesseract",32)}</div>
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
          <button class="btn btn-primary" id="btnStartWizardSetup">${d("play")} Seçilenleri Otomatik Kur</button>
        </div>
      </div>
    </div>
  `);const i=e("btnSkipWizard");i&&(i.onclick=()=>{var o;const s=e("chkDontShowWizard");s!=null&&s.checked&&localStorage.setItem("omnibox_wizard_seen","true"),(o=e("modalGeneric"))==null||o.classList.remove("open")});const a=e("btnStartWizardSetup");a&&(a.onclick=async()=>{const s=Array.from(document.querySelectorAll('input[name="setupComp"]:checked')).map(v=>v.value);if(!s.length){p("Lütfen kurulacak en az bir bileşen seçin.","warn");return}const o=e("chkDontShowWizard");o!=null&&o.checked&&localStorage.setItem("omnibox_wizard_seen","true");const r=e("wizProgBox"),h=e("wizMsg"),k=e("wizPct"),u=e("wizFill");a.disabled=!0,r.style.display="flex",h.textContent="Kurulum başlatılıyor...";try{const v=await y("/api/installer/install",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({components:s})}),c=new EventSource(`/api/jobs/${v.job_id}/events`);c.onmessage=m=>{const w=JSON.parse(m.data);h.textContent=w.message||"",k.textContent=`${Math.round(w.percent||0)}%`,u.style.width=`${w.percent||0}%`,w.stage==="done"?(c.close(),p("Tüm bileşenler başarıyla kuruldu!","ok"),setTimeout(()=>{var A;(A=e("modalGeneric"))==null||A.classList.remove("open")},1200)):w.stage==="error"&&(c.close(),a.disabled=!1,p(w.error||"Kurulum hatası.","err"))},c.onerror=()=>{c.close(),a.disabled=!1}}catch(v){a.disabled=!1,p(v.message,"err")}})}function ge(){document.querySelectorAll(".nav-pill").forEach(a=>{a.onclick=()=>E(a.dataset.tab||"url")});const t=e("btnOpenWizard");t&&(t.onclick=()=>void ne(!0));const l=e("chkCoverOverlay");l&&(l.onchange=a=>{const s=a.target.checked;fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ui_prefs:{controls:{chkCoverOverlay:s}}})}).catch(()=>{}),x&&Q(x),p(s?"Önizleme görsel üstü cam adacığa alındı.":"Önizleme görsel altına alındı.","info")}),e("btnInspect").onclick=()=>void R(!1),e("inpUrl").onkeydown=a=>{a.key==="Enter"&&R(!1)},e("btnOpenWinApp").onclick=()=>void f(e("btnOpenWinApp"),"Açılıyor...",()=>V("window")),e("btnOpenIframeApp").onclick=()=>void f(e("btnOpenIframeApp"),"Açılıyor...",()=>V("iframe")),e("btnLaunchUrl").onclick=()=>void f(e("btnLaunchUrl"),"Başlatılıyor...",()=>X()),e("btnLiveLog").onclick=()=>void f(e("btnLiveLog"),"Log...",async()=>{const a=await y("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",a.open),p(a.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{E("engines"),p("Tanılama ve motor listesi açıldı.","info")},e("btnQuickOpen").onclick=()=>void f(e("btnQuickOpen"),"Seçiliyor...",async()=>{const a=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});if(!a.path)return;const s=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a.path,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});C(s),p(`Açıldı: ${s.title}`,"ok")}),e("btnHeaderClearCache").onclick=()=>void f(e("btnHeaderClearCache"),"Temizleniyor...",async()=>{const a=await y("/api/cache",{method:"DELETE"});p(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnWindowSize").onclick=()=>{var s;const a=((s=e("selResolution"))==null?void 0:s.value)||"1280x720";I("Pencere & Çözünürlük Boyutu",`
      <div class="quick-try">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(o=>`<button class="btn ${a===o?"btn-primary":""}" data-sz="${o}">${o}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(o=>{o.onclick=()=>void f(o,"Ayarlanıyor...",async()=>{var u,v,c;const[r,h]=o.dataset.sz.split("x").map(Number);await y("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:r,height:h},launch_defaults:{resolution:o.dataset.sz}})});const k=e("selResolution");k&&Array.from(k.options).some(m=>m.value===o.dataset.sz)&&(k.value=o.dataset.sz),(u=window.desktopAPI)!=null&&u.setSize?await window.desktopAPI.setSize(r,h):(c=(v=window.pywebview)==null?void 0:v.api)!=null&&c.set_window_size&&await window.pywebview.api.set_window_size(r,h,!0),e("modalGeneric").classList.remove("open"),p(`Pencere boyutu ${o.dataset.sz} olarak ayarlandı.`,"ok")})})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void f(e("btnPickFile"),"Bekleniyor...",async()=>{const a=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});a.path&&(e("inpLocalPath").value=a.path,p("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void f(e("btnPickFolder"),"Bekleniyor...",async()=>{const a=await y("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});a.path&&(e("inpLocalPath").value=a.path,p("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void f(e("btnOpenLocal"),"Açılıyor...",async()=>{const a=e("inpLocalPath").value.trim();if(!a){p("Önce dosya veya klasör seçin.","warn");return}const s=await y("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});C(s),p(`Açıldı: ${s.title}`,"ok")});const n=e("dropZone"),i=async a=>{p(`Yükleniyor: ${a.name}...`,"info");const s=new FormData;s.append("file",a),s.append("runtime_override",e("selRuntimeOverride").value),s.append("resolution",e("selResolution").value);const o=await y("/api/upload",{method:"POST",body:s});C(o),p(`Hazır: ${o.title}`,"ok")};n.onclick=()=>e("fileUpIn").click(),e("btnUploadFile").onclick=()=>e("fileUpIn").click(),e("btnUploadFolder").onclick=()=>e("folderUpIn").click(),e("fileUpIn").onchange=a=>{var o;const s=(o=a.target.files)==null?void 0:o[0];s&&i(s).catch(r=>p(r.message,"err"))},e("folderUpIn").onchange=async a=>{const s=a.target.files;s!=null&&s.length&&await f(e("btnUploadFolder"),"Yükleniyor...",async()=>{const o=new FormData;for(const h of Array.from(s))o.append("files",h),o.append("rel_paths",h.webkitRelativePath||h.name);o.append("runtime_override",e("selRuntimeOverride").value),o.append("resolution",e("selResolution").value);const r=await y("/api/upload-multi",{method:"POST",body:o});C(r),p("Klasör yüklendi ve açıldı.","ok")})},n.ondragover=a=>{a.preventDefault(),n.classList.add("dragover")},n.ondragleave=()=>n.classList.remove("dragover"),n.ondrop=async a=>{var s,o,r,h,k;a.preventDefault(),n.classList.remove("dragover");try{const u=(s=a.dataTransfer)==null?void 0:s.items,v=u==null?void 0:u[0],c=(o=v==null?void 0:v.webkitGetAsEntry)==null?void 0:o.call(v);if(c!=null&&c.isDirectory&&u){p("Klasör yükleniyor...","info");const w=[],A=async(S,P="")=>{if(S.isFile&&S.file){const z=await new Promise(H=>S.file(H));w.push({file:z,rel:P+z.name})}else if(S.isDirectory&&S.createReader){const z=S.createReader();for(;;){const H=await new Promise(F=>z.readEntries(F));if(!H.length)break;for(const F of H)await A(F,`${P}${S.name}/`)}}};for(let S=0;S<u.length;S++){const P=u[S],z=(r=P.webkitGetAsEntry)==null?void 0:r.call(P);z&&await A(z)}const $=new FormData;w.forEach(S=>{$.append("files",S.file),$.append("rel_paths",S.rel)}),$.append("runtime_override",e("selRuntimeOverride").value),$.append("resolution",e("selResolution").value),C(await y("/api/upload-multi",{method:"POST",body:$})),p("Klasör hazır!","ok");return}const m=(k=(h=a.dataTransfer)==null?void 0:h.files)==null?void 0:k[0];m&&await i(m)}catch(u){p(u.message,"err")}},e("btnRefreshCache").onclick=()=>void f(e("btnRefreshCache"),"...",async()=>{await W(),p("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void f(e("btnClearCache"),"Siliniyor...",async()=>{const a=await y("/api/cache",{method:"DELETE"});await W(),p(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void f(e("btnRefreshActive"),"...",async()=>{await U(),p("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void f(e("btnStopAll"),"Durduruluyor...",async()=>{const a=await y("/api/sessions/stop-all",{method:"POST"});await U(),p(`${a.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void f(e("btnCheckLimits"),"Kontrol...",async()=>{var o,r;const s=`VirusTotal Dakikalık: ${((r=(o=(await y("/api/security/limits")).limits)==null?void 0:o.virustotal)==null?void 0:r.local_minute_used)??0}/4`;e("secLimitsBox").textContent=s,p(s,"info")}),e("btnSaveKeys").onclick=()=>void f(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const a=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,s=await y("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:a})});e("vaultPill").textContent=`${[s.has_vt_key,s.has_mb_key,s.has_itch_key].filter(Boolean).length} Anahtar`,p("API anahtarları kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void f(e("btnClearKeys"),"Siliniyor...",async()=>{await y("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",p("Anahtarlar temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void f(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const a=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],s={};a.forEach(r=>{var h;s[r]=((h=e(`hk_${r}`))==null?void 0:h.value.trim())||""});const o=await y("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:s})});p(`Global kısayollar aktif (${o.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void f(e("btnDiagRefresh"),"...",async()=>{await N(),p("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void f(e("btnDiagClear"),"...",async()=>{await y("/api/diagnostics",{method:"DELETE"}),await N(),p("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void f(e("btnRunLocal"),"Başlatılıyor...",ae),e("btnStopLocal").onclick=()=>void f(e("btnStopLocal"),"Durduruluyor...",async()=>{b&&(await y(`/api/session/${b.session_id}/stop-local`,{method:"POST"}),p("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void f(e("btnFocusLocal"),"...",async()=>{if(!b)return;const a=await y(`/api/session/${b.session_id}/focus`,{method:"POST"});p(a.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",a.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void f(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{b&&(C(await y(`/api/session/${b.session_id}/unpack-installer`,{method:"POST"})),p("Kurulum paketi çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>ue(),e("btnFull").onclick=()=>te(),window.addEventListener("keydown",a=>{a.key==="Escape"&&document.body.classList.contains("is-stage-fullscreen")&&ee()}),e("btnVpad").onclick=()=>{const a=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",a),p(a?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var a;b&&(b.kind==="browser"?(a=e("playerIframe").contentWindow)==null||a.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${b.session_id}/screenshot`,"_blank"),p("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void f(e("btnFreeze"),"İşleniyor...",async()=>{var o,r;if(!b)return;const a=b.session_id,s=e("playerIframe");b.is_frozen?(await y(`/api/session/${a}/unfreeze`,{method:"POST"}),D(!1),(o=s.contentWindow)==null||o.postMessage({type:"unfreeze"},"*"),p("Uygulama devam ettirildi.","ok")):(await y(`/api/session/${a}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),D(!0),(r=s.contentWindow)==null||r.postMessage({type:"freeze"},"*"),p("Uygulama donduruldu.","warn"))}),e("btnQuickSnap").onclick=()=>void f(e("btnQuickSnap"),"Kaydediliyor...",async()=>{b&&(await y(`/api/session/${b.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),b.snapshot_count=(b.snapshot_count||0)+1,e("snapCnt").textContent=String(b.snapshot_count),p("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void f(e("btnSnapsModal"),"...",async()=>{if(!b)return;const a=await y(`/api/session/${b.session_id}/snapshots`);I("Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${b.session_id}/export-saves">${d("download")} <span>.ZIP İndir</span></a>
      </div>
      ${a.snapshots.map(s=>`
        <div class="row-item">
          <div><strong>${g(s.label)}</strong><div class="muted">${new Date(s.created_at*1e3).toLocaleString()} • ${M(s.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${g(s.snapshot_id)}">${d("restore")} <span>Geri Yükle</span></button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(s=>{s.onclick=()=>void f(s,"Yükleniyor...",async()=>{var r;(await y(`/api/session/${b.session_id}/snapshots/${encodeURIComponent(s.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((r=e("playerIframe").contentWindow)==null||r.postMessage({type:"restore_emu_state",snapshot_id:s.dataset.res},"*")),e("modalGeneric").classList.remove("open"),p("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void f(e("btnFilesModal"),"...",async()=>{if(!b)return;const a=await y(`/api/session/${b.session_id}/files`);I("Dosyalar & Giriş Noktası",`
      ${(b.candidates||[]).map(s=>`
        <div class="row-item"><code>${g(s.path)}</code><button class="btn btn-sm btn-primary" data-ent="${g(s.path)}">${d("play")} <span>Başlat</span></button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${a.files.map(s=>`<div class="row-item"><span class="mono">${g(s.path)}</span><span class="muted">${M(s.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(s=>{s.onclick=()=>void f(s,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),C(await y(`/api/session/${b.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:s.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),p(`Giriş noktası değiştirildi: ${s.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void f(e("btnSecModal"),"Taranıyor...",async()=>{if(!b)return;I("Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${d("tesseract",36)}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Defender &amp; VT Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const a=await y("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:b.session_id,use_defender:!0})});b.security_report=a;const s=a.verdict==="threat"?"err":a.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${s}"><strong>${g(a.verdict.toUpperCase())}</strong> • ${g(a.filename)}<div class="mono">${g(a.sha256)}</div></div>
      ${(a.reasons||[]).map(o=>`<div class="row-item">${g(o)}</div>`).join("")}
      ${a.gui_url?`<a class="btn btn-cyan" href="${g(a.gui_url)}" target="_blank">${d("open")} <span>VirusTotal Sayfası</span></a>`:""}
    `,p(`Tarama: ${a.verdict.toUpperCase()}`,s==="err"?"err":s==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(a=>{const s=a.dataset.key||"",o=r=>{var h;b&&(b.kind==="browser"?(h=e("playerIframe").contentWindow)==null||h.postMessage({type:"retro_key",key:s,down:r},"*"):fetch(`/api/session/${b.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:s,down:r})}).catch(()=>{}))};a.addEventListener("pointerdown",r=>{r.preventDefault(),o(!0)}),a.addEventListener("pointerup",r=>{r.preventDefault(),o(!1)}),a.addEventListener("pointercancel",()=>o(!1))})}async function he(){var n,i,a,s,o,r,h,k;await se(),ce(),pe(),ge(),ie(),window.addEventListener("unhandledrejection",u=>{var c;const v=((c=u.reason)==null?void 0:c.message)||String(u.reason||"");v&&p(v,"err")}),window.launchAndroidVmSession=(u,v)=>{var c,m;(m=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||m.postMessage({type:"vm_launch_confirmed",gpu_mode:(v==null?void 0:v.gpu_mode)||"angle_indirect",resolution:(v==null?void 0:v.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(u,v="auto")=>{var c,m,w,A;if(b)try{const $=await y(`/api/session/${b.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:v})});(m=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||m.postMessage({type:"android_launch_status",message:$.message||$.backend},"*")}catch($){(A=(w=e("playerIframe"))==null?void 0:w.contentWindow)==null||A.postMessage({type:"android_launch_status",message:$.message},"*")}};try{const u=await y("/api/health"),v=e("hdrVer");v&&(v.textContent=`v${u.version}`);const c=e("diagBadge");c&&(c.textContent=String(u.diagnostics_count||0));const m=e("btnLiveLog");m&&m.classList.toggle("is-active",!!u.live_log_open)}catch{}try{const u=await y("/api/settings"),v=((i=(n=u.settings)==null?void 0:n.hotkeys)==null?void 0:i.bindings)||{};Object.keys(v).forEach($=>{const S=e(`hk_${$}`);S&&v[$]&&(S.value=v[$])});const c=[(a=u.secrets)==null?void 0:a.has_vt_key,(s=u.secrets)==null?void 0:s.has_mb_key,(o=u.secrets)==null?void 0:o.has_itch_key].filter(Boolean).length,m=e("vaultPill");m&&(m.textContent=`${c} Anahtar`);const w=!!((k=(h=(r=u.settings)==null?void 0:r.ui_prefs)==null?void 0:h.controls)!=null&&k.chkCoverOverlay),A=e("chkCoverOverlay");A&&(A.checked=w)}catch{}window.setInterval(async()=>{var u,v;try{const c=await y("/api/hotkeys/events");for(const m of c.events)m.ts<=q||(q=m.ts,m.action==="fullscreen"?te():m.action==="vpad"?(u=e("btnVpad"))==null||u.click():m.action==="freeze"?(D(!0),p("Global kısayol: Donduruldu","warn")):m.action==="unfreeze"?(D(!1),p("Global kısayol: Devam","ok")):m.action==="livelog"&&((v=e("btnLiveLog"))==null||v.classList.toggle("is-active",!!m.open)))}catch{}},700);const t=new URLSearchParams(location.search),l=t.get("url");if(l){const u=e("inpUrl");u&&(u.value=l),await R(t.get("autolaunch")==="1")}setTimeout(()=>{ne(!1)},500)}he();
