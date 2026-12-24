const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isElectron: true,
  minimize: () => ipcRenderer.invoke('win:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('win:maximize'),
  togglePin: () => ipcRenderer.invoke('win:togglePin'),
  close: () => ipcRenderer.invoke('win:close'),
  setSize: (w, h) => ipcRenderer.invoke('win:setSize', w, h)
});
