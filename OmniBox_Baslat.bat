@echo off
cd /d "%~dp0"
if exist "orchestrator\.venv\Scripts\pythonw.exe" (
    start "" "orchestrator\.venv\Scripts\pythonw.exe" "launcher.py"
) else if exist ".venv\Scripts\pythonw.exe" (
    start "" ".venv\Scripts\pythonw.exe" "launcher.py"
) else (
    start "" pythonw "launcher.py"
)
