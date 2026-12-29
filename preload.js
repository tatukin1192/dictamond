const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dictamondStorage', {
  read: (name) => ipcRenderer.invoke('dictamond-storage-read', name),
  write: (name, text) => ipcRenderer.invoke('dictamond-storage-write', name, text),
  remove: (name) => ipcRenderer.invoke('dictamond-storage-remove', name),
  list: () => ipcRenderer.invoke('dictamond-storage-list'),
});

contextBridge.exposeInMainWorld('dictamondOpenFiles', {
  list: () => ipcRenderer.invoke('dictamond-open-files'),
  onOpen: (fn) => ipcRenderer.on('dictamond-open-files-push', (_e, files) => fn(files)),
});

contextBridge.exposeInMainWorld('dictamondTabs', {
  get: () => ipcRenderer.invoke('dictamond-tabs-get'),
  set: (v) => ipcRenderer.invoke('dictamond-tabs-set', !!v),
  count: () => ipcRenderer.invoke('dictamond-tabs-count'),
});
