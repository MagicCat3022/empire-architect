'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  status: () => ipcRenderer.invoke('status'),
  onStatus: callback => ipcRenderer.on('status', (_event, status) => callback(status)),
  retry: () => ipcRenderer.invoke('retry'),
  choose: kind => ipcRenderer.invoke('choose', kind),
});
