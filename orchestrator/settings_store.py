import base64
import copy
import ctypes
import getpass
import hashlib
import hmac
import json
import os
import platform
import secrets
import threading
import time
from pathlib import Path
from typing import Any, Optional

ALLOWED_SECRET_KEYS = ("vt_api_key", "mb_api_key", "itch_api_key")
_DPAPI_ENTROPY = b"OmniBoxStudio-SecretsVault-v1"

DEFAULT_SETTINGS: dict[str, Any] = {
    "window": {
        "width": 1380,
        "height": 870,
        "x": None,
        "y": None,
        "maximized": False,
        "pinned": False,
    },
    "launch_defaults": {
        "runtime_override": "auto",
        "resolution": "1280x720",
        "bypass_cache": False,
    },
    "session_defaults": {
        "hang_guard": True,
        "isolate_appdata": True,
        "extra_args": "",
        "use_defender": True,
    },
    "android_vm": {
        "gpu_mode": "angle_indirect",
        "resolution": "1280x720",
    },
    "hotkeys": {
        "enabled": True,
        "bindings": {
            "freeze": "Ctrl+Shift+Alt+F",
            "snapshot": "Ctrl+Shift+Alt+S",
            "fullscreen": "Ctrl+Shift+Alt+Enter",
            "vpad": "Ctrl+Shift+Alt+G",
            "livelog": "Ctrl+Shift+Alt+L",
            "panic_stop": "Ctrl+Shift+Alt+X",
            "focus_omnibox": "Ctrl+Shift+Alt+O",
        },
    },
    "ui_prefs": {
        "controls": {},
        "local_storage": {},
    },
}


