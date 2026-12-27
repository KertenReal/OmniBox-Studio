export interface HealthInfo {
  ok: boolean;
  app: string;
  version: string;
  docker_available: boolean;
  sandbox_port: number | null;
  host_os: string;
  has_java: boolean;
  has_python: boolean;
  has_7z: boolean;
  live_log_open: boolean;
  diagnostics_count: number;
  secrets: SecretStatus;
}

export interface SecretStatus {
  has_vt_key?: boolean;
  vt_masked?: string;
  has_mb_key?: boolean;
  mb_masked?: string;
  has_itch_key?: boolean;
  itch_masked?: string;
  scheme?: string;
}

export interface UploadItem {
  id: string;
  filename: string;
  display_name?: string;
  size_text?: string;
  size_bytes?: number | null;
  platforms?: string[];
  recommended_score?: number;
  is_recommended?: boolean;
  compat_status?: string;
  compat_reason?: string;
  direct_url?: string;
}

export interface InspectResult {
  url: string;
  canonical_url: string;
  game_id: string | null;
  title: string;
  author?: string;
  description?: string;
  cover_url?: string;
  has_browser_play?: boolean;
  is_paid?: boolean;
  requires_manual_upload?: boolean;
  notice?: string;
  source_kind?: string;
  allows_iframe?: boolean;
  uploads?: UploadItem[];
  recommended_upload_id?: string | null;
}

export interface EntryCandidate {
  path: string;
  kind: string;
  score: number;
  role?: string;
}

export interface SecurityReport {
  filename: string;
  sha256: string;
  size: number;
  verdict: "clean" | "caution" | "threat" | string;
  reasons?: string[];
  rate_limit_warnings?: string[];
  gui_url?: string;
  from_scan_cache?: boolean;
  scanned_at?: number;
  defender?: { status?: string; detail?: string };
  heuristic?: { heuristic_score?: number; max_entropy?: number };
  virustotal?: { queried?: boolean; found?: boolean; malicious?: number; total_engines?: number; error?: string; reason?: string };
  malwarebazaar?: { found?: boolean; signature?: string; error?: string; reason?: string };
}

export interface SandboxSession {
  session_id: string;
  app_key: string;
  title: string;
  kind: string;
  runtime: string;
  entrypoint: string;
  emulator_core?: string;
  engine?: string;
  auto_coop?: boolean;
  is_installer?: boolean;
  extra_meta?: Record<string, unknown>;
  readme_text?: string;
  from_cache?: boolean;
  is_frozen?: boolean;
  snapshot_count?: number;
  security_report?: SecurityReport | null;
  candidates?: EntryCandidate[];
  warnings?: string[];
  has_7z?: boolean;
  vnc_url?: string;
  audio_ws_path?: string;
  embed_url?: string;
  coop_url?: string;
  local_warning?: string;
}

export interface LocalStats {
  running: boolean;
  frozen?: boolean;
  cpu_percent?: number;
  memory_mb?: number;
  pids?: number[];
  children?: number;
  uptime_sec?: number;
  crashed?: boolean;
  crash_code?: number;
  crash_diagnosis?: string;
  suggest_compat?: boolean;
  log_tail?: string;
  detected_urls?: string[];
}

export interface CacheItem {
  cache_key: string;
  title: string;
  engine?: string;
  runtime?: string;
  total_size_bytes: number;
  snapshot_count?: number;
}

export interface ActiveSessionItem {
  session_id: string;
  title: string;
  runtime: string;
  engine?: string;
  running: boolean;
  is_frozen?: boolean;
  cpu_percent: number;
  memory_mb: number;
}

export interface SystemCapabilities {
  os: string;
  docker_available: boolean;
  has_java: boolean;
  has_python: boolean;
  has_7z: boolean;
  has_unrar?: boolean;
  adb?: string;
  emulator?: string;
  scrcpy?: string;
  system_images?: Array<{ api?: string; path?: string }>;
  devices?: string[];
}

export interface SnapshotItem {
  snapshot_id: string;
  label: string;
  kind: string;
  size_bytes: number;
  created_at: number;
}

export interface AppSettings {
  window?: { width?: number; height?: number; x?: number; y?: number; maximized?: boolean; pinned?: boolean };
  launch_defaults?: { runtime_override?: string; resolution?: string; bypass_cache?: boolean };
  session_defaults?: { hang_guard?: boolean; isolate_appdata?: boolean; extra_args?: string; use_defender?: boolean };
  hotkeys?: { enabled?: boolean; bindings?: Record<string, string> };
  ui_prefs?: { cover_overlay?: boolean; controls?: Record<string, unknown>; local_storage?: Record<string, string>; [key: string]: unknown };
}

export interface DiagnosticsReport {
  events: Array<{ category: string; severity: string; title: string; detail: string; count: number }>;
  environment: Record<string, unknown>;
  gaps: Array<{ area: string; status: string; impact: string }>;
}

export interface PyWebViewApi {
  begin_resize: (edge: string) => Promise<void>;
  step_resize: (dx: number, dy: number) => Promise<void>;
  end_resize: () => Promise<void>;
  get_window_state: () => Promise<Record<string, unknown>>;
  set_window_size?: (w: number, h: number, center?: boolean) => Promise<Record<string, unknown>>;
  minimize: () => Promise<void>;
  toggle_maximize: () => Promise<boolean>;
  toggle_pin: () => Promise<boolean>;
  close: () => Promise<void>;
}

export interface DesktopElectronAPI {
  isElectron: boolean;
  minimize: () => Promise<void>;
  toggleMaximize: () => Promise<boolean>;
  togglePin: () => Promise<boolean>;
  close: () => Promise<void>;
  setSize: (w: number, h: number) => Promise<void>;
  dragStart?: () => void;
  dragMove?: () => void;
  dragEnd?: () => void;
  resizeStart?: (edge: string) => void;
  resizeMove?: () => void;
  resizeEnd?: () => void;
}

declare global {
  interface Window {
    desktopAPI?: DesktopElectronAPI;
    pywebview?: { api?: PyWebViewApi };
    __OMNIBOX_SAVED_SETTINGS__?: AppSettings;
    __OMNIBOX_SECRET_STATUS__?: SecretStatus;
    launchAndroidVmSession?: (skipScan?: boolean, opts?: { gpu_mode?: string; resolution?: string }) => void;
    launchAndroidApk?: (skipScan?: boolean, backend?: string) => Promise<void>;
  }
}
