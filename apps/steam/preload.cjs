/** The only four things the game can ask of the computer. */
const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('desk', {
  saves: () => ipcRenderer.sendSync('saves'),
  keep: (slot, text) => ipcRenderer.sendSync('keep', slot, text),
  full: (on) => ipcRenderer.invoke('full', on),
  quit: () => window.close(),
})
