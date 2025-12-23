// preload.js
// All the Node.js APIs are available in the preload process.
// It has the same sandbox as a Chrome extension.
window.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector, text) => {
    const element = document.getElementById(selector)
    if (element) element.innerText = text
  }

  for (const dependency of ['chrome', 'node', 'electron']) {
    replaceText(`${dependency}-version`, process.versions[dependency])
  }
})
window.desktopPath = function(){
  const { ipcRenderer } = require('electron');

  return ipcRenderer.sendSync('get-desktop-path','');
}
window.appVersion = function(){
  const { ipcRenderer } = require('electron');

  return ipcRenderer.sendSync('get-app-version','');
}