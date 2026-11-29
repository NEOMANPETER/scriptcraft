const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');

function createWindow() {
  Menu.setApplicationMenu(null); // ScriptCraft has its own menu bar

  const ses = session.defaultSession;
  ses.setSpellCheckerEnabled(true);
  ses.setSpellCheckerLanguages(['en-US', 'en-GB']);

  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    backgroundColor: '#ffffff',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: true
    }
  });

  // Right-click spelling suggestions & custom dictionary support
  win.webContents.on('context-menu', (_event, params) => {
    const template = [];

    if (params.misspelledWord) {
      if (params.dictionarySuggestions && params.dictionarySuggestions.length > 0) {
        for (const suggestion of params.dictionarySuggestions.slice(0, 6)) {
          template.push({
            label: suggestion,
            click: () => win.webContents.replaceMisspelling(suggestion)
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
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      );
    } else if (params.selectionText) {
      template.push({ role: 'copy' });
    }

    if (template.length > 0) {
      Menu.buildFromTemplate(template).popup({ window: win });
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
