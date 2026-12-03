'use strict';
const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');
const fs = require('fs/promises');

const PROJECT_EXTENSION = '.scriptcraft';
const MAX_PROJECT_BYTES = 25 * 1024 * 1024;
let mainWindow = null;
const queuedProjectPaths = [];

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    const projectPath = findProjectPath(argv);
    if (projectPath) queueProjectPath(projectPath);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // macOS delivers Finder "Open With" requests through this event.
  app.on('open-file', (event, filePath) => {
    event.preventDefault();
    queueProjectPath(filePath);
  });

  app.whenReady().then(() => {
    createWindow();
    const startupProject = findProjectPath(process.argv.slice(1));
    if (startupProject) queueProjectPath(startupProject);
  });

  app.on('window-all-closed', () => app.quit());
}

function findProjectPath(args) {
  if (!Array.isArray(args)) return null;
  return args.find(arg =>
    typeof arg === 'string' &&
    !arg.startsWith('-') &&
    path.extname(arg).toLowerCase() === PROJECT_EXTENSION
  ) || null;
}

function queueProjectPath(filePath) {
  if (typeof filePath !== 'string' || path.extname(filePath).toLowerCase() !== PROJECT_EXTENSION) return;
  queuedProjectPaths.push(path.resolve(filePath));
  flushProjectQueue();
}

async function flushProjectQueue() {
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isLoadingMainFrame()) return;
  while (queuedProjectPaths.length) {
    const filePath = queuedProjectPaths.shift();
    try {
      const stat = await fs.stat(filePath);
      if (!stat.isFile() || stat.size > MAX_PROJECT_BYTES) continue;
      const text = await fs.readFile(filePath, 'utf8');
      if (!mainWindow || mainWindow.isDestroyed()) return;
      mainWindow.webContents.send('scriptcraft:open-project', {
        name: path.basename(filePath),
        text
      });
    } catch (error) {
      console.error('ScriptCraft could not open project:', error);
    }
  }
}

function createWindow() {
  Menu.setApplicationMenu(null);
  const ses = session.defaultSession;
  ses.setSpellCheckerEnabled(true);
  ses.setSpellCheckerLanguages(['en-US', 'en-GB']);

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: true
    }
  });

  mainWindow.webContents.on('context-menu', (_event, params) => {
    const template = [];
    if (params.misspelledWord) {
      if (params.dictionarySuggestions && params.dictionarySuggestions.length > 0) {
        for (const suggestion of params.dictionarySuggestions.slice(0, 6)) {
          template.push({
            label: suggestion,
            click: () => mainWindow.webContents.replaceMisspelling(suggestion)
          });
        }
        template.push({ type: 'separator' });
      }
      template.push({
        label: 'Add to Dictionary',
        click: () => ses.addWordToSpellCheckerDictionary(params.misspelledWord)
      });
      template.push({ type: 'separator' });
    }
    if (params.isEditable) {
      template.push(
        { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
      );
    } else if (params.selectionText) {
      template.push({ role: 'copy' });
    }
    if (template.length) Menu.buildFromTemplate(template).popup({ window: mainWindow });
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    const key = String(input.key || '').toLowerCase();
    if (input.type === 'keyDown' && key === 'p' && (input.control || input.meta)) {
      event.preventDefault();
      // Wait for Courier Prime faces and print preparation before opening
      // Chromium's native system print dialog.
      const target = mainWindow;
      target.webContents.executeJavaScript(
        'window.__scriptCraftPreparePrint ? window.__scriptCraftPreparePrint() : Promise.resolve()'
      ).then(() => {
        if (!target || target.isDestroyed()) return;
        target.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
          if (!success && failureReason) console.error('ScriptCraft print failed:', failureReason);
        });
      }).catch(error => {
        console.error('ScriptCraft print preparation failed:', error);
      });
    }
  });
  mainWindow.webContents.on('did-finish-load', flushProjectQueue);
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}
