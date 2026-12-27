const { app, BrowserWindow } = require('electron');
const { bindSmartSpectraIpc } = require('@smartspectra/node-sdk/main');

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 900,
    height: 800,
    webPreferences: {
      preload: require.resolve('@smartspectra/node-sdk/preload'),
      contextIsolation: true,
      sandbox: true
    }
  });
  bindSmartSpectraIpc(win);
  win.loadFile('index.html');
});

app.on('window-all-closed', () => app.quit());
