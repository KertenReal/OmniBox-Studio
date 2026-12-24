(function(){const l=document.createElement("link").relList;if(l&&l.supports&&l.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function s(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=s(a);fetch(a.href,n)}})();async function b(t,l={}){const s=await fetch(t,l),i=(s.headers.get("content-type")||"").toLowerCase();let a={};if(i.includes("application/json"))a=await s.json().catch(()=>({}));else{const n=await s.text().catch(()=>"");try{a=JSON.parse(n)}catch{a={detail:n}}}if(!s.ok)throw new Error(String(a.detail||`HTTP ${s.status}`));return a}function y(t){return String(t??"").replace(/[&<>"']/g,l=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[l]||l)}function E(t){return!t||t<=0?"":t>=1024**3?`${(t/1024**3).toFixed(2)} GB`:t>=1024**2?`${(t/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(t/1024))} KB`}let J={};async function X(){try{const t=await fetch("/static/icons/manifest.json");t.ok&&(J=await t.json())}catch{J={}}}function z(t,l=16){const s=t.toLowerCase().replace(/[^a-z0-9_-]/g,""),i=J[s]||`${s}.svg`;return`<span class="brand-ic" style="width:${l}px;height:${l}px;">
    <img src="/static/icons/${y(i)}" alt="" width="${l}" height="${l}"
      onerror="this.style.display='none';" />
  </span>`}function p(t,l=14){const s=l,i=`width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-ic"`,a=`width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" class="ui-ic"`;switch(t){case"pin":return`<svg ${i}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;case"globe":return`<svg ${i}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>`;case"folder":return`<svg ${i}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;case"file":return`<svg ${i}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;case"library":return`<svg ${i}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;case"activity":return`<svg ${i}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;case"shield":return`<svg ${i}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"settings":return`<svg ${i}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;case"tools":return`<svg ${i}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;case"terminal":return`<svg ${i}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;case"stethoscope":return`<svg ${i}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/></svg>`;case"open":return`<svg ${i}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;case"window":return`<svg ${i}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>`;case"display":return`<svg ${i}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;case"resize":return`<svg ${i}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;case"broom":return`<svg ${i}><path d="m18 15-6-6"/><path d="m14 19-3-3"/><path d="m9 22 12-12a3 3 0 0 0-4.24-4.24L4.76 17.76a3 3 0 0 0 4.24 4.24Z"/></svg>`;case"play":return`<svg ${a}><polygon points="5 3 19 12 5 21 5 3"/></svg>`;case"stop":return`<svg ${a}><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;case"freeze":return`<svg ${i}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>`;case"save":return`<svg ${i}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`;case"snapshots":return`<svg ${i}><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>`;case"vpad":return`<svg ${i}><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`;case"camera":return`<svg ${i}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;case"files":return`<svg ${i}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;case"fullscreen":return`<svg ${i}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;case"close":return`<svg ${i}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;case"trash":return`<svg ${i}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;case"restore":return`<svg ${i}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;case"download":return`<svg ${i}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;case"refresh":return`<svg ${i}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;case"key":return`<svg ${i}><path d="m21 2-2 2m-1.5 1.5L16 7l-2-2-1.5 1.5 2 2-7.5 7.5a4.95 4.95 0 0 1-7 0 4.95 4.95 0 0 1 0-7L7.5 4l2 2 1.5-1.5L9 2.5 10.5 1 12 2.5l1.5-1.5 2 2 1.5-1.5 2 2Z"/></svg>`;case"tesseract":return`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="ui-ic">
        <rect x="2" y="2" width="20" height="20" rx="3" stroke-opacity="0.85"/>
        <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke-opacity="0.6"/>
        <line x1="2" y1="2" x2="6.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="2" x2="17.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="22" x2="17.5" y2="17.5" stroke-opacity="0.8"/>
        <line x1="2" y1="22" x2="6.5" y2="17.5" stroke-opacity="0.8"/>
      </svg>`;default:return`<svg ${i}><circle cx="12" cy="12" r="10"/></svg>`}}function Z(){var h;const t=window.desktopAPI,l=document.getElementById("btnWinPin"),s=document.getElementById("btnWinMin"),i=document.getElementById("btnWinMax"),a=document.getElementById("btnWinClose"),n='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',o='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';if(t){document.body.classList.add("desktop-shell-mode"),l&&(l.onclick=async()=>{const m=await t.togglePin();l.classList.toggle("is-active",!!m)}),s&&(s.onclick=()=>{t.minimize()}),i&&(i.onclick=async()=>{const m=await t.toggleMaximize();i.innerHTML=m?o:n}),a&&(a.onclick=()=>{t.close()});return}const d=(h=window.pywebview)==null?void 0:h.api;d&&(document.body.classList.add("desktop-shell-mode"),l&&(l.onclick=async()=>{const m=await d.toggle_pin();l.classList.toggle("is-active",!!m)}),s&&(s.onclick=()=>{d.minimize()}),i&&(i.onclick=async()=>{const m=await d.toggle_maximize();i.innerHTML=m?o:n}),a&&(a.onclick=()=>{d.close()}))}const ye=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],he=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"WebAssembly / x86 VM",slug:"webassembly",desc:"v86 ISO/IMG & WASM-4"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Electron / ASAR",slug:"electron",desc:"Masaüstü Uygulama Çözücü"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"7-Zip & Evrensel Arşiv",slug:"7zip",desc:"7Z, RAR, ZIP, TAR, MSI, NSIS"},{name:"Itch.io",slug:"itchdotio",desc:"Doğrudan & API Entegrasyonu"},{name:"GitHub Releases",slug:"github",desc:"Sürüm & Repo Çözücü"},{name:"GitLab & Codeberg",slug:"gitlab",desc:"Release & Kaynak Arşivleri"},{name:"F-Droid",slug:"fdroid",desc:"Açık Kaynak Android Deposu"},{name:"Internet Archive",slug:"internetarchive",desc:"ROM, ISO, Yazılım Arşivi"},{name:"Hugging Face",slug:"huggingface",desc:"Spaces & Model/Kod Depoları"},{name:"SourceForge",slug:"sourceforge",desc:"Açık Kaynak İndirmeleri"},{name:"PyPI & npm",slug:"pypi",desc:"Python (.whl) & Node (.tgz)"},{name:"Scoop & WinGet",slug:"scoop",desc:"Taşınabilir Paket Manifestleri"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}],Q={itch:{slug:"itchdotio",label:"itch.io"},github:{slug:"github",label:"GitHub"},gitlab:{slug:"gitlab",label:"GitLab"},fdroid:{slug:"fdroid",label:"F-Droid"},archive:{slug:"internetarchive",label:"Archive.org"},huggingface:{slug:"huggingface",label:"Hugging Face"},scoop:{slug:"scoop",label:"Scoop"},winget:{slug:"windows",label:"WinGet"},pypi:{slug:"pypi",label:"PyPI"},npm:{slug:"npm",label:"npm"},sourceforge:{slug:"sourceforge",label:"SourceForge"},apkpure:{slug:"android",label:"APKPure"},apkmirror:{slug:"android",label:"APKMirror"},happymod:{slug:"android",label:"HappyMod"},uptodown:{slug:"android",label:"Uptodown"},apkvision:{slug:"android",label:"APKVision"},playstore:{slug:"android",label:"Google Play"},"apk-site":{slug:"android",label:"Android APK"},portableapps:{slug:"windows",label:"PortableApps"}};function be(t,l){const s=(t||"").toLowerCase();if(Q[s])return Q[s];const i=(l||"").toLowerCase();return i.includes("excalidraw.com")?{slug:"excalidraw",label:"Excalidraw"}:i.includes("photopea.com")?{slug:"photopea",label:"Photopea"}:i.includes("diagrams.net")?{slug:"diagramsdotnet",label:"Diagrams.net"}:i.includes("itch.io")?{slug:"itchdotio",label:"itch.io"}:i.includes("github.com")?{slug:"github",label:"GitHub"}:i.includes("gitlab.com")?{slug:"gitlab",label:"GitLab"}:i.includes("huggingface.co")||i.includes("hf.space")?{slug:"huggingface",label:"Hugging Face"}:i.includes("archive.org")?{slug:"internetarchive",label:"Archive.org"}:i.includes("f-droid.org")?{slug:"fdroid",label:"F-Droid"}:{slug:"html5",label:s||"Kaynak"}}function me(){return`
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
  `}let x=null,f=null,L=null,j=null,B=null,C=null,A=null,K=null,ee=0,U="";function W(t=58){return`<img src="/static/ob-loadani.svg" class="ob-loadani-img" style="width:${t}px;height:${t}px;" alt="" onerror="if(!this.dataset.f){this.dataset.f='1';this.src='/static/icons/ob-loadani.svg';}else{this.src='/static/logo.svg';}" />`}function ge(t,l=""){const s=t.extra_meta;if(t.kind==="local-android"&&(s!=null&&s.has_icon))return`<img class="stage-tab-thumb" src="/sandbox-assets/${y(t.session_id)}/__android_bundle/__app_icon.png" alt="" onerror="this.style.display='none';" />`;if(l)return`<img class="stage-tab-thumb" src="${y(l)}" alt="" onerror="this.style.display='none';" />`;const i=(t.runtime||"").toLowerCase(),a=i.includes("android")?"android":i.includes("wine")||i.includes("windows")?"windows":i.includes("linux")?"linux":i.includes("python")||i==="pyodide"?"python":i.includes("java")||i==="cheerpj"?"java":i==="jsdos"?"dosbox":i==="ruffle"?"ruffle":i==="lovejs"?"love2d":i==="nostalgist"||i==="emulatorjs"?"retroarch":"html5";return z(a,15)}function te(){if(e("omniTooltip"))return;const t=document.createElement("div");t.id="omniTooltip",t.className="omni-tooltip",document.body.appendChild(t);let l=null;const s=()=>{l=null,t.classList.remove("show")},i=(a,n)=>{const d=t.offsetWidth||160,h=t.offsetHeight||30,m=Math.min(window.innerWidth-d-12,Math.max(12,a+12)),r=n+18+h>window.innerHeight-12?Math.max(12,n-h-10):n+18;t.style.left=`${m}px`,t.style.top=`${r}px`};document.addEventListener("mouseover",a=>{var d;const n=(d=a.target)==null?void 0:d.closest("[data-tip], .nav-pill, .row-item strong, .upload-row span, #sessTitle");if(!n){s();return}let o=n.getAttribute("data-tip")||"";if(o||n.scrollWidth>n.clientWidth+2&&(o=(n.textContent||"").trim()),!o){s();return}l=n,t.textContent=o,t.classList.add("show"),i(a.clientX,a.clientY)}),document.addEventListener("mousemove",a=>{l&&i(a.clientX,a.clientY)}),document.addEventListener("mouseout",a=>{l&&!l.contains(a.relatedTarget)&&s()})}function e(t){return document.getElementById(t)}function v(t,l="info"){const s=e("toastStack");if(!s)return;const i=document.createElement("div");i.className=`toast ${l}`,i.textContent=t,s.appendChild(i),window.setTimeout(()=>{i.style.opacity="0",i.style.transition="opacity 0.2s",window.setTimeout(()=>i.remove(),220)},l==="err"?5e3:2800)}async function k(t,l,s){if(t!=null&&t.disabled)return;const i=t==null?void 0:t.querySelector(".btn-lbl"),a=i?i.innerHTML:t?t.innerHTML:"";if(t){t.disabled=!0;const n=`<span class="spin"></span> ${y(l)}`;i?i.innerHTML=n:t.innerHTML=n}try{await s()}catch(n){v(n.message||"İşlem başarısız.","err")}finally{t&&(t.disabled=!1,i?i.innerHTML=a:t.innerHTML=a)}}function ae(){const t=e("app");t&&(t.innerHTML=`
    <div class="header-wrap" id="headerWrap">
      <div class="win-top-resize-guard"></div>
      <div class="header-titlebar">
        <div class="titlebar-drag-area">
          <img class="brand-logo" src="/static/logo.svg" alt="OmniBox" />
          <div class="brand-title-row">
            <span class="brand-title">OmniBox Studio</span>
            <span class="pill ver" id="hdrVer">v1.3.0</span>
          </div>
        </div>
        <div class="win-ctrls">
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">${p("pin",12)}</button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="3" y1="8" x2="13" y2="8"/></svg></button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg></button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">${p("close",12)}</button>
        </div>
      </div>
      <div class="header-toolbar">
        <div class="quick-tools">
          <button class="btn btn-sm" id="btnLiveLog">${p("terminal")} <span>Log</span></button>
          <button class="btn btn-sm btn-ok" id="btnHdrUpdate" style="display:none;"></button>
          <button class="btn btn-sm" id="btnDiagQuick">${p("stethoscope")} <span>Rapor (<span id="diagBadge">0</span>)</span></button>
          
        </div>

        <nav class="nav-pills">
          <button class="nav-pill nav-pill-stage" id="navStagePill" data-tab="stage" style="display:none;"></button>
          <button class="nav-pill active" data-tab="url">${p("globe")} <span>Web &amp; URL</span></button>
          <button class="nav-pill" data-tab="local">${p("folder")} <span>Bilgisayardan Aç</span></button>
          <button class="nav-pill" data-tab="cache">${p("library")} <span>Kütüphane</span></button>
          <button class="nav-pill" data-tab="active">${p("activity")} <span>Çalışanlar</span></button>
          <button class="nav-pill" data-tab="security">${p("shield")} <span>Güvenlik &amp; VT</span></button>
          <button class="nav-pill" data-tab="settings">${p("settings")} <span>Ayarlar</span></button>
          <button class="nav-pill" data-tab="engines">${p("tools")} <span>Destek &amp; Motorlar</span></button>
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
                <span class="btn-lbl">${p("tesseract",15)} <span>Çözümle &amp; Başlat</span></span>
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
              <button class="btn btn-primary" id="btnOpenWinApp">${p("window")} <span>Uygulama Penceresinde Aç</span></button>
              <button class="btn btn-cyan" id="btnOpenIframeApp">${p("display")} <span>Gömülü Aç</span></button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">${p("play")} <span>İndir &amp; Başlat</span></button>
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
              <button class="btn" id="btnPickFile">${p("file")} <span>Dosya Seç</span></button>
              <button class="btn" id="btnPickFolder">${p("folder")} <span>Klasör Seç</span></button>
              <button class="btn btn-primary" id="btnOpenLocal">${p("play")} <span>Başlat</span></button>
            </div>
            <div class="dropzone" id="dropZone">
              ${me()}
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
                <button class="btn btn-sm" id="btnRefreshCache">${p("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">${p("trash")} <span>Temizle</span></button>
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
                <button class="btn btn-sm" id="btnRefreshActive">${p("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">${p("stop")} <span>Tümünü Durdur</span></button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Güvenlik Kalkanı &amp; API Kotası</span>
              <button class="btn btn-sm btn-cyan" id="btnCheckLimits">${p("shield")} <span>Kota Kontrolü</span></button>
            </div>
            <div id="secLimitsBox" class="alert info">Oturum açıkken üstteki Güvenlik düğmesinden SHA-256, PE, Windows Defender ve VirusTotal taraması başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Önizleme &amp; Kurulum Sihirbazı</span>
              <button class="btn btn-sm btn-cyan" id="btnOpenWizard">${p("tools")} <span>Bileşen &amp; Kurulum Sihirbazı</span></button>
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
              <button class="btn btn-primary" id="btnSaveKeys">${p("save")} <span>Kaydet</span></button>
              <button class="btn btn-danger" id="btnClearKeys">${p("trash")} <span>Temizle</span></button>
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
            <button class="btn btn-cyan" id="btnSaveHotkeys" style="align-self:flex-start;">${p("key")} <span>Uygula</span></button>
          </div>
          <div class="card" id="githubUpdaterCard">
            <div class="card-h">
              <span>${p("download")} GitHub Güncelleme &amp; Değişiklik Logları</span>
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
              <button class="btn" id="btnUpdSave">${p("save")} <span>Kaydet</span></button>
              <button class="btn btn-cyan" id="btnUpdCheck">${p("refresh")} <span>Güncellemeleri Kontrol Et</span></button>
              <button class="btn btn-primary" id="btnUpdApply" style="display:none;">${p("download")} <span>Güncelle</span></button>
              <button class="btn btn-warn" id="btnUpdRollback" style="display:none;">${p("restore")} <span>Yedekten Geri Al</span></button>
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
                <button class="btn btn-sm" id="btnDiagRefresh">${p("refresh")} <span>Yenile</span></button>
                <a class="btn btn-sm btn-cyan" href="/api/diagnostics/download?fmt=md">${p("download")} <span>.MD İndir</span></a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">${p("trash")} <span>Temizle</span></button>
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
          <button class="btn btn-sm btn-cyan" id="btnSecModal">${p("shield")} <span>Güvenlik</span></button>
          <button class="btn btn-sm" id="btnFreeze">${p("freeze")} <span>Dondur</span></button>
          <button class="btn btn-sm" id="btnQuickSnap">${p("save")} <span>Kaydet</span></button>
          <button class="btn btn-sm" id="btnSnapsModal">${p("snapshots")} <span>Kayıtlar (<span id="snapCnt">0</span>)</span></button>
          <button class="btn btn-sm" id="btnVpad">${p("vpad")} <span>Kol</span></button>
          <button class="btn btn-sm" id="btnShot">${p("camera")} <span>Görüntü</span></button>
          <button class="btn btn-sm" id="btnFilesModal">${p("files")} <span>Dosyalar</span></button>
          <button class="btn btn-sm" id="btnFull">${p("fullscreen")} <span>Tam Ekran</span></button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">${p("close")} <span>Kapat</span></button>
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
              <button class="btn btn-primary" id="btnRunLocal">${p("play")} <span>Başlat</span></button>
              <button class="btn btn-danger" id="btnStopLocal">${p("stop")} <span>Durdur</span></button>
              <button class="btn" id="btnFocusLocal">${p("open")} <span>Öne Al</span></button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">${p("library")} <span>Kurulumu Aç (7z)</span></button>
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
        <div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">${p("close")}</button></div>
        <div class="modal-b" id="modalBody"></div>
      </div>
    </div>

    <div class="toast-stack" id="toastStack"></div>
  `)}function P(t){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===t)});const l=e("mainArea"),s=e("workspace");if(t==="stage"){if(!f){P("url");return}l.style.display="none",s.classList.add("open");return}s.classList.remove("open"),l.style.display="block",document.querySelectorAll(".tab-sec").forEach(i=>{const a=i.id===`sec-${t}`;i.style.display=a?"flex":"none",i.style.flexDirection="column",i.style.gap="14px"}),t==="cache"&&F(),t==="active"&&N(),t==="security"&&xe(),t==="engines"&&q()}function ne(){const t=e("presetChips");t&&(t.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+ye.map(s=>`
      <button class="chip" data-preset="${y(s.url)}" data-action="${y(s.action||"")}">
        ${z(s.slug,15)}<span>${y(s.label)}</span>
      </button>`).join(""),t.querySelectorAll(".chip").forEach(s=>{s.onclick=()=>{if(s.dataset.action==="local"){P("local"),v("Bilgisayardan Aç sekmesine geçildi.","info");return}const i=e("inpUrl");i&&s.dataset.preset&&(i.value=s.dataset.preset,G(!1))}}));const l=e("engineGrid");l&&(l.innerHTML=he.map((s,i)=>`
      <div class="row-item" style="--i:${i}">
        <div style="display:flex;align-items:center;gap:10px;">
          ${z(s.slug,22)}
          <div><div style="font-weight:700;">${y(s.name)}</div><div class="muted">${y(s.desc)}</div></div>
        </div>
      </div>`).join(""))}async function G(t=!1){var n;const l=((n=e("inpUrl"))==null?void 0:n.value.trim())||"";if(!l){v("Lütfen bir URL veya kısayol girin.","warn");return}const s=e("btnInspect"),i=e("inspectAlert"),a=e("inspectLoaderCard");i&&(i.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),a&&(e("insLoadUrl").textContent=l,a.style.display="flex"),await k(s,"Çözümleniyor...",async()=>{var o,d,h;try{const m=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((d=e("itchApiKeyInputSettings"))==null?void 0:d.value.trim())||"";x=await b("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:l,api_key:m})}),a&&(a.style.display="none"),oe(x),v(`Çözümlendi: ${x.title}`,"ok"),t&&(x.source_kind==="webapp"?await Y(x.allows_iframe?"iframe":"window"):(h=x.uploads)!=null&&h.length&&await re())}catch(m){throw a&&(a.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),i&&(i.innerHTML=`<div class="alert err">${y(m.message)}</div>`),m}})}function oe(t){var u;e("inspectCard").style.display="flex";const l=e("insHeroArea"),s=be(t.source_kind,t.canonical_url||t.url),i=((u=e("chkCoverOverlay"))==null?void 0:u.checked)??!1,a=`
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${y(t.title||t.canonical_url)}</div>
        ${t.author?`<div class="muted" style="margin-top:2px;">${y(t.author)}</div>`:""}
      </div>
      <span class="pill cyan" title="${y(s.label)}">
        ${z(s.slug,15)}
        <span>${y(s.label)}</span>
      </span>
    </div>`;t.cover_url?l.innerHTML=`
      <div class="inspect-hero ${i?"glass-overlay":""}" style="display:flex;flex-direction:column;gap:${i?"0":"12px"};${i?"":"border:0;background:transparent;"}">
        <img class="hero-img" src="${y(t.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${a}
      </div>`:l.innerHTML=a,e("insNotice").innerHTML=t.notice?`<div class="alert ${t.requires_manual_upload?"warn":"info"}">${y(t.notice)}</div>`:"";const n=t.source_kind==="webapp",o=e("insWebappBtns"),d=e("insUploadsList"),h=e("insLaunchBar");if(n){o.style.display="flex",e("btnOpenIframeApp").style.display=t.allows_iframe?"inline-flex":"none",d.innerHTML="",h.style.display="none";return}o.style.display="none";const m=t.uploads||[];if(!m.length){d.innerHTML="",h.style.display="none";return}const r=t.recommended_upload_id||m[0].id;d.innerHTML=m.map((c,g)=>{const w=c.id===r,_=(c.platforms||[]).map($=>z($==="osx"?"apple":$==="html"?"html5":$,14)).join("");return`
      <label class="upload-row ${w?"selected":""}" style="--i:${g}">
        <input type="radio" name="radUp" value="${y(c.id)}" ${w?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${y(c.display_name||c.filename)}</span>
            ${c.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${_}
          </div>
          <div class="muted">${y(c.compat_reason||"")} ${c.size_text?"• "+y(c.size_text):""}</div>
        </div>
      </label>`}).join(""),d.querySelectorAll(".upload-row").forEach(c=>{c.onclick=()=>{d.querySelectorAll(".upload-row").forEach(g=>g.classList.remove("selected")),c.classList.add("selected")}}),h.style.display="flex"}function se(t){const s=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(t));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([a,n])=>{const o=e(a);o&&(o.classList.remove("active","done"),t==="cache_hit"?o.classList.add(n>=4?"active":"done"):s>n?o.classList.add("done"):(s===n||n===2&&s===3)&&o.classList.add("active"))})}async function Y(t){if(!x)return;U=x.cover_url||"";const l=await b("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:x.canonical_url||x.url,title:x.title,mode:t})});T(l),v(t==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function re(){var n,o,d,h,m,r;if(!((n=x==null?void 0:x.uploads)!=null&&n.length))return;U=x.cover_url||"";const t=document.querySelector('input[name="radUp"]:checked'),l=x.uploads.find(u=>u.id===(t==null?void 0:t.value))||x.uploads[0],s=e("jobCard");s.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",se("resolving");const i=((o=e("itchApiKeyInput"))==null?void 0:o.value.trim())||((d=e("itchApiKeyInputSettings"))==null?void 0:d.value.trim())||"",{job_id:a}=await b("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:x.url,upload_id:l.id,api_key:i,direct_url:l.direct_url||"",filename:l.filename||"",runtime_override:((h=e("selRuntimeOverride"))==null?void 0:h.value)||"auto",resolution:((m=e("selResolution"))==null?void 0:m.value)||"1280x720",title:x.title||l.filename,bypass_cache:((r=e("chkBypassCache"))==null?void 0:r.checked)||!1})});v("İndirme ve hazırlık başlatıldı...","info"),L&&L.close(),L=new EventSource(`/api/jobs/${a}/events`),L.onmessage=u=>{const c=JSON.parse(u.data);se(c.stage),e("jobMsg").textContent=c.message||"",e("jobPct").textContent=`${Math.round(c.percent||0)}%`,e("jobFill").style.width=`${c.percent||0}%`;const g=[];if(c.speed_mbps&&g.push(`${c.speed_mbps} MB/s`),c.eta_sec!=null&&g.push(`Kalan: ${c.eta_sec}s`),c.downloaded_bytes&&g.push(`${E(c.downloaded_bytes)}${c.total_bytes?" / "+E(c.total_bytes):""}`),e("jobMeta").textContent=g.join("   •   "),c.stage==="done"&&c.session)L==null||L.close(),s.style.display="none",T(c.session),v("Oturum hazır!","ok");else if(c.stage==="error"){L==null||L.close();const w=c.error||c.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${y(w)}</div>`,v(w,"err")}}}function de(){if(j&&(clearInterval(j),j=null),K&&(clearInterval(K),K=null),B){try{B.close()}catch{}B=null}if(C){try{C.close()}catch{}C=null}if(A){try{A.close()}catch{}A=null}}function T(t){de(),f=t;const l=e("navStagePill");l.style.display="inline-flex";const s=x&&x.cover_url&&(x.title===t.title||t.kind==="local-webapp")?x.cover_url:U;U="";const i=t.title.length>20?t.title.slice(0,20)+"…":t.title;l.setAttribute("data-tip",t.title),l.innerHTML=`${ge(t,s)} <span>${y(i)}</span>`,P("stage"),e("sessTitle").textContent=t.title,e("sessTitle").setAttribute("data-tip",t.title),e("sessRtPill").textContent=t.runtime,e("sessEngPill").textContent=t.engine||t.kind,e("snapCnt").textContent=String(t.snapshot_count||0),H(!!t.is_frozen);const a=e("playerIframe"),n=e("localStage"),o=e("rtBar");o.style.display="none",o.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(t.kind)?(a.style.display="none",a.src="about:blank",n.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=t.is_installer&&t.has_7z?"inline-flex":"none",ke()):(n.style.display="none",a.style.display="block",t.kind==="container"?(o.style.display="flex",o.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">Sesi Aç</button>',e("btnAudioWs").onclick=()=>we(t)):t.runtime==="web-html"&&t.coop_url&&t.coop_url!==t.embed_url&&(o.style.display="flex",o.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${t.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=h=>{a.src=h.target.checked?t.coop_url||"":t.embed_url||""}),a.src=t.kind==="container"?t.vnc_url||"":t.embed_url||""),K=window.setInterval(()=>{f&&fetch(`/api/session/${f.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function ce(){if(!document.body.classList.contains("is-stage-fullscreen"))return;document.body.classList.remove("is-stage-fullscreen");const t=e("btnFull");t&&(t.innerHTML=`${p("fullscreen")} <span>Tam Ekran</span>`,t.classList.remove("is-active"))}function pe(){const t=!document.body.classList.contains("is-stage-fullscreen");document.body.classList.toggle("is-stage-fullscreen",t);const l=e("btnFull");l&&(l.innerHTML=t?`${p("fullscreen")} <span>Normal</span>`:`${p("fullscreen")} <span>Tam Ekran</span>`,l.classList.toggle("is-active",t))}function fe(){ce(),de();const t=f==null?void 0:f.session_id;f=null,e("workspace").classList.remove("open"),e("navStagePill").style.display="none",P("url"),t&&fetch(`/api/session/${t}`,{method:"DELETE"}).catch(()=>{}),v("Oturum kapatıldı.","info")}function H(t){f&&(f.is_frozen=t),e("sessFrozenPill").style.display=t?"inline-flex":"none";const l=e("btnFreeze");l&&!l.disabled&&(l.innerHTML=t?`${p("play")} <span>Devam Et</span>`:`${p("freeze")} <span>Dondur</span>`,l.classList.toggle("btn-warn",t))}function ke(){if(!f)return;const t=f.session_id;j=window.setInterval(async()=>{var n,o;if(f)try{const d=await b(`/api/session/${t}/stats`);if(e("stStatus").textContent=d.running?d.frozen?"Donduruldu":"Çalışıyor":d.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${d.cpu_percent??0}%`,e("stMem").textContent=`${d.memory_mb??0} MB`,e("stPid").textContent=(n=d.pids)!=null&&n.length?`${d.pids[0]}`:"—",e("stUp").textContent=`${d.uptime_sec??0}s`,H(!!d.frozen),d.log_tail){const r=e("localLogPre");r.textContent!==d.log_tail&&(r.textContent=d.log_tail,r.scrollTop=r.scrollHeight)}const h=e("localLoopBox");(o=d.detected_urls)!=null&&o.length&&(h.style.display="block",h.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu Algılandı: <code>${y(d.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">${p("window")} <span>Önizle</span></button>
        </div>`,e("btnLoopOpen").onclick=()=>{b("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:d.detected_urls[0]})})});const m=e("localCrashBox");if(d.crashed){m.style.display="block",m.innerHTML=`<div class="alert err">
          <strong>Çökme Kodu: ${y(d.crash_code)}</strong> — ${y(d.crash_diagnosis||"")}
          ${d.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>':""}
        </div>`;const r=e("btnCompatRun");r&&(r.onclick=()=>{e("chkIsolateAppData").checked=!1,ue()})}}catch{}},1200);const l=e("localCanvas"),s=e("localHint"),i=location.protocol==="https:"?"wss:":"ws:";B=new WebSocket(`${i}//${location.host}/ws/window-stream/${t}`),B.binaryType="arraybuffer";let a=!1;l.onclick=n=>{const o=l.getBoundingClientRect();!o.width||!o.height||fetch(`/api/session/${t}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(n.clientX-o.left)/o.width,rel_y:(n.clientY-o.top)/o.height})}).catch(()=>{})},B.onmessage=async n=>{var o;if(!(a||!(n.data instanceof ArrayBuffer))){a=!0;try{const d=new DecompressionStream("deflate"),h=await new Response(new Blob([n.data]).stream().pipeThrough(d)).blob(),m=await createImageBitmap(new Blob([h],{type:"image/bmp"}));(l.width!==m.width||l.height!==m.height)&&(l.width=m.width,l.height=m.height),(o=l.getContext("2d"))==null||o.drawImage(m,0,0),m.close(),l.style.display="block",s.style.display="none"}catch{}finally{a=!1}}}}function we(t){const l=e("btnAudioWs");if(C){try{C.close()}catch{}C=null,l&&(l.textContent="Sesi Aç"),v("Ses kapatıldı.","info");return}A=new AudioContext({sampleRate:44100});let s=A.currentTime+.05;const i=location.protocol==="https:"?"wss:":"ws:";C=new WebSocket(`${i}//${location.host}${t.audio_ws_path}`),C.binaryType="arraybuffer",C.onmessage=a=>{if(!A||!(a.data instanceof ArrayBuffer))return;const n=new Int16Array(a.data),o=Math.floor(n.length/2);if(!o)return;const d=A.createBuffer(2,o,44100),h=d.getChannelData(0),m=d.getChannelData(1);for(let u=0;u<o;u++)h[u]=n[u*2]/32768,m[u]=n[u*2+1]/32768;const r=A.createBufferSource();r.buffer=d,r.connect(A.destination),s<A.currentTime&&(s=A.currentTime+.02),r.start(s),s+=d.duration},l&&(l.textContent="Sesi Kapat"),v("Ses akışı açıldı.","ok")}async function ue(){var l,s,i;if(!f)return;const t=await b(`/api/session/${f.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((l=e("inpExtraArgs"))==null?void 0:l.value)||"",isolate_appdata:((s=e("chkIsolateAppData"))==null?void 0:s.checked)??!0,hang_guard:((i=e("chkHangGuard"))==null?void 0:i.checked)??!0})});v(`Uygulama başlatıldı (PID: ${t.pid}).`,"ok")}function R(t,l){e("modalTitle").textContent=t,e("modalBody").innerHTML=l,e("modalGeneric").classList.add("open")}async function F(){const t=await b("/api/cache");e("cacheTotal").textContent=`(${t.items.length} • ${E(t.total_bytes)||"0 KB"})`;const l=e("cacheList");l.innerHTML=t.items.length?t.items.map(s=>`
    <div class="row-item">
      <div><strong>${y(s.title)}</strong><div class="muted">${y(s.engine||s.runtime)} • ${E(s.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${y(s.cache_key)}">${p("play")} <span>Aç</span></button>
        <button class="btn btn-sm btn-danger" data-del="${y(s.cache_key)}">${p("trash")}</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',l.querySelectorAll("[data-launch]").forEach(s=>{s.onclick=()=>void k(s,"Açılıyor...",async()=>{const i=await b(`/api/cache/launch/${encodeURIComponent(s.dataset.launch)}`,{method:"POST"});T(i),v("Önbellekten açıldı!","ok")})}),l.querySelectorAll("[data-del]").forEach(s=>{s.onclick=()=>void k(s,"...",async()=>{await b(`/api/cache/${encodeURIComponent(s.dataset.del)}`,{method:"DELETE"}),v("Önbellek kaydı silindi.","info"),await F()})})}async function N(){const t=await b("/api/sessions/active"),l=e("activeList");l.innerHTML=t.sessions.length?t.sessions.map(s=>`
    <div class="row-item">
      <div><strong>${y(s.title)}</strong> <span class="pill ${s.running?"ok":""}">${s.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${y(s.runtime)} • CPU ${s.cpu_percent}% • ${s.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${y(s.session_id)}">${p("close")}</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',l.querySelectorAll("[data-kill]").forEach(s=>{s.onclick=()=>void k(s,"...",async()=>{await b(`/api/session/${encodeURIComponent(s.dataset.kill)}`,{method:"DELETE"}),v("Oturum sonlandırıldı.","info"),await N()})})}async function xe(){const t=await b("/api/security/history");e("secHistList").innerHTML=t.items.slice(0,15).map(l=>`
    <div class="row-item">
      <div><strong>${y(l.filename)}</strong> <span class="pill ${l.verdict==="threat"?"err":l.verdict==="caution"?"warn":"ok"}">${y(l.verdict.toUpperCase())}</span>
        <div class="muted mono">${y(l.sha256.slice(0,24))}...</div></div>
      ${l.gui_url?`<a class="btn btn-sm btn-cyan" href="${y(l.gui_url)}" target="_blank">${p("open")} <span>VT</span></a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function q(){const[t,l]=await Promise.all([b("/api/diagnostics/report"),b("/api/system/capabilities")]);e("diagBadge").textContent=String(t.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${l.adb?"Var":"Yok"} • Emulator: ${l.emulator?"Var":"Yok"} • Sistem İmajı: ${(l.system_images||[]).length} • Docker: ${l.docker_available?"Aktif":"Yok"}</div>
    ${t.gaps.map(s=>`<div class="alert warn"><strong>${y(s.area)}</strong>: ${y(s.impact)}</div>`).join("")}
    ${t.events.slice(0,10).map(s=>`<div class="row-item"><span>[${y(s.severity)}] ${y(s.title)}</span><span class="pill">${s.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}async function ve(t=!1){const l=localStorage.getItem("omnibox_wizard_seen");if(!t&&l==="true")return;const s=await b("/api/installer/status").catch(()=>({}));R("OmniBox Studio — Ön Kurulum & Bileşen Sihirbazı",`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="muted">
        OmniBox Studio'nun tüm oyun ve uygulamaları tam hızda ve donanım hızlandırmalı açabilmesi için aşağıdaki motorları seçip otomatik kurabilirsiniz. Yönetici izni gerekirse Windows onay penceresi çıkar.
      </div>

      <div class="preset-grid">
        <label class="preset-card ${s.android?"":"selected"}">
          <input type="checkbox" name="setupComp" value="android" ${s.android?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${z("android",15)} Android VM &amp; Emulator ${s.android?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Gerçek Android 13 QEMU çekirdeği, Google imajı ve ADB araçları. (APK/XAPK desteği)</div>
          </div>
        </label>

        <label class="preset-card ${s.aehd?"":"selected"}">
          <input type="checkbox" name="setupComp" value="aehd" ${s.aehd?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${p("activity")} AEHD Hızlandırıcı Sürücü <span class="admin-badge">UAC İzni</span> ${s.aehd?'<span class="pill ok">Aktif</span>':""}</div>
            <div class="preset-desc">Intel &amp; AMD işlemcilerde emülatörü donanım hızında 60 FPS çalıştıran çekirdek sürücüsü.</div>
          </div>
        </label>

        <label class="preset-card ${s.sevenzip?"":"selected"}">
          <input type="checkbox" name="setupComp" value="sevenzip" ${s.sevenzip?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${p("library")} 7-Zip &amp; Evrensel Arşivleyici ${s.sevenzip?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Tüm RAR, 7Z, TAR ve Inno/NSIS kurulum paketlerini saniyeler içinde açar.</div>
          </div>
        </label>

        <label class="preset-card ${s.java?"":"selected"}">
          <input type="checkbox" name="setupComp" value="java" ${s.java?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${z("java",15)} Java JRE (Temurin 17) <span class="admin-badge">Winget</span> ${s.java?'<span class="pill ok">Kurulu</span>':""}</div>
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
          <button class="btn btn-primary" id="btnStartWizardSetup">${p("play")} Seçilenleri Otomatik Kur</button>
        </div>
      </div>
    </div>
  `);const i=e("btnSkipWizard");i&&(i.onclick=()=>{var o;const n=e("chkDontShowWizard");n!=null&&n.checked&&localStorage.setItem("omnibox_wizard_seen","true"),(o=e("modalGeneric"))==null||o.classList.remove("open")});const a=e("btnStartWizardSetup");a&&(a.onclick=async()=>{const n=Array.from(document.querySelectorAll('input[name="setupComp"]:checked')).map(u=>u.value);if(!n.length){v("Lütfen kurulacak en az bir bileşen seçin.","warn");return}const o=e("chkDontShowWizard");o!=null&&o.checked&&localStorage.setItem("omnibox_wizard_seen","true");const d=e("wizProgBox"),h=e("wizMsg"),m=e("wizPct"),r=e("wizFill");a.disabled=!0,d.style.display="flex",h.textContent="Kurulum başlatılıyor...";try{const u=await b("/api/installer/install",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({components:n})}),c=new EventSource(`/api/jobs/${u.job_id}/events`);c.onmessage=g=>{const w=JSON.parse(g.data);h.textContent=w.message||"",m.textContent=`${Math.round(w.percent||0)}%`,r.style.width=`${w.percent||0}%`,w.stage==="done"?(c.close(),v("Tüm bileşenler başarıyla kuruldu!","ok"),setTimeout(()=>{var _;(_=e("modalGeneric"))==null||_.classList.remove("open")},1200)):w.stage==="error"&&(c.close(),a.disabled=!1,v(w.error||"Kurulum hatası.","err"))},c.onerror=()=>{c.close(),a.disabled=!1}}catch(u){a.disabled=!1,v(u.message,"err")}})}function ie(){document.querySelectorAll(".nav-pill").forEach(a=>{a.onclick=()=>P(a.dataset.tab||"url")});const t=e("btnOpenWizard");t&&(t.onclick=()=>void ve(!0));const l=e("chkCoverOverlay");l&&(l.onchange=a=>{const n=a.target.checked;fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ui_prefs:{controls:{chkCoverOverlay:n}}})}).catch(()=>{}),x&&oe(x),v(n?"Önizleme görsel üstü cam adacığa alındı.":"Önizleme görsel altına alındı.","info")}),e("btnInspect").onclick=()=>void G(!1),e("inpUrl").onkeydown=a=>{a.key==="Enter"&&G(!1)},e("btnOpenWinApp").onclick=()=>void k(e("btnOpenWinApp"),"Açılıyor...",()=>Y("window")),e("btnOpenIframeApp").onclick=()=>void k(e("btnOpenIframeApp"),"Açılıyor...",()=>Y("iframe")),e("btnLaunchUrl").onclick=()=>void k(e("btnLaunchUrl"),"Başlatılıyor...",()=>re()),e("btnLiveLog").onclick=()=>void k(e("btnLiveLog"),"Log...",async()=>{const a=await b("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",a.open),v(a.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{P("engines"),v("Tanılama ve motor listesi açıldı.","info")},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void k(e("btnPickFile"),"Bekleniyor...",async()=>{const a=await b("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});a.path&&(e("inpLocalPath").value=a.path,v("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void k(e("btnPickFolder"),"Bekleniyor...",async()=>{const a=await b("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});a.path&&(e("inpLocalPath").value=a.path,v("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void k(e("btnOpenLocal"),"Açılıyor...",async()=>{const a=e("inpLocalPath").value.trim();if(!a){v("Önce dosya veya klasör seçin.","warn");return}const n=await b("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});T(n),v(`Açıldı: ${n.title}`,"ok")});const s=e("dropZone"),i=async a=>{v(`Yükleniyor: ${a.name}...`,"info");const n=new FormData;n.append("file",a),n.append("runtime_override",e("selRuntimeOverride").value),n.append("resolution",e("selResolution").value);const o=await b("/api/upload",{method:"POST",body:n});T(o),v(`Hazır: ${o.title}`,"ok")};s.onclick=()=>e("fileUpIn").click(),e("fileUpIn").onchange=a=>{var o;const n=(o=a.target.files)==null?void 0:o[0];n&&i(n).catch(d=>v(d.message,"err"))},e("folderUpIn").onchange=async a=>{const n=a.target.files;n!=null&&n.length&&await k(e("btnUploadFolder"),"Yükleniyor...",async()=>{const o=new FormData;for(const h of Array.from(n))o.append("files",h),o.append("rel_paths",h.webkitRelativePath||h.name);o.append("runtime_override",e("selRuntimeOverride").value),o.append("resolution",e("selResolution").value);const d=await b("/api/upload-multi",{method:"POST",body:o});T(d),v("Klasör yüklendi ve açıldı.","ok")})},s.ondragover=a=>{a.preventDefault(),s.classList.add("dragover")},s.ondragleave=()=>s.classList.remove("dragover"),s.ondrop=async a=>{var n,o,d,h,m;a.preventDefault(),s.classList.remove("dragover");try{const r=(n=a.dataTransfer)==null?void 0:n.items,u=r==null?void 0:r[0],c=(o=u==null?void 0:u.webkitGetAsEntry)==null?void 0:o.call(u);if(c!=null&&c.isDirectory&&r){v("Klasör yükleniyor...","info");const w=[],_=async(S,O="")=>{if(S.isFile&&S.file){const M=await new Promise(D=>S.file(D));w.push({file:M,rel:O+M.name})}else if(S.isDirectory&&S.createReader){const M=S.createReader();for(;;){const D=await new Promise(V=>M.readEntries(V));if(!D.length)break;for(const V of D)await _(V,`${O}${S.name}/`)}}};for(let S=0;S<r.length;S++){const O=r[S],M=(d=O.webkitGetAsEntry)==null?void 0:d.call(O);M&&await _(M)}const $=new FormData;w.forEach(S=>{$.append("files",S.file),$.append("rel_paths",S.rel)}),$.append("runtime_override",e("selRuntimeOverride").value),$.append("resolution",e("selResolution").value),T(await b("/api/upload-multi",{method:"POST",body:$})),v("Klasör hazır!","ok");return}const g=(m=(h=a.dataTransfer)==null?void 0:h.files)==null?void 0:m[0];g&&await i(g)}catch(r){v(r.message,"err")}},e("btnRefreshCache").onclick=()=>void k(e("btnRefreshCache"),"...",async()=>{await F(),v("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void k(e("btnClearCache"),"Siliniyor...",async()=>{const a=await b("/api/cache",{method:"DELETE"});await F(),v(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void k(e("btnRefreshActive"),"...",async()=>{await N(),v("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void k(e("btnStopAll"),"Durduruluyor...",async()=>{const a=await b("/api/sessions/stop-all",{method:"POST"});await N(),v(`${a.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void k(e("btnCheckLimits"),"Kontrol...",async()=>{var o,d;const n=`VirusTotal Dakikalık: ${((d=(o=(await b("/api/security/limits")).limits)==null?void 0:o.virustotal)==null?void 0:d.local_minute_used)??0}/4`;e("secLimitsBox").textContent=n,v(n,"info")}),e("btnSaveKeys").onclick=()=>void k(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const a=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,n=await b("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:a})});e("vaultPill").textContent=`${[n.has_vt_key,n.has_mb_key,n.has_itch_key].filter(Boolean).length} Anahtar`,v("API anahtarları kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void k(e("btnClearKeys"),"Siliniyor...",async()=>{await b("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",v("Anahtarlar temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void k(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const a=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],n={};a.forEach(d=>{var h;n[d]=((h=e(`hk_${d}`))==null?void 0:h.value.trim())||""});const o=await b("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:n})});v(`Global kısayollar aktif (${o.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void k(e("btnDiagRefresh"),"...",async()=>{await q(),v("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void k(e("btnDiagClear"),"...",async()=>{await b("/api/diagnostics",{method:"DELETE"}),await q(),v("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void k(e("btnRunLocal"),"Başlatılıyor...",ue),e("btnStopLocal").onclick=()=>void k(e("btnStopLocal"),"Durduruluyor...",async()=>{f&&(await b(`/api/session/${f.session_id}/stop-local`,{method:"POST"}),v("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void k(e("btnFocusLocal"),"...",async()=>{if(!f)return;const a=await b(`/api/session/${f.session_id}/focus`,{method:"POST"});v(a.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",a.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void k(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{f&&(T(await b(`/api/session/${f.session_id}/unpack-installer`,{method:"POST"})),v("Kurulum paketi çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>fe(),e("btnFull").onclick=()=>pe(),window.addEventListener("keydown",a=>{a.key==="Escape"&&document.body.classList.contains("is-stage-fullscreen")&&ce()}),e("btnVpad").onclick=()=>{const a=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",a),v(a?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var a;f&&(f.kind==="browser"?(a=e("playerIframe").contentWindow)==null||a.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${f.session_id}/screenshot`,"_blank"),v("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void k(e("btnFreeze"),"İşleniyor...",async()=>{var o,d;if(!f)return;const a=f.session_id,n=e("playerIframe");f.is_frozen?(await b(`/api/session/${a}/unfreeze`,{method:"POST"}),H(!1),(o=n.contentWindow)==null||o.postMessage({type:"unfreeze"},"*"),v("Uygulama devam ettirildi.","ok")):(await b(`/api/session/${a}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),H(!0),(d=n.contentWindow)==null||d.postMessage({type:"freeze"},"*"),v("Uygulama donduruldu.","warn"))}),e("btnQuickSnap").onclick=()=>void k(e("btnQuickSnap"),"Kaydediliyor...",async()=>{f&&(await b(`/api/session/${f.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),f.snapshot_count=(f.snapshot_count||0)+1,e("snapCnt").textContent=String(f.snapshot_count),v("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void k(e("btnSnapsModal"),"...",async()=>{if(!f)return;const a=await b(`/api/session/${f.session_id}/snapshots`);R("Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${f.session_id}/export-saves">${p("download")} <span>.ZIP İndir</span></a>
      </div>
      ${a.snapshots.map(n=>`
        <div class="row-item">
          <div><strong>${y(n.label)}</strong><div class="muted">${new Date(n.created_at*1e3).toLocaleString()} • ${E(n.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${y(n.snapshot_id)}">${p("restore")} <span>Geri Yükle</span></button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(n=>{n.onclick=()=>void k(n,"Yükleniyor...",async()=>{var d;(await b(`/api/session/${f.session_id}/snapshots/${encodeURIComponent(n.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((d=e("playerIframe").contentWindow)==null||d.postMessage({type:"restore_emu_state",snapshot_id:n.dataset.res},"*")),e("modalGeneric").classList.remove("open"),v("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void k(e("btnFilesModal"),"...",async()=>{if(!f)return;const a=await b(`/api/session/${f.session_id}/files`);R("Dosyalar & Giriş Noktası",`
      ${(f.candidates||[]).map(n=>`
        <div class="row-item"><code>${y(n.path)}</code><button class="btn btn-sm btn-primary" data-ent="${y(n.path)}">${p("play")} <span>Başlat</span></button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${a.files.map(n=>`<div class="row-item"><span class="mono">${y(n.path)}</span><span class="muted">${E(n.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(n=>{n.onclick=()=>void k(n,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),T(await b(`/api/session/${f.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:n.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),v(`Giriş noktası değiştirildi: ${n.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void k(e("btnSecModal"),"Taranıyor...",async()=>{if(!f)return;R("Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${W(56)}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Defender &amp; VT Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const a=await b("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:f.session_id,use_defender:!0})});f.security_report=a;const n=a.verdict==="threat"?"err":a.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${n}"><strong>${y(a.verdict.toUpperCase())}</strong> • ${y(a.filename)}<div class="mono">${y(a.sha256)}</div></div>
      ${(a.reasons||[]).map(o=>`<div class="row-item">${y(o)}</div>`).join("")}
      ${a.gui_url?`<a class="btn btn-cyan" href="${y(a.gui_url)}" target="_blank">${p("open")} <span>VirusTotal Sayfası</span></a>`:""}
    `,v(`Tarama: ${a.verdict.toUpperCase()}`,n==="err"?"err":n==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(a=>{const n=a.dataset.key||"",o=d=>{var h;f&&(f.kind==="browser"?(h=e("playerIframe").contentWindow)==null||h.postMessage({type:"retro_key",key:n,down:d},"*"):fetch(`/api/session/${f.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:n,down:d})}).catch(()=>{}))};a.addEventListener("pointerdown",d=>{d.preventDefault(),o(!0)}),a.addEventListener("pointerup",d=>{d.preventDefault(),o(!1)}),a.addEventListener("pointercancel",()=>o(!1))})}function I(t){const l=e("updRepo"),s=e("updChannel"),i=e("updBranch"),a=e("updAutoCheck"),n=e("updToken"),o=e("updStatePill"),d=e("btnUpdApply"),h=e("btnUpdRollback"),m=e("btnHdrUpdate"),r=e("updInfoBox"),u=e("updLogBox");if(l&&t.repo&&!l.matches(":focus")&&(l.value=t.repo),s&&(t.channel==="releases"||t.channel==="branch")&&(s.value=t.channel),i&&t.branch&&!i.matches(":focus")&&(i.value=t.branch),a&&(a.checked=t.auto_check!==!1),n&&t.has_token&&(n.placeholder=`Kayıtlı token (${t.token_masked})`),h&&(h.style.display=t.backups&&t.backups.length>0?"inline-flex":"none"),d&&(d.style.display=t.update_available?"inline-flex":"none",t.latest_version&&(d.innerHTML=`${p("download")} <span>Güncelle (${y(t.latest_version)})</span>`)),m&&(m.style.display=t.update_available?"inline-flex":"none",t.latest_version&&(m.innerHTML=`${p("download")} <span>${y(t.latest_version)}</span>`)),o&&(t.last_error?(o.className="pill err",o.textContent="Hata"):t.update_available?(o.className="pill ok",o.textContent=`Yeni: ${t.latest_version}`):t.last_check>0?(o.className="pill cyan",o.textContent=`Güncel (${t.current_version})`):(o.className="pill",o.textContent=`v${t.current_version}`)),r){const c=t.last_check>0?new Date(t.last_check*1e3).toLocaleString():"Henüz kontrol edilmedi";r.innerHTML=t.last_error?`<div class="alert err">${y(t.last_error)}</div>`:`Mevcut: <strong>v${y(t.current_version)}</strong> • Son kontrol: ${y(c)}`}if(u){const c=[];if(t.releases&&t.releases.length>0){c.push('<div class="muted" style="font-weight:700;margin-top:4px;">Sürüm Notları (Releases)</div>');for(const g of t.releases){const w=g.published_at?new Date(g.published_at).toLocaleDateString():"";c.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <strong>${y(g.name||g.tag)}</strong>
              <span class="muted mono">${y(g.tag)} ${w?"• "+y(w):""}</span>
            </div>
            <pre class="upd-body">${y(g.body||"(Açıklama yok)")}</pre>
            ${g.html_url?`<a class="btn btn-sm" href="${y(g.html_url)}" target="_blank">${p("open")} <span>GitHub'da Aç</span></a>`:""}
          </div>
        `)}}if(t.commits&&t.commits.length>0){c.push('<div class="muted" style="font-weight:700;margin-top:6px;">Son Değişiklikler (Commits)</div>');for(const g of t.commits.slice(0,12)){const w=g.date?new Date(g.date).toLocaleString():"";c.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <span class="pill mono">${y(g.sha)}</span>
              <span class="muted">${y(g.author)} ${w?"• "+y(w):""}</span>
            </div>
            <div style="font-size:12px;white-space:pre-wrap;">${y(g.message)}</div>
          </div>
        `)}}u.innerHTML=c.length>0?c.join(""):'<div class="muted">Güncelleme loglarını görmek için depo adını girip kontrol edin.</div>'}}function le(){const t=e("btnHdrUpdate");t&&(t.onclick=()=>P("settings"));const l=e("btnUpdSave");l&&(l.onclick=()=>void k(l,"Kaydediliyor...",async()=>{var d,h,m,r,u;const n=((d=e("updToken"))==null?void 0:d.value.trim())||"",o=await b("/api/updater/config",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:((h=e("updRepo"))==null?void 0:h.value.trim())||"",channel:((m=e("updChannel"))==null?void 0:m.value)||"releases",branch:((r=e("updBranch"))==null?void 0:r.value.trim())||"main",auto_check:((u=e("updAutoCheck"))==null?void 0:u.checked)??!0,github_token:n||null})});I(o),v("GitHub güncelleme ayarları kaydedildi.","ok")}));const s=e("btnUpdCheck");s&&(s.onclick=()=>void k(s,"Kontrol...",async()=>{var d,h,m,r,u;const n=((d=e("updRepo"))==null?void 0:d.value.trim())||"";n&&await b("/api/updater/config",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:n,channel:((h=e("updChannel"))==null?void 0:h.value)||"releases",branch:((m=e("updBranch"))==null?void 0:m.value.trim())||"main",auto_check:((r=e("updAutoCheck"))==null?void 0:r.checked)??!0,github_token:((u=e("updToken"))==null?void 0:u.value.trim())||null})});const o=await b("/api/updater/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:n})});I(o),v(o.update_available?`Yeni sürüm var: ${o.latest_version}`:"Uygulama güncel!",o.update_available?"ok":"info")}));const i=e("btnUpdApply");i&&(i.onclick=()=>void k(i,"Güncelleniyor...",async()=>{const n=await b("/api/updater/apply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});v(`Güncellendi (${n.version}, ${n.files_updated} dosya). Uygulamayı yeniden başlatın!`,"ok");const o=await b("/api/updater/status");I(o)}));const a=e("btnUpdRollback");a&&(a.onclick=()=>void k(a,"Geri alınıyor...",async()=>{const n=await b("/api/updater/rollback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});v(`Yedekten geri yüklendi (${n.files_restored} dosya). Yeniden başlatın!`,"warn")}))}async function $e(){try{const t=await b("/api/updater/status");if(I(t),t.repo&&t.auto_check){const l=await b("/api/updater/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});I(l)}}catch{}}async function Se(){var s,i,a,n,o,d,h,m;window.addEventListener("error",r=>{const u=r.message||"Arayüz hatası";try{v(u,"err")}catch{}console.error("[OmniBox UI ERR]",u,r.error)}),window.addEventListener("unhandledrejection",r=>{var c;const u=((c=r.reason)==null?void 0:c.message)||String(r.reason||"");if(u){try{v(u,"err")}catch{}console.error("[OmniBox PROMISE ERR]",u)}});try{await X()}catch(r){console.error(r)}try{ae()}catch(r){console.error(r)}try{Z()}catch(r){console.error("initFramelessWindow:",r)}try{ne()}catch(r){console.error("renderPresetsAndEngines:",r)}try{ie()}catch(r){console.error("wireEvents:",r);try{v("Olay bağlama hatası: "+String(r),"err")}catch{}}try{le()}catch(r){console.error("wireUpdaterEvents:",r)}try{te()}catch(r){console.error("initGlobalTooltip:",r)}document.addEventListener("click",r=>{const u=r.target;if(!u)return;const c=u.closest(".nav-pill");if(c&&c.dataset.tab)try{P(c.dataset.tab)}catch{}});try{await X()}catch(r){console.error(r)}try{ae()}catch(r){console.error(r)}try{Z()}catch(r){console.error("initFramelessWindow:",r)}try{ne()}catch(r){console.error("renderPresetsAndEngines:",r)}try{ie()}catch(r){console.error("wireEvents:",r);try{v("Olay bağlama hatası: "+String(r),"err")}catch{}}try{le()}catch(r){console.error("wireUpdaterEvents:",r)}try{te()}catch(r){console.error("initGlobalTooltip:",r)}document.addEventListener("click",r=>{const u=r.target;if(!u)return;const c=u.closest(".nav-pill");if(c&&c.dataset.tab)try{P(c.dataset.tab)}catch{}}),window.launchAndroidVmSession=(r,u)=>{var c,g;(g=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||g.postMessage({type:"vm_launch_confirmed",gpu_mode:(u==null?void 0:u.gpu_mode)||"angle_indirect",resolution:(u==null?void 0:u.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(r,u="auto")=>{var c,g,w,_;if(f)try{const $=await b(`/api/session/${f.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:u})});(g=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||g.postMessage({type:"android_launch_status",message:$.message||$.backend},"*")}catch($){(_=(w=e("playerIframe"))==null?void 0:w.contentWindow)==null||_.postMessage({type:"android_launch_status",message:$.message},"*")}};try{const r=await b("/api/health"),u=e("hdrVer");u&&(u.textContent=`v${r.version}`);const c=e("diagBadge");c&&(c.textContent=String(r.diagnostics_count||0));const g=e("btnLiveLog");g&&g.classList.toggle("is-active",!!r.live_log_open)}catch{}try{const r=await b("/api/settings"),u=((i=(s=r.settings)==null?void 0:s.hotkeys)==null?void 0:i.bindings)||{};Object.keys(u).forEach($=>{const S=e(`hk_${$}`);S&&u[$]&&(S.value=u[$])});const c=[(a=r.secrets)==null?void 0:a.has_vt_key,(n=r.secrets)==null?void 0:n.has_mb_key,(o=r.secrets)==null?void 0:o.has_itch_key].filter(Boolean).length,g=e("vaultPill");g&&(g.textContent=`${c} Anahtar`);const w=!!((m=(h=(d=r.settings)==null?void 0:d.ui_prefs)==null?void 0:h.controls)!=null&&m.chkCoverOverlay),_=e("chkCoverOverlay");_&&(_.checked=w)}catch{}window.setInterval(async()=>{var r,u;try{const c=await b("/api/hotkeys/events");for(const g of c.events)g.ts<=ee||(ee=g.ts,g.action==="fullscreen"?pe():g.action==="vpad"?(r=e("btnVpad"))==null||r.click():g.action==="freeze"?(H(!0),v("Global kısayol: Donduruldu","warn")):g.action==="unfreeze"?(H(!1),v("Global kısayol: Devam","ok")):g.action==="livelog"&&((u=e("btnLiveLog"))==null||u.classList.toggle("is-active",!!g.open)))}catch{}},700);const t=new URLSearchParams(location.search),l=t.get("url");if(l){const r=e("inpUrl");r&&(r.value=l),await G(t.get("autolaunch")==="1")}setTimeout(()=>{$e()},300),setTimeout(()=>{ve(!1)},650)}Se();
