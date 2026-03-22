const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Aquí puedes exponer funciones seguras al frontend
  // Ejemplo:
  // send: (channel, data) => ipcRenderer.send(channel, data),
  // handle: (channel, func) => ipcRenderer.on(channel, (event, ...args) => func(...args))
});