def _deep_merge(base: dict[str, Any], patch: dict[str, Any]) -> dict[str, Any]:
    out = copy.deepcopy(base)
    for k, v in (patch or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _deep_merge(out[k], v)
        else:
            out[k] = copy.deepcopy(v)
    return out


def _mask_secret(val: str) -> str:
    s = (val or "").strip()
    if not s:
        return ""
    if len(s) <= 8:
        return "••••"
    return f"{s[:4]}••••{s[-4:]}"


def _dpapi_encrypt(plaintext: bytes) -> bytes:
    import ctypes.wintypes as wt

    class DATA_BLOB(ctypes.Structure):
        _fields_ = [("cbData", wt.DWORD), ("pbData", ctypes.POINTER(ctypes.c_ubyte))]

    crypt32 = ctypes.windll.crypt32
    kernel32 = ctypes.windll.kernel32
    kernel32.LocalFree.argtypes = [ctypes.c_void_p]

    in_buf = (ctypes.c_ubyte * max(1, len(plaintext))).from_buffer_copy(plaintext or b"\x00")
    in_blob = DATA_BLOB(len(plaintext), in_buf if plaintext else None)

    ent_buf = (ctypes.c_ubyte * len(_DPAPI_ENTROPY)).from_buffer_copy(_DPAPI_ENTROPY)
    ent_blob = DATA_BLOB(len(_DPAPI_ENTROPY), ent_buf)

    out_blob = DATA_BLOB()
    ok = crypt32.CryptProtectData(
        ctypes.byref(in_blob),
        "OmniBoxStudioSecrets",
        ctypes.byref(ent_blob),
        None,
        None,
        0x01,  # CRYPTPROTECT_UI_FORBIDDEN
        ctypes.byref(out_blob),
    )
    if not ok:
        raise ctypes.WinError()
    try:
        return ctypes.string_at(out_blob.pbData, out_blob.cbData)
    finally:
        if out_blob.pbData:
            kernel32.LocalFree(ctypes.cast(out_blob.pbData, ctypes.c_void_p))


def _dpapi_decrypt(ciphertext: bytes) -> bytes:
    import ctypes.wintypes as wt

    class DATA_BLOB(ctypes.Structure):
        _fields_ = [("cbData", wt.DWORD), ("pbData", ctypes.POINTER(ctypes.c_ubyte))]

    crypt32 = ctypes.windll.crypt32
    kernel32 = ctypes.windll.kernel32
    kernel32.LocalFree.argtypes = [ctypes.c_void_p]

    in_buf = (ctypes.c_ubyte * max(1, len(ciphertext))).from_buffer_copy(ciphertext or b"\x00")
    in_blob = DATA_BLOB(len(ciphertext), in_buf if ciphertext else None)

    ent_buf = (ctypes.c_ubyte * len(_DPAPI_ENTROPY)).from_buffer_copy(_DPAPI_ENTROPY)
    ent_blob = DATA_BLOB(len(_DPAPI_ENTROPY), ent_buf)

    out_blob = DATA_BLOB()
    ok = crypt32.CryptUnprotectData(
        ctypes.byref(in_blob),
        None,
        ctypes.byref(ent_blob),
        None,
        None,
        0x01,
        ctypes.byref(out_blob),
    )
    if not ok:
        raise ctypes.WinError()
    try:
        return ctypes.string_at(out_blob.pbData, out_blob.cbData)
    finally:
        if out_blob.pbData:
            kernel32.LocalFree(ctypes.cast(out_blob.pbData, ctypes.c_void_p))


class SecretStore:
    """Stores VirusTotal, MalwareBazaar and Itch API keys encrypted on disk (DPAPI on Windows, HMAC-CTR on POSIX)."""

    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.vault_path = self.data_dir / "_secrets.enc"
        self._lock = threading.Lock()
        self._scheme = "dpapi" if os.name == "nt" else "hmac-ctr"

    def _local_master_secret(self) -> bytes:
        key_file = Path.home() / ".omnibox_vault.key"
        try:
            if not key_file.is_file():
                key_file.write_bytes(secrets.token_bytes(32))
                try:
                    os.chmod(key_file, 0o600)
                except OSError:
                    pass
            file_secret = key_file.read_bytes()
        except OSError:
            fallback_kf = self.data_dir / ".vault.key"
            if not fallback_kf.is_file():
                fallback_kf.write_bytes(secrets.token_bytes(32))
                try:
                    os.chmod(fallback_kf, 0o600)
                except OSError:
                    pass
            file_secret = fallback_kf.read_bytes()

        machine_id = b""
        for mid_path in ("/etc/machine-id", "/var/lib/dbus/machine-id"):
            p = Path(mid_path)
            if p.is_file():
                try:
                    machine_id = p.read_bytes().strip()
                    break
                except OSError:
                    pass
        ident = f"{getpass.getuser()}@{platform.node()}".encode("utf-8", errors="ignore")
        return hashlib.sha256(file_secret + b"|" + machine_id + b"|" + ident).digest()

    def _derive_keys(self, salt: bytes) -> tuple[bytes, bytes]:
        master = self._local_master_secret()
        material = hashlib.pbkdf2_hmac("sha256", master, salt, 200_000, dklen=64)
        return material[:32], material[32:]

    @staticmethod
    def _xor_keystream(enc_key: bytes, nonce: bytes, data: bytes) -> bytes:
        out = bytearray(len(data))
        offset = 0
        counter = 0
        while offset < len(data):
            block = hmac.new(enc_key, nonce + counter.to_bytes(4, "big"), hashlib.sha256).digest()
            take = min(len(block), len(data) - offset)
            for i in range(take):
                out[offset + i] = data[offset + i] ^ block[i]
            offset += take
            counter += 1
        return bytes(out)

    def _encrypt_payload(self, raw_json: bytes) -> dict[str, Any]:
        if os.name == "nt":
            try:
                blob = _dpapi_encrypt(raw_json)
                return {
                    "v": 1,
                    "scheme": "dpapi",
                    "blob": base64.b64encode(blob).decode("ascii"),
                    "updated_at": time.time(),
                }
            except Exception:
                pass

        salt = secrets.token_bytes(16)
        nonce = secrets.token_bytes(16)
        enc_key, mac_key = self._derive_keys(salt)
        ct = self._xor_keystream(enc_key, nonce, raw_json)
        tag = hmac.new(mac_key, salt + nonce + ct, hashlib.sha256).digest()
        return {
            "v": 1,
            "scheme": "hmac-ctr",
            "salt": base64.b64encode(salt).decode("ascii"),
            "nonce": base64.b64encode(nonce).decode("ascii"),
            "ct": base64.b64encode(ct).decode("ascii"),
            "tag": base64.b64encode(tag).decode("ascii"),
            "updated_at": time.time(),
        }

    def _decrypt_payload(self, envelope: dict[str, Any]) -> dict[str, str]:
        scheme = envelope.get("scheme")
        if scheme == "dpapi" and os.name == "nt":
            blob = base64.b64decode(envelope.get("blob", ""))
            raw = _dpapi_decrypt(blob)
            data = json.loads(raw.decode("utf-8"))
            return {k: str(v) for k, v in data.items() if k in ALLOWED_SECRET_KEYS and v}

        if scheme == "hmac-ctr":
            salt = base64.b64decode(envelope["salt"])
            nonce = base64.b64decode(envelope["nonce"])
            ct = base64.b64decode(envelope["ct"])
            tag = base64.b64decode(envelope["tag"])
            enc_key, mac_key = self._derive_keys(salt)
            expected_tag = hmac.new(mac_key, salt + nonce + ct, hashlib.sha256).digest()
            if not hmac.compare_digest(tag, expected_tag):
                raise ValueError("Secret vault integrity check failed.")
            raw = self._xor_keystream(enc_key, nonce, ct)
            data = json.loads(raw.decode("utf-8"))
            return {k: str(v) for k, v in data.items() if k in ALLOWED_SECRET_KEYS and v}

        return {}

    def _read_all_unlocked(self) -> tuple[dict[str, str], str]:
        if not self.vault_path.is_file():
            return {}, self._scheme
        try:
            env = json.loads(self.vault_path.read_text(encoding="utf-8"))
            if isinstance(env, dict):
                self._scheme = str(env.get("scheme") or self._scheme)
                return self._decrypt_payload(env), self._scheme
        except Exception:
            pass
        return {}, self._scheme

    def _write_all_unlocked(self, secrets_dict: dict[str, str]) -> None:
        clean = {k: v.strip() for k, v in secrets_dict.items() if k in ALLOWED_SECRET_KEYS and v and v.strip()}
        envelope = self._encrypt_payload(json.dumps(clean, ensure_ascii=False).encode("utf-8"))
        self._scheme = str(envelope.get("scheme") or self._scheme)
        tmp = self.vault_path.with_suffix(".enc.tmp")
        tmp.write_text(json.dumps(envelope, ensure_ascii=False, indent=2), encoding="utf-8")
        try:
            os.chmod(tmp, 0o600)
        except OSError:
            pass
        os.replace(tmp, self.vault_path)

    def get_key(self, name: str) -> str:
        if name not in ALLOWED_SECRET_KEYS:
            return ""
        with self._lock:
            data, _ = self._read_all_unlocked()
            return data.get(name, "")

    def get_all(self) -> dict[str, str]:
        with self._lock:
            data, _ = self._read_all_unlocked()
            return dict(data)

    def set_keys(self, updates: dict[str, Optional[str]]) -> dict[str, Any]:
        with self._lock:
            data, _ = self._read_all_unlocked()
            changed = False
            for k, v in (updates or {}).items():
                if k not in ALLOWED_SECRET_KEYS or v is None:
                    continue
                val = str(v).strip()
                if "••••" in val or val == "__SAVED__":
                    continue
                if val == "":
                    if k in data:
                        data.pop(k, None)
                        changed = True
                elif data.get(k) != val:
                    data[k] = val
                    changed = True
            if changed or not self.vault_path.is_file():
                self._write_all_unlocked(data)
            return self._status_from_data(data, self._scheme)

    def clear_all(self) -> dict[str, Any]:
        with self._lock:
            self._write_all_unlocked({})
            return self._status_from_data({}, self._scheme)

    @staticmethod
    def _status_from_data(data: dict[str, str], scheme: str) -> dict[str, Any]:
        vt = data.get("vt_api_key", "")
        mb = data.get("mb_api_key", "")
        itch = data.get("itch_api_key", "")
        return {
            "has_vt_key": bool(vt),
            "vt_masked": _mask_secret(vt),
            "has_mb_key": bool(mb),
            "mb_masked": _mask_secret(mb),
            "has_itch_key": bool(itch),
            "itch_masked": _mask_secret(itch),
            "scheme": scheme,
        }

    def status(self) -> dict[str, Any]:
        with self._lock:
            data, scheme = self._read_all_unlocked()
            return self._status_from_data(data, scheme)


class SettingsStore:
    """Thread-safe atomic persistent configuration store (sessions/_settings.json)."""

    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.path = self.data_dir / "_settings.json"
        self._lock = threading.Lock()
        self._data: dict[str, Any] = copy.deepcopy(DEFAULT_SETTINGS)
        self._load_unlocked()

    def _load_unlocked(self) -> None:
        if self.path.is_file():
            try:
                raw = json.loads(self.path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    self._data = _deep_merge(DEFAULT_SETTINGS, raw)
                    return
            except Exception:
                pass
        self._data = copy.deepcopy(DEFAULT_SETTINGS)

    def _save_unlocked(self) -> None:
        tmp = self.path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(self._data, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, self.path)

    def reload(self) -> dict[str, Any]:
        with self._lock:
            self._load_unlocked()
            return copy.deepcopy(self._data)

    def get_all(self) -> dict[str, Any]:
        with self._lock:
            self._load_unlocked()
            return copy.deepcopy(self._data)

    def update(self, patch: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            self._load_unlocked()
            # Never store plaintext API keys inside _settings.json
            clean_patch = copy.deepcopy(patch or {})
            ui_p = clean_patch.get("ui_prefs")
            if isinstance(ui_p, dict) and isinstance(ui_p.get("local_storage"), dict):
                ls = ui_p["local_storage"]
                for bad_k in list(ls.keys()):
                    low = bad_k.lower()
                    if any(tok in low for tok in ("vt_api", "virustotal", "mb_api", "malwarebazaar", "malware_bazaar", "itch_api")):
                        ls.pop(bad_k, None)
            self._data = _deep_merge(self._data, clean_patch)
            self._save_unlocked()
            return copy.deepcopy(self._data)

    def get_window(self) -> dict[str, Any]:
        return self.get_all().get("window", copy.deepcopy(DEFAULT_SETTINGS["window"]))

    def update_window(self, **kwargs: Any) -> dict[str, Any]:
        clean = {k: v for k, v in kwargs.items() if k in ("width", "height", "x", "y", "maximized", "pinned")}
        return self.update({"window": clean}).get("window", {})

    def get_hotkeys(self) -> dict[str, Any]:
        return self.get_all().get("hotkeys", copy.deepcopy(DEFAULT_SETTINGS["hotkeys"]))

    def get_session_defaults(self) -> dict[str, Any]:
        return self.get_all().get("session_defaults", copy.deepcopy(DEFAULT_SETTINGS["session_defaults"]))

    def get_launch_defaults(self) -> dict[str, Any]:
        return self.get_all().get("launch_defaults", copy.deepcopy(DEFAULT_SETTINGS["launch_defaults"]))

    def get_android_vm(self) -> dict[str, Any]:
        return self.get_all().get("android_vm", copy.deepcopy(DEFAULT_SETTINGS["android_vm"]))
