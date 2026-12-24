export function initFramelessWindow(): void {
  const dApi = window.desktopAPI;
  const btnPin = document.getElementById("btnWinPin");
  const btnMin = document.getElementById("btnWinMin");
  const btnMax = document.getElementById("btnWinMax");
  const btnClose = document.getElementById("btnWinClose");

  const maxIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>';
  const restoreIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';

  if (dApi) {
    document.body.classList.add("desktop-shell-mode");
    if (btnPin) btnPin.onclick = async () => {
      const p = await dApi.togglePin();
      btnPin.classList.toggle("is-active", !!p);
    };
    if (btnMin) btnMin.onclick = () => { void dApi.minimize(); };
    if (btnMax) btnMax.onclick = async () => {
      const m = await dApi.toggleMaximize();
      btnMax.innerHTML = m ? restoreIcon : maxIcon;
    };
    if (btnClose) btnClose.onclick = () => { void dApi.close(); };
    return;
  }

  const pyApi = window.pywebview?.api;
  if (pyApi) {
    document.body.classList.add("desktop-shell-mode");
    if (btnPin) btnPin.onclick = async () => {
      const p = await pyApi.toggle_pin();
      btnPin.classList.toggle("is-active", !!p);
    };
    if (btnMin) btnMin.onclick = () => { void pyApi.minimize(); };
    if (btnMax) btnMax.onclick = async () => {
      const m = await pyApi.toggle_maximize();
      btnMax.innerHTML = m ? restoreIcon : maxIcon;
    };
    if (btnClose) btnClose.onclick = () => { void pyApi.close(); };
  }
}
