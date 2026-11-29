const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

const APP_ID = 'com.novera.studio';

if (process.platform === 'win32') app.setAppUserModelId(APP_ID);

function createWindow() {
  Menu.setApplicationMenu(null); // NOVERA Studio provides its own in-app menus.

  const win = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    show: false,
    title: 'NOVERA Studio',
    backgroundColor: '#101010',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icons', 'novera.ico'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: true
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => win.show());
}

app.whenReady().then(() => {
  app.setName('NOVERA Studio');
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
