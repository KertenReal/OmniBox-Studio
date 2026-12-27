(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const r of i.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&s(r)}).observe(document,{childList:!0,subtree:!0});function n(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(a){if(a.ep)return;a.ep=!0;const i=n(a);fetch(a.href,i)}})();async function h(t,o={}){const n=await fetch(t,o),s=(n.headers.get("content-type")||"").toLowerCase();let a={};if(s.includes("application/json"))a=await n.json().catch(()=>({}));else{const i=await n.text().catch(()=>"");try{a=JSON.parse(i)}catch{a={detail:i}}}if(!n.ok)throw new Error(String(a.detail||`HTTP ${n.status}`));return a}function m(t){return String(t??"").replace(/[&<>"']/g,o=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[o]||o)}function I(t){return!t||t<=0?"":t>=1024**3?`${(t/1024**3).toFixed(2)} GB`:t>=1024**2?`${(t/1024**2).toFixed(1)} MB`:`${Math.max(1,Math.round(t/1024))} KB`}let J={};async function X(){try{const t=await fetch("/static/icons/manifest.json");t.ok&&(J=await t.json())}catch{J={}}}function B(t,o=16){const n=t.toLowerCase().replace(/[^a-z0-9_-]/g,""),s=J[n]||`${n}.svg`;return`<span class="brand-ic" style="width:${o}px;height:${o}px;">
    <img src="/static/icons/${m(s)}" alt="" width="${o}" height="${o}"
      onerror="this.style.display='none';" />
  </span>`}function u(t,o=14){const n=o,s=`width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-ic"`,a=`width="${n}" height="${n}" viewBox="0 0 24 24" fill="currentColor" class="ui-ic"`;switch(t){case"apply":return`<svg ${s}><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>`;case"pin":return`<svg ${s}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;case"globe":return`<svg ${s}><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.8 9.2h18.4M2.8 14.8h18.4"/></svg>`;case"folder":return`<svg ${s}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;case"file":return`<svg ${s}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;case"library":return`<svg ${s}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;case"activity":return`<svg ${s}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;case"shield":return`<svg ${s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"settings":return`<svg ${s}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;case"tools":return`<svg ${s}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;case"terminal":return`<svg ${s}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;case"stethoscope":return`<svg ${s}><path d="M6 3v5a5 5 0 0 0 10 0V3"/><path d="M5 3h2m8 0h2"/><path d="M11 13v3.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="20" cy="11" r="2"/></svg>`;case"open":return`<svg ${s}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;case"window":return`<svg ${s}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>`;case"display":return`<svg ${s}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;case"resize":return`<svg ${s}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;case"broom":return`<svg ${s}><path d="m18 15-6-6"/><path d="m14 19-3-3"/><path d="m9 22 12-12a3 3 0 0 0-4.24-4.24L4.76 17.76a3 3 0 0 0 4.24 4.24Z"/></svg>`;case"play":return`<svg ${a}><polygon points="5 3 19 12 5 21 5 3"/></svg>`;case"stop":return`<svg ${a}><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;case"freeze":return`<svg ${s}><path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 10l3-.8-.8-3M19.5 14l-3 .8.8 3M19.5 10l-3-.8.8-3M4.5 14l3 .8-.8 3"/></svg>`;case"save":return`<svg ${s}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`;case"snapshots":return`<svg ${s}><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>`;case"vpad":return`<svg ${s}><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`;case"camera":return`<svg ${s}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;case"files":return`<svg ${s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;case"fullscreen":return`<svg ${s}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;case"close":return`<svg ${s}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;case"trash":return`<svg ${s}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;case"restore":return`<svg ${s}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;case"download":return`<svg ${s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;case"refresh":return`<svg ${s}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;case"key":return`<svg ${s}><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.8 12.2 8.7-8.7M16 7l3 3M13.5 9.5l2.5 2.5"/></svg>`;case"tesseract":return`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="ui-ic">
        <rect x="2" y="2" width="20" height="20" rx="3" stroke-opacity="0.85"/>
        <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke-opacity="0.6"/>
        <line x1="2" y1="2" x2="6.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="2" x2="17.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="22" x2="17.5" y2="17.5" stroke-opacity="0.8"/>
        <line x1="2" y1="22" x2="6.5" y2="17.5" stroke-opacity="0.8"/>
      </svg>`;default:return`<svg ${s}><circle cx="12" cy="12" r="10"/></svg>`}}function Q(){var g;const t=window.desktopAPI,o=document.getElementById("btnWinPin"),n=document.getElementById("btnWinMin"),s=document.getElementById("btnWinMax"),a=document.getElementById("btnWinClose"),i='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',r='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';if(t){document.body.classList.add("desktop-shell-mode","ipc-window-mode"),o&&(o.onclick=async()=>{const l=await t.togglePin();o.classList.toggle("is-active",!!l)}),n&&(n.onclick=()=>{t.minimize()}),s&&(s.onclick=async()=>{const l=await t.toggleMaximize();s.innerHTML=l?r:i}),a&&(a.onclick=()=>{t.close()});const b=document.querySelector(".titlebar-drag-area");b&&t.dragStart&&t.dragMove&&t.dragEnd&&(b.ondblclick=async l=>{var d;if((d=l.target)!=null&&d.closest("button,input,select,a"))return;const c=await t.toggleMaximize();s&&(s.innerHTML=c?r:i)},b.onpointerdown=l=>{var k;if(l.button!==0||(k=l.target)!=null&&k.closest("button,input,select,a"))return;l.preventDefault();try{b.setPointerCapture(l.pointerId)}catch{}t.dragStart();let c=0;const d=()=>{c||(c=requestAnimationFrame(()=>{c=0,t.dragMove()}))},y=x=>{c&&cancelAnimationFrame(c),b.removeEventListener("pointermove",d),b.removeEventListener("pointerup",y),b.removeEventListener("pointercancel",y);try{b.releasePointerCapture(x.pointerId)}catch{}t.dragEnd()};b.addEventListener("pointermove",d),b.addEventListener("pointerup",y),b.addEventListener("pointercancel",y)}),t.resizeStart&&t.resizeMove&&t.resizeEnd&&document.querySelectorAll(".win-edge").forEach(l=>{l.onpointerdown=c=>{if(c.button!==0)return;c.preventDefault(),c.stopPropagation();const d=l.dataset.edge||"se";try{l.setPointerCapture(c.pointerId)}catch{}t.resizeStart(d);let y=0;const k=()=>{y||(y=requestAnimationFrame(()=>{y=0,t.resizeMove()}))},x=w=>{y&&cancelAnimationFrame(y),l.removeEventListener("pointermove",k),l.removeEventListener("pointerup",x),l.removeEventListener("pointercancel",x);try{l.releasePointerCapture(w.pointerId)}catch{}t.resizeEnd()};l.addEventListener("pointermove",k),l.addEventListener("pointerup",x),l.addEventListener("pointercancel",x)}});return}const p=(g=window.pywebview)==null?void 0:g.api;p&&(document.body.classList.add("desktop-shell-mode"),o&&(o.onclick=async()=>{const b=await p.toggle_pin();o.classList.toggle("is-active",!!b)}),n&&(n.onclick=()=>{p.minimize()}),s&&(s.onclick=async()=>{const b=await p.toggle_maximize();s.innerHTML=b?r:i}),a&&(a.onclick=()=>{p.close()}))}const ye=[{label:"Excalidraw",slug:"excalidraw",url:"https://excalidraw.com"},{label:"Photopea",slug:"photopea",url:"https://www.photopea.com"},{label:"Diagrams.net",slug:"diagramsdotnet",url:"https://app.diagrams.net"},{label:"F-Droid",slug:"fdroid",url:"https://f-droid.org/packages/org.fdroid.fdroid/"},{label:"Archive.org",slug:"internetarchive",url:"https://archive.org"},{label:"GitLab",slug:"gitlab",url:"https://gitlab.com"},{label:"Hugging Face",slug:"huggingface",url:"https://huggingface.co"},{label:"scoop:7zip",slug:"scoop",url:"scoop:7zip"},{label:"Yerel APK / XAPK / EXE",slug:"android",url:"",action:"local"}],me=[{name:"Windows / Wine Sandbox",slug:"windows",desc:"Job Object + AppData İzolasyonu"},{name:"Linux ELF / Docker",slug:"linux",desc:"Ağsız VNC Konteyner"},{name:"Android VM / APK / XAPK",slug:"android",desc:"QEMU + ADB + Split + OBB"},{name:"macOS (.app / .dmg)",slug:"apple",desc:"Arşiv İnceleme"},{name:"HTML5 / WebGL",slug:"html5",desc:"COOP / SharedArrayBuffer"},{name:"WebAssembly / x86 VM",slug:"webassembly",desc:"v86 ISO/IMG & WASM-4"},{name:"Godot Engine",slug:"godot",desc:"PCK / WebAssembly"},{name:"Unity",slug:"unity",desc:"UnityPlayer / WebGL"},{name:"Unreal Engine",slug:"unreal",desc:"Shipping / Pak"},{name:"RetroArch (Nostalgist)",slug:"retroarch",desc:"PICO-8, TIC-80, DOOM, Konsollar"},{name:"DOSBox / js-dos",slug:"dosbox",desc:"MS-DOS & DOSBox-X"},{name:"Ruffle Flash",slug:"ruffle",desc:"SWF WebAssembly"},{name:"LÖVE 2D (Love.js)",slug:"love2d",desc:".love & main.lua"},{name:"Java / CheerpJ",slug:"java",desc:"OpenJDK 8/11/17/21 & Yerel JVM"},{name:"Python / Pyodide",slug:"python",desc:"Tarayıcı & Pygame Sandbox"},{name:"Electron / ASAR",slug:"electron",desc:"Masaüstü Uygulama Çözücü"},{name:"Docker Engine",slug:"docker",desc:"Konteyner İzolasyonu"},{name:"7-Zip & Evrensel Arşiv",slug:"7zip",desc:"7Z, RAR, ZIP, TAR, MSI, NSIS"},{name:"Itch.io",slug:"itchdotio",desc:"Doğrudan & API Entegrasyonu"},{name:"Game Jolt",slug:"gamejolt",desc:"Oyun Sayfası & Build Çözücü"},{name:"Newgrounds",slug:"newgrounds",desc:"Portal Oyunları (SWF / HTML5)"},{name:"GitHub Releases",slug:"github",desc:"Sürüm & Repo Çözücü"},{name:"GitLab & Codeberg",slug:"gitlab",desc:"Release & Kaynak Arşivleri"},{name:"F-Droid",slug:"fdroid",desc:"Açık Kaynak Android Deposu"},{name:"Internet Archive",slug:"internetarchive",desc:"ROM, ISO, Yazılım Arşivi"},{name:"Hugging Face",slug:"huggingface",desc:"Spaces & Model/Kod Depoları"},{name:"SourceForge",slug:"sourceforge",desc:"Açık Kaynak İndirmeleri"},{name:"PyPI & npm",slug:"pypi",desc:"Python (.whl) & Node (.tgz)"},{name:"Scoop & WinGet",slug:"scoop",desc:"Taşınabilir Paket Manifestleri"},{name:"VirusTotal & Defender",slug:"virustotal",desc:"SHA-256 + MalwareBazaar + PE"}],Z={itch:{slug:"itchdotio",label:"itch.io"},github:{slug:"github",label:"GitHub"},gitlab:{slug:"gitlab",label:"GitLab"},fdroid:{slug:"fdroid",label:"F-Droid"},archive:{slug:"internetarchive",label:"Archive.org"},huggingface:{slug:"huggingface",label:"Hugging Face"},scoop:{slug:"scoop",label:"Scoop"},winget:{slug:"windows",label:"WinGet"},pypi:{slug:"pypi",label:"PyPI"},npm:{slug:"npm",label:"npm"},sourceforge:{slug:"sourceforge",label:"SourceForge"},apkpure:{slug:"android",label:"APKPure"},apkmirror:{slug:"android",label:"APKMirror"},happymod:{slug:"android",label:"HappyMod"},uptodown:{slug:"android",label:"Uptodown"},apkvision:{slug:"android",label:"APKVision"},playstore:{slug:"android",label:"Google Play"},"apk-site":{slug:"android",label:"Android APK"},portableapps:{slug:"windows",label:"PortableApps"}};function he(t,o){const n=(t||"").toLowerCase();if(Z[n])return Z[n];const s=(o||"").toLowerCase();return s.includes("excalidraw.com")?{slug:"excalidraw",label:"Excalidraw"}:s.includes("photopea.com")?{slug:"photopea",label:"Photopea"}:s.includes("diagrams.net")?{slug:"diagramsdotnet",label:"Diagrams.net"}:s.includes("itch.io")?{slug:"itchdotio",label:"itch.io"}:s.includes("github.com")?{slug:"github",label:"GitHub"}:s.includes("gitlab.com")?{slug:"gitlab",label:"GitLab"}:s.includes("huggingface.co")||s.includes("hf.space")?{slug:"huggingface",label:"Hugging Face"}:s.includes("archive.org")?{slug:"internetarchive",label:"Archive.org"}:s.includes("f-droid.org")?{slug:"fdroid",label:"F-Droid"}:{slug:"html5",label:n||"Kaynak"}}function ge(){return`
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
  `}let S=null,f=null,C=null,j=null,M=null,P=null,T=null,K=null,ee=0,F="";function U(t=58){return`<img src="/static/ob-loadani.svg" class="ob-loadani-img" style="width:${t}px;height:${t}px;" alt="" onerror="if(!this.dataset.f){this.dataset.f='1';this.src='/static/icons/ob-loadani.svg';}else{this.src='/static/logo.svg';}" />`}function be(t,o=""){const n=t.extra_meta;if(t.kind==="local-android"&&(n!=null&&n.has_icon))return`<img class="stage-tab-thumb" src="/sandbox-assets/${m(t.session_id)}/__android_bundle/__app_icon.png" alt="" onerror="this.style.display='none';" />`;if(o)return`<img class="stage-tab-thumb" src="${m(o)}" alt="" onerror="this.style.display='none';" />`;const s=(t.runtime||"").toLowerCase(),a=s.includes("android")?"android":s.includes("wine")||s.includes("windows")?"windows":s.includes("linux")?"linux":s.includes("python")||s==="pyodide"?"python":s.includes("java")||s==="cheerpj"?"java":s==="jsdos"?"dosbox":s==="ruffle"?"ruffle":s==="lovejs"?"love2d":s==="nostalgist"||s==="emulatorjs"?"retroarch":"html5";return B(a,15)}function te(){if(e("omniTooltip"))return;const t=document.createElement("div");t.id="omniTooltip",t.className="omni-tooltip",document.body.appendChild(t);let o=null;const n=()=>{o=null,t.classList.remove("show")},s=(a,i)=>{const p=t.offsetWidth||160,g=t.offsetHeight||30,b=Math.min(window.innerWidth-p-12,Math.max(12,a+12)),l=i+18+g>window.innerHeight-12?Math.max(12,i-g-10):i+18;t.style.left=`${b}px`,t.style.top=`${l}px`};document.addEventListener("mouseover",a=>{var p;const i=(p=a.target)==null?void 0:p.closest("[data-tip], .nav-pill, .row-item strong, .upload-row span, #sessTitle");if(!i){n();return}let r=i.getAttribute("data-tip")||"";if(r||i.scrollWidth>i.clientWidth+2&&(r=(i.textContent||"").trim()),!r){n();return}o=i,t.textContent=r,t.classList.add("show"),s(a.clientX,a.clientY)}),document.addEventListener("mousemove",a=>{o&&s(a.clientX,a.clientY)}),document.addEventListener("mouseout",a=>{o&&!o.contains(a.relatedTarget)&&n()})}function e(t){return document.getElementById(t)}function v(t,o="info"){var a;const n=e("toastStack");if(!n)return;for(;n.children.length>=4;)(a=n.firstElementChild)==null||a.remove();const s=document.createElement("div");s.className=`toast ${o}`,s.textContent=t,n.appendChild(s),window.setTimeout(()=>{s.style.opacity="0",s.style.transition="opacity 0.2s",window.setTimeout(()=>s.remove(),220)},o==="err"?5e3:2800)}async function $(t,o,n){if(t!=null&&t.disabled)return;const s=t==null?void 0:t.querySelector(".btn-lbl"),a=s?s.innerHTML:t?t.innerHTML:"";if(t){t.disabled=!0;const i=`<span class="spin"></span> ${m(o)}`;s?s.innerHTML=i:t.innerHTML=i}try{await n()}catch(i){v(i.message||"İşlem başarısız.","err")}finally{t&&(t.disabled=!1,s?s.innerHTML=a:t.innerHTML=a)}}function ae(){const t=e("app");t&&(t.innerHTML=`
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
          <button class="btn btn-sm no-drag" id="btnWinPin" title="Üstte Tut">${u("pin",12)}</button>
          <button class="btn btn-sm no-drag" id="btnWinMin" title="Küçült"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="3" y1="8" x2="13" y2="8"/></svg></button>
          <button class="btn btn-sm no-drag" id="btnWinMax" title="Büyüt"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg></button>
          <button class="btn btn-sm btn-danger no-drag" id="btnWinClose" title="Kapat">${u("close",12)}</button>
        </div>
      </div>
      <div class="header-toolbar">
        <div class="quick-tools">
          <button class="btn btn-sm" id="btnLiveLog">${u("terminal")} <span>Log</span></button>
          <button class="btn btn-sm btn-ok" id="btnHdrUpdate" style="display:none;"></button>
          <button class="btn btn-sm" id="btnDiagQuick">${u("stethoscope")} <span>Rapor (<span id="diagBadge">0</span>)</span></button>
          
        </div>

        <nav class="nav-pills">
          <button class="nav-pill nav-pill-stage" id="navStagePill" data-tab="stage" style="display:none;"></button>
          <button class="nav-pill active" data-tab="url">${u("globe")} <span>Web &amp; URL</span></button>
          <button class="nav-pill" data-tab="local">${u("folder")} <span>Bilgisayardan Aç</span></button>
          <button class="nav-pill" data-tab="cache">${u("library")} <span>Kütüphane</span></button>
          <button class="nav-pill" data-tab="active">${u("activity")} <span>Çalışanlar</span></button>
          <button class="nav-pill" data-tab="security">${u("shield")} <span>Güvenlik &amp; VT</span></button>
          <button class="nav-pill" data-tab="settings">${u("settings")} <span>Ayarlar</span></button>
          <button class="nav-pill" data-tab="engines">${u("tools")} <span>Destek &amp; Motorlar</span></button>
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
                <span class="btn-lbl">${u("tesseract",15)} <span>Çözümle &amp; Başlat</span></span>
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
            <div class="tess-loader-box">${U(58)}</div>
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
              <button class="btn btn-primary" id="btnOpenWinApp">${u("window")} <span>Uygulama Penceresinde Aç</span></button>
              <button class="btn btn-cyan" id="btnOpenIframeApp">${u("display")} <span>Gömülü Aç</span></button>
            </div>
            <div id="insUploadsList" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div id="insLaunchBar" style="display:none;justify-content:flex-end;">
              <button class="btn btn-primary" id="btnLaunchUrl">${u("play")} <span>İndir &amp; Başlat</span></button>
            </div>
          </div>

          <div class="loader-stage" id="jobCard" style="display:none;">
            <div class="tess-loader-box">${U(58)}</div>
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
              <button class="btn" id="btnPickFile">${u("file")} <span>Dosya Seç</span></button>
              <button class="btn" id="btnPickFolder">${u("folder")} <span>Klasör Seç</span></button>
              <button class="btn btn-primary" id="btnOpenLocal">${u("play")} <span>Başlat</span></button>
            </div>
            <div class="dropzone" id="dropZone">
              ${ge()}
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
                <button class="btn btn-sm" id="btnRefreshCache">${u("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnClearCache">${u("trash")} <span>Temizle</span></button>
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
                <button class="btn btn-sm" id="btnRefreshActive">${u("refresh")} <span>Yenile</span></button>
                <button class="btn btn-sm btn-danger" id="btnStopAll">${u("stop")} <span>Tümünü Durdur</span></button>
              </div>
            </div>
            <div id="activeList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-security" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Güvenlik Kalkanı &amp; API Kotası</span>
              <button class="btn btn-sm btn-cyan" id="btnCheckLimits">${u("shield")} <span>Kota Kontrolü</span></button>
            </div>
            <div id="secLimitsBox" class="alert info">Oturum açıkken üstteki Güvenlik düğmesinden SHA-256, PE, Windows Defender ve VirusTotal taraması başlatabilirsiniz.</div>
            <div id="secHistList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <section class="tab-sec" id="sec-settings" style="display:none;">
          <div class="card">
            <div class="card-h">
              <span>Önizleme &amp; Kurulum Sihirbazı</span>
              <button class="btn btn-sm btn-cyan" id="btnOpenWizard">${u("tools")} <span>Bileşen &amp; Kurulum Sihirbazı</span></button>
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
              <button class="btn btn-primary" id="btnSaveKeys">${u("save")} <span>Kaydet</span></button>
              <button class="btn btn-danger" id="btnClearKeys">${u("trash")} <span>Temizle</span></button>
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
            <button class="btn btn-cyan" id="btnSaveHotkeys" style="align-self:flex-start;">${u("apply")} <span>Uygula</span></button>
          </div>
          <div class="card" id="githubUpdaterCard">
            <div class="card-h">
              <span>${u("download")} GitHub Güncelleme &amp; Değişiklik Logları</span>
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
              <button class="btn" id="btnUpdSave">${u("save")} <span>Kaydet</span></button>
              <button class="btn btn-cyan" id="btnUpdCheck">${u("refresh")} <span>Güncellemeleri Kontrol Et</span></button>
              <button class="btn btn-primary" id="btnUpdApply" style="display:none;">${u("download")} <span>Güncelle</span></button>
              <button class="btn btn-warn" id="btnUpdRollback" style="display:none;">${u("restore")} <span>Yedekten Geri Al</span></button>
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
                <button class="btn btn-sm" id="btnDiagRefresh">${u("refresh")} <span>Yenile</span></button>
                <a class="btn btn-sm btn-cyan" href="/api/diagnostics/download?fmt=md">${u("download")} <span>.MD İndir</span></a>
                <button class="btn btn-sm btn-danger" id="btnDiagClear">${u("trash")} <span>Temizle</span></button>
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
          <button class="btn btn-sm btn-cyan" id="btnSecModal">${u("shield")} <span>Güvenlik</span></button>
          <button class="btn btn-sm" id="btnFreeze">${u("freeze")} <span>Dondur</span></button>
          <button class="btn btn-sm" id="btnQuickSnap">${u("save")} <span>Kaydet</span></button>
          <button class="btn btn-sm" id="btnSnapsModal">${u("snapshots")} <span>Kayıtlar (<span id="snapCnt">0</span>)</span></button>
          <button class="btn btn-sm" id="btnVpad">${u("vpad")} <span>Kol</span></button>
          <button class="btn btn-sm" id="btnShot">${u("camera")} <span>Görüntü</span></button>
          <button class="btn btn-sm" id="btnFilesModal">${u("files")} <span>Dosyalar</span></button>
          <button class="btn btn-sm" id="btnFull">${u("fullscreen")} <span>Tam Ekran</span></button>
          <button class="btn btn-sm btn-danger" id="btnCloseSess">${u("close")} <span>Kapat</span></button>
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
              <button class="btn btn-primary" id="btnRunLocal">${u("play")} <span>Başlat</span></button>
              <button class="btn btn-danger" id="btnStopLocal">${u("stop")} <span>Durdur</span></button>
              <button class="btn" id="btnFocusLocal">${u("open")} <span>Öne Al</span></button>
              <button class="btn btn-cyan" id="btnUnpackInst" style="display:none;">${u("library")} <span>Kurulumu Aç (7z)</span></button>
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
            <div class="preview-wrap"><div class="preview-toolbar"><span class="muted">Canlı Önizleme</span><div class="preview-ctrls"><select id="selStreamFps" title="Önizleme Kare Hızı"><option value="10">10 FPS (Tasarruf)</option><option value="15">15 FPS (Normal)</option><option value="30">30 FPS (Akıcı)</option><option value="60">60 FPS (Oyun)</option></select><select id="selStreamQ" title="Önizleme Kalitesi"><option value="640x360">640×360</option><option value="860x520">860×520</option><option value="1280x720">1280×720</option></select><span class="pill cyan mono" id="streamFpsBadge">— FPS</span></div></div><div class="preview-box"><canvas id="localCanvas" style="display:none;"></canvas><span id="localHint" class="muted">Canlı pencere akışı</span></div></div>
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
        <div class="modal-h"><span id="modalTitle"></span><button class="btn btn-sm" id="modalClose">${u("close")}</button></div>
        <div class="modal-b" id="modalBody"></div>
      </div>
    </div>

    <div class="toast-stack" id="toastStack"></div>
  `)}function O(t){document.querySelectorAll(".nav-pill").forEach(s=>{s.classList.toggle("active",s.dataset.tab===t)});const o=e("mainArea"),n=e("workspace");if(t==="stage"){if(!f){O("url");return}o.style.display="none",n.classList.add("open");return}n.classList.remove("open"),o.style.display="block",document.querySelectorAll(".tab-sec").forEach(s=>{const a=s.id===`sec-${t}`;s.style.display=a?"flex":"none",s.style.flexDirection="column",s.style.gap="14px"}),t==="cache"&&G(),t==="active"&&N(),t==="security"&&xe(),t==="engines"&&Y()}function ne(){const t=e("presetChips");t&&(t.innerHTML='<span class="muted" style="margin-right:2px;">Hızlı Dene:</span>'+ye.map(n=>`
      <button class="chip" data-preset="${m(n.url)}" data-action="${m(n.action||"")}">
        ${B(n.slug,15)}<span>${m(n.label)}</span>
      </button>`).join(""),t.querySelectorAll(".chip").forEach(n=>{n.onclick=()=>{if(n.dataset.action==="local"){O("local"),v("Bilgisayardan Aç sekmesine geçildi.","info");return}const s=e("inpUrl");s&&n.dataset.preset&&(s.value=n.dataset.preset,W(!1))}}));const o=e("engineGrid");o&&(o.innerHTML=me.map((n,s)=>`
      <div class="row-item" style="--i:${s}">
        <div style="display:flex;align-items:center;gap:10px;">
          ${B(n.slug,22)}
          <div><div style="font-weight:700;">${m(n.name)}</div><div class="muted">${m(n.desc)}</div></div>
        </div>
      </div>`).join(""))}async function W(t=!1){var i;const o=((i=e("inpUrl"))==null?void 0:i.value.trim())||"";if(!o){v("Lütfen bir URL veya kısayol girin.","warn");return}const n=e("btnInspect"),s=e("inspectAlert"),a=e("inspectLoaderCard");s&&(s.innerHTML=""),e("inspectCard")&&(e("inspectCard").style.display="none"),a&&(e("insLoadUrl").textContent=o,a.style.display="flex"),await $(n,"Çözümleniyor...",async()=>{var r,p,g;try{const b=((r=e("itchApiKeyInput"))==null?void 0:r.value.trim())||((p=e("itchApiKeyInputSettings"))==null?void 0:p.value.trim())||"";S=await h("/api/inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:o,api_key:b})}),a&&(a.style.display="none"),le(S),v(`Çözümlendi: ${S.title}`,"ok"),t&&(S.source_kind==="webapp"?await q(S.allows_iframe?"iframe":"window"):(g=S.uploads)!=null&&g.length&&await re())}catch(b){throw a&&(a.style.display="none"),e("inspectCard")&&(e("inspectCard").style.display="none"),s&&(s.innerHTML=`<div class="alert err">${m(b.message)}</div>`),b}})}function le(t){var c;e("inspectCard").style.display="flex";const o=e("insHeroArea"),n=he(t.source_kind,t.canonical_url||t.url),s=((c=e("chkCoverOverlay"))==null?void 0:c.checked)??!1,a=`
    <div class="inspect-meta-bar">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:800;font-size:15.5px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${m(t.title||t.canonical_url)}</div>
        ${t.author?`<div class="muted" style="margin-top:2px;">${m(t.author)}</div>`:""}
      </div>
      <span class="pill cyan" title="${m(n.label)}">
        ${B(n.slug,15)}
        <span>${m(n.label)}</span>
      </span>
    </div>`;t.cover_url?o.innerHTML=`
      <div class="inspect-hero ${s?"glass-overlay":""}" style="display:flex;flex-direction:column;gap:${s?"0":"12px"};${s?"":"border:0;background:transparent;"}">
        <img class="hero-img" src="${m(t.cover_url)}" alt="" style="border-radius:12px;border:1px solid rgba(255,255,255,0.14);" />
        ${a}
      </div>`:o.innerHTML=a,e("insNotice").innerHTML=t.notice?`<div class="alert ${t.requires_manual_upload?"warn":"info"}">${m(t.notice)}</div>`:"";const i=t.source_kind==="webapp",r=e("insWebappBtns"),p=e("insUploadsList"),g=e("insLaunchBar");if(i){r.style.display="flex",e("btnOpenIframeApp").style.display=t.allows_iframe?"inline-flex":"none",p.innerHTML="",g.style.display="none";return}r.style.display="none";const b=t.uploads||[];if(!b.length){p.innerHTML="",g.style.display="none";return}const l=t.recommended_upload_id||b[0].id;p.innerHTML=b.map((d,y)=>{const k=d.id===l,x=(d.platforms||[]).map(w=>B(w==="osx"?"apple":w==="html"?"html5":w,14)).join("");return`
      <label class="upload-row ${k?"selected":""}" style="--i:${y}">
        <input type="radio" name="radUp" value="${m(d.id)}" ${k?"checked":""} />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>${m(d.display_name||d.filename)}</span>
            ${d.is_recommended?'<span class="pill ok">Önerilen</span>':""}
            ${x}
          </div>
          <div class="muted">${m(d.compat_reason||"")} ${d.size_text?"• "+m(d.size_text):""}</div>
        </div>
      </label>`}).join(""),p.querySelectorAll(".upload-row").forEach(d=>{d.onclick=()=>{p.querySelectorAll(".upload-row").forEach(y=>y.classList.remove("selected")),d.classList.add("selected")}}),g.style.display="flex"}function ie(t){const n=Math.max(0,["resolving","downloading","extracting","inspecting","starting","done"].indexOf(t));[["stStep1",0],["stStep2",1],["stStep3",2],["stStep4",4]].forEach(([a,i])=>{const r=e(a);r&&(r.classList.remove("active","done"),t==="cache_hit"?r.classList.add(i>=4?"active":"done"):n>i?r.classList.add("done"):(n===i||i===2&&n===3)&&r.classList.add("active"))})}async function q(t){if(!S)return;F=S.cover_url||"";const o=await h("/api/open-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:S.canonical_url||S.url,title:S.title,mode:t})});z(o),v(t==="window"?"İzole uygulama penceresi hazır.":"Web uygulaması açıldı.","ok")}async function re(){var i,r,p,g,b,l;if(!((i=S==null?void 0:S.uploads)!=null&&i.length))return;F=S.cover_url||"";const t=document.querySelector('input[name="radUp"]:checked'),o=S.uploads.find(c=>c.id===(t==null?void 0:t.value))||S.uploads[0],n=e("jobCard");n.style.display="flex",e("jobMsg").textContent="Bağlantı hazırlanıyor...",e("jobPct").textContent="2%",e("jobFill").style.width="2%",e("jobMeta").textContent="",ie("resolving");const s=((r=e("itchApiKeyInput"))==null?void 0:r.value.trim())||((p=e("itchApiKeyInputSettings"))==null?void 0:p.value.trim())||"",{job_id:a}=await h("/api/launch-async",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:S.url,upload_id:o.id,api_key:s,direct_url:o.direct_url||"",filename:o.filename||"",runtime_override:((g=e("selRuntimeOverride"))==null?void 0:g.value)||"auto",resolution:((b=e("selResolution"))==null?void 0:b.value)||"1280x720",title:S.title||o.filename,bypass_cache:((l=e("chkBypassCache"))==null?void 0:l.checked)||!1})});v("İndirme ve hazırlık başlatıldı...","info"),C&&C.close(),C=new EventSource(`/api/jobs/${a}/events`),C.onerror=()=>{C==null||C.close(),C=null},C.onmessage=c=>{const d=JSON.parse(c.data);ie(d.stage),e("jobMsg").textContent=d.message||"",e("jobPct").textContent=`${Number(d.percent||0).toFixed(1)}%`,e("jobFill").style.width=`${d.percent||0}%`;const y=[];if(d.speed_mbps&&y.push(`${Number(d.speed_mbps).toFixed(2)} MB/s`),d.eta_sec!=null&&y.push(`Kalan: ${Number(d.eta_sec).toFixed(1)}s`),d.downloaded_bytes&&y.push(`${I(d.downloaded_bytes)}${d.total_bytes?" / "+I(d.total_bytes):""}`),e("jobMeta").textContent=y.join("   •   "),d.stage==="done"&&d.session)C==null||C.close(),n.style.display="none",z(d.session),v("Oturum hazır!","ok");else if(d.stage==="error"){C==null||C.close();const k=d.error||d.message||"Başlatılamadı";e("inspectAlert").innerHTML=`<div class="alert err">${m(k)}</div>`,v(k,"err")}}}function de(){if(j&&(clearInterval(j),j=null),K&&(clearInterval(K),K=null),M){try{M.close()}catch{}M=null}if(P){try{P.close()}catch{}P=null}if(T){try{T.close()}catch{}T=null}}function z(t){de(),f=t;const o=e("navStagePill");o.style.display="inline-flex";const n=S&&S.cover_url&&(S.title===t.title||t.kind==="local-webapp")?S.cover_url:F;F="";const s=t.title.length>20?t.title.slice(0,20)+"…":t.title;o.setAttribute("data-tip",t.title),o.innerHTML=`${be(t,n)} <span>${m(s)}</span>`,O("stage"),e("sessTitle").textContent=t.title,e("sessTitle").setAttribute("data-tip",t.title),e("sessRtPill").textContent=t.runtime,e("sessEngPill").textContent=t.engine||t.kind,e("snapCnt").textContent=String(t.snapshot_count||0),H(!!t.is_frozen);const a=e("playerIframe"),i=e("localStage"),r=e("rtBar");r.style.display="none",r.innerHTML="",["local-windows","local-java","local-python","local-webapp"].includes(t.kind)?(a.style.display="none",a.src="about:blank",i.style.display="flex",e("localCrashBox").style.display="none",e("localLoopBox").style.display="none",e("btnUnpackInst").style.display=t.is_installer&&t.has_7z?"inline-flex":"none",ke()):(i.style.display="none",a.style.display="block",t.kind==="container"?(r.style.display="flex",r.innerHTML='<button class="btn btn-sm btn-cyan" id="btnAudioWs">Sesi Aç</button>',e("btnAudioWs").onclick=()=>we(t)):t.runtime==="web-html"&&t.coop_url&&t.coop_url!==t.embed_url&&(r.style.display="flex",r.innerHTML=`<label class="chk"><input type="checkbox" id="chkCoop" ${t.auto_coop?"checked":""} /> COOP / SharedArrayBuffer İzolasyonu</label>`,e("chkCoop").onchange=g=>{a.src=g.target.checked?t.coop_url||"":t.embed_url||""}),a.src=t.kind==="container"?t.vnc_url||"":t.embed_url||""),K=window.setInterval(()=>{f&&fetch(`/api/session/${f.session_id}/heartbeat`,{method:"POST"}).catch(()=>{})},3e3)}function ce(){if(!document.body.classList.contains("is-stage-fullscreen"))return;document.body.classList.remove("is-stage-fullscreen");const t=e("btnFull");t&&(t.innerHTML=`${u("fullscreen")} <span>Tam Ekran</span>`,t.classList.remove("is-active"))}function pe(){const t=!document.body.classList.contains("is-stage-fullscreen");document.body.classList.toggle("is-stage-fullscreen",t);const o=e("btnFull");o&&(o.innerHTML=t?`${u("fullscreen")} <span>Normal</span>`:`${u("fullscreen")} <span>Tam Ekran</span>`,o.classList.toggle("is-active",t))}function fe(){ce(),de();const t=f==null?void 0:f.session_id;f=null,e("workspace").classList.remove("open"),e("navStagePill").style.display="none",O("url"),t&&fetch(`/api/session/${t}`,{method:"DELETE"}).catch(()=>{}),v("Oturum kapatıldı.","info")}function H(t){f&&(f.is_frozen=t),e("sessFrozenPill").style.display=t?"inline-flex":"none";const o=e("btnFreeze");o&&!o.disabled&&(o.innerHTML=t?`${u("play")} <span>Devam Et</span>`:`${u("freeze")} <span>Dondur</span>`,o.classList.toggle("btn-warn",t))}function ke(){if(!f)return;const t=f.session_id;j=window.setInterval(async()=>{var k,x;if(!(!f||document.hidden))try{const w=await h(`/api/session/${t}/stats`);if(e("stStatus").textContent=w.running?w.frozen?"Donduruldu":"Çalışıyor":w.crashed?"Çöktü":"Kapalı",e("stCpu").textContent=`${w.cpu_percent??0}%`,e("stMem").textContent=`${w.memory_mb??0} MB`,e("stPid").textContent=(k=w.pids)!=null&&k.length?`${w.pids[0]}`:"—",e("stUp").textContent=`${w.uptime_sec??0}s`,H(!!w.frozen),w.log_tail){const A=e("localLogPre");A.textContent!==w.log_tail&&(A.textContent=w.log_tail,A.scrollTop=A.scrollHeight)}const _=e("localLoopBox");(x=w.detected_urls)!=null&&x.length&&(_.style.display="block",_.innerHTML=`<div class="alert ok" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Yerel Sunucu Algılandı: <code>${m(w.detected_urls[0])}</code></span>
          <button class="btn btn-sm btn-cyan" id="btnLoopOpen">${u("window")} <span>Önizle</span></button>
        </div>`,e("btnLoopOpen").onclick=()=>{h("/api/open-loopback-webapp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:w.detected_urls[0]})})});const L=e("localCrashBox");if(w.crashed){L.style.display="block",L.innerHTML=`<div class="alert err">
          <strong>Çökme Kodu: ${m(w.crash_code)}</strong> — ${m(w.crash_diagnosis||"")}
          ${w.suggest_compat?'<button class="btn btn-sm btn-warn" id="btnCompatRun" style="margin-left:8px;">İzolasyonsuz Aç</button>':""}
        </div>`;const A=e("btnCompatRun");A&&(A.onclick=()=>{e("chkIsolateAppData").checked=!1,ue()})}}catch{}},600);const o=e("localCanvas"),n=e("localHint"),s=location.protocol==="https:"?"wss:":"ws:",a=localStorage.getItem("omnibox_stream_fps")||"15",i=localStorage.getItem("omnibox_stream_q")||"860x520",r=e("selStreamFps"),p=e("selStreamQ");r&&(r.value=a),p&&(p.value=i);const g=()=>{var L,A;const k=Number(((L=e("selStreamFps"))==null?void 0:L.value)||15),x=((A=e("selStreamQ"))==null?void 0:A.value)||"860x520",[w,_]=x.split("x").map(Number);try{localStorage.setItem("omnibox_stream_fps",String(k)),localStorage.setItem("omnibox_stream_q",x)}catch{}M&&M.readyState===WebSocket.OPEN&&M.send(JSON.stringify({type:"config",fps:k,max_w:w||860,max_h:_||520})),v(`Önizleme: ${k} FPS • ${x}`,"info")};r&&(r.onchange=g),p&&(p.onchange=g);const[b,l]=i.split("x");M=new WebSocket(`${s}//${location.host}/ws/window-stream/${t}?fps=${encodeURIComponent(a)}&max_w=${encodeURIComponent(b||"860")}&max_h=${encodeURIComponent(l||"520")}`);let c=0,d=performance.now();M.binaryType="arraybuffer";let y=!1;o.onclick=k=>{const x=o.getBoundingClientRect();!x.width||!x.height||fetch(`/api/session/${t}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"tap",rel_x:(k.clientX-x.left)/x.width,rel_y:(k.clientY-x.top)/x.height})}).catch(()=>{})},M.onmessage=async k=>{var x;if(!(y||document.hidden||!(k.data instanceof ArrayBuffer))){y=!0;try{const w=new DecompressionStream("deflate"),_=await new Response(new Blob([k.data]).stream().pipeThrough(w)).blob(),L=await createImageBitmap(new Blob([_],{type:"image/bmp"}));(o.width!==L.width||o.height!==L.height)&&(o.width=L.width,o.height=L.height),(x=o.getContext("2d"))==null||x.drawImage(L,0,0),L.close(),o.style.display="block",n.style.display="none",c++;const A=performance.now();if(A-d>=1e3){const E=e("streamFpsBadge");E&&(E.textContent=`${(c*1e3/(A-d)).toFixed(1)} FPS`),c=0,d=A}}catch{}finally{y=!1}}}}function we(t){const o=e("btnAudioWs");if(P){try{P.close()}catch{}P=null,o&&(o.textContent="Sesi Aç"),v("Ses kapatıldı.","info");return}T=new AudioContext({sampleRate:44100});let n=T.currentTime+.05;const s=location.protocol==="https:"?"wss:":"ws:";P=new WebSocket(`${s}//${location.host}${t.audio_ws_path}`),P.binaryType="arraybuffer",P.onmessage=a=>{if(!T||!(a.data instanceof ArrayBuffer))return;const i=new Int16Array(a.data),r=Math.floor(i.length/2);if(!r)return;const p=T.createBuffer(2,r,44100),g=p.getChannelData(0),b=p.getChannelData(1);for(let c=0;c<r;c++)g[c]=i[c*2]/32768,b[c]=i[c*2+1]/32768;const l=T.createBufferSource();l.buffer=p,l.connect(T.destination),n<T.currentTime&&(n=T.currentTime+.02),l.start(n),n+=p.duration},o&&(o.textContent="Sesi Kapat"),v("Ses akışı açıldı.","ok")}async function ue(){var o,n,s;if(!f)return;const t=await h(`/api/session/${f.session_id}/run-local`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({extra_args:((o=e("inpExtraArgs"))==null?void 0:o.value)||"",isolate_appdata:((n=e("chkIsolateAppData"))==null?void 0:n.checked)??!0,hang_guard:((s=e("chkHangGuard"))==null?void 0:s.checked)??!0})});v(`Uygulama başlatıldı (PID: ${t.pid}).`,"ok")}function R(t,o){e("modalTitle").textContent=t,e("modalBody").innerHTML=o,e("modalGeneric").classList.add("open")}async function G(){const t=await h("/api/cache");e("cacheTotal").textContent=`(${t.items.length} • ${I(t.total_bytes)||"0 KB"})`;const o=e("cacheList");o.innerHTML=t.items.length?t.items.map(n=>`
    <div class="row-item">
      <div><strong>${m(n.title)}</strong><div class="muted">${m(n.engine||n.runtime)} • ${I(n.total_size_bytes)}</div></div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-primary" data-launch="${m(n.cache_key)}">${u("play")} <span>Aç</span></button>
        <button class="btn btn-sm btn-danger" data-del="${m(n.cache_key)}">${u("trash")}</button>
      </div>
    </div>`).join(""):'<div class="muted">Önbellek boş.</div>',o.querySelectorAll("[data-launch]").forEach(n=>{n.onclick=()=>void $(n,"Açılıyor...",async()=>{const s=await h(`/api/cache/launch/${encodeURIComponent(n.dataset.launch)}`,{method:"POST"});z(s),v("Önbellekten açıldı!","ok")})}),o.querySelectorAll("[data-del]").forEach(n=>{n.onclick=()=>void $(n,"...",async()=>{await h(`/api/cache/${encodeURIComponent(n.dataset.del)}`,{method:"DELETE"}),v("Önbellek kaydı silindi.","info"),await G()})})}async function N(){const t=await h("/api/sessions/active"),o=e("activeList");o.innerHTML=t.sessions.length?t.sessions.map(n=>`
    <div class="row-item">
      <div><strong>${m(n.title)}</strong> <span class="pill ${n.running?"ok":""}">${n.running?'<span class="live-dot"></span> Aktif':"Hazır"}</span>
        <div class="muted">${m(n.runtime)} • CPU ${n.cpu_percent}% • ${n.memory_mb} MB</div></div>
      <button class="btn btn-sm btn-danger" data-kill="${m(n.session_id)}">${u("close")}</button>
    </div>`).join(""):'<div class="muted">Aktif oturum yok.</div>',o.querySelectorAll("[data-kill]").forEach(n=>{n.onclick=()=>void $(n,"...",async()=>{await h(`/api/session/${encodeURIComponent(n.dataset.kill)}`,{method:"DELETE"}),v("Oturum sonlandırıldı.","info"),await N()})})}async function xe(){const t=await h("/api/security/history");e("secHistList").innerHTML=t.items.slice(0,15).map(o=>`
    <div class="row-item">
      <div><strong>${m(o.filename)}</strong> <span class="pill ${o.verdict==="threat"?"err":o.verdict==="caution"?"warn":"ok"}">${m(o.verdict.toUpperCase())}</span>
        <div class="muted mono">${m(o.sha256.slice(0,24))}...</div></div>
      ${o.gui_url?`<a class="btn btn-sm btn-cyan" href="${m(o.gui_url)}" target="_blank">${u("open")} <span>VT</span></a>`:""}
    </div>`).join("")||'<div class="muted">Henüz tarama geçmişi yok.</div>'}async function Y(){const[t,o]=await Promise.all([h("/api/diagnostics/report"),h("/api/system/capabilities")]);e("diagBadge").textContent=String(t.events.length),e("diagBody").innerHTML=`
    <div class="alert info">ADB: ${o.adb?"Var":"Yok"} • Emulator: ${o.emulator?"Var":"Yok"} • Sistem İmajı: ${(o.system_images||[]).length} • Docker: ${o.docker_available?"Aktif":"Yok"}</div>
    ${t.gaps.map(n=>`<div class="alert warn"><strong>${m(n.area)}</strong>: ${m(n.impact)}</div>`).join("")}
    ${t.events.slice(0,10).map(n=>`<div class="row-item"><span>[${m(n.severity)}] ${m(n.title)}</span><span class="pill">${n.count}x</span></div>`).join("")||'<div class="muted">Kayıtlı hata yok.</div>'}
  `}async function ve(t=!1){const o=localStorage.getItem("omnibox_wizard_seen");if(!t&&o==="true")return;const n=await h("/api/installer/status").catch(()=>({}));R("OmniBox Studio — Ön Kurulum & Bileşen Sihirbazı",`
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
            <div class="preset-name">${u("activity")} AEHD Hızlandırıcı Sürücü <span class="admin-badge">UAC İzni</span> ${n.aehd?'<span class="pill ok">Aktif</span>':""}</div>
            <div class="preset-desc">Intel &amp; AMD işlemcilerde emülatörü donanım hızında 60 FPS çalıştıran çekirdek sürücüsü.</div>
          </div>
        </label>

        <label class="preset-card ${n.sevenzip?"":"selected"}">
          <input type="checkbox" name="setupComp" value="sevenzip" ${n.sevenzip?"":"checked"} />
          <div class="preset-info">
            <div class="preset-name">${u("library")} 7-Zip &amp; Evrensel Arşivleyici ${n.sevenzip?'<span class="pill ok">Kurulu</span>':""}</div>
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
        <div class="tess-loader-box">${U(56)}</div>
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
          <button class="btn btn-primary" id="btnStartWizardSetup">${u("play")} Seçilenleri Otomatik Kur</button>
        </div>
      </div>
    </div>
  `);const s=e("btnSkipWizard");s&&(s.onclick=()=>{var r;const i=e("chkDontShowWizard");i!=null&&i.checked&&localStorage.setItem("omnibox_wizard_seen","true"),(r=e("modalGeneric"))==null||r.classList.remove("open")});const a=e("btnStartWizardSetup");a&&(a.onclick=async()=>{const i=Array.from(document.querySelectorAll('input[name="setupComp"]:checked')).map(c=>c.value);if(!i.length){v("Lütfen kurulacak en az bir bileşen seçin.","warn");return}const r=e("chkDontShowWizard");r!=null&&r.checked&&localStorage.setItem("omnibox_wizard_seen","true");const p=e("wizProgBox"),g=e("wizMsg"),b=e("wizPct"),l=e("wizFill");a.disabled=!0,p.style.display="flex",g.textContent="Kurulum başlatılıyor...";try{const c=await h("/api/installer/install",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({components:i})}),d=new EventSource(`/api/jobs/${c.job_id}/events`);d.onmessage=y=>{const k=JSON.parse(y.data);g.textContent=k.message||"",b.textContent=`${Number(k.percent||0).toFixed(1)}%`,l.style.width=`${k.percent||0}%`,k.stage==="done"?(d.close(),v("Tüm bileşenler başarıyla kuruldu!","ok"),setTimeout(()=>{var x;(x=e("modalGeneric"))==null||x.classList.remove("open")},600)):k.stage==="error"&&(d.close(),a.disabled=!1,v(k.error||"Kurulum hatası.","err"))},d.onerror=()=>{d.close(),a.disabled=!1}}catch(c){a.disabled=!1,v(c.message,"err")}})}function se(){document.querySelectorAll(".nav-pill").forEach(a=>{a.onclick=()=>O(a.dataset.tab||"url")});const t=e("btnOpenWizard");t&&(t.onclick=()=>void ve(!0));const o=e("chkCoverOverlay");o&&(o.onchange=a=>{const i=a.target.checked;fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ui_prefs:{controls:{chkCoverOverlay:i}}})}).catch(()=>{}),S&&le(S),v(i?"Önizleme görsel üstü cam adacığa alındı.":"Önizleme görsel altına alındı.","info")}),e("btnInspect").onclick=()=>void W(!1),e("inpUrl").onkeydown=a=>{a.key==="Enter"&&W(!1)},e("btnOpenWinApp").onclick=()=>void $(e("btnOpenWinApp"),"Açılıyor...",()=>q("window")),e("btnOpenIframeApp").onclick=()=>void $(e("btnOpenIframeApp"),"Açılıyor...",()=>q("iframe")),e("btnLaunchUrl").onclick=()=>void $(e("btnLaunchUrl"),"Başlatılıyor...",()=>re()),e("btnLiveLog").onclick=()=>void $(e("btnLiveLog"),"Log...",async()=>{const a=await h("/api/console-log/toggle",{method:"POST"});e("btnLiveLog").classList.toggle("is-active",a.open),v(a.open?"Canlı log penceresi açıldı.":"Canlı log penceresi gizlendi.","info")}),e("btnDiagQuick").onclick=()=>{O("engines"),v("Tanılama ve motor listesi açıldı.","info")},e("modalClose").onclick=()=>e("modalGeneric").classList.remove("open"),e("btnPickFile").onclick=()=>void $(e("btnPickFile"),"Bekleniyor...",async()=>{const a=await h("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"file"})});a.path&&(e("inpLocalPath").value=a.path,v("Dosya seçildi.","info"))}),e("btnPickFolder").onclick=()=>void $(e("btnPickFolder"),"Bekleniyor...",async()=>{const a=await h("/api/browse-local",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"folder"})});a.path&&(e("inpLocalPath").value=a.path,v("Klasör seçildi.","info"))}),e("btnOpenLocal").onclick=()=>void $(e("btnOpenLocal"),"Açılıyor...",async()=>{const a=e("inpLocalPath").value.trim();if(!a){v("Önce dosya veya klasör seçin.","warn");return}const i=await h("/api/open-local-path",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:a,runtime_override:e("selRuntimeOverride").value,resolution:e("selResolution").value})});z(i),v(`Açıldı: ${i.title}`,"ok")});const n=e("dropZone"),s=async a=>{v(`Yükleniyor: ${a.name}...`,"info");const i=new FormData;i.append("file",a),i.append("runtime_override",e("selRuntimeOverride").value),i.append("resolution",e("selResolution").value);const r=await h("/api/upload",{method:"POST",body:i});z(r),v(`Hazır: ${r.title}`,"ok")};n.onclick=()=>e("fileUpIn").click(),e("fileUpIn").onchange=a=>{var r;const i=(r=a.target.files)==null?void 0:r[0];i&&s(i).catch(p=>v(p.message,"err"))},e("folderUpIn").onchange=async a=>{const i=a.target.files;i!=null&&i.length&&await $(e("btnUploadFolder"),"Yükleniyor...",async()=>{const r=new FormData;for(const g of Array.from(i))r.append("files",g),r.append("rel_paths",g.webkitRelativePath||g.name);r.append("runtime_override",e("selRuntimeOverride").value),r.append("resolution",e("selResolution").value);const p=await h("/api/upload-multi",{method:"POST",body:r});z(p),v("Klasör yüklendi ve açıldı.","ok")})},n.ondragover=a=>{a.preventDefault(),n.classList.add("dragover")},n.ondragleave=()=>n.classList.remove("dragover"),n.ondrop=async a=>{var i,r,p,g,b;a.preventDefault(),n.classList.remove("dragover");try{const l=(i=a.dataTransfer)==null?void 0:i.items,c=l==null?void 0:l[0],d=(r=c==null?void 0:c.webkitGetAsEntry)==null?void 0:r.call(c);if(d!=null&&d.isDirectory&&l){v("Klasör yükleniyor...","info");const k=[],x=async(_,L="")=>{if(_.isFile&&_.file){const A=await new Promise(E=>_.file(E));k.push({file:A,rel:L+A.name})}else if(_.isDirectory&&_.createReader){const A=_.createReader();for(;;){const E=await new Promise(V=>A.readEntries(V));if(!E.length)break;for(const V of E)await x(V,`${L}${_.name}/`)}}};for(let _=0;_<l.length;_++){const L=l[_],A=(p=L.webkitGetAsEntry)==null?void 0:p.call(L);A&&await x(A)}const w=new FormData;k.forEach(_=>{w.append("files",_.file),w.append("rel_paths",_.rel)}),w.append("runtime_override",e("selRuntimeOverride").value),w.append("resolution",e("selResolution").value),z(await h("/api/upload-multi",{method:"POST",body:w})),v("Klasör hazır!","ok");return}const y=(b=(g=a.dataTransfer)==null?void 0:g.files)==null?void 0:b[0];y&&await s(y)}catch(l){v(l.message,"err")}},e("btnRefreshCache").onclick=()=>void $(e("btnRefreshCache"),"...",async()=>{await G(),v("Kütüphane güncellendi.","info")}),e("btnClearCache").onclick=()=>void $(e("btnClearCache"),"Siliniyor...",async()=>{const a=await h("/api/cache",{method:"DELETE"});await G(),v(`Önbellek temizlendi (${a.removed} öğe).`,"ok")}),e("btnRefreshActive").onclick=()=>void $(e("btnRefreshActive"),"...",async()=>{await N(),v("Liste yenilendi.","info")}),e("btnStopAll").onclick=()=>void $(e("btnStopAll"),"Durduruluyor...",async()=>{const a=await h("/api/sessions/stop-all",{method:"POST"});await N(),v(`${a.stopped} aktif oturum durduruldu.`,"warn")}),e("btnCheckLimits").onclick=()=>void $(e("btnCheckLimits"),"Kontrol...",async()=>{var r,p;const i=`VirusTotal Dakikalık: ${((p=(r=(await h("/api/security/limits")).limits)==null?void 0:r.virustotal)==null?void 0:p.local_minute_used)??0}/4`;e("secLimitsBox").textContent=i,v(i,"info")}),e("btnSaveKeys").onclick=()=>void $(e("btnSaveKeys"),"Kaydediliyor...",async()=>{const a=e("itchApiKeyInputSettings").value.trim()||e("itchApiKeyInput").value.trim()||null,i=await h("/api/security/keys",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({vt_api_key:e("vtApiKeyInput").value.trim()||null,mb_api_key:e("mbApiKeyInput").value.trim()||null,itch_api_key:a})});e("vaultPill").textContent=`${[i.has_vt_key,i.has_mb_key,i.has_itch_key].filter(Boolean).length} Anahtar`,v("API anahtarları kaydedildi.","ok")}),e("btnClearKeys").onclick=()=>void $(e("btnClearKeys"),"Siliniyor...",async()=>{await h("/api/security/keys",{method:"DELETE"}),e("vaultPill").textContent="0 Anahtar",v("Anahtarlar temizlendi.","warn")}),e("btnSaveHotkeys").onclick=()=>void $(e("btnSaveHotkeys"),"Uygulanıyor...",async()=>{const a=["freeze","snapshot","fullscreen","vpad","livelog","panic_stop","focus_omnibox"],i={};a.forEach(p=>{var g;i[p]=((g=e(`hk_${p}`))==null?void 0:g.value.trim())||""});const r=await h("/api/hotkeys/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:e("chkHotkeysEnabled").checked,bindings:i})});v(`Global kısayollar aktif (${r.registered.length} adet).`,"ok")}),e("btnDiagRefresh").onclick=()=>void $(e("btnDiagRefresh"),"...",async()=>{await Y(),v("Tanılama yenilendi.","info")}),e("btnDiagClear").onclick=()=>void $(e("btnDiagClear"),"...",async()=>{await h("/api/diagnostics",{method:"DELETE"}),await Y(),v("Tanılama kayıtları temizlendi.","ok")}),e("btnRunLocal").onclick=()=>void $(e("btnRunLocal"),"Başlatılıyor...",ue),e("btnStopLocal").onclick=()=>void $(e("btnStopLocal"),"Durduruluyor...",async()=>{f&&(await h(`/api/session/${f.session_id}/stop-local`,{method:"POST"}),v("Süreç durduruldu.","warn"))}),e("btnFocusLocal").onclick=()=>void $(e("btnFocusLocal"),"...",async()=>{if(!f)return;const a=await h(`/api/session/${f.session_id}/focus`,{method:"POST"});v(a.focused?"Pencere öne getirildi.":"Açık pencere bulunamadı.",a.focused?"info":"warn")}),e("btnUnpackInst").onclick=()=>void $(e("btnUnpackInst"),"Çıkarılıyor...",async()=>{f&&(z(await h(`/api/session/${f.session_id}/unpack-installer`,{method:"POST"})),v("Kurulum paketi çıkarıldı.","ok"))}),e("btnCloseSess").onclick=()=>fe(),e("btnFull").onclick=()=>pe(),window.addEventListener("keydown",a=>{a.key==="Escape"&&document.body.classList.contains("is-stage-fullscreen")&&ce()}),e("btnVpad").onclick=()=>{const a=e("vpadOverlay").classList.toggle("open");e("btnVpad").classList.toggle("is-active",a),v(a?"Sanal kol açıldı.":"Sanal kol gizlendi.","info")},e("btnShot").onclick=()=>{var a;f&&(f.kind==="browser"?(a=e("playerIframe").contentWindow)==null||a.postMessage({type:"screenshot"},"*"):window.open(`/api/session/${f.session_id}/screenshot`,"_blank"),v("Ekran görüntüsü alındı.","ok"))},e("btnFreeze").onclick=()=>void $(e("btnFreeze"),"İşleniyor...",async()=>{var r,p;if(!f)return;const a=f.session_id,i=e("playerIframe");f.is_frozen?(await h(`/api/session/${a}/unfreeze`,{method:"POST"}),H(!1),(r=i.contentWindow)==null||r.postMessage({type:"unfreeze"},"*"),v("Uygulama devam ettirildi.","ok")):(await h(`/api/session/${a}/freeze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Freeze"})}),H(!0),(p=i.contentWindow)==null||p.postMessage({type:"freeze"},"*"),v("Uygulama donduruldu.","warn"))}),e("btnQuickSnap").onclick=()=>void $(e("btnQuickSnap"),"Kaydediliyor...",async()=>{f&&(await h(`/api/session/${f.session_id}/snapshots`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({label:"Hızlı Kayıt"})}),f.snapshot_count=(f.snapshot_count||0)+1,e("snapCnt").textContent=String(f.snapshot_count),v("Durum kaydı oluşturuldu.","ok"))}),e("btnSnapsModal").onclick=()=>void $(e("btnSnapsModal"),"...",async()=>{if(!f)return;const a=await h(`/api/session/${f.session_id}/snapshots`);R("Durum Kayıtları",`
      <div style="display:flex;justify-content:flex-end;">
        <a class="btn btn-sm btn-cyan" href="/api/session/${f.session_id}/export-saves">${u("download")} <span>.ZIP İndir</span></a>
      </div>
      ${a.snapshots.map(i=>`
        <div class="row-item">
          <div><strong>${m(i.label)}</strong><div class="muted">${new Date(i.created_at*1e3).toLocaleString()} • ${I(i.size_bytes)}</div></div>
          <button class="btn btn-sm btn-primary" data-res="${m(i.snapshot_id)}">${u("restore")} <span>Geri Yükle</span></button>
        </div>`).join("")||'<div class="muted">Kayıt yok.</div>'}
    `),e("modalBody").querySelectorAll("[data-res]").forEach(i=>{i.onclick=()=>void $(i,"Yükleniyor...",async()=>{var p;(await h(`/api/session/${f.session_id}/snapshots/${encodeURIComponent(i.dataset.res)}/restore`,{method:"POST"})).has_emu_state&&((p=e("playerIframe").contentWindow)==null||p.postMessage({type:"restore_emu_state",snapshot_id:i.dataset.res},"*")),e("modalGeneric").classList.remove("open"),v("Kayıt geri yüklendi.","ok")})})}),e("btnFilesModal").onclick=()=>void $(e("btnFilesModal"),"...",async()=>{if(!f)return;const a=await h(`/api/session/${f.session_id}/files`);R("Dosyalar & Giriş Noktası",`
      ${(f.candidates||[]).map(i=>`
        <div class="row-item"><code>${m(i.path)}</code><button class="btn btn-sm btn-primary" data-ent="${m(i.path)}">${u("play")} <span>Başlat</span></button></div>`).join("")}
      <div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;">
        ${a.files.map(i=>`<div class="row-item"><span class="mono">${m(i.path)}</span><span class="muted">${I(i.size)}</span></div>`).join("")}
      </div>
    `),e("modalBody").querySelectorAll("[data-ent]").forEach(i=>{i.onclick=()=>void $(i,"Açılıyor...",async()=>{e("modalGeneric").classList.remove("open"),z(await h(`/api/session/${f.session_id}/relaunch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entrypoint:i.dataset.ent,runtime:e("selRuntimeOverride").value,resolution:e("selResolution").value})})),v(`Giriş noktası değiştirildi: ${i.dataset.ent}`,"ok")})})}),e("btnSecModal").onclick=()=>void $(e("btnSecModal"),"Taranıyor...",async()=>{if(!f)return;R("Güvenlik Taraması",`
      <div class="loader-stage" style="padding:14px;">
        <div class="tess-loader-box">${U(56)}<div class="scan-laser"></div></div>
        <div class="loader-info">
          <div class="loader-title">SHA-256, PE Analizi, Defender &amp; VT Taranıyor...</div>
          <div class="prog-track"><div class="prog-fill indeterminate"></div></div>
        </div>
      </div>
    `);const a=await h("/api/security/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:f.session_id,use_defender:!0})});f.security_report=a;const i=a.verdict==="threat"?"err":a.verdict==="caution"?"warn":"ok";e("modalBody").innerHTML=`
      <div class="alert ${i}"><strong>${m(a.verdict.toUpperCase())}</strong> • ${m(a.filename)}<div class="mono">${m(a.sha256)}</div></div>
      ${(a.reasons||[]).map(r=>`<div class="row-item">${m(r)}</div>`).join("")}
      ${a.gui_url?`<a class="btn btn-cyan" href="${m(a.gui_url)}" target="_blank">${u("open")} <span>VirusTotal Sayfası</span></a>`:""}
    `,v(`Tarama: ${a.verdict.toUpperCase()}`,i==="err"?"err":i==="warn"?"warn":"ok")}),document.querySelectorAll(".vpad-btn").forEach(a=>{const i=a.dataset.key||"",r=p=>{var g;f&&(f.kind==="browser"?(g=e("playerIframe").contentWindow)==null||g.postMessage({type:"retro_key",key:i,down:p},"*"):fetch(`/api/session/${f.session_id}/input`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"key",key:i,down:p})}).catch(()=>{}))};a.addEventListener("pointerdown",p=>{p.preventDefault(),r(!0)}),a.addEventListener("pointerup",p=>{p.preventDefault(),r(!1)}),a.addEventListener("pointercancel",()=>r(!1))})}function D(t){const o=e("updRepo"),n=e("updChannel"),s=e("updBranch"),a=e("updAutoCheck"),i=e("updToken"),r=e("updStatePill"),p=e("btnUpdApply"),g=e("btnUpdRollback"),b=e("btnHdrUpdate"),l=e("updInfoBox"),c=e("updLogBox");if(o&&t.repo&&!o.matches(":focus")&&(o.value=t.repo),n&&(t.channel==="releases"||t.channel==="branch")&&(n.value=t.channel),s&&t.branch&&!s.matches(":focus")&&(s.value=t.branch),a&&(a.checked=t.auto_check!==!1),i&&t.has_token&&(i.placeholder=`Kayıtlı token (${t.token_masked})`),g&&(g.style.display=t.backups&&t.backups.length>0?"inline-flex":"none"),p&&(p.style.display=t.update_available?"inline-flex":"none",t.latest_version&&(p.innerHTML=`${u("download")} <span>Güncelle (${m(t.latest_version)})</span>`)),b&&(b.style.display=t.update_available?"inline-flex":"none",t.latest_version&&(b.innerHTML=`${u("download")} <span>${m(t.latest_version)}</span>`)),r&&(t.last_error?(r.className="pill err",r.textContent="Hata"):t.update_available?(r.className="pill ok",r.textContent=`Yeni: ${t.latest_version}`):t.last_check>0?(r.className="pill cyan",r.textContent=`Güncel (${t.current_version})`):(r.className="pill",r.textContent=`${t.current_version}`)),l){const d=t.last_check>0?new Date(t.last_check*1e3).toLocaleString():"Henüz kontrol edilmedi";l.innerHTML=t.last_error?`<div class="alert err">${m(t.last_error)}</div>`:`Mevcut: <strong>${m(t.current_version)}</strong> • Son kontrol: ${m(d)}`}if(c){const d=[];if(t.releases&&t.releases.length>0){d.push('<div class="muted" style="font-weight:700;margin-top:4px;">Sürüm Notları (Releases)</div>');for(const y of t.releases){const k=y.published_at?new Date(y.published_at).toLocaleDateString():"";d.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <strong>${m(y.name||y.tag)}</strong>
              <span class="muted mono">${m(y.tag)} ${k?"• "+m(k):""}</span>
            </div>
            <pre class="upd-body">${m(y.body||"(Açıklama yok)")}</pre>
            ${y.html_url?`<a class="btn btn-sm" href="${m(y.html_url)}" target="_blank">${u("open")} <span>GitHub'da Aç</span></a>`:""}
          </div>
        `)}}if(t.commits&&t.commits.length>0){d.push('<div class="muted" style="font-weight:700;margin-top:6px;">Son Değişiklikler (Commits)</div>');for(const y of t.commits.slice(0,12)){const k=y.date?new Date(y.date).toLocaleString():"";d.push(`
          <div class="upd-entry">
            <div class="upd-entry-head">
              <span class="pill mono">${m(y.sha)}</span>
              <span class="muted">${m(y.author)} ${k?"• "+m(k):""}</span>
            </div>
            <div style="font-size:12px;white-space:pre-wrap;">${m(y.message)}</div>
          </div>
        `)}}c.innerHTML=d.length>0?d.join(""):'<div class="muted">Güncelleme loglarını görmek için depo adını girip kontrol edin.</div>'}}function oe(){const t=e("btnHdrUpdate");t&&(t.onclick=()=>O("settings"));const o=e("btnUpdSave");o&&(o.onclick=()=>void $(o,"Kaydediliyor...",async()=>{var p,g,b,l,c;const i=((p=e("updToken"))==null?void 0:p.value.trim())||"",r=await h("/api/updater/config",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:((g=e("updRepo"))==null?void 0:g.value.trim())||"",channel:((b=e("updChannel"))==null?void 0:b.value)||"releases",branch:((l=e("updBranch"))==null?void 0:l.value.trim())||"main",auto_check:((c=e("updAutoCheck"))==null?void 0:c.checked)??!0,github_token:i||null})});D(r),v("GitHub güncelleme ayarları kaydedildi.","ok")}));const n=e("btnUpdCheck");n&&(n.onclick=()=>void $(n,"Kontrol...",async()=>{var p,g,b,l,c;const i=((p=e("updRepo"))==null?void 0:p.value.trim())||"";i&&await h("/api/updater/config",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:i,channel:((g=e("updChannel"))==null?void 0:g.value)||"releases",branch:((b=e("updBranch"))==null?void 0:b.value.trim())||"main",auto_check:((l=e("updAutoCheck"))==null?void 0:l.checked)??!0,github_token:((c=e("updToken"))==null?void 0:c.value.trim())||null})});const r=await h("/api/updater/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({repo:i})});D(r),v(r.update_available?`Yeni sürüm var: ${r.latest_version}`:"Uygulama güncel!",r.update_available?"ok":"info")}));const s=e("btnUpdApply");s&&(s.onclick=()=>void $(s,"Güncelleniyor...",async()=>{const i=await h("/api/updater/apply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});v(`Güncellendi (${i.version}, ${i.files_updated} dosya). Uygulamayı yeniden başlatın!`,"ok");const r=await h("/api/updater/status");D(r)}));const a=e("btnUpdRollback");a&&(a.onclick=()=>void $(a,"Geri alınıyor...",async()=>{const i=await h("/api/updater/rollback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});v(`Yedekten geri yüklendi (${i.files_restored} dosya). Yeniden başlatın!`,"warn")}))}async function $e(){try{const t=await h("/api/updater/status");if(D(t),t.repo&&t.auto_check){const o=await h("/api/updater/check",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({})});D(o)}}catch{}}async function Se(){var n,s,a,i,r,p,g,b;window.addEventListener("error",l=>{const c=l.message||"Arayüz hatası";try{v(c,"err")}catch{}console.error("[OmniBox UI ERR]",c,l.error)}),window.addEventListener("unhandledrejection",l=>{var d;const c=((d=l.reason)==null?void 0:d.message)||String(l.reason||"");if(c){try{v(c,"err")}catch{}console.error("[OmniBox PROMISE ERR]",c)}});try{await X()}catch(l){console.error(l)}try{ae()}catch(l){console.error(l)}try{Q()}catch(l){console.error("initFramelessWindow:",l)}try{ne()}catch(l){console.error("renderPresetsAndEngines:",l)}try{se()}catch(l){console.error("wireEvents:",l);try{v("Olay bağlama hatası: "+String(l),"err")}catch{}}try{oe()}catch(l){console.error("wireUpdaterEvents:",l)}try{te()}catch(l){console.error("initGlobalTooltip:",l)}document.addEventListener("click",l=>{const c=l.target;if(!c)return;const d=c.closest(".nav-pill");if(d&&d.dataset.tab)try{O(d.dataset.tab)}catch{}});try{await X()}catch(l){console.error(l)}try{ae()}catch(l){console.error(l)}try{Q()}catch(l){console.error("initFramelessWindow:",l)}try{ne()}catch(l){console.error("renderPresetsAndEngines:",l)}try{se()}catch(l){console.error("wireEvents:",l);try{v("Olay bağlama hatası: "+String(l),"err")}catch{}}try{oe()}catch(l){console.error("wireUpdaterEvents:",l)}try{te()}catch(l){console.error("initGlobalTooltip:",l)}document.addEventListener("click",l=>{const c=l.target;if(!c)return;const d=c.closest(".nav-pill");if(d&&d.dataset.tab)try{O(d.dataset.tab)}catch{}}),window.launchAndroidVmSession=(l,c)=>{var d,y;(y=(d=e("playerIframe"))==null?void 0:d.contentWindow)==null||y.postMessage({type:"vm_launch_confirmed",gpu_mode:(c==null?void 0:c.gpu_mode)||"angle_indirect",resolution:(c==null?void 0:c.resolution)||"1280x720"},"*")},window.launchAndroidApk=async(l,c="auto")=>{var d,y,k,x;if(f)try{const w=await h(`/api/session/${f.session_id}/android-launch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({backend:c})});(y=(d=e("playerIframe"))==null?void 0:d.contentWindow)==null||y.postMessage({type:"android_launch_status",message:w.message||w.backend},"*")}catch(w){(x=(k=e("playerIframe"))==null?void 0:k.contentWindow)==null||x.postMessage({type:"android_launch_status",message:w.message},"*")}};try{const l=await h("/api/health"),c=e("hdrVer");c&&(c.textContent=`${l.version}`);const d=e("diagBadge");d&&(d.textContent=String(l.diagnostics_count||0));const y=e("btnLiveLog");y&&y.classList.toggle("is-active",!!l.live_log_open)}catch{}try{const l=await h("/api/settings"),c=((s=(n=l.settings)==null?void 0:n.hotkeys)==null?void 0:s.bindings)||{};Object.keys(c).forEach(w=>{const _=e(`hk_${w}`);_&&c[w]&&(_.value=c[w])});const d=[(a=l.secrets)==null?void 0:a.has_vt_key,(i=l.secrets)==null?void 0:i.has_mb_key,(r=l.secrets)==null?void 0:r.has_itch_key].filter(Boolean).length,y=e("vaultPill");y&&(y.textContent=`${d} Anahtar`);const k=!!((b=(g=(p=l.settings)==null?void 0:p.ui_prefs)==null?void 0:g.controls)!=null&&b.chkCoverOverlay),x=e("chkCoverOverlay");x&&(x.checked=k)}catch{}window.setInterval(async()=>{var l,c;try{const d=await h("/api/hotkeys/events");for(const y of d.events)y.ts<=ee||(ee=y.ts,y.action==="fullscreen"?pe():y.action==="vpad"?(l=e("btnVpad"))==null||l.click():y.action==="freeze"?(H(!0),v("Global kısayol: Donduruldu","warn")):y.action==="unfreeze"?(H(!1),v("Global kısayol: Devam","ok")):y.action==="livelog"&&((c=e("btnLiveLog"))==null||c.classList.toggle("is-active",!!y.open)))}catch{}},700);const t=new URLSearchParams(location.search),o=t.get("url");if(o){const l=e("inpUrl");l&&(l.value=o),await W(t.get("autolaunch")==="1")}setTimeout(()=>{$e()},300),setTimeout(()=>{ve(!1)},650)}Se();
