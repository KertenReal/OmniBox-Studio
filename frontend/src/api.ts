export async function apiJson<T = Record<string, unknown>>(url: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(url, opts);
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  let data: Record<string, unknown> = {};
  if (ct.includes("application/json")) {
    data = await res.json().catch(() => ({}));
  } else {
    const txt = await res.text().catch(() => "");
    try { data = JSON.parse(txt); } catch { data = { detail: txt }; }
  }
  if (!res.ok) {
    throw new Error(String(data.detail || `HTTP ${res.status}`));
  }
  return data as T;
}

export function esc(val: unknown): string {
  return String(val ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c] || c));
}

export function fmtSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
