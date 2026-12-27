# -*- mode: python ; coding: utf-8 -*-


a = Analysis(
    ['C:\\Users\\brkelms\\Downloads\\OmniBoxStudio\\orchestrator\\app.py'],
    pathex=['C:\\Users\\brkelms\\Downloads\\OmniBoxStudio\\orchestrator'],
    binaries=[],
    datas=[('C:\\Users\\brkelms\\Downloads\\OmniBoxStudio\\orchestrator\\static', 'static')],
    hiddenimports=['uvicorn.logging', 'uvicorn.loops.auto', 'uvicorn.protocols.http.auto', 'uvicorn.protocols.websockets.auto', 'uvicorn.lifespan.on', 'multipart', 'py7zr', 'psutil', 'bs4', 'httpx', 'websockets', 'docker', 'android_bridge', 'android_runtime', 'android_vm', 'apk_sites', 'diagnostics', 'game_sites', 'github_updater', 'global_hotkeys', 'inspector', 'itch_client', 'sandbox_manager', 'security_scanner', 'settings_store', 'universal_sites'],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='omnibox-backend',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=['C:\\Users\\brkelms\\Downloads\\OmniBoxStudio\\orchestrator\\static\\logo.ico'],
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='omnibox-backend',
)
