(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const p of r)if(p.type==="childList")for(const a of p.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function n(r){const p={};return r.integrity&&(p.integrity=r.integrity),r.referrerPolicy&&(p.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?p.credentials="include":r.crossOrigin==="anonymous"?p.credentials="omit":p.credentials="same-origin",p}function i(r){if(r.ep)return;r.ep=!0;const p=n(r);fetch(r.href,p)}})();async function g(t,s={}){const n=await fetch(t,s),i=(n.headers.get("content-type")||"").toLowerCase();let r={};if(i.includes("application/json"))r=await n.json().catch(()=>({}));else{const p=await n.text().catch(()=>"");try{r=JSON.parse(p)}catch{r={detail:p}}}if(!n.ok)throw new Error(String(r.detail||`HTTP ${n.status}`));return r}function b(t){return String(t??"").replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]||s)}function R(t){return!t||t<=0?"":t>=1024**3?`${(t/1024**3).toFixed(2)} GB`:t>=1024**2?`${(t/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(t/1024))} KB`}let Q={};async function ae(){try{const t=await fetch("/static/icons/manifest.json");t.ok&&(Q=await t.json())}catch{Q={}}}function j(t,s=16){const n=t.toLowerCase().replace(/[^a-z0-9_-]/g,""),i=Q[n]||`${n}.svg`;return`<span class="brand-ic" style="width:${s}px;height:${s}px;">
    <img src="/static/icons/${b(i)}" alt="" width="${s}" height="${s}"
      onerror="this.style.display='none';" />
  </span>`}function y(t,s=14){const n=s,i=`width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-ic"`,r=`width="${n}" height="${n}" viewBox="0 0 24 24" fill="currentColor" class="ui-ic"`;switch(t){case"apply":return`<svg ${i}><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>`;case"pin":return`<svg ${i}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;case"globe":return`<svg ${i}><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.8 9.2h18.4M2.8 14.8h18.4"/></svg>`;case"folder":return`<svg ${i}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;case"file":return`<svg ${i}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;case"library":return`<svg ${i}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;case"activity":return`<svg ${i}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;case"shield":return`<svg ${i}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"settings":return`<svg ${i}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;case"tools":return`<svg ${i}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;case"terminal":return`<svg ${i}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;case"stethoscope":return`<svg ${i}><path d="M6 3v5a5 5 0 0 0 10 0V3"/><path d="M5 3h2m8 0h2"/><path d="M11 13v3.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="20" cy="11" r="2"/></svg>`;case"open":return`<svg ${i}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;case"window":return`<svg ${i}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>`;case"display":return`<svg ${i}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;case"resize":return`<svg ${i}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;case"broom":return`<svg ${i}><path d="m18 15-6-6"/><path d="m14 19-3-3"/><path d="m9 22 12-12a3 3 0 0 0-4.24-4.24L4.76 17.76a3 3 0 0 0 4.24 4.24Z"/></svg>`;case"play":return`<svg ${r}><polygon points="5 3 19 12 5 21 5 3"/></svg>`;case"stop":return`<svg ${r}><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;case"freeze":return`<svg ${i}><path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 10l3-.8-.8-3M19.5 14l-3 .8.8 3M19.5 10l-3-.8.8-3M4.5 14l3 .8-.8 3"/></svg>`;case"save":return`<svg ${i}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`;case"snapshots":return`<svg ${i}><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>`;case"vpad":return`<svg ${i}><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`;case"camera":return`<svg ${i}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;case"files":return`<svg ${i}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;case"fullscreen":return`<svg ${i}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;case"close":return`<svg ${i}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;case"trash":return`<svg ${i}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;case"restore":return`<svg ${i}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;case"download":return`<svg ${i}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;case"refresh":return`<svg ${i}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;case"key":return`<svg ${i}><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.8 12.2 8.7-8.7M16 7l3 3M13.5 9.5l2.5 2.5"/></svg>`;case"tesseract":return`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="ui-ic">
        <rect x="2" y="2" width="20" height="20" rx="3" stroke-opacity="0.85"/>
        <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke-opacity="0.6"/>
        <line x1="2" y1="2" x2="6.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="2" x2="17.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="22" x2="17.5" y2="17.5" stroke-opacity="0.8"/>
        <line x1="2" y1="22" x2="6.5" y2="17.5" stroke-opacity="0.8"/>
      </svg>`;default:return`<svg ${i}><circle cx="12" cy="12" r="10"/></svg>`}}function ne(){var v;const t=window.desktopAPI,s=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),i=document.getElementById("btnWinMax"),r=document.getElementById("btnWinClose"),p='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',a='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';if(t){document.body.classList.add("desktop-shell-mode","ipc-window-mode"),s&&(s.onclick=async()=>{const o=await t.togglePin();s.classList.toggle("is-active",!!o)}),n&&(n.onclick=()=>{t.minimize()}),i&&(i.onclick=async()=>{const o=await t.toggleMaximize();i.innerHTML=o?a:p}),r&&(r.onclick=()=>{t.close()});const u=document.querySelector(".titlebar-drag-area");u&&t.dragStart&&t.dragMove&&t.dragEnd&&(u.ondblclick=async o=>{var c;if((c=o.target)!=null&&c.closest("button,input,select,a"))return;const d=await t.toggleMaximize();i&&(i.innerHTML=d?a:p)},u.onpointerdown=o=>{var k;if(o.button!==0||(k=o.target)!=null&&k.closest("button,input,select,a"))return;o.preventDefault();try{u.setPointerCapture(o.pointerId)}catch{}t.dragStart();let d=0;const c=()=>{d||(d=requestAnimationFrame(()=>{d=0,t.dragMove()}))},m=_=>{d&&cancelAnimationFrame(d),u.removeEventListener("pointermove",c),u.removeEventListener("pointerup",m),u.removeEventListener("pointercancel",m);try{u.releasePointerCapture(_.pointerId)}catch{}t.dragEnd()};u.addEventListener("pointermove",c),u.addEventListener("pointerup",m),u.addEventListener("pointercancel",m)}),t.resizeStart&&t.resizeMove&&t.resizeEnd&&document.querySelectorAll(".win-edge").forEach(o=>{o.onpointerdown=d=>{if(d.button!==0)return;d.preventDefault(),d.stopPropagation();const c=o.dataset.edge||"se";try{o.setPointerCapture(d.pointerId)}catch{}t.resizeStart(c);let m=0;const k=()=>{m||(m=requestAnimationFrame(()=>{m=0,t.resizeMove()}))},_=L=>{m&&cancelAnimationFrame(m),o.removeEventListener("pointermove",k),o.removeEventListener("pointerup",_),o.removeEventListener("pointercancel",_);try{o.releasePointerCapture(L.pointerId)}catch{}t.resizeEnd()};o.addEventListener("pointermove",k),o.addEventListener("pointerup",_),o.addEventListener("pointercancel",_)}});return}const l=(v=window.pywebview)==null?void 0:v.api;l&&(document.body.classList.add("desktop-shell-mode"),s&&(s.onclick=async()=>{const u=await l.toggle_pin();s.classList.toggle("is-active",!!u)}),n&&(n.onclick=()=>{l.minimize()}),i&&(i.onclick=async()=>{const u=await l.toggle_maximize();i.innerHTML=u?a:p}),r&&(r.onclick=()=>{l.close()}))}const fe=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],ke=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"WebAssembly / x86 VM",slug:"webassembly",desc:"v86 ISO/IMG & WASM-4"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Electron / ASAR",slug:"electron",desc:"Masaüstü Uygulama Çözücü"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"7-Zip & Evrensel Arşiv",slug:"7zip",desc:"7Z, RAR, ZIP, TAR, MSI, NSIS"},{name:"Itch.io",slug:"itchdotio",desc:"Doğrudan & API Entegrasyonu"},{name:"Game Jolt",slug:"gamejolt",desc:"Oyun Sayfası & Build Çözücü"},{name:"Newgrounds",slug:"newgrounds",desc:"Portal Oyunları (SWF / HTML5)"},{name:"GitHub Releases",slug:"github",desc:"Sürüm & Repo Çözücü"},{name:"GitLab & Codeberg",slug:"gitlab",desc:"Release & Kaynak Arşivleri"},{name:"F-Droid",slug:"fdroid",desc:"Açık Kaynak Android Deposu"},{name:"Internet Archive",slug:"internetarchive",desc:"ROM, ISO, Yazılım Arşivi"},{name:"Hugging Face",slug:"huggingface",desc:"Spaces & Model/Kod Depoları"},{name:"SourceForge",slug:"sourceforge",desc:"Açık Kaynak İndirmeleri"},{name:"PyPI & npm",slug:"pypi",desc:"Python (.whl) & Node (.tgz)"},{name:"Scoop & WinGet",slug:"scoop",desc:"Taşınabilir Paket Manifestleri"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}],ie={itch:{slug:"itchdotio",label:"itch.io"},github:{slug:"github",label:"GitHub"},gitlab:{slug:"gitlab",label:"GitLab"},fdroid:{slug:"fdroid",label:"F-Droid"},archive:{slug:"internetarchive",label:"Archive.org"},huggingface:{slug:"huggingface",label:"Hugging Face"},scoop:{slug:"scoop",label:"Scoop"},winget:{slug:"windows",label:"WinGet"},pypi:{slug:"pypi",label:"PyPI"},npm:{slug:"npm",label:"npm"},sourceforge:{slug:"sourceforge",label:"SourceForge"},apkpure:{slug:"android",label:"APKPure"},apkmirror:{slug:"android",label:"APKMirror"},happymod:{slug:"android",label:"HappyMod"},uptodown:{slug:"android",label:"Uptodown"},apkvision:{slug:"android",label:"APKVision"},playstore:{slug:"android",label:"Google Play"},"apk-site":{slug:"android",label:"Android APK"},portableapps:{slug:"windows",label:"PortableApps"}};function we(t,s){const n=(t||"").toLowerCase();if(ie[n])return ie[n];const i=(s||"").toLowerCase();return i.includes("excalidraw.com")?{slug:"excalidraw",label:"Excalidraw"}:i.includes("photopea.com")?{slug:"photopea",label:"Photopea"}:i.includes("diagrams.net")?{slug:"diagramsdotnet",label:"Diagrams.net"}:i.includes("itch.io")?{slug:"itchdotio",label:"itch.io"}:i.includes("github.com")?{slug:"github",label:"GitHub"}:i.includes("gitlab.com")?{slug:"gitlab",label:"GitLab"}:i.includes("huggingface.co")||i.includes("hf.space")?{slug:"huggingface",label:"Hugging Face"}:i.includes("archive.org")?{slug:"internetarchive",label:"Archive.org"}:i.includes("f-droid.org")?{slug:"fdroid",label:"F-Droid"}:{slug:"html5",label:n||"Kaynak"}}function xe(){return`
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
  `}let A=null,f=null,P=null,G=null,I=null,H=null,B=null,N=null,se=0,J="";function q(t=58){return`<img src="/static/ob-loadani.svg" class="ob-loadani-img" style="width:${t}px;height:${t}px;" alt="" onerror="if(!this.dataset.f){this.dataset.f='1';this.src='/static/icons/ob-loadani.svg';}else{this.src='/static/logo.svg';}" />`}function $e(t,s=""){const n=t.extra_meta;if(t.kind==="local-android"&&(n!=null&&n.has_icon))return`<img class="stage-tab-thumb" src="/sandbox-assets/${b(t.session_id)}/__android_bundle/__app_icon.png" alt="" onerror="this.style.display='none';" />`;if(s)return`<img class="stage-tab-thumb" src="${b(s)}" alt="" onerror="this.style.display='none';" />`;const i=(t.runtime||"").toLowerCase(),r=i.includes("android")?"android":i.includes("wine")||i.includes("windows")?"windows":i.includes("linux")?"linux":i.includes("python")||i==="pyodide"?"python":i.includes("java")||i==="cheerpj"?"java":i==="jsdos"?"dosbox":i==="ruffle"?"ruffle":i==="lovejs"?"love2d":i==="nostalgist"||i==="emulatorjs"?"retroarch":"html5";return j(r,15)}function oe(){if(e("omniTooltip"))return;const t=document.createElement("div");t.id="omniTooltip",t.className="omni-tooltip",document.body.appendChild(t);let s=null;const n=()=>{s=null,t.classList.remove("show")},i=(r,p)=>{const l=t.offsetWidth||160,v=t.offsetHeight||30,u=Math.min(window.innerWidth-l-12,Math.max(12,r+12)),o=p+18+v>window.innerHeight-12?Math.max(12,p-v-10):p+18;t.style.left=`${u}px`,t.style.top=`${o}px`};document.addEventListener("mouseover",r=>{var l;const p=(l=r.target)==null?void 0:l.closest("[data-tip], .nav-pill, .row-item strong, .upload-row span, #sessTitle");if(!p){n();return}let a=p.getAttribute("data-tip")||"";if(a||p.scrollWidth>p.clientWidth+2&&(a=(p.textContent||"").trim()),!a){n();return}s=p,t.textContent=a,t.classList.add("show"),i(r.clientX,r.clientY)}),document.addEventListener("mousemove",r=>{s&&i(r.clientX,r.clientY)}),document.addEventListener("mouseout",r=>{s&&!s.contains(r.relatedTarget)&&n()})}function e(t){return document.getElementById(t)}function h(t,s="info"){var r;const n=e("toastStack");if(!n)return;for(;n.children.length>=4;)(r=n.firstElementChild)==null||r.remove();const i=document.createElement("div");i.className=`toast ${s}`,i.textContent=t,n.appendChild(i),window.setTimeout(()=>{i.style.opacity="0",i.style.transition="opacity 0.2s",window.setTimeout(()=>i.remove(),220)},s==="err"?5e3:2800)}async function x(t,s,n){if(t!=null&&t.disabled)return;const i=t==null?void 0:t.querySelector(".btn-lbl"),r=i?i.innerHTML:t?t.innerHTML:"";if(t){t.disabled=!0;const p=`<span class="spin"></span> ${b(s)}`;i?i.innerHTML=p:t.innerHTML=p}try{await n()}catch(p){h(p.message||"İşlem başarısız.","err")}finally{t&&(t.disabled=!1,i?i.innerHTML=r:t.innerHTML=r)}}function le(){const t=e("app");t&&(t.innerHTML=`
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
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">${y("pin",12)}</button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="3" y1="8" x2="13" y2="8"/></svg></button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg></button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">${y("close",12)}</button>
        </div>
      </div>
      <div class="header-toolbar">
        <div class="quick-tools">
          <button class="btn btn-sm" id="btnLiveLog">${y("terminal")} <span>Log</span></button>
          <button class="btn btn-sm btn-ok" id="btnHdrUpdate" style="display:none;"></button>
          <button class="btn btn-sm" id="btnDiagQuick">${y("stethoscope")} <span>Rapor (<span id="diagBadge">0</span>)</span></button>
          
        </div>

        <nav class="nav-pills">
          <button class="nav-pill nav-pill-stage" id="navStagePill" data-tab="stage" style="display:none;"></button>
          <button class="nav-pill active" data-tab="url">${y("globe")} <span>Web &amp; URL</span></button>
          <button class="nav-pill" data-tab="local">${y("folder")} <span>Bilgisayardan Aç</span></button>
          <button class="nav-pill" data-tab="cache">${y("library")} <span>Kütüphane</span></button>
          <button class="nav-pill" data-tab="active">${y("activity")} <span>Çalışanlar</span></button>
          <button class="nav-pill" data-tab="security">${y("shield")} <span>Güvenlik &amp; VT</span></button>
          <button class="nav-pill" data-tab="settings">${y("settings")} <span>Ayarlar</span></button>
          <button class="nav-pill" data-tab="engines">${y("tools")} <span>Destek &amp; Motorlar</span></button>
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
                <span class="btn-lbl">${y("tesseract",15)} <span>Çözümle &amp; Başlat</span></span>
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
            <div class="tess-loader-box">${q(58)}</div>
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
              <button class="btn btn-primary" id="btnOpenWinApp">${y("window")} <span>Uygulama Penceresinde Aç</span></button>
              <button class="btn btn-cyan" id="btnOpenIframeApp">${y("display")} <span>Gömülü Aç</span></button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">${y("play")} <span>İndir &amp; Başlat</span></button>
            </div>
          </div>

          <div class="loader-stage" id="jobCard" style="display:none;">
            <div class="tess-loader-box">${q(58)}</div>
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
              <button class="btn" id="btnPickFile">${y("file")} <span>Dosya Seç</span></button>
              <button class="btn" id="btnPickFolder">${y("folder")} <span>Klasör Seç</span></button>
              <button class="btn btn-primary" id="btnOpenLocal">${y("play")} <span>Başlat</span></button>
            </div>
            <div class="dropzone" id="dropZone">
              ${xe()}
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
                <button class="btn btn-sm" id="btnRefreshCache">${y("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">${y("trash")} <span>Temizle</span></button>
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
                <button class="btn btn-sm" id="btnRefreshActive">${y("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">${y("stop")} <span>Tümünü Durdur</span></button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Güvenlik Kalkanı &amp; API Kotası</span>
              <button class="btn btn-sm btn-cyan" id="btnCheckLimits">${y("shield")} <span>Kota Kontrolü</span></button>
            </div>
            <div id="secLimitsBox" class="alert info">Oturum açıkken üstteki Güvenlik düğmesinden SHA-256, PE, Windows Defender ve VirusTotal taraması başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Önizleme &amp; Kurulum Sihirbazı</span>
              <button class="btn btn-sm btn-cyan" id="btnOpenWizard">${y("tools")} <span>Bileşen &amp; Kurulum Sihirbazı</span></button>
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
              <button class="btn btn-primary" id="btnSaveKeys">${y("save")} <span>Kaydet</span></button>
              <button class="btn btn-danger" id="btnClearKeys">${y("trash")} <span>Temizle</span></button>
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
            <button class="btn btn-cyan" id="btnSaveHotkeys" style="align-self:flex-start;">${y("apply")} <span>Uygula</span></button>
          </div>
          <div class="card" id="githubUpdaterCard">
            <div class="card-h">
              <span>${y("download")} GitHub Güncelleme &amp; Değişiklik Logları</span>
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
              <button class="btn" id="btnUpdSave">${y("save")} <span>Kaydet</span></button>
              <button class="btn btn-cyan" id="btnUpdCheck">${y("refresh")} <span>Güncellemeleri Kontrol Et</span></button>
              <button class="btn btn-primary" id="btnUpdApply" style="display:none;">${y("download")} <span>Güncelle</span></button>
              <button class="btn btn-warn" id="btnUpdRollback" style="display:none;">${y("restore")} <span>Yedekten Geri Al</span></button>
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
                <button class="btn btn-sm" id="btnDiagRefresh">${y("refresh")} <span>Yenile</span></button>
                <a class="btn btn-sm btn-cyan" href="/api/diagnostics/download?fmt=md">${y("download")} <span>.MD İndir</span></a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">${y("trash")} <span>Temizle</span></button>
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
          <button class="btn btn-sm btn-cyan" id="btnSecModal">${y("shield")} <span>Güvenlik</span></button>
          <button class="btn btn-sm" id="btnFreeze">${y("freeze")} <span>Dondur</span></button>
          <button class="btn btn-sm" id="btnQuickSnap">${y("save")} <span>Kaydet</span></button>
          <button class="btn btn-sm" id="btnSnapsModal">${y("snapshots")} <span>Kayıtlar (<span id="snapCnt">0</span>)</span></button>
          <button class="btn btn-sm" id="btnVpad">${y("vpad")} <span>Kol</span></button>
          <button class="btn btn-sm" id="btnShot">${y("camera")} <span>Görüntü</span></button>
          <button class="btn btn-sm" id="btnFilesModal">${y("files")} <span>Dosyalar</span></button>
          <button class="btn btn-sm" id="btnFull">${y("fullscreen")} <span>Tam Ekran</span></button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">${y("close")} <span>Kapat</span></button>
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
              <button class="btn btn-primary" id="btnRunLocal">${y("play")} <span>Başlat</span></button>
              <button class="btn btn-danger" id="btnStopLocal">${y("stop")} <span>Durdur</span></button>
              <button class="btn" id="btnFocusLocal">${y("open")} <span>Öne Al</span></button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">${y("library")} <span>Kurulumu Aç (7z)</span></button>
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
        <div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">${y("close")}</button></div>
        <div class="modal-b" id="modalBody"></div>
      </div>
    </div>

    <div class="toast-stack" id="toastStack"></div>
  `)}function K(t){document.querySelectorAll(".nav-pill").forEach(i=>{i.classList.toggle("active",i.dataset.tab===t)});const s=e("mainArea"),n=e("workspace");if(t==="stage"){if(!f){K("url");return}s.style.display="none",n.classList.add("open");return}n.classList.remove("open"),s.style.display="block",document.querySelectorAll(".tab-sec").forEach(i=>{const r=i.id===`sec-${t}`;i.style.display=r?"flex":"none",i.style.flexDirection="column",i.style.gap="14px"}),t==="cache"&&X(),t==="active"&&Z(),t==="security"&&Le(),t==="engines"&&te()}function re(){const t=e("presetChips");t&&(t.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+fe.map(n=>`
      <button class="chip" data-preset="${b(n.url)}" data-action="${b(n.action||"")}">
        ${j(n.slug,15)}<span>${b(n.label)}</span>
      </button>`).join(""),t.querySelectorAll(".chip").forEach(n=>{n.onclick=()=>{if(n.dataset.action==="local"){K("local"),h("Bilgisayardan Aç sekmesine geçildi.","info");return}const i=e("inpUrl");i&&n.dataset.preset&&(i.value=n.dataset.preset,Y(!1))}}));const s=e("engineGrid");s&&(s.innerHTML=ke.map((n,i)=>`
      <div class="row-item" style="--i:${i}">
        <div style="display:flex;align-items:center;gap:10px;">
          ${j(n.slug,22)}
          <div><div style="font-weight:700;">${b(n.name)}</div><div class="muted">${b(n.desc)}</div></div>
        </div>
      </div>`).join(""))}async function Y(t=!1){var p;const s=((p=e("inpUrl"))==null?void 0:p.value.trim())||"";if(!s){h("Lütfen bir URL veya kısayol girin.","warn");return}const n=e("btnInspect"),i=e("inspectAlert"),r=e("inspectLoaderCard");i&&(i.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),r&&(e("insLoadUrl").textContent=s,r.style.display="flex"),await x(n,"Çözümleniyor...",async()=>{var a,l,v;try{const u=((a=e("itchApiKeyInput"))==null?void 0:a.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"",o=new AbortController,d=window.setTimeout(()=>o.abort(),4e4);try{A=await g("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:s,api_key:u}),signal:o.signal})}finally{window.clearTimeout(d)}r&&(r.style.display="none"),ue(A),h(`Çözümlendi: ${A.title}`,"ok"),t&&(A.source_kind==="webapp"?await ee(A.allows_iframe?"iframe":"window"):(v=A.uploads)!=null&&v.length&&await ve())}catch(u){throw r&&(r.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),i&&(i.innerHTML=`<div class="alert err">${b(u.message)}</div>`),u}})}function ue(t){var d;e("inspectCard").style.display="flex";const s=e("insHeroArea"),n=we(t.source_kind,t.canonical_url||t.url),i=((d=e("chkCoverOverlay"))==null?void 0:d.checked)??!1,r=`
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b(t.title||t.canonical_url)}</div>
        ${t.author?`<div class="muted" style="margin-top:2px;">${b(t.author)}</div>`:""}
      </div>
      <span class="pill cyan" title="${b(n.label)}">
        ${j(n.slug,15)}
        <span>${b(n.label)}</span>
      </span>
    </div>`;t.cover_url?s.innerHTML=`
      <div class="inspect-hero ${i?"glass-overlay":""}" style="display:flex;flex-direction:column;gap:${i?"0":"12px"};${i?"":"border:0;background:transparent;"}">
        <img class="hero-img" src="${b(t.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${r}
      </div>`:s.innerHTML=r,e("insNotice").innerHTML=t.notice?`<div class="alert ${t.requires_manual_upload?"warn":"info"}">${b(t.notice)}</div>`:"";const p=t.source_kind==="webapp",a=e("insWebappBtns"),l=e("insUploadsList"),v=e("insLaunchBar");if(p){a.style.display="flex",e("btnOpenIframeApp").style.display=t.allows_iframe?"inline-flex":"none",l.innerHTML="",v.style.display="none";return}a.style.display="none";const u=t.uploads||[];if(!u.length){l.innerHTML="",v.style.display="none";return}const o=t.recommended_upload_id||u[0].id;l.innerHTML=u.map((c,m)=>{const k=c.id===o,_=(c.platforms||[]).map(L=>j(L==="osx"?"apple":L==="html"?"html5":L,14)).join("");return`
      <label class="upload-row ${k?"selected":""}" style="--i:${m}">
        <input type="radio" name="radUp" value="${b(c.id)}" ${k?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${b(c.display_name||c.filename)}</span>
            ${c.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${_}
          </div>
          <div class="muted">${b(c.compat_reason||"")} ${c.size_text?"• "+b(c.size_text):""}</div>
        </div>
      </label>`}).join(""),l.querySelectorAll(".upload-row").forEach(c=>{c.onclick=()=>{l.querySelectorAll(".upload-row").forEach(m=>m.classList.remove("selected")),c.classList.add("selected")}}),v.style.display="flex"}function ce(t){const n=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(t));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([r,p])=>{const a=e(r);a&&(a.classList.remove("active","done"),t==="cache_hit"?a.classList.add(p>=4?"active":"done"):n>p?a.classList.add("done"):(n===p||p===2&&n===3)&&a.classList.add("active"))})}async function ee(t){if(!A)return;J=A.cover_url||"";const s=await g("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:A.canonical_url||A.url,title:A.title,mode:t})});D(s),h(t==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function ve(){var p,a,l,v,u,o;if(!((p=A==null?void 0:A.uploads)!=null&&p.length))return;J=A.cover_url||"";const t=document.querySelector('input[name="radUp"]:checked'),s=A.uploads.find(d=>d.id===(t==null?void 0:t.value))||A.uploads[0],n=e("jobCard");n.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",ce("resolving");const i=((a=e("itchApiKeyInput"))==null?void 0:a.value.trim())||((l=e("itchApiKeyInputSettings"))==null?void 0:l.value.trim())||"",{job_id:r}=await g("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:A.url,upload_id:s.id,api_key:i,direct_url:s.direct_url||"",filename:s.filename||"",runtime_override:((v=e("selRuntimeOverride"))==null?void 0:v.value)||"auto",resolution:((u=e("selResolution"))==null?void 0:u.value)||"1280x720",title:A.title||s.filename,bypass_cache:((o=e("chkBypassCache"))==null?void 0:o.checked)||!1})});h("İndirme ve hazırlık başlatıldı...","info"),P&&P.close(),P=new EventSource(`/api/jobs/${r}/events`),P.onerror=()=>{P==null||P.close(),P=null},P.onmessage=d=>{const c=JSON.parse(d.data);ce(c.stage),e("jobMsg").textContent=c.message||"",e("jobPct").textContent=`${Number(c.percent||0).toFixed(1)}%`,e("jobFill").style.width=`${c.percent||0}%`;const m=[];if(c.speed_mbps&&m.push(`${Number(c.speed_mbps).toFixed(2)} MB/s`),c.eta_sec!=null&&m.push(`Kalan: ${Number(c.eta_sec).toFixed(1)}s`),c.downloaded_bytes&&m.push(`${R(c.downloaded_bytes)}${c.total_bytes?" / "+R(c.total_bytes):""}`),e("jobMeta").textContent=m.join("   •   "),c.stage==="done"&&c.session)P==null||P.close(),n.style.display="none",D(c.session),h("Oturum hazır!","ok");else if(c.stage==="error"){P==null||P.close();const k=c.error||c.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${b(k)}</div>`,h(k,"err")}}}function ye(){if(G&&(clearInterval(G),G=null),N&&(clearInterval(N),N=null),I){try{I.close()}catch{}I=null}if(H){try{H.close()}catch{}H=null}if(B){try{B.close()}catch{}B=null}}function D(t){ye(),f=t;const s=e("navStagePill");s.style.display="inline-flex";const n=A&&A.cover_url&&(A.title===t.title||t.kind==="local-webapp")?A.cover_url:J;J="";const i=t.title.length>20?t.title.slice(0,20)+"…":t.title;s.setAttribute("data-tip",t.title),s.innerHTML=`${$e(t,n)} <span>${b(i)}</span>`,K("stage"),e("sessTitle").textContent=t.title,e("sessTitle").setAttribute("data-tip",t.title),e("sessRtPill").textContent=t.runtime,e("sessEngPill").textContent=t.engine||t.kind,e("snapCnt").textContent=String(t.snapshot_count||0),U(!!t.is_frozen);const r=e("playerIframe"),p=e("localStage"),a=e("rtBar");a.style.display="none",a.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(t.kind)?(r.style.display="none",r.src="about:blank",p.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=t.is_installer&&t.has_7z?"inline-flex":"none",_e()):(p.style.display="none",r.style.display="block",t.kind==="container"?(a.style.display="flex",a.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">Sesi Aç</button>',e("btnAudioWs").onclick=()=>Ae(t)):t.runtime==="web-html"&&t.coop_url&&t.coop_url!==t.embed_url&&(a.style.display="flex",a.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${t.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=v=>{r.src=v.target.checked?t.coop_url||"":t.embed_url||""}),r.src=t.kind==="container"?t.vnc_url||"":t.embed_url||""),N=window.setInterval(()=>{f&&fetch(`/api/session/${f.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function me(){if(!document.body.classList.contains("is-stage-fullscreen"))return;document.body.classList.remove("is-stage-fullscreen");const t=e("btnFull");t&&(t.innerHTML=`${y("fullscreen")} <span>Tam Ekran</span>`,t.classList.remove("is-active"))}function he(){const t=!document.body.classList.contains("is-stage-fullscreen");document.body.classList.toggle("is-stage-fullscreen",t);const s=e("btnFull");s&&(s.innerHTML=t?`${y("fullscreen")} <span>Normal</span>`:`${y("fullscreen")} <span>Tam Ekran</span>`,s.classList.toggle("is-active",t))}function Se(){me(),ye();const t=f==null?void 0:f.session_id;f=null,e("workspace").classList.remove("open"),e("navStagePill").style.display="none",K("url"),t&&fetch(`/api/session/${t}`,{method:"DELETE"}).catch(()=>{}),h("Oturum kapatıldı.","info")}function U(t){f&&(f.is_frozen=t),e("sessFrozenPill").style.display=t?"inline-flex":"none";const s=e("btnFreeze");s&&!s.disabled&&(s.innerHTML=t?`${y("play")} <span>Devam Et</span>`:`${y("freeze")} <span>Dondur</span>`,s.classList.toggle("btn-warn",t))}function _e(){if(!f)return;const t=f.session_id;G=window.setInterval(async()=>{var w,S;if(!(!f||document.hidden))try{const $=await g(`/api/session/${t}/stats`);if(e("stStatus").textContent=$.running?$.frozen?"Donduruldu":"Çalışıyor":$.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${$.cpu_percent??0}%`,e("stMem").textContent=`${$.memory_mb??0} MB`,e("stPid").textContent=(w=$.pids)!=null&&w.length?`${$.pids[0]}`:"—",e("stUp").textContent=`${$.uptime_sec??0}s`,U(!!$.frozen),$.log_tail){const M=e("localLogPre");M.textContent!==$.log_tail&&(M.textContent=$.log_tail,M.scrollTop=M.scrollHeight)}const E=e("localLoopBox");(S=$.detected_urls)!=null&&S.length&&(E.style.display="block",E.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu Algılandı: <code>${b($.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">${y("window")} <span>Önizle</span></button>
        </div>`,e("btnLoopOpen").onclick=()=>{g("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:$.detected_urls[0]})})});const C=e("localCrashBox");if($.crashed){C.style.display="block",C.innerHTML=`<div class="alert err">
          <strong>Çökme Kodu: ${b($.crash_code)}</strong> — ${b($.crash_diagnosis||"")}
          ${$.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>':""}
        </div>`;const M=e("btnCompatRun");M&&(M.onclick=()=>{e("chkIsolateAppData").checked=!1,be()})}}catch{}},600);const s=e("localCanvas"),n=e("localHint"),i=location.protocol==="https:"?"wss:":"ws:",r=localStorage.getItem("omnibox_stream_fps")||"15",p=localStorage.getItem("omnibox_stream_q")||"860x520",a=e("selStreamFps"),l=e("selStreamQ");a&&(a.value=r),l&&(l.value=p);const v=()=>{var C,M;const w=Number(((C=e("selStreamFps"))==null?void 0:C.value)||15),S=((M=e("selStreamQ"))==null?void 0:M.value)||"860x520",[$,E]=S.split("x").map(Number);try{localStorage.setItem("omnibox_stream_fps",String(w)),localStorage.setItem("omnibox_stream_q",S)}catch{}I&&I.readyState===WebSocket.OPEN&&I.send(JSON.stringify({type:"config",fps:w,max_w:$||860,max_h:E||520})),h(`Önizleme: ${w} FPS • ${S}`,"info")};a&&(a.onchange=v),l&&(l.onchange=v);const[u,o]=p.split("x");I=new WebSocket(`${i}//${location.host}/ws/window-stream/${t}?fps=${encodeURIComponent(r)}&max_w=${encodeURIComponent(u||"860")}&max_h=${encodeURIComponent(o||"520")}`);let d=0,c=performance.now();I.binaryType="arraybuffer";let m=!1,k="left";const _=e("btnMouseLeft"),L=e("btnMouseRight");_&&L&&(_.onclick=()=>{k="left",_.classList.add("is-active"),L.classList.remove("is-active")},L.onclick=()=>{k="right",L.classList.add("is-active"),_.classList.remove("is-active")});const O=(w,S,$=k,E=0)=>{const C=s.getBoundingClientRect();if(!C.width||!C.height)return;const M=Math.max(0,Math.min(1,(S.clientX-C.left)/C.width)),W=Math.max(0,Math.min(1,(S.clientY-C.top)/C.height));fetch(`/api/session/${t}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"mouse",action:w,button:$,rel_x:M,rel_y:W,delta_y:E})}).catch(()=>{})};let z=!1,T=0;s.oncontextmenu=w=>{w.preventDefault(),O("right_click",w,"right")},s.onpointerdown=w=>{w.preventDefault();try{s.setPointerCapture(w.pointerId)}catch{}z=!0;const S=w.button===2?"right":k,$=s.getBoundingClientRect();(w.clientX-$.left)/Math.max(1,$.width),(w.clientY-$.top)/Math.max(1,$.height),performance.now(),O("down",w,S)},s.onpointermove=w=>{const S=performance.now();S-T<33||(T=S,(z||w.pointerType==="mouse")&&O("move",w,z?k:"left"))},s.onpointerup=w=>{if(!z)return;z=!1;const S=w.button===2?"right":k;try{s.releasePointerCapture(w.pointerId)}catch{}O("up",w,S)},s.onpointercancel=w=>{z&&(z=!1,O("up",w,k))},s.onwheel=w=>{w.preventDefault(),O("wheel",w,"left",w.deltaY)},I.onmessage=async w=>{var S;if(!(m||document.hidden||!(w.data instanceof ArrayBuffer))){m=!0;try{const $=new DecompressionStream("deflate"),E=await new Response(new Blob([w.data]).stream().pipeThrough($)).blob(),C=await createImageBitmap(new Blob([E],{type:"image/bmp"}));(s.width!==C.width||s.height!==C.height)&&(s.width=C.width,s.height=C.height),(S=s.getContext("2d"))==null||S.drawImage(C,0,0),C.close(),s.style.display="block",n.style.display="none",d++;const M=performance.now();if(M-c>=1e3){const W=e("streamFpsBadge");W&&(W.textContent=`${(d*1e3/(M-c)).toFixed(1)} FPS`),d=0,c=M}}catch{}finally{m=!1}}}}function Ae(t){const s=e("btnAudioWs");if(H){try{H.close()}catch{}H=null,s&&(s.textContent="Sesi Aç"),h("Ses kapatıldı.","info");return}B=new AudioContext({sampleRate:44100});let n=B.currentTime+.05;const i=location.protocol==="https:"?"wss:":"ws:";H=new WebSocket(`${i}//${location.host}${t.audio_ws_path}`),H.binaryType="arraybuffer",H.onmessage=r=>{if(!B||!(r.data instanceof ArrayBuffer))return;const p=new Int16Array(r.data),a=Math.floor(p.length/2);if(!a)return;const l=B.createBuffer(2,a,44100),v=l.getChannelData(0),u=l.getChannelData(1);for(let d=0;d<a;d++)v[d]=p[d*2]/32768,u[d]=p[d*2+1]/32768;const o=B.createBufferSource();o.buffer=l,o.connect(B.destination),n<B.currentTime&&(n=B.currentTime+.02),o.start(n),n+=l.duration},s&&(s.textContent="Sesi Kapat"),h("Ses akışı açıldı.","ok")}async function be(){var s,n,i;if(!f)return;const t=await g(`/api/session/${f.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((s=e("inpExtraArgs"))==null?void 0:s.value)||"",isolate_appdata:((n=e("chkIsolateAppData"))==null?void 0:n.checked)??!0,hang_guard:((i=e("chkHangGuard"))==null?void 0:i.checked)??!0})});h(`Uygulama başlatıldı (PID: ${t.pid}).`,"ok")}function V(t,s){e("modalTitle").textContent=t,e("modalBody").innerHTML=s,e("modalGeneric").classList.add("open")}async function X(){const t=await g("/api/cache");e("cacheTotal").textContent=`(${t.items.length} • ${R(t.total_bytes)||"0 KB"})`;const s=e("cacheList");s.innerHTML=t.items.length?t.items.map(n=>`
    <div class="row-item">
      <div><strong>${b(n.title)}</strong><div class="muted">${b(n.engine||n.runtime)} • ${R(n.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${b(n.cache_key)}">${y("play")} <span>Aç</span></button>
        <button class="btn btn-sm btn-danger" data-del="${b(n.cache_key)}">${y("trash")}</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',s.querySelectorAll("[data-launch]").forEach(n=>{n.onclick=()=>void x(n,"Açılıyor...",async()=>{const i=await g(`/api/cache/launch/${encodeURIComponent(n.dataset.launch)}`,{method:"POST"});D(i),h("Önbellekten açıldı!","ok")})}),s.querySelectorAll("[data-del]").forEach(n=>{n.onclick=()=>void x(n,"...",async()=>{await g(`/api/cache/${encodeURIComponent(n.dataset.del)}`,{method:"DELETE"}),h("Önbellek kaydı silindi.","info"),await X()})})}async function Z(){const t=await g("/api/sessions/active"),s=e("activeList");s.innerHTML=t.sessions.length?t.sessions.map(n=>`
    <div class="row-item">
      <div><strong>${b(n.title)}</strong> <span class="pill ${n.running?"ok":""}">${n.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${b(n.runtime)} • CPU ${n.cpu_percent}% • ${n.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${b(n.session_id)}">${y("close")}</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',s.querySelectorAll("[data-kill]").forEach(n=>{n.onclick=()=>void x(n,"...",async()=>{await g(`/api/session/${encodeURIComponent(n.dataset.kill)}`,{method:"DELETE"}),h("Oturum sonlandırıldı.","info"),await Z()})})}async function Le(){const t=await g("/api/security/history");e("secHistList").innerHTML=t.items.slice(0,15).map(s=>`
    <div class="row-item">
      <div><strong>${b(s.filename)}</strong> <span class="pill ${s.verdict==="threat"?"err":s.verdict==="caution"?"warn":"ok"}">${b(s.verdict.toUpperCase())}</span>
        <div class="muted mono">${b(s.sha256.slice(0,24))}...</div></div>
      ${s.gui_url?`<a class="btn btn-sm btn-cyan" href="${b(s.gui_url)}" target="_blank">${y("open")} <span>VT</span></a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function te(){const[t,s]=await Promise.all([g("/api/diagnostics/report"),g("/api/system/capabilities")]);e("diagBadge").textContent=String(t.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${s.adb?"Var":"Yok"} • Emulator: ${s.emulator?"Var":"Yok"} • Sistem İmajı: ${(s.system_images||[]).length} • Docker: ${s.docker_available?"Aktif":"Yok"}</div>
    ${t.gaps.map(n=>`<div class="alert warn"><strong>${b(n.area)}</strong>: ${b(n.impact)}</div>`).join("")}
    ${t.events.slice(0,10).map(n=>`<div class="row-item"><span>[${b(n.severity)}] ${b(n.title)}</span><span class="pill">${n.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}async function ge(t=!1){const s=localStorage.getItem("omnibox_wizard_seen");if(!t&&s==="true")return;const n=await g("/api/installer/status").catch(()=>({}));V("OmniBox Studio — Ön Kurulum & Bileşen Sihirbazı",`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="muted">
        OmniBox Studio'nun tüm oyun ve uygulamaları tam hızda ve donanım hızlandırmalı açabilmesi için aşağıdaki motorları seçip otomatik kurabilirsiniz. Yönetici izni gerekirse Windows onay penceresi çıkar.
      </div>

      <div class="preset-grid">
        <label class="preset-card ${n.android?"":"selected"}">
          <input type="checkbox" name="setupComp" value="android" ${n.android?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${j("android",15)} Android VM &amp; Emulator ${n.android?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Gerçek Android 13 QEMU çekirdeği, Google imajı ve ADB araçları. (APK/XAPK desteği)</div>
          </div>
        </label>

        <label class="preset-card ${n.aehd?"":"selected"}">
          <input type="checkbox" name="setupComp" value="aehd" ${n.aehd?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${y("activity")} AEHD Hızlandırıcı Sürücü <span class="admin-badge">UAC İzni</span> ${n.aehd?'<span class="pill ok">Aktif</span>':""}</div>
            <div class="preset-desc">Intel &amp; AMD işlemcilerde emülatörü donanım hızında 60 FPS çalıştıran çekirdek sürücüsü.</div>
          </div>
        </label>

        <label class="preset-card ${n.sevenzip?"":"selected"}">
          <input type="checkbox" name="setupComp" value="sevenzip" ${n.sevenzip?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${y("library")} 7-Zip &amp; Evrensel Arşivleyici ${n.sevenzip?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Tüm RAR, 7Z, TAR ve Inno/NSIS kurulum paketlerini saniyeler içinde açar.</div>
          </div>
        </label>

        <label class="preset-card ${n.java?"":"selected"}">
          <input type="checkbox" name="setupComp" value="java" ${n.java?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${j("java",15)} Java JRE (Temurin 17) <span class="admin-badge">Winget</span> ${n.java?'<span class="pill ok">Kurulu</span>':""}</div>
            <div class="preset-desc">Masaüstü .jar oyunlarını ve Minecraft/Mindustry gibi oyunları doğrudan donanımda açar.</div>
          </div>
        </label>
      </div>

      <div class="loader-stage" id="wizProgBox" style="display:none;padding:12px;">
        <div class="tess-loader-box">${q(56)}</div>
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
          <button class="btn btn-primary" id="btnStartWizardSetup">${y("play")} Seçilenleri Otomatik Kur</button>
        </div>
      </div>
    </div>
  `);const i=e("btnSkipWizard");i&&(i.onclick=()=>{var a;const p=e("chkDontShowWizard");p!=null&&p.checked&&localStorage.setItem("omnibox_wizard_seen","true"),(a=e("modalGeneric"))==null||a.classList.remove("open")});const r=e("btnStartWizardSetup");r&&(r.onclick=async()=>{const p=Array.from(document.querySelectorAll('input[name="setupComp"]:checked')).map(d=>d.value);if(!p.length){h("Lütfen kurulacak en az bir bileşen seçin.","warn");return}const a=e("chkDontShowWizard");a!=null&&a.checked&&localStorage.setItem("omnibox_wizard_seen","true");const l=e("wizProgBox"),v=e("wizMsg"),u=e("wizPct"),o=e("wizFill");r.disabled=!0,l.style.display="flex",v.textContent="Kurulum başlatılıyor...";try{const d=await g("/api/installer/install",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({components:p})}),c=new EventSource(`/api/jobs/${d.job_id}/events`);c.onmessage=m=>{const k=JSON.parse(m.data);v.textContent=k.message||"",u.textContent=`${Number(k.percent||0).toFixed(1)}%`,o.style.width=`${k.percent||0}%`,k.stage==="done"?(c.close(),h("Tüm bileşenler başarıyla kuruldu!","ok"),setTimeout(()=>{var _;(_=e("modalGeneric"))==null||_.classList.remove("open")},600)):k.stage==="error"&&(c.close(),r.disabled=!1,h(k.error||"Kurulum hatası.","err"))},c.onerror=()=>{c.close(),r.disabled=!1}}catch(d){r.disabled=!1,h(d.message,"err")}})}function de(){document.querySelectorAll(".nav-pill").forEach(a=>{a.onclick=()=>K(a.dataset.tab||"url")});const t=e("btnOpenWizard");t&&(t.onclick=()=>void ge(!0));const s=e("chkCoverOverlay");s&&(s.onchange=a=>{const l=a.target.checked;fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ui_prefs:{controls:{chkCoverOverlay:l}}})}).catch(()=>{}),A&&ue(A),h(l?"Önizleme görsel üstü cam adacığa alındı.":"Önizleme görsel altına alındı.","info")}),e("btnInspect").onclick=()=>void Y(!1),e("inpUrl").onkeydown=a=>{a.key==="Enter"&&Y(!1)},e("btnOpenWinApp").onclick=()=>void x(e("btnOpenWinApp"),"Açılıyor...",()=>ee("window")),e("btnOpenIframeApp").onclick=()=>void x(e("btnOpenIframeApp"),"Açılıyor...",()=>ee("iframe")),e("btnLaunchUrl").onclick=()=>void x(e("btnLaunchUrl"),"Başlatılıyor...",()=>ve()),e("btnLiveLog").onclick=()=>void x(e("btnLiveLog"),"Log...",async()=>{const a=await g("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",a.open),h(a.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{K("engines"),h("Tanılama ve motor listesi açıldı.","info")},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void x(e("btnPickFile"),"Bekleniyor...",async()=>{const a=await g("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});a.path&&(e("inpLocalPath").value=a.path,h("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void x(e("btnPickFolder"),"Bekleniyor...",async()=>{const a=await g("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});a.path&&(e("inpLocalPath").value=a.path,h("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void x(e("btnOpenLocal"),"Açılıyor...",async()=>{const a=e("inpLocalPath").value.trim();if(!a){h("Önce dosya veya klasör seçin.","warn");return}const l=await g("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});D(l),h(`Açıldı: ${l.title}`,"ok")});const n=e("dropZone"),i=async a=>{h(`Yükleniyor: ${a.name}...`,"info");const l=new FormData;l.append("file",a),l.append("runtime_override",e("selRuntimeOverride").value),l.append("resolution",e("selResolution").value);const v=await g("/api/upload",{method:"POST",body:l});D(v),h(`Hazır: ${v.title}`,"ok")};n.onclick=()=>e("fileUpIn").click(),e("fileUpIn").onchange=a=>{var v;const l=(v=a.target.files)==null?void 0:v[0];l&&i(l).catch(u=>h(u.message,"err"))},e("folderUpIn").onchange=async a=>{const l=a.target.files;l!=null&&l.length&&await x(e("btnUploadFolder"),"Yükleniyor...",async()=>{const v=new FormData;for(const o of Array.from(l))v.append("files",o),v.append("rel_paths",o.webkitRelativePath||o.name);v.append("runtime_override",e("selRuntimeOverride").value),v.append("resolution",e("selResolution").value);const u=await g("/api/upload-multi",{method:"POST",body:v});D(u),h("Klasör yüklendi ve açıldı.","ok")})},n.ondragover=a=>{a.preventDefault(),n.classList.add("dragover")},n.ondragleave=()=>n.classList.remove("dragover"),n.ondrop=async a=>{var l,v,u,o,d;a.preventDefault(),n.classList.remove("dragover");try{const c=(l=a.dataTransfer)==null?void 0:l.items,m=c==null?void 0:c[0],k=(v=m==null?void 0:m.webkitGetAsEntry)==null?void 0:v.call(m);if(k!=null&&k.isDirectory&&c){h("Klasör yükleniyor...","info");const L=[],O=async(T,w="")=>{if(T.isFile&&T.file){const S=await new Promise($=>T.file($));L.push({file:S,rel:w+S.name})}else if(T.isDirectory&&T.createReader){const S=T.createReader();for(;;){const $=await new Promise(E=>S.readEntries(E));if(!$.length)break;for(const E of $)await O(E,`${w}${T.name}/`)}}};for(let T=0;T<c.length;T++){const w=c[T],S=(u=w.webkitGetAsEntry)==null?void 0:u.call(w);S&&await O(S)}const z=new FormData;L.forEach(T=>{z.append("files",T.file),z.append("rel_paths",T.rel)}),z.append("runtime_override",e("selRuntimeOverride").value),z.append("resolution",e("selResolution").value),D(await g("/api/upload-multi",{method:"POST",body:z})),h("Klasör hazır!","ok");return}const _=(d=(o=a.dataTransfer)==null?void 0:o.files)==null?void 0:d[0];_&&await i(_)}catch(c){h(c.message,"err")}},e("btnRefreshCache").onclick=()=>void x(e("btnRefreshCache"),"...",async()=>{await X(),h("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void x(e("btnClearCache"),"Siliniyor...",async()=>{const a=await g("/api/cache",{method:"DELETE"});await X(),h(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void x(e("btnRefreshActive"),"...",async()=>{await Z(),h("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void x(e("btnStopAll"),"Durduruluyor...",async()=>{const a=await g("/api/sessions/stop-all",{method:"POST"});await Z(),h(`${a.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void x(e("btnCheckLimits"),"Kontrol...",async()=>{var v,u;const l=`VirusTotal Dakikalık: ${((u=(v=(await g("/api/security/limits")).limits)==null?void 0:v.virustotal)==null?void 0:u.local_minute_used)??0}/4`;e("secLimitsBox").textContent=l,h(l,"info")}),e("btnSaveKeys").onclick=()=>void x(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const a=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,l=await g("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:a})});e("vaultPill").textContent=`${[l.has_vt_key,l.has_mb_key,l.has_itch_key].filter(Boolean).length} Anahtar`,h("API anahtarları kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void x(e("btnClearKeys"),"Siliniyor...",async()=>{await g("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",h("Anahtarlar temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void x(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const a=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],l={};a.forEach(u=>{var o;l[u]=((o=e(`hk_${u}`))==null?void 0:o.value.trim())||""});const v=await g("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:l})});h(`Global kısayollar aktif (${v.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void x(e("btnDiagRefresh"),"...",async()=>{await te(),h("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void x(e("btnDiagClear"),"...",async()=>{await g("/api/diagnostics",{method:"DELETE"}),await te(),h("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void x(e("btnRunLocal"),"Başlatılıyor...",be),e("btnStopLocal").onclick=()=>void x(e("btnStopLocal"),"Durduruluyor...",async()=>{f&&(await g(`/api/session/${f.session_id}/stop-local`,{method:"POST"}),h("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void x(e("btnFocusLocal"),"...",async()=>{if(!f)return;const a=await g(`/api/session/${f.session_id}/focus`,{method:"POST"});h(a.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",a.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void x(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{f&&(D(await g(`/api/session/${f.session_id}/unpack-installer`,{method:"POST"})),h("Kurulum paketi çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>Se(),e("btnFull").onclick=()=>he(),window.addEventListener("keydown",a=>{a.key==="Escape"&&document.body.classList.contains("is-stage-fullscreen")&&me()}),e("btnVpad").onclick=()=>{const a=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",a),h(a?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var a;f&&(f.kind==="browser"?(a=e("playerIframe").contentWindow)==null||a.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${f.session_id}/screenshot`,"_blank"),h("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void x(e("btnFreeze"),"İşleniyor...",async()=>{var v,u;if(!f)return;const a=f.session_id,l=e("playerIframe");f.is_frozen?(await g(`/api/session/${a}/unfreeze`,{method:"POST"}),U(!1),(v=l.contentWindow)==null||v.postMessage({type:"unfreeze"},"*"),h("Uygulama devam ettirildi.","ok")):(await g(`/api/session/${a}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),U(!0),(u=l.contentWindow)==null||u.postMessage({type:"freeze"},"*"),h("Uygulama donduruldu.","warn"))}),e("btnQuickSnap").onclick=()=>void x(e("btnQuickSnap"),"Kaydediliyor...",async()=>{f&&(await g(`/api/session/${f.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),f.snapshot_count=(f.snapshot_count||0)+1,e("snapCnt").textContent=String(f.snapshot_count),h("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void x(e("btnSnapsModal"),"...",async()=>{if(!f)return;const a=await g(`/api/session/${f.session_id}/snapshots`);V("Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${f.session_id}/export-saves">${y("download")} <span>.ZIP İndir</span></a>
      </div>
      ${a.snapshots.map(l=>`
        <div class="row-item">
          <div><strong>${b(l.label)}</strong><div class="muted">${new Date(l.created_at*1e3).toLocaleString()} • ${R(l.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${b(l.snapshot_id)}">${y("restore")} <span>Geri Yükle</span></button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(l=>{l.onclick=()=>void x(l,"Yükleniyor...",async()=>{var u;(await g(`/api/session/${f.session_id}/snapshots/${encodeURIComponent(l.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((u=e("playerIframe").contentWindow)==null||u.postMessage({type:"restore_emu_state",snapshot_id:l.dataset.res},"*")),e("modalGeneric").classList.remove("open"),h("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void x(e("btnFilesModal"),"...",async()=>{if(!f)return;const a=await g(`/api/session/${f.session_id}/files`);V("Dosyalar & Giriş Noktası",`
      ${(f.candidates||[]).map(l=>`
        <div class="row-item"><code>${b(l.path)}</code><button class="btn btn-sm btn-primary" data-ent="${b(l.path)}">${y("play")} <span>Başlat</span></button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${a.files.map(l=>`<div class="row-item"><span class="mono">${b(l.path)}</span><span class="muted">${R(l.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(l=>{l.onclick=()=>void x(l,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),D(await g(`/api/session/${f.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:l.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),h(`Giriş noktası değiştirildi: ${l.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void x(e("btnSecModal"),"Taranıyor...",async()=>{if(!f)return;V("Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${q(56)}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Defender &amp; VT Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const a=await g("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:f.session_id,use_defender:!0})});f.security_report=a;const l=a.verdict==="threat"?"err":a.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${l}"><strong>${b(a.verdict.toUpperCase())}</strong> • ${b(a.filename)}<div class="mono">${b(a.sha256)}</div></div>
      ${(a.reasons||[]).map(v=>`<div class="row-item">${b(v)}</div>`).join("")}
      ${a.gui_url?`<a class="btn btn-cyan" href="${b(a.gui_url)}" target="_blank">${y("open")} <span>VirusTotal Sayfası</span></a>`:""}
    `,h(`Tarama: ${a.verdict.toUpperCase()}`,l==="err"?"err":l==="warn"?"warn":"ok")});const r=new Map,p=(a,l)=>{if(!f)return;const v={ArrowUp:"ArrowUp",ArrowDown:"ArrowDown",ArrowLeft:"ArrowLeft",ArrowRight:"ArrowRight",Enter:"Enter",Shift:"ShiftLeft"," ":"Space",z:"KeyZ",x:"KeyX",a:"KeyA",b:"KeyB"},u={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39,Enter:13,Shift:16," ":32,z:90,x:88,a:65,b:66};if(f.kind==="browser"){const o=e("playerIframe"),d=o==null?void 0:o.contentWindow;d==null||d.postMessage({type:"retro_key",key:a,down:l},"*");try{if(d!=null&&d.document){const c=new KeyboardEvent(l?"keydown":"keyup",{key:a,code:v[a]||a,keyCode:u[a]||0,which:u[a]||0,bubbles:!0,cancelable:!0});(d.document.activeElement||d.document.body||d.document).dispatchEvent(c)}}catch{}}else fetch(`/api/session/${f.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:a,down:l})}).catch(()=>{})};document.querySelectorAll(".vpad-btn").forEach(a=>{const l=a.dataset.key||"";a.onpointerdown=u=>{u.preventDefault();try{a.setPointerCapture(u.pointerId)}catch{}r.set(u.pointerId,l),a.classList.add("is-pressed"),p(l,!0)};const v=u=>{if(!r.has(u.pointerId))return;const o=r.get(u.pointerId);r.delete(u.pointerId),a.classList.remove("is-pressed"),p(o,!1)};a.onpointerup=v,a.onpointercancel=v})}function F(t){const s=e("updRepo"),n=e("updChannel"),i=e("updBranch"),r=e("updAutoCheck"),p=e("updToken"),a=e("updStatePill"),l=e("btnUpdApply"),v=e("btnUpdRollback"),u=e("btnHdrUpdate"),o=e("updInfoBox"),d=e("updLogBox");if(s&&t.repo&&!s.matches(":focus")&&(s.value=t.repo),n&&(t.channel==="releases"||t.channel==="branch")&&(n.value=t.channel),i&&t.branch&&!i.matches(":focus")&&(i.value=t.branch),r&&(r.checked=t.auto_check!==!1),p&&t.has_token&&(p.placeholder=`Kayıtlı token (${t.token_masked})`),v&&(v.style.display=t.backups&&t.backups.length>0?"inline-flex":"none"),l&&(l.style.display=t.update_available?"inline-flex":"none",t.latest_version&&(l.innerHTML=`${y("download")} <span>Güncelle (${b(t.latest_version)})</span>`)),u&&(u.style.display=t.update_available?"inline-flex":"none",t.latest_version&&(u.innerHTML=`${y("download")} <span>${b(t.latest_version)}</span>`)),a&&(t.last_error?(a.className="pill err",a.textContent="Hata"):t.update_available?(a.className="pill ok",a.textContent=`Yeni: ${t.latest_version}`):t.last_check>0?(a.className="pill cyan",a.textContent=`Güncel (${t.current_version})`):(a.className="pill",a.textContent=`${t.current_version}`)),o){const c=t.last_check>0?new Date(t.last_check*1e3).toLocaleString():"Henüz kontrol edilmedi";o.innerHTML=t.last_error?`<div class="alert err">${b(t.last_error)}</div>`:`Mevcut: <strong>${b(t.current_version)}</strong> • Son kontrol: ${b(c)}`}if(d){const c=[];if(t.releases&&t.releases.length>0){c.push('<div class="muted" style="font-weight:700;margin-top:4px;">Sürüm Notları (Releases)</div>');for(const m of t.releases){const k=m.published_at?new Date(m.published_at).toLocaleDateString():"";c.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <strong>${b(m.name||m.tag)}</strong>
              <span class="muted mono">${b(m.tag)} ${k?"• "+b(k):""}</span>
            </div>
            <pre class="upd-body">${b(m.body||"(Açıklama yok)")}</pre>
            ${m.html_url?`<a class="btn btn-sm" href="${b(m.html_url)}" target="_blank">${y("open")} <span>GitHub'da Aç</span></a>`:""}
          </div>
        `)}}if(t.commits&&t.commits.length>0){c.push('<div class="muted" style="font-weight:700;margin-top:6px;">Son Değişiklikler (Commits)</div>');for(const m of t.commits.slice(0,12)){const k=m.date?new Date(m.date).toLocaleString():"";c.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <span class="pill mono">${b(m.sha)}</span>
              <span class="muted">${b(m.author)} ${k?"• "+b(k):""}</span>
            </div>
            <div style="font-size:12px;white-space:pre-wrap;">${b(m.message)}</div>
          </div>
        `)}}d.innerHTML=c.length>0?c.join(""):'<div class="muted">Güncelleme loglarını görmek için depo adını girip kontrol edin.</div>'}}function pe(){const t=e("btnHdrUpdate");t&&(t.onclick=()=>K("settings"));const s=e("btnUpdSave");s&&(s.onclick=()=>void x(s,"Kaydediliyor...",async()=>{var l,v,u,o,d;const p=((l=e("updToken"))==null?void 0:l.value.trim())||"",a=await g("/api/updater/config",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:((v=e("updRepo"))==null?void 0:v.value.trim())||"",channel:((u=e("updChannel"))==null?void 0:u.value)||"releases",branch:((o=e("updBranch"))==null?void 0:o.value.trim())||"main",auto_check:((d=e("updAutoCheck"))==null?void 0:d.checked)??!0,github_token:p||null})});F(a),h("GitHub güncelleme ayarları kaydedildi.","ok")}));const n=e("btnUpdCheck");n&&(n.onclick=()=>void x(n,"Kontrol...",async()=>{var l,v,u,o,d;const p=((l=e("updRepo"))==null?void 0:l.value.trim())||"";p&&await g("/api/updater/config",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:p,channel:((v=e("updChannel"))==null?void 0:v.value)||"releases",branch:((u=e("updBranch"))==null?void 0:u.value.trim())||"main",auto_check:((o=e("updAutoCheck"))==null?void 0:o.checked)??!0,github_token:((d=e("updToken"))==null?void 0:d.value.trim())||null})});const a=await g("/api/updater/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:p})});F(a),h(a.update_available?`Yeni sürüm var: ${a.latest_version}`:"Uygulama güncel!",a.update_available?"ok":"info")}));const i=e("btnUpdApply");i&&(i.onclick=()=>void x(i,"Güncelleniyor...",async()=>{const p=await g("/api/updater/apply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});h(`Güncellendi (${p.version}, ${p.files_updated} dosya). Uygulamayı yeniden başlatın!`,"ok");const a=await g("/api/updater/status");F(a)}));const r=e("btnUpdRollback");r&&(r.onclick=()=>void x(r,"Geri alınıyor...",async()=>{const p=await g("/api/updater/rollback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});h(`Yedekten geri yüklendi (${p.files_restored} dosya). Yeniden başlatın!`,"warn")}))}async function Ce(){try{const t=await g("/api/updater/status");if(F(t),t.repo&&t.auto_check){const s=await g("/api/updater/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});F(s)}}catch{}}async function Te(){var n,i,r,p,a,l,v,u;window.addEventListener("error",o=>{const d=o.message||"Arayüz hatası";try{h(d,"err")}catch{}console.error("[OmniBox UI ERR]",d,o.error)}),window.addEventListener("unhandledrejection",o=>{var c;const d=((c=o.reason)==null?void 0:c.message)||String(o.reason||"");if(d){try{h(d,"err")}catch{}console.error("[OmniBox PROMISE ERR]",d)}});try{await ae()}catch(o){console.error(o)}try{le()}catch(o){console.error(o)}try{ne()}catch(o){console.error("initFramelessWindow:",o)}try{re()}catch(o){console.error("renderPresetsAndEngines:",o)}try{de()}catch(o){console.error("wireEvents:",o);try{h("Olay bağlama hatası: "+String(o),"err")}catch{}}try{pe()}catch(o){console.error("wireUpdaterEvents:",o)}try{oe()}catch(o){console.error("initGlobalTooltip:",o)}document.addEventListener("click",o=>{const d=o.target;if(!d)return;const c=d.closest(".nav-pill");if(c&&c.dataset.tab)try{K(c.dataset.tab)}catch{}});try{await ae()}catch(o){console.error(o)}try{le()}catch(o){console.error(o)}try{ne()}catch(o){console.error("initFramelessWindow:",o)}try{re()}catch(o){console.error("renderPresetsAndEngines:",o)}try{de()}catch(o){console.error("wireEvents:",o);try{h("Olay bağlama hatası: "+String(o),"err")}catch{}}try{pe()}catch(o){console.error("wireUpdaterEvents:",o)}try{oe()}catch(o){console.error("initGlobalTooltip:",o)}document.addEventListener("click",o=>{const d=o.target;if(!d)return;const c=d.closest(".nav-pill");if(c&&c.dataset.tab)try{K(c.dataset.tab)}catch{}}),window.launchAndroidVmSession=(o,d)=>{var c,m;(m=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||m.postMessage({type:"vm_launch_confirmed",gpu_mode:(d==null?void 0:d.gpu_mode)||"angle_indirect",resolution:(d==null?void 0:d.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(o,d="auto")=>{var c,m,k,_;if(f)try{const L=await g(`/api/session/${f.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:d})});(m=(c=e("playerIframe"))==null?void 0:c.contentWindow)==null||m.postMessage({type:"android_launch_status",message:L.message||L.backend},"*")}catch(L){(_=(k=e("playerIframe"))==null?void 0:k.contentWindow)==null||_.postMessage({type:"android_launch_status",message:L.message},"*")}};try{const o=await g("/api/health"),d=e("hdrVer");d&&(d.textContent=`${o.version}`);const c=e("diagBadge");c&&(c.textContent=String(o.diagnostics_count||0));const m=e("btnLiveLog");m&&m.classList.toggle("is-active",!!o.live_log_open)}catch{}try{const o=await g("/api/settings"),d=((i=(n=o.settings)==null?void 0:n.hotkeys)==null?void 0:i.bindings)||{};Object.keys(d).forEach(L=>{const O=e(`hk_${L}`);O&&d[L]&&(O.value=d[L])});const c=[(r=o.secrets)==null?void 0:r.has_vt_key,(p=o.secrets)==null?void 0:p.has_mb_key,(a=o.secrets)==null?void 0:a.has_itch_key].filter(Boolean).length,m=e("vaultPill");m&&(m.textContent=`${c} Anahtar`);const k=!!((u=(v=(l=o.settings)==null?void 0:l.ui_prefs)==null?void 0:v.controls)!=null&&u.chkCoverOverlay),_=e("chkCoverOverlay");_&&(_.checked=k)}catch{}window.setInterval(async()=>{var o,d;try{const c=await g("/api/hotkeys/events");for(const m of c.events)m.ts<=se||(se=m.ts,m.action==="fullscreen"?he():m.action==="vpad"?(o=e("btnVpad"))==null||o.click():m.action==="freeze"?(U(!0),h("Global kısayol: Donduruldu","warn")):m.action==="unfreeze"?(U(!1),h("Global kısayol: Devam","ok")):m.action==="livelog"&&((d=e("btnLiveLog"))==null||d.classList.toggle("is-active",!!m.open)))}catch{}},700);const t=new URLSearchParams(location.search),s=t.get("url");if(s){const o=e("inpUrl");o&&(o.value=s),await Y(t.get("autolaunch")==="1")}setTimeout(()=>{Ce()},300),setTimeout(()=>{ge(!1)},650)}Te();
