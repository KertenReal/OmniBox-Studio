export function initFramelessWindow(): void {
  const dApi = window.desktopAPI;
  const btnPin = document.getElementById("btnWinPin");
  const btnMin = document.getElementById("btnWinMin");
  const btnMax = document.getElementById("btnWinMax");
  const btnClose = document.getElementById("btnWinClose");

  const maxIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>';
  const restoreIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="3" width="8" height="8" rx="1"/><path d="M3 5v7a1 1 0 0 0 1 1h7"/></svg>';

  if (dApi) {
    document.body.classList.add("desktop-shell-mode", "ipc-window-mode");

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

    // Electron native screen.getCursorScreenPoint tabanli surukleme (button/input haric)
    const dragBar = document.querySelector<HTMLElement>(".titlebar-drag-area");
    if (dragBar && dApi.dragStart && dApi.dragMove && dApi.dragEnd) {
      dragBar.ondblclick = async (ev) => {
        if ((ev.target as HTMLElement | null)?.closest("button,input,select,a")) return;
        const m = await dApi.toggleMaximize();
        if (btnMax) btnMax.innerHTML = m ? restoreIcon : maxIcon;
      };
      dragBar.onpointerdown = (ev) => {
        if (ev.button !== 0) return;
        if ((ev.target as HTMLElement | null)?.closest("button,input,select,a")) return;
        ev.preventDefault();
        try { dragBar.setPointerCapture(ev.pointerId); } catch {}
        dApi.dragStart!();
        let raf = 0;
        const onMove = () => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            raf = 0;
            dApi.dragMove!();
          });
        };
        const onUp = (ue: PointerEvent) => {
          if (raf) cancelAnimationFrame(raf);
          dragBar.removeEventListener("pointermove", onMove);
          dragBar.removeEventListener("pointerup", onUp);
          dragBar.removeEventListener("pointercancel", onUp);
          try { dragBar.releasePointerCapture(ue.pointerId); } catch {}
          dApi.dragEnd!();
        };
        dragBar.addEventListener("pointermove", onMove);
        dragBar.addEventListener("pointerup", onUp);
        dragBar.addEventListener("pointercancel", onUp);
      };
    }

    // 8 kenar / kose boyutlandirma
    if (dApi.resizeStart && dApi.resizeMove && dApi.resizeEnd) {
      document.querySelectorAll<HTMLElement>(".win-edge").forEach((edgeEl) => {
        edgeEl.onpointerdown = (ev) => {
          if (ev.button !== 0) return;
          ev.preventDefault();
          ev.stopPropagation();
          const edge = edgeEl.dataset.edge || "se";
          try { edgeEl.setPointerCapture(ev.pointerId); } catch {}
          dApi.resizeStart!(edge);
          let raf = 0;
          const onMove = () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
              raf = 0;
              dApi.resizeMove!();
            });
          };
          const onUp = (ue: PointerEvent) => {
            if (raf) cancelAnimationFrame(raf);
            edgeEl.removeEventListener("pointermove", onMove);
            edgeEl.removeEventListener("pointerup", onUp);
            edgeEl.removeEventListener("pointercancel", onUp);
            try { edgeEl.releasePointerCapture(ue.pointerId); } catch {}
            dApi.resizeEnd!();
          };
          edgeEl.addEventListener("pointermove", onMove);
          edgeEl.addEventListener("pointerup", onUp);
          edgeEl.addEventListener("pointercancel", onUp);
        };
      });
    }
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
