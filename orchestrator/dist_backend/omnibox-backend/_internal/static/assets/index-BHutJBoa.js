(function(){const l=document.createElement("link").relList;if(l&&l.supports&&l.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function s(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=s(a);fetch(a.href,n)}})();async function b(t,l={}){const s=await fetch(t,l),i=(s.headers.get("content-type")||"").toLowerCase();let a={};if(i.includes("application/json"))a=await s.json().catch(()=>({}));else{const n=await s.text().catch(()=>"");try{a=JSON.parse(n)}catch{a={detail:n}}}if(!s.ok)throw new Error(String(a.detail||`HTTP ${s.status}`));return a}function y(t){return String(t??"").replace(/[&<>"']/g,l=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[l]||l)}function B(t){return!t||t<=0?"":t>=1024**3?`${(t/1024**3).toFixed(2)} GB`:t>=1024**2?`${(t/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(t/1024))} KB`}let V={};async function le(){try{const t=await fetch("/static/icons/manifest.json");t.ok&&(V=await t.json())}catch{V={}}}function P(t,l=16){const s=t.toLowerCase().replace(/[^a-z0-9_-]/g,""),i=V[s]||`${s}.svg`;return`<span class="brand-ic" style="width:${l}px;height:${l}px;">
    <img src="/static/icons/${y(i)}" alt="" width="${l}" height="${l}"
      onerror="this.style.display='none';" />
  </span>`}function d(t,l=14){const s=l,i=`width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-ic"`,a=`width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" class="ui-ic"`;switch(t){case"globe":return`<svg ${i}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>`;case"folder":return`<svg ${i}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;case"file":return`<svg ${i}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;case"library":return`<svg ${i}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;case"activity":return`<svg ${i}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;case"shield":return`<svg ${i}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"settings":return`<svg ${i}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;case"tools":return`<svg ${i}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;case"terminal":return`<svg ${i}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;case"stethoscope":return`<svg ${i}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/></svg>`;case"open":return`<svg ${i}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;case"window":return`<svg ${i}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>`;case"display":return`<svg ${i}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;case"resize":return`<svg ${i}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;case"broom":return`<svg ${i}><path d="m18 15-6-6"/><path d="m14 19-3-3"/><path d="m9 22 12-12a3 3 0 0 0-4.24-4.24L4.76 17.76a3 3 0 0 0 4.24 4.24Z"/></svg>`;case"play":return`<svg ${a}><polygon points="5 3 19 12 5 21 5 3"/></svg>`;case"stop":return`<svg ${a}><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;case"freeze":return`<svg ${i}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>`;case"save":return`<svg ${i}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`;case"snapshots":return`<svg ${i}><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>`;case"vpad":return`<svg ${i}><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`;case"camera":return`<svg ${i}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;case"files":return`<svg ${i}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;case"fullscreen":return`<svg ${i}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;case"close":return`<svg ${i}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;case"trash":return`<svg ${i}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;case"restore":return`<svg ${i}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;case"download":return`<svg ${i}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;case"refresh":return`<svg ${i}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;case"key":return`<svg ${i}><path d="m21 2-2 2m-1.5 1.5L16 7l-2-2-1.5 1.5 2 2-7.5 7.5a4.95 4.95 0 0 1-7 0 4.95 4.95 0 0 1 0-7L7.5 4l2 2 1.5-1.5L9 2.5 10.5 1 12 2.5l1.5-1.5 2 2 1.5-1.5 2 2Z"/></svg>`;case"tesseract":return`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="ui-ic">
        <rect x="2" y="2" width="20" height="20" rx="3" stroke-opacity="0.85"/>
        <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke-opacity="0.6"/>
        <line x1="2" y1="2" x2="6.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="2" x2="17.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="22" x2="17.5" y2="17.5" stroke-opacity="0.8"/>
        <line x1="2" y1="22" x2="6.5" y2="17.5" stroke-opacity="0.8"/>
      </svg>`;default:return`<svg ${i}><circle cx="12" cy="12" r="10"/></svg>`}}function oe(){var h;const t=window.desktopAPI,l=document.getElementById("btnWinPin"),s=document.getElementById("btnWinMin"),i=document.getElementById("btnWinMax"),a=document.getElementById("btnWinClose"),n='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',o='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';if(t){document.body.classList.add("desktop-shell-mode"),document.body.classList.remove("native-overlay-mode"),l&&(l.onclick=async()=>{const m=await t.togglePin();l.classList.toggle("is-active",!!m)}),s&&(s.onclick=()=>{t.minimize()}),i&&(i.onclick=async()=>{const m=await t.toggleMaximize();i.innerHTML=m?o:n}),a&&(a.onclick=()=>{t.close()});return}const r=(h=window.pywebview)==null?void 0:h.api;r&&(document.body.classList.add("desktop-shell-mode"),l&&(l.onclick=async()=>{const m=await r.toggle_pin();l.classList.toggle("is-active",!!m)}))}const re=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],de=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}],Y={itch:{slug:"itchdotio",label:"itch.io"},github:{slug:"github",label:"GitHub"},gitlab:{slug:"gitlab",label:"GitLab"},fdroid:{slug:"fdroid",label:"F-Droid"},archive:{slug:"internetarchive",label:"Archive.org"},huggingface:{slug:"huggingface",label:"Hugging Face"},scoop:{slug:"scoop",label:"Scoop"},winget:{slug:"windows",label:"WinGet"},pypi:{slug:"pypi",label:"PyPI"},npm:{slug:"npm",label:"npm"},sourceforge:{slug:"sourceforge",label:"SourceForge"},apkpure:{slug:"android",label:"APKPure"},apkmirror:{slug:"android",label:"APKMirror"},happymod:{slug:"android",label:"HappyMod"},uptodown:{slug:"android",label:"Uptodown"},apkvision:{slug:"android",label:"APKVision"},playstore:{slug:"android",label:"Google Play"},"apk-site":{slug:"android",label:"Android APK"},portableapps:{slug:"windows",label:"PortableApps"}};function ce(t,l){const s=(t||"").toLowerCase();if(Y[s])return Y[s];const i=(l||"").toLowerCase();return i.includes("excalidraw.com")?{slug:"excalidraw",label:"Excalidraw"}:i.includes("photopea.com")?{slug:"photopea",label:"Photopea"}:i.includes("diagrams.net")?{slug:"diagramsdotnet",label:"Diagrams.net"}:i.includes("itch.io")?{slug:"itchdotio",label:"itch.io"}:i.includes("github.com")?{slug:"github",label:"GitHub"}:i.includes("gitlab.com")?{slug:"gitlab",label:"GitLab"}:i.includes("huggingface.co")||i.includes("hf.space")?{slug:"huggingface",label:"Hugging Face"}:i.includes("archive.org")?{slug:"internetarchive",label:"Archive.org"}:i.includes("f-droid.org")?{slug:"fdroid",label:"F-Droid"}:{slug:"html5",label:s||"Kaynak"}}function pe(){return`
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
  `}let w=null,g=null,L=null,D=null,O=null,T=null,_=null,K=null,X=0,R="";function W(t=58){return`<img src="/static/ob-loadani.svg" class="ob-loadani-img" style="width:${t}px;height:${t}px;" alt="" onerror="if(!this.dataset.f){this.dataset.f='1';this.src='/static/icons/ob-loadani.svg';}else{this.src='/static/logo.svg';}" />`}function ue(t,l=""){const s=t.extra_meta;if(t.kind==="local-android"&&(s!=null&&s.has_icon))return`<img class="stage-tab-thumb" src="/sandbox-assets/${y(t.session_id)}/__android_bundle/__app_icon.png" alt="" onerror="this.style.display='none';" />`;if(l)return`<img class="stage-tab-thumb" src="${y(l)}" alt="" onerror="this.style.display='none';" />`;const i=(t.runtime||"").toLowerCase(),a=i.includes("android")?"android":i.includes("wine")||i.includes("windows")?"windows":i.includes("linux")?"linux":i.includes("python")||i==="pyodide"?"python":i.includes("java")||i==="cheerpj"?"java":i==="jsdos"?"dosbox":i==="ruffle"?"ruffle":i==="lovejs"?"love2d":i==="nostalgist"||i==="emulatorjs"?"retroarch":"html5";return P(a,15)}function ve(){if(e("omniTooltip"))return;const t=document.createElement("div");t.id="omniTooltip",t.className="omni-tooltip",document.body.appendChild(t);let l=null;const s=()=>{l=null,t.classList.remove("show")},i=(a,n)=>{const r=t.offsetWidth||160,h=t.offsetHeight||30,m=Math.min(window.innerWidth-r-12,Math.max(12,a+12)),u=n+18+h>window.innerHeight-12?Math.max(12,n-h-10):n+18;t.style.left=`${m}px`,t.style.top=`${u}px`};document.addEventListener("mouseover",a=>{var r;const n=(r=a.target)==null?void 0:r.closest("[data-tip], .nav-pill, .row-item strong, .upload-row span, #sessTitle");if(!n){s();return}let o=n.getAttribute("data-tip")||"";if(o||n.scrollWidth>n.clientWidth+2&&(o=(n.textContent||"").trim()),!o){s();return}l=n,t.textContent=o,t.classList.add("show"),i(a.clientX,a.clientY)}),document.addEventListener("mousemove",a=>{l&&i(a.clientX,a.clientY)}),document.addEventListener("mouseout",a=>{l&&!l.contains(a.relatedTarget)&&s()})}function e(t){return document.getElementById(t)}function p(t,l="info"){const s=e("toastStack");if(!s)return;const i=document.createElement("div");i.className=`toast ${l}`,i.textContent=t,s.appendChild(i),window.setTimeout(()=>{i.style.opacity="0",i.style.transition="opacity 0.2s",window.setTimeout(()=>i.remove(),220)},l==="err"?5e3:2800)}async function k(t,l,s){if(t!=null&&t.disabled)return;const i=t==null?void 0:t.querySelector(".btn-lbl"),a=i?i.innerHTML:t?t.innerHTML:"";if(t){t.disabled=!0;const n=`<span class="spin"></span> ${y(l)}`;i?i.innerHTML=n:t.innerHTML=n}try{await s()}catch(n){p(n.message||"İşlem başarısız.","err")}finally{t&&(t.disabled=!1,i?i.innerHTML=a:t.innerHTML=a)}}function ye(){const t=e("app");t&&(t.innerHTML=`
    <div class="header-wrap" id="headerWrap">
      <div class="win-top-resize-guard"></div>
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
          <button class="nav-pill nav-pill-stage" id="navStagePill" data-tab="stage" style="display:none;"></button>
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
            <div class="tess-loader-box">${W(58)}</div>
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
            <div class="tess-loader-box">${W(58)}</div>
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
              ${pe()}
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
  `)}function E(t){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===t)});const l=e("mainArea"),s=e("workspace");if(t==="stage"){if(!g){E("url");return}l.style.display="none",s.classList.add("open");return}s.classList.remove("open"),l.style.display="block",document.querySelectorAll(".tab-sec").forEach(i=>{const a=i.id===`sec-${t}`;i.style.display=a?"flex":"none",i.style.flexDirection="column",i.style.gap="14px"}),t==="cache"&&F(),t==="active"&&G(),t==="security"&&fe(),t==="engines"&&q()}function be(){const t=e("presetChips");t&&(t.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+re.map(s=>`
      <button class="chip" data-preset="${y(s.url)}" data-action="${y(s.action||"")}">
        ${P(s.slug,15)}<span>${y(s.label)}</span>
      </button>`).join(""),t.querySelectorAll(".chip").forEach(s=>{s.onclick=()=>{if(s.dataset.action==="local"){E("local"),p("Bilgisayardan Aç sekmesine geçildi.","info");return}const i=e("inpUrl");i&&s.dataset.preset&&(i.value=s.dataset.preset,U(!1))}}));const l=e("engineGrid");l&&(l.innerHTML=de.map((s,i)=>`
      <div class="row-item" style="--i:${i}">
        <div style="display:flex;align-items:center;gap:10px;">
          ${P(s.slug,22)}
          <div><div style="font-weight:700;">${y(s.name)}</div><div class="muted">${y(s.desc)}</div></div>
        </div>
      </div>`).join(""))}async function U(t=!1){var n;const l=((n=e("inpUrl"))==null?void 0:n.value.trim())||"";if(!l){p("Lütfen bir URL veya kısayol girin.","warn");return}const s=e("btnInspect"),i=e("inspectAlert"),a=e("inspectLoaderCard");i&&(i.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),a&&(e("insLoadUrl").textContent=l,a.style.display="flex"),await k(s,"Çözümleniyor...",async()=>{var o,r,h;try{const m=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((r=e("itchApiKeyInputSettings"))==null?void 0:r.value.trim())||"";w=await b("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l,api_key:m})}),a&&(a.style.display="none"),Z(w),p(`Çözümlendi: ${w.title}`,"ok"),t&&(w.source_kind==="webapp"?await J(w.allows_iframe?"iframe":"window"):(h=w.uploads)!=null&&h.length&&await ee())}catch(m){throw a&&(a.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),i&&(i.innerHTML=`<div class="alert err">${y(m.message)}</div>`),m}})}function Z(t){var v;e("inspectCard").style.display="flex";const l=e("insHeroArea"),s=ce(t.source_kind,t.canonical_url||t.url),i=((v=e("chkCoverOverlay"))==null?void 0:v.checked)??!1,a=`
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${y(t.title||t.canonical_url)}</div>
        ${t.author?`<div class="muted" style="margin-top:2px;">${y(t.author)}</div>`:""}
      </div>
      <span class="pill cyan" title="${y(s.label)}">
        ${P(s.slug,15)}
        <span>${y(s.label)}</span>
      </span>
    </div>`;t.cover_url?l.innerHTML=`
      <div class="inspect-hero ${i?"glass-overlay":""}" style="display:flex;flex-direction:column;gap:${i?"0":"12px"};${i?"":"border:0;background:transparent;"}">
        <img class="hero-img" src="${y(t.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${a}
      </div>`:l.innerHTML=a,e("insNotice").innerHTML=t.notice?`<div class="alert ${t.requires_manual_upload?"warn":"info"}">${y(t.notice)}</div>`:"";const n=t.source_kind==="webapp",o=e("insWebappBtns"),r=e("insUploadsList"),h=e("insLaunchBar");if(n){o.style.display="flex",e("btnOpenIframeApp").style.display=t.allows_iframe?"inline-flex":"none",r.innerHTML="",h.style.display="none";return}o.style.display="none";const m=t.uploads||[];if(!m.length){r.innerHTML="",h.style.display="none";return}const u=t.recommended_upload_id||m[0].id;r.innerHTML=m.map((c,f)=>{const x=c.id===u,A=(c.platforms||[]).map($=>P($==="osx"?"apple":$==="html"?"html5":$,14)).join("");return`
      <label class="upload-row ${x?"selected":""}" style="--i:${f}">
        <input type="radio" name="radUp" value="${y(c.id)}" ${x?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${y(c.display_name||c.filename)}</span>
            ${c.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${A}
          </div>
          <div class="muted">${y(c.compat_reason||"")} ${c.size_text?"• "+y(c.size_text):""}</div>
        </div>
      </label>`}).join(""),r.querySelectorAll(".upload-row").forEach(c=>{c.onclick=()=>{r.querySelectorAll(".upload-row").forEach(f=>f.classList.remove("selected")),c.classList.add("selected")}}),h.style.display="flex"}function Q(t){const s=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(t));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([a,n])=>{const o=e(a);o&&(o.classList.remove("active","done"),t==="cache_hit"?o.classList.add(n>=4?"active":"done"):s>n?o.classList.add("done"):(s===n||n===2&&s===3)&&o.classList.add("active"))})}async function J(t){if(!w)return;R=w.cover_url||"";const l=await b("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:w.canonical_url||w.url,title:w.title,mode:t})});C(l),p(t==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function ee(){var n,o,r,h,m,u;if(!((n=w==null?void 0:w.uploads)!=null&&n.length))return;R=w.cover_url||"";const t=document.querySelector('input[name="radUp"]:checked'),l=w.uploads.find(v=>v.id===(t==null?void 0:t.value))||w.uploads[0],s=e("jobCard");s.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",Q("resolving");const i=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((r=e("itchApiKeyInputSettings"))==null?void 0:r.value.trim())||"",{job_id:a}=await b("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:w.url,upload_id:l.id,api_key:i,direct_url:l.direct_url||"",filename:l.filename||"",runtime_override:((h=e("selRuntimeOverride"))==null?void 0:h.value)||"auto",resolution:((m=e("selResolution"))==null?void 0:m.value)||"1280x720",title:w.title||l.filename,bypass_cache:((u=e("chkBypassCache"))==null?void 0:u.checked)||!1})});p("İndirme ve hazırlık başlatıldı...","info"),L&&L.close(),L=new EventSource(`/api/jobs/${a}/events`),L.onmessage=v=>{const c=JSON.parse(v.data);Q(c.stage),e("jobMsg").textContent=c.message||"",e("jobPct").textContent=`${Math.round(c.percent||0)}%`,e("jobFill").style.width=`${c.percent||0}%`;const f=[];if(c.speed_mbps&&f.push(`${c.speed_mbps} MB/s`),c.eta_sec!=null&&f.push(`Kalan: ${c.eta_sec}s`),c.downloaded_bytes&&f.push(`${B(c.downloaded_bytes)}${c.total_bytes?" / "+B(c.total_bytes):""}`),e("jobMeta").textContent=f.join("   •   "),c.stage==="done"&&c.session)L==null||L.close(),s.style.display="none",C(c.session),p("Oturum hazır!","ok");else if(c.stage==="error"){L==null||L.close();const x=c.error||c.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${y(x)}</div>`,p(x,"err")}}}function te(){if(D&&(clearInterval(D),D=null),K&&(clearInterval(K),K=null),O){try{O.close()}catch{}O=null}if(T){try{T.close()}catch{}T=null}if(_){try{_.close()}catch{}_=null}}function C(t){te(),g=t;const l=e("navStagePill");l.style.display="inline-flex";const s=w&&w.cover_url&&(w.title===t.title||t.kind==="local-webapp")?w.cover_url:R;R="";const i=t.title.length>20?t.title.slice(0,20)+"…":t.title;l.setAttribute("data-tip",t.title),l.innerHTML=`${ue(t,s)} <span>${y(i)}</span>`,E("stage"),e("sessTitle").textContent=t.title,e("sessTitle").setAttribute("data-tip",t.title),e("sessRtPill").textContent=t.runtime,e("sessEngPill").textContent=t.engine||t.kind,e("snapCnt").textContent=String(t.snapshot_count||0),j(!!t.is_frozen);const a=e("playerIframe"),n=e("localStage"),o=e("rtBar");o.style.display="none",o.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(t.kind)?(a.style.display="none",a.src="about:blank",n.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=t.is_installer&&t.has_7z?"inline-flex":"none",ge()):(n.style.display="none",a.style.display="block",t.kind==="container"?(o.style.display="flex",o.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">Sesi Aç</button>',e("btnAudioWs").onclick=()=>me(t)):t.runtime==="web-html"&&t.coop_url&&t.coop_url!==t.embed_url&&(o.style.display="flex",o.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${t.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=h=>{a.src=h.target.checked?t.coop_url||"":t.embed_url||""}),a.src=t.kind==="container"?t.vnc_url||"":t.embed_url||""),K=window.setInterval(()=>{g&&fetch(`/api/session/${g.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function ae(){if(!document.body.classList.contains("is-stage-fullscreen"))return;document.body.classList.remove("is-stage-fullscreen");const t=e("btnFull");t&&(t.innerHTML=`${d("fullscreen")} <span>Tam Ekran</span>`,t.classList.remove("is-active"))}function ne(){const t=!document.body.classList.contains("is-stage-fullscreen");document.body.classList.toggle("is-stage-fullscreen",t);const l=e("btnFull");l&&(l.innerHTML=t?`${d("fullscreen")} <span>Normal</span>`:`${d("fullscreen")} <span>Tam Ekran</span>`,l.classList.toggle("is-active",t))}function he(){ae(),te();const t=g==null?void 0:g.session_id;g=null,e("workspace").classList.remove("open"),e("navStagePill").style.display="none",E("url"),t&&fetch(`/api/session/${t}`,{method:"DELETE"}).catch(()=>{}),p("Oturum kapatıldı.","info")}function j(t){g&&(g.is_frozen=t),e("sessFrozenPill").style.display=t?"inline-flex":"none";const l=e("btnFreeze");l&&!l.disabled&&(l.innerHTML=t?`${d("play")} <span>Devam Et</span>`:`${d("freeze")} <span>Dondur</span>`,l.classList.toggle("btn-warn",t))}function ge(){if(!g)return;const t=g.session_id;D=window.setInterval(async()=>{var n,o;if(g)try{const r=await b(`/api/session/${t}/stats`);if(e("stStatus").textContent=r.running?r.frozen?"Donduruldu":"Çalışıyor":r.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${r.cpu_percent??0}%`,e("stMem").textContent=`${r.memory_mb??0} MB`,e("stPid").textContent=(n=r.pids)!=null&&n.length?`${r.pids[0]}`:"—",e("stUp").textContent=`${r.uptime_sec??0}s`,j(!!r.frozen),r.log_tail){const u=e("localLogPre");u.textContent!==r.log_tail&&(u.textContent=r.log_tail,u.scrollTop=u.scrollHeight)}const h=e("localLoopBox");(o=r.detected_urls)!=null&&o.length&&(h.style.display="block",h.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu Algılandı: <code>${y(r.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">${d("window")} <span>Önizle</span></button>
        </div>`,e("btnLoopOpen").onclick=()=>{b("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:r.detected_urls[0]})})});const m=e("localCrashBox");if(r.crashed){m.style.display="block",m.innerHTML=`<div class="alert err">
          <strong>Çökme Kodu: ${y(r.crash_code)}</strong> — ${y(r.crash_diagnosis||"")}
          ${r.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>':""}
        </div>`;const u=e("btnCompatRun");u&&(u.onclick=()=>{e("chkIsolateAppData").checked=!1,se()})}}catch{}},1200);const l=e("localCanvas"),s=e("localHint"),i=location.protocol==="https:"?"wss:":"ws:";O=new WebSocket(`${i}//${location.host}/ws/window-stream/${t}`),O.binaryType="arraybuffer";let a=!1;l.onclick=n=>{const o=l.getBoundingClientRect();!o.width||!o.height||fetch(`/api/session/${t}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(n.clientX-o.left)/o.width,rel_y:(n.clientY-o.top)/o.height})}).catch(()=>{})},O.onmessage=async n=>{var o;if(!(a||!(n.data instanceof ArrayBuffer))){a=!0;try{const r=new DecompressionStream("deflate"),h=await new Response(new Blob([n.data]).stream().pipeThrough(r)).blob(),m=await createImageBitmap(new Blob([h],{type:"image/bmp"}));(l.width!==m.width||l.height!==m.height)&&(l.width=m.width,l.height=m.height),(o=l.getContext("2d"))==null||o.drawImage(m,0,0),m.close(),l.style.display="block",s.style.display="none"}catch{}finally{a=!1}}}}function me(t){const l=e("btnAudioWs");if(T){try{T.close()}catch{}T=null,l&&(l.textContent="Sesi Aç"),p("Ses kapatıldı.","info");return}_=new AudioContext({sampleRate:44100});let s=_.currentTime+.05;const i=location.protocol==="https:"?"wss:":"ws:";T=new WebSocket(`${i}//${location.host}${t.audio_ws_path}`),T.binaryType="arraybuffer",T.onmessage=a=>{if(!_||!(a.data instanceof ArrayBuffer))return;const n=new Int16Array(a.data),o=Math.floor(n.length/2);if(!o)return;const r=_.createBuffer(2,o,44100),h=r.getChannelData(0),m=r.getChannelData(1);for(let v=0;v<o;v++)h[v]=n[v*2]/32768,m[v]=n[v*2+1]/32768;const u=_.createBufferSource();u.buffer=r,u.connect(_.destination),s<_.currentTime&&(s=_.currentTime+.02),u.start(s),s+=r.duration},l&&(l.textContent="Sesi Kapat"),p("Ses akışı açıldı.","ok")}async function se(){var l,s,i;if(!g)return;const t=await b(`/api/session/${g.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((l=e("inpExtraArgs"))==null?void 0:l.value)||"",isolate_appdata:((s=e("chkIsolateAppData"))==null?void 0:s.checked)??!0,hang_guard:((i=e("chkHangGuard"))==null?void 0:i.checked)??!0})});p(`Uygulama başlatıldı (PID: ${t.pid}).`,"ok")}function H(t,l){e("modalTitle").textContent=t,e("modalBody").innerHTML=l,e("modalGeneric").classList.add("open")}async function F(){const t=await b("/api/cache");e("cacheTotal").textContent=`(${t.items.length} • ${B(t.total_bytes)||"0 KB"})`;const l=e("cacheList");l.innerHTML=t.items.length?t.items.map(s=>`
    <div class="row-item">
      <div><strong>${y(s.title)}</strong><div class="muted">${y(s.engine||s.runtime)} • ${B(s.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${y(s.cache_key)}">${d("play")} <span>Aç</span></button>
        <button class="btn btn-sm btn-danger" data-del="${y(s.cache_key)}">${d("trash")}</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',l.querySelectorAll("[data-launch]").forEach(s=>{s.onclick=()=>void k(s,"Açılıyor...",async()=>{const i=await b(`/api/cache/launch/${encodeURIComponent(s.dataset.launch)}`,{method:"POST"});C(i),p("Önbellekten açıldı!","ok")})}),l.querySelectorAll("[data-del]").forEach(s=>{s.onclick=()=>void k(s,"...",async()=>{await b(`/api/cache/${encodeURIComponent(s.dataset.del)}`,{method:"DELETE"}),p("Önbellek kaydı silindi.","info"),await F()})})}async function G(){const t=await b("/api/sessions/active"),l=e("activeList");l.innerHTML=t.sessions.length?t.sessions.map(s=>`
    <div class="row-item">
      <div><strong>${y(s.title)}</strong> <span class="pill ${s.running?"ok":""}">${s.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${y(s.runtime)} • CPU ${s.cpu_percent}% • ${s.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${y(s.session_id)}">${d("close")}</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',l.querySelectorAll("[data-kill]").forEach(s=>{s.onclick=()=>void k(s,"...",async()=>{await b(`/api/session/${encodeURIComponent(s.dataset.kill)}`,{method:"DELETE"}),p("Oturum sonlandırıldı.","info"),await G()})})}async function fe(){const t=await b("/api/security/history");e("secHistList").innerHTML=t.items.slice(0,15).map(l=>`
    <div class="row-item">
      <div><strong>${y(l.filename)}</strong> <span class="pill ${l.verdict==="threat"?"err":l.verdict==="caution"?"warn":"ok"}">${y(l.verdict.toUpperCase())}</span>
        <div class="muted mono">${y(l.sha256.slice(0,24))}...</div></div>
      ${l.gui_url?`<a class="btn btn-sm btn-cyan" href="${y(l.gui_url)}" target="_blank">${d("open")} <span>VT</span></a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function q(){const[t,l]=await Promise.all([b("/api/diagnostics/report"),b("/api/system/capabilities")]);e("diagBadge").textContent=String(t.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${l.adb?"Var":"Yok"} • Emulator: ${l.emulator?"Var":"Yok"} • Sistem İmajı: ${(l.system_images||[]).length} • Docker: ${l.docker_available?"Aktif":"Yok"}</div>
    ${t.gaps.map(s=>`<div class="alert warn"><strong>${y(s.area)}</strong>: ${y(s.impact)}</div>`).join("")}
    ${t.events.slice(0,10).map(s=>`<div class="row-item"><span>[${y(s.severity)}] ${y(s.title)}</span><span class="pill">${s.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}async function ie(t=!1){const l=localStorage.getItem("omnibox_wizard_seen");if(!t&&l==="true")return;const s=await b("/api/installer/status").catch(()=>({}));H("OmniBox Studio — Ön Kurulum & Bileşen Sihirbazı",`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="muted">
        OmniBox Studio'nun tüm oyun ve uygulamaları tam hızda ve donanım hızlandırmalı açabilmesi için aşağıdaki motorları seçip otomatik kurabilirsiniz. Yönetici izni gerekirse Windows onay penceresi çıkar.
      </div>

      <div class="preset-grid">
        <label class="preset-card ${s.android?"":"selected"}">
          <input type="checkbox" name="setupComp" value="android" ${s.android?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${P("android",15)} Android VM &amp; Emulator ${s.android?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Gerçek Android 13 QEMU çekirdeği, Google imajı ve ADB araçları. (APK/XAPK desteği)</div>
          </div>
        </label>

        <label class="preset-card ${s.aehd?"":"selected"}">
          <input type="checkbox" name="setupComp" value="aehd" ${s.aehd?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${d("activity")} AEHD Hızlandırıcı Sürücü <span class="admin-badge">UAC İzni</span> ${s.aehd?'<span class="pill ok">Aktif</span>':""}</div>
            <div class="preset-desc">Intel &amp; AMD işlemcilerde emülatörü donanım hızında 60 FPS çalıştıran çekirdek sürücüsü.</div>
          </div>
        </label>

        <label class="preset-card ${s.sevenzip?"":"selected"}">
          <input type="checkbox" name="setupComp" value="sevenzip" ${s.sevenzip?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${d("library")} 7-Zip &amp; Evrensel Arşivleyici ${s.sevenzip?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Tüm RAR, 7Z, TAR ve Inno/NSIS kurulum paketlerini saniyeler içinde açar.</div>
          </div>
        </label>

        <label class="preset-card ${s.java?"":"selected"}">
          <input type="checkbox" name="setupComp" value="java" ${s.java?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${P("java",15)} Java JRE (Temurin 17) <span class="admin-badge">Winget</span> ${s.java?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Masaüstü .jar oyunlarını ve Minecraft/Mindustry gibi oyunları doğrudan donanımda açar.</div>
          </div>
        </label>
      </div>

      <div class="loader-stage" id="wizProgBox" style="display:none;padding:12px;">
        <div class="tess-loader-box">${W(56)}</div>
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
  `);const i=e("btnSkipWizard");i&&(i.onclick=()=>{var o;const n=e("chkDontShowWizard");n!=null&&n.checked&&localStorage.setItem("omnibox_wizard_seen","true"),(o=e("modalGeneric"))==null||o.classList.remove("open")});const a=e("btnStartWizardSetup");a&&(a.onclick=async()=>{const n=Array.from(document.querySelectorAll('input[name="setupComp"]:checked')).map(v=>v.value);if(!n.length){p("Lütfen kurulacak en az bir bileşen seçin.","warn");return}const o=e("chkDontShowWizard");o!=null&&o.checked&&localStorage.setItem("omnibox_wizard_seen","true");const r=e("wizProgBox"),h=e("wizMsg"),m=e("wizPct"),u=e("wizFill");a.disabled=!0,r.style.display="flex",h.textContent="Kurulum başlatılıyor...";try{const v=await b("/api/installer/install",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({components:n})}),c=new EventSource(`/api/jobs/${v.job_id}/events`);c.onmessage=f=>{const x=JSON.parse(f.data);h.textContent=x.message||"",m.textContent=`${Math.round(x.percent||0)}%`,u.style.width=`${x.percent||0}%`,x.stage==="done"?(c.close(),p("Tüm bileşenler başarıyla kuruldu!","ok"),setTimeout(()=>{var A;(A=e("modalGeneric"))==null||A.classList.remove("open")},1200)):x.stage==="error"&&(c.close(),a.disabled=!1,p(x.error||"Kurulum hatası.","err"))},c.onerror=()=>{c.close(),a.disabled=!1}}catch(v){a.disabled=!1,p(v.message,"err")}})}function ke(){document.querySelectorAll(".nav-pill").forEach(a=>{a.onclick=()=>E(a.dataset.tab||"url")});const t=e("btnOpenWizard");t&&(t.onclick=()=>void ie(!0));const l=e("chkCoverOverlay");l&&(l.onchange=a=>{const n=a.target.checked;fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ui_prefs:{controls:{chkCoverOverlay:n}}})}).catch(()=>{}),w&&Z(w),p(n?"Önizleme görsel üstü cam adacığa alındı.":"Önizleme görsel altına alındı.","info")}),e("btnInspect").onclick=()=>void U(!1),e("inpUrl").onkeydown=a=>{a.key==="Enter"&&U(!1)},e("btnOpenWinApp").onclick=()=>void k(e("btnOpenWinApp"),"Açılıyor...",()=>J("window")),e("btnOpenIframeApp").onclick=()=>void k(e("btnOpenIframeApp"),"Açılıyor...",()=>J("iframe")),e("btnLaunchUrl").onclick=()=>void k(e("btnLaunchUrl"),"Başlatılıyor...",()=>ee()),e("btnLiveLog").onclick=()=>void k(e("btnLiveLog"),"Log...",async()=>{const a=await b("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",a.open),p(a.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{E("engines"),p("Tanılama ve motor listesi açıldı.","info")},e("btnQuickOpen").onclick=()=>void k(e("btnQuickOpen"),"Seçiliyor...",async()=>{const a=await b("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});if(!a.path)return;const n=await b("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a.path,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});C(n),p(`Açıldı: ${n.title}`,"ok")}),e("btnHeaderClearCache").onclick=()=>void k(e("btnHeaderClearCache"),"Temizleniyor...",async()=>{const a=await b("/api/cache",{method:"DELETE"});p(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnWindowSize").onclick=()=>{var n;const a=((n=e("selResolution"))==null?void 0:n.value)||"1280x720";H("Pencere & Çözünürlük Boyutu",`
      <div class="quick-try">
        ${["1280x720","1380x870","1600x900","1920x1080"].map(o=>`<button class="btn ${a===o?"btn-primary":""}" data-sz="${o}">${o}</button>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-sz]").forEach(o=>{o.onclick=()=>void k(o,"Ayarlanıyor...",async()=>{var u,v,c;const[r,h]=o.dataset.sz.split("x").map(Number);await b("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({window:{width:r,height:h},launch_defaults:{resolution:o.dataset.sz}})});const m=e("selResolution");m&&Array.from(m.options).some(f=>f.value===o.dataset.sz)&&(m.value=o.dataset.sz),(u=window.desktopAPI)!=null&&u.setSize?await window.desktopAPI.setSize(r,h):(c=(v=window.pywebview)==null?void 0:v.api)!=null&&c.set_window_size&&await window.pywebview.api.set_window_size(r,h,!0),e("modalGeneric").classList.remove("open"),p(`Pencere boyutu ${o.dataset.sz} olarak ayarlandı.`,"ok")})})},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void k(e("btnPickFile"),"Bekleniyor...",async()=>{const a=await b("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});a.path&&(e("inpLocalPath").value=a.path,p("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void k(e("btnPickFolder"),"Bekleniyor...",async()=>{const a=await b("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});a.path&&(e("inpLocalPath").value=a.path,p("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void k(e("btnOpenLocal"),"Açılıyor...",async()=>{const a=e("inpLocalPath").value.trim();if(!a){p("Önce dosya veya klasör seçin.","warn");return}const n=await b("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});C(n),p(`Açıldı: ${n.title}`,"ok")});const s=e("dropZone"),i=async a=>{p(`Yükleniyor: ${a.name}...`,"info");const n=new FormData;n.append("file",a),n.append("runtime_override",e("selRuntimeOverride").value),n.append("resolution",e("selResolution").value);const o=await b("/api/upload",{method:"POST",body:n});C(o),p(`Hazır: ${o.title}`,"ok")};s.onclick=()=>e("fileUpIn").click(),e("btnUploadFile").onclick=()=>e("fileUpIn").click(),e("btnUploadFolder").onclick=()=>e("folderUpIn").click(),e("fileUpIn").onchange=a=>{var o;const n=(o=a.target.files)==null?void 0:o[0];n&&i(n).catch(r=>p(r.message,"err"))},e("folderUpIn").onchange=async a=>{const n=a.target.files;n!=null&&n.length&&await k(e("btnUploadFolder"),"Yükleniyor...",async()=>{const o=new FormData;for(const h of Array.from(n))o.append("files",h),o.append("rel_paths",h.webkitRelativePath||h.name);o.append("runtime_override",e("selRuntimeOverride").value),o.append("resolution",e("selResolution").value);const r=await b("/api/upload-multi",{method:"POST",body:o});C(r),p("Klasör yüklendi ve açıldı.","ok")})},s.ondragover=a=>{a.preventDefault(),s.classList.add("dragover")},s.ondragleave=()=>s.classList.remove("dragover"),s.ondrop=async a=>{var n,o,r,h,m;a.preventDefault(),s.classList.remove("dragover");try{const u=(n=a.dataTransfer)==null?void 0:n.items,v=u==null?void 0:u[0],c=(o=v==null?void 0:v.webkitGetAsEntry)==null?void 0:o.call(v);if(c!=null&&c.isDirectory&&u){p("Klasör yükleniyor...","info");const x=[],A=async(S,M="")=>{if(S.isFile&&S.file){const z=await new Promise(I=>S.file(I));x.push({file:z,rel:M+z.name})}else if(S.isDirectory&&S.createReader){const z=S.createReader();for(;;){const I=await new Promise(N=>z.readEntries(N));if(!I.length)break;for(const N of I)await A(N,`${M}${S.name}/`)}}};for(let S=0;S<u.length;S++){const M=u[S],z=(r=M.webkitGetAsEntry)==null?void 0:r.call(M);z&&await A(z)}const $=new FormData;x.forEach(S=>{$.append("files",S.file),$.append("rel_paths",S.rel)}),$.append("runtime_override",e("selRuntimeOverride").value),$.append("resolution",e("selResolution").value),C(await b("/api/upload-multi",{method:"POST",body:$})),p("Klasör hazır!","ok");return}const f=(m=(h=a.dataTransfer)==null?void 0:h.files)==null?void 0:m[0];f&&await i(f)}catch(u){p(u.message,"err")}},e("btnRefreshCache").onclick=()=>void k(e("btnRefreshCache"),"...",async()=>{await F(),p("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void k(e("btnClearCache"),"Siliniyor...",async()=>{const a=await b("/api/cache",{method:"DELETE"});await F(),p(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void k(e("btnRefreshActive"),"...",async()=>{await G(),p("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void k(e("btnStopAll"),"Durduruluyor...",async()=>{const a=await b("/api/sessions/stop-all",{method:"POST"});await G(),p(`${a.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void k(e("btnCheckLimits"),"Kontrol...",async()=>{var o,r;const n=`VirusTotal Dakikalık: ${((r=(o=(await b("/api/security/limits")).limits)==null?void 0:o.virustotal)==null?void 0:r.local_minute_used)??0}/4`;e("secLimitsBox").textContent=n,p(n,"info")}),e("btnSaveKeys").onclick=()=>void k(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const a=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,n=await b("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:a})});e("vaultPill").textContent=`${[n.has_vt_key,n.has_mb_key,n.has_itch_key].filter(Boolean).length} Anahtar`,p("API anahtarları kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void k(e("btnClearKeys"),"Siliniyor...",async()=>{await b("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",p("Anahtarlar temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void k(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const a=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};a.forEach(r=>{var h;n[r]=((h=e(`hk_${r}`))==null?void 0:h.value.trim())||""});const o=await b("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})});p(`Global kısayollar aktif (${o.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void k(e("btnDiagRefresh"),"...",async()=>{await q(),p("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void k(e("btnDiagClear"),"...",async()=>{await b("/api/diagnostics",{method:"DELETE"}),await q(),p("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void k(e("btnRunLocal"),"Başlatılıyor...",se),e("btnStopLocal").onclick=()=>void k(e("btnStopLocal"),"Durduruluyor...",async()=>{g&&(await b(`/api/session/${g.session_id}/stop-local`,{method:"POST"}),p("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void k(e("btnFocusLocal"),"...",async()=>{if(!g)return;const a=await b(`/api/session/${g.session_id}/focus`,{method:"POST"});p(a.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",a.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void k(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{g&&(C(await b(`/api/session/${g.session_id}/unpack-installer`,{method:"POST"})),p("Kurulum paketi çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>he(),e("btnFull").onclick=()=>ne(),window.addEventListener("keydown",a=>{a.key==="Escape"&&document.body.classList.contains("is-stage-fullscreen")&&ae()}),e("btnVpad").onclick=()=>{const a=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",a),p(a?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var a;g&&(g.kind==="browser"?(a=e("playerIframe").contentWindow)==null||a.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${g.session_id}/screenshot`,"_blank"),p("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void k(e("btnFreeze"),"İşleniyor...",async()=>{var o,r;if(!g)return;const a=g.session_id,n=e("playerIframe");g.is_frozen?(await b(`/api/session/${a}/unfreeze`,{method:"POST"}),j(!1),(o=n.contentWindow)==null||o.postMessage({type:"unfreeze"},"*"),p("Uygulama devam ettirildi.","ok")):(await b(`/api/session/${a}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),j(!0),(r=n.contentWindow)==null||r.postMessage({type:"freeze"},"*"),p("Uygulama donduruldu.","warn"))}),e("btnQuickSnap").onclick=()=>void k(e("btnQuickSnap"),"Kaydediliyor...",async()=>{g&&(await b(`/api/session/${g.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),g.snapshot_count=(g.snapshot_count||0)+1,e("snapCnt").textContent=String(g.snapshot_count),p("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void k(e("btnSnapsModal"),"...",async()=>{if(!g)return;const a=await b(`/api/session/${g.session_id}/snapshots`);H("Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${g.session_id}/export-saves">${d("download")} <span>.ZIP İndir</span></a>
      </div>
      ${a.snapshots.map(n=>`
        <div class="row-item">
          <div><strong>${y(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${B(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${y(n.snapshot_id)}">${d("restore")} <span>Geri Yükle</span></button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=()=>void k(n,"Yükleniyor...",async()=>{var r;(await b(`/api/session/${g.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((r=e("playerIframe").contentWindow)==null||r.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open"),p("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void k(e("btnFilesModal"),"...",async()=>{if(!g)return;const a=await b(`/api/session/${g.session_id}/files`);H("Dosyalar & Giriş Noktası",`
      ${(g.candidates||[]).map(n=>`
        <div class="row-item"><code>${y(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${y(n.path)}">${d("play")} <span>Başlat</span></button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${a.files.map(n=>`<div class="row-item"><span class="mono">${y(n.path)}</span><span class="muted">${B(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=()=>void k(n,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),C(await b(`/api/session/${g.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),p(`Giriş noktası değiştirildi: ${n.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void k(e("btnSecModal"),"Taranıyor...",async()=>{if(!g)return;H("Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${W(56)}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Defender &amp; VT Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const a=await b("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:g.session_id,use_defender:!0})});g.security_report=a;const n=a.verdict==="threat"?"err":a.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${y(a.verdict.toUpperCase())}</strong> • ${y(a.filename)}<div class="mono">${y(a.sha256)}</div></div>
      ${(a.reasons||[]).map(o=>`<div class="row-item">${y(o)}</div>`).join("")}
      ${a.gui_url?`<a class="btn btn-cyan" href="${y(a.gui_url)}" target="_blank">${d("open")} <span>VirusTotal Sayfası</span></a>`:""}
    `,p(`Tarama: ${a.verdict.toUpperCase()}`,n==="err"?"err":n==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(a=>{const n=a.dataset.key||"",o=r=>{var h;g&&(g.kind==="browser"?(h=e("playerIframe").contentWindow)==null||h.postMessage({type:"retro_key",key:n,down:r},"*"):fetch(`/api/session/${g.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:r})}).catch(()=>{}))};a.addEventListener("pointerdown",r=>{r.preventDefault(),o(!0)}),a.addEventListener("pointerup",r=>{r.preventDefault(),o(!1)}),a.addEventListener("pointercancel",()=>o(!1))})}async function we(){var s,i,a,n,o,r,h,m;await le(),ye(),be(),ke(),oe(),ve(),window.addEventListener("unhandledrejection",u=>{var c;const v=((c=u.reason)==null?void 0:c.message)||String(u.reason||"");v&&p(v,"err")}),window.launchAndroidVmSession=(u,v)=>{var c,f;(f=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||f.postMessage({type:"vm_launch_confirmed",gpu_mode:(v==null?void 0:v.gpu_mode)||"angle_indirect",resolution:(v==null?void 0:v.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(u,v="auto")=>{var c,f,x,A;if(g)try{const $=await b(`/api/session/${g.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:v})});(f=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||f.postMessage({type:"android_launch_status",message:$.message||$.backend},"*")}catch($){(A=(x=e("playerIframe"))==null?void 0:x.contentWindow)==null||A.postMessage({type:"android_launch_status",message:$.message},"*")}};try{const u=await b("/api/health"),v=e("hdrVer");v&&(v.textContent=`v${u.version}`);const c=e("diagBadge");c&&(c.textContent=String(u.diagnostics_count||0));const f=e("btnLiveLog");f&&f.classList.toggle("is-active",!!u.live_log_open)}catch{}try{const u=await b("/api/settings"),v=((i=(s=u.settings)==null?void 0:s.hotkeys)==null?void 0:i.bindings)||{};Object.keys(v).forEach($=>{const S=e(`hk_${$}`);S&&v[$]&&(S.value=v[$])});const c=[(a=u.secrets)==null?void 0:a.has_vt_key,(n=u.secrets)==null?void 0:n.has_mb_key,(o=u.secrets)==null?void 0:o.has_itch_key].filter(Boolean).length,f=e("vaultPill");f&&(f.textContent=`${c} Anahtar`);const x=!!((m=(h=(r=u.settings)==null?void 0:r.ui_prefs)==null?void 0:h.controls)!=null&&m.chkCoverOverlay),A=e("chkCoverOverlay");A&&(A.checked=x)}catch{}window.setInterval(async()=>{var u,v;try{const c=await b("/api/hotkeys/events");for(const f of c.events)f.ts<=X||(X=f.ts,f.action==="fullscreen"?ne():f.action==="vpad"?(u=e("btnVpad"))==null||u.click():f.action==="freeze"?(j(!0),p("Global kısayol: Donduruldu","warn")):f.action==="unfreeze"?(j(!1),p("Global kısayol: Devam","ok")):f.action==="livelog"&&((v=e("btnLiveLog"))==null||v.classList.toggle("is-active",!!f.open)))}catch{}},700);const t=new URLSearchParams(location.search),l=t.get("url");if(l){const u=e("inpUrl");u&&(u.value=l),await U(t.get("autolaunch")==="1")}setTimeout(()=>{ie(!1)},500)}we();
