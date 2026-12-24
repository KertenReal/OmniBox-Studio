import { esc } from "./api";

let manifestCache: Record<string, string> = {};

export async function loadIconManifest(): Promise<void> {
  try {
    const r = await fetch("/static/icons/manifest.json");
    if (r.ok) manifestCache = await r.json();
  } catch {
    manifestCache = {};
  }
}

export function brandIconHtml(slug: string, size = 16): string {
  const clean = slug.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  const file = manifestCache[clean] || `${clean}.svg`;
  return `<span class="brand-ic" style="width:${size}px;height:${size}px;">
    <img src="/static/icons/${esc(file)}" alt="" width="${size}" height="${size}"
      onerror="this.style.display='none';" />
  </span>`;
}

export function uiSvg(name: string, size = 14): string {
  const s = size;
  const stroke = `width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ui-ic"`;
  const fill = `width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" class="ui-ic"`;

  switch (name) {
    case "apply":
      return `<svg ${stroke}><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>`;
    case "pin":
      return `<svg ${stroke}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
    case "globe":
      return `<svg ${stroke}><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.8 9.2h18.4M2.8 14.8h18.4"/></svg>`;
    
    case "folder": return `<svg ${stroke}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
    case "file": return `<svg ${stroke}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;
    case "library": return `<svg ${stroke}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    case "activity": return `<svg ${stroke}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;
    case "shield": return `<svg ${stroke}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case "settings": return `<svg ${stroke}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
    case "tools": return `<svg ${stroke}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
    case "terminal": return `<svg ${stroke}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;
    case "stethoscope":
      return `<svg ${stroke}><path d="M6 3v5a5 5 0 0 0 10 0V3"/><path d="M5 3h2m8 0h2"/><path d="M11 13v3.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="20" cy="11" r="2"/></svg>`;
    
    case "open": return `<svg ${stroke}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
    case "window": return `<svg ${stroke}><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>`;
    case "display": return `<svg ${stroke}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;
    case "resize": return `<svg ${stroke}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
    case "broom": return `<svg ${stroke}><path d="m18 15-6-6"/><path d="m14 19-3-3"/><path d="m9 22 12-12a3 3 0 0 0-4.24-4.24L4.76 17.76a3 3 0 0 0 4.24 4.24Z"/></svg>`;
    case "play": return `<svg ${fill}><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
    case "stop": return `<svg ${fill}><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;
    case "freeze":
      return `<svg ${stroke}><path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 10l3-.8-.8-3M19.5 14l-3 .8.8 3M19.5 10l-3-.8.8-3M4.5 14l3 .8-.8 3"/></svg>`;
    
    case "save": return `<svg ${stroke}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`;
    case "snapshots": return `<svg ${stroke}><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>`;
    case "vpad": return `<svg ${stroke}><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`;
    case "camera": return `<svg ${stroke}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
    case "files": return `<svg ${stroke}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
    case "fullscreen": return `<svg ${stroke}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;
    case "close": return `<svg ${stroke}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    case "trash": return `<svg ${stroke}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
    case "restore": return `<svg ${stroke}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;
    case "download": return `<svg ${stroke}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    case "refresh": return `<svg ${stroke}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
    case "key":
      return `<svg ${stroke}><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.8 12.2 8.7-8.7M16 7l3 3M13.5 9.5l2.5 2.5"/></svg>`;
    
    case "tesseract":
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="ui-ic">
        <rect x="2" y="2" width="20" height="20" rx="3" stroke-opacity="0.85"/>
        <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke-opacity="0.6"/>
        <line x1="2" y1="2" x2="6.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="2" x2="17.5" y2="6.5" stroke-opacity="0.8"/>
        <line x1="22" y1="22" x2="17.5" y2="17.5" stroke-opacity="0.8"/>
        <line x1="2" y1="22" x2="6.5" y2="17.5" stroke-opacity="0.8"/>
      </svg>`;
    default:
      return `<svg ${stroke}><circle cx="12" cy="12" r="10"/></svg>`;
  }
}
