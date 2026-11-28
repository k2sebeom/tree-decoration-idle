const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  const listener = (_event, value) => callback(value);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('treeApi', {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  setMode: (mode) => ipcRenderer.send('window:mode', mode),
  setHit: (over) => ipcRenderer.send('window:hit', over),
  dragWindow: (grab) => ipcRenderer.send('window:drag', grab),
  applySettings: (settings) => ipcRenderer.send('window:apply-settings', settings),
  onModeChanged: (cb) => subscribe('mode-changed', cb),
  onNavigate: (cb) => subscribe('navigate', cb),
  onCollapseRequest: (cb) => subscribe('collapse-request', cb),
});
