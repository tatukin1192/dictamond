const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dictamondStorage', {
  read: (name) => ipcRenderer.invoke('dictamond-storage-read', name),
  write: (name, text) => ipcRenderer.invoke('dictamond-storage-write', name, text),
  remove: (name) => ipcRenderer.invoke('dictamond-storage-remove', name),
  list: () => ipcRenderer.invoke('dictamond-storage-list'),
});
