const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('dictamondTabBar', {
  action: (a, id) => ipcRenderer.send('dictamond-tab-action', a, id),
  onTabs: (fn) => ipcRenderer.on('dictamond-tabs', (_e, tabs) => fn(tabs)),
});
