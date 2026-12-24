import json
import os
import platform
import shutil
import sys
import threading
import time
from pathlib import Path
from typing import Any, Optional

from inspector import find_7z_executable, find_rar_executable


class DiagnosticsRecorder:
    """Captures runtime crashes, emulator issues, security alerts, and capability gaps into a clean .md / .txt report."""

    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.json_path = self.data_dir / "_diagnostics.json"
        self.md_path = self.data_dir / "OmniBox_Diagnostics_Report.md"
        self._lock = threading.Lock()
        self.events: list[dict[str, Any]] = []
        self._load()

    def _load(self) -> None:
        if self.json_path.is_file():
            try:
                raw = json.loads(self.json_path.read_text(encoding="utf-8"))
                if isinstance(raw, list):
                    self.events = raw[-250:]
            except Exception:
                self.events = []

    def _save(self) -> None:
        try:
            self.json_path.write_text(
                json.dumps(self.events[-250:], ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
            self.md_path.write_text(self.render_markdown(), encoding="utf-8")
        except Exception:
            pass

    def record(
        self,
        category: str,
        title: str,
        detail: str,
        severity: str = "error",
        context: Optional[dict[str, Any]] = None,
        suggestion: str = "",
    ) -> dict[str, Any]:
        sig = f"{category}|{title}|{(context or {}).get('runtime', '')}|{(context or {}).get('entrypoint', '')}"
        now = time.time()
        with self._lock:
            for ev in reversed(self.events[-30:]):
                if ev.get("signature") == sig:
                    ev["count"] = int(ev.get("count", 1)) + 1
                    ev["last_seen"] = now
                    ev["detail"] = detail[:4000]
                    if context:
                        ev["context"] = context
                    self._save()
                    return ev

            entry = {
                "id": f"diag_{int(now)}_{len(self.events) + 1}",
                "signature": sig,
                "category": category,
                "severity": severity,
                "title": title,
                "detail": detail[:4000],
                "suggestion": suggestion,
                "context": context or {},
                "count": 1,
                "first_seen": now,
                "last_seen": now,
            }
            self.events.append(entry)
            if len(self.events) > 250:
                self.events = self.events[-250:]
            self._save()
            return entry

    def clear(self) -> int:
        with self._lock:
            n = len(self.events)
            self.events = []
            self._save()
            return n

    @staticmethod
    def _find_defender_path() -> Optional[str]:
        if os.name != "nt":
            return None
        prog_data = Path(os.environ.get("ProgramData", r"C:\ProgramData")) / "Microsoft" / "Windows Defender" / "Platform"
        if prog_data.is_dir():
            cands = sorted(prog_data.glob("*/MpCmdRun.exe"), reverse=True)
            if cands:
                return str(cands[0])
        pf = Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Windows Defender" / "MpCmdRun.exe"
        return str(pf) if pf.is_file() else None

    def environment_snapshot(self, docker_available: bool = False) -> dict[str, Any]:
        sevenz = find_7z_executable()
        rar = find_rar_executable()
        return {
            "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
            "python": sys.version.split()[0],
            "docker_available": docker_available,
            "has_java": bool(shutil.which("javaw") or shutil.which("java")),
            "has_7z": bool(sevenz),
            "sevenz_path": sevenz or "",
            "has_unrar": bool(rar),
            "has_defender_cli": bool(self._find_defender_path()),
            "data_dir": str(self.data_dir),
        }

    def detect_environment_gaps(self, docker_available: bool = False) -> list[dict[str, str]]:
        env = self.environment_snapshot(docker_available)
        gaps: list[dict[str, str]] = []
        if not env["docker_available"]:
            gaps.append({
                "area": "Docker Masaüstü Sandbox",
                "status": "Pasif / Kapalı",
                "impact": "Linux ELF/AppImage oyunları Docker olmadan çalışmaz; Windows uygulamaları yerel İzole Job Object sandbox'ta çalıştırılır.",
            })
        if not env["has_java"]:
            gaps.append({
                "area": "Yerel Java Runtime (JRE/JDK)",
                "status": "Bulunamadı",
                "impact": "Donanım OpenGL/LWJGL kullanan .jar oyunları (ör. Mindustry.jar) yalnızca tarayıcıda CheerpJ ile denenebilir.",
            })
        if not env["has_7z"] and not env["has_unrar"]:
            gaps.append({
                "area": "7-Zip / UnRAR Aracı",
                "status": "Bulunamadı",
                "impact": ".rar arşivleri ve NSIS/InnoSetup kurulumları açılamayabilir. PATH veya SEVENZIP_PATH kontrol edin.",
            })
        return gaps

    def render_markdown(self, docker_available: bool = False) -> str:
        env = self.environment_snapshot(docker_available=docker_available)
        gaps = self.detect_environment_gaps(docker_available=docker_available)
        lines = [
            "# OmniBox Studio 1.1.0 — Hata, Uyarı & Geliştirme Raporu",
            "",
            f"- Oluşturulma: `{time.strftime('%Y-%m-%d %H:%M:%S')}`",
            f"- Sistem: `{env['os']}` | Python: `{env['python']}`",
            f"- Araçlar: Docker=`{env['docker_available']}`, Java=`{env['has_java']}`, 7z=`{env['has_7z']}` ({env['sevenz_path'] or 'yok'}), UnRAR=`{env['has_unrar']}`, DefenderCLI=`{env['has_defender_cli']}`",
            "",
        ]
        if gaps:
            lines.append("## Ortam & Yetenek Eksikleri (Otomatik Tespit)")
            lines.append("")
            for g in gaps:
                lines.append(f"- **{g['area']}** ({g['status']}): {g['impact']}")
            lines.append("")

        lines.append(f"## Kaydedilen Olaylar & Hatalar ({len(self.events)})")
        lines.append("")
        if not self.events:
            lines.append("_Henüz kaydedilmiş hata veya uyumluluk eksiği yok._")
        else:
            for idx, ev in enumerate(reversed(self.events[-60:]), 1):
                ts = time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(ev.get("last_seen", 0)))
                lines.append(f"### {idx}. [{ev.get('severity','error').upper()}] {ev.get('category')}: {ev.get('title')}")
                lines.append(f"- Tarih: `{ts}` | Tekrar: `{ev.get('count', 1)}x`")
                ctx = ev.get("context") or {}
                if ctx:
                    ctx_str = ", ".join(f"{k}={v}" for k, v in ctx.items() if v not in ("", None))
                    if ctx_str:
                        lines.append(f"- Bağlam: `{ctx_str}`")
                if ev.get("suggestion"):
                    lines.append(f"- Öneri / Eksik: {ev['suggestion']}")
                lines.append("```text")
                lines.append((ev.get("detail") or "").strip())
                lines.append("```")
                lines.append("")
        return "\n".join(lines)
