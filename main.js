'use strict';
const { app, BrowserWindow, Menu, session, ipcMain } = require('electron');
const os = require('os');
const path = require('path');
const fs = require('fs/promises');

const PROJECT_EXTENSION = '.scriptcraft';
const MAX_PROJECT_BYTES = 25 * 1024 * 1024;
let mainWindow = null;
let windowReady = false; // true once index.html has finished loading (preload listener exists)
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
  // NOTE: do not test webContents.isLoadingMainFrame() here - it still reports true inside the
  // did-finish-load handler, which silently left the opened file in the queue forever.
  if (!mainWindow || mainWindow.isDestroyed() || !windowReady) return;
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

// Ctrl+P: render the screenplay to a PDF using the page's own @page rules
// (paper size, margins, page numbers), then show it in Chromium's PDF viewer,
// which has Print and Save buttons. This avoids the system print dialog adding
// its own margins and gives the same layout as the browser version.
async function printViaPdf() {
  const target = mainWindow;
  if (!target || target.isDestroyed()) return;
  const wc = target.webContents;
  try {
    // Write tab: use ScriptCraft's own PDF writer, so Print is identical to Export PDF
    // (page numbers, wrapping, title page). Other tabs return null and use the page print below.
    let data = null;
    try {
      const b64 = await wc.executeJavaScript(
        'window.__scriptCraftPrintPdf ? window.__scriptCraftPrintPdf() : null'
      );
      if (typeof b64 === 'string' && b64.length > 100) data = Buffer.from(b64, 'base64');
    } catch (error) {
      console.error('ScriptCraft PDF writer print failed, using page print:', error);
    }
    if (!data) {
      await wc.executeJavaScript(
        'window.__scriptCraftPreparePrint ? window.__scriptCraftPreparePrint() : Promise.resolve()'
      );
      // Make sure the print-only title page and page style are built (idempotent).
      await wc.executeJavaScript("window.dispatchEvent(new Event('beforeprint'))");
      try {
        data = await wc.printToPDF({
          preferCSSPageSize: true,
          printBackground: true,
          displayHeaderFooter: false
        });
      } finally {
        await wc.executeJavaScript("window.dispatchEvent(new Event('afterprint'))").catch(() => {});
      }
    }
    const pdfPath = path.join(os.tmpdir(), 'ScriptCraft-print-' + Date.now() + '.pdf');
    await fs.writeFile(pdfPath, data);
    const viewer = new BrowserWindow({
      width: 1000,
      height: 860,
      title: 'ScriptCraft - Print preview',
      parent: target,
      webPreferences: { plugins: true, contextIsolation: true, nodeIntegration: false }
    });
    viewer.on('closed', () => { fs.unlink(pdfPath).catch(() => {}); });
    viewer.loadFile(pdfPath);
  } catch (error) {
    console.error('ScriptCraft PDF print failed, using system print dialog:', error);
    if (target && !target.isDestroyed()) {
      target.webContents.print({ silent: false, printBackground: true, margins: { marginType: 'none' } });
    }
  }
}

// Toolbar Print button / File > Print route here too, so they match Ctrl+P exactly.
ipcMain.handle('scriptcraft:print', () => printViaPdf());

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
      printViaPdf();
    }
  });
  mainWindow.webContents.on('did-finish-load', () => { windowReady = true; flushProjectQueue(); });
  mainWindow.on('closed', () => { mainWindow = null; windowReady = false; });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}
