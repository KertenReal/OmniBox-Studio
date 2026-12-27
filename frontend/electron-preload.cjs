const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isElectron: true,
  minimize: () => ipcRenderer.invoke('win:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('win:maximize'),
  togglePin: () => ipcRenderer.invoke('win:togglePin'),
  close: () => ipcRenderer.invoke('win:close'),
  setSize: (w, h) => ipcRenderer.invoke('win:setSize', w, h),
  dragStart: () => ipcRenderer.send('win:dragStart'),
  dragMove: () => ipcRenderer.send('win:dragMove'),
  dragEnd: () => ipcRenderer.send('win:dragEnd'),
  resizeStart: (edge) => ipcRenderer.send('win:resizeStart', edge),
  resizeMove: () => ipcRenderer.send('win:resizeMove'),
  resizeEnd: () => ipcRenderer.send('win:resizeEnd'),
});
