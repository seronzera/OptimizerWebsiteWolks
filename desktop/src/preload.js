'use strict';
// Ponte mínima e segura: as telas locais (carregando / sem conexão / configuração) só podem pedir isto.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  getConfig: () => ipcRenderer.invoke('desktop:get-config'),
  setServer: (url) => ipcRenderer.invoke('desktop:set-server', url),
  retry: () => ipcRenderer.invoke('desktop:retry'),
  openConfig: () => ipcRenderer.invoke('desktop:open-config'),
});
