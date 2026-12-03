# ScriptCraft 3.9.0

ScriptCraft is an offline-capable screenwriting and production suite.

## Run in a browser

Open `index.html` in a modern browser. For PWA installation and offline app-shell caching, serve the repository over HTTPS (GitHub Pages works).

The four Courier Prime faces are embedded in `index.html` for reliable browser rendering and custom PDF export. Matching font files and the SIL Open Font License are also included in `fonts/` for local packaging and attribution.

## Windows desktop application

The repository includes an Electron wrapper:

```bash
npm install
npm start
```

Build a Windows installer:

```bash
npm run dist:win
```

The installer registers `.scriptcraft` project files with ScriptCraft. Opening a `.scriptcraft` file through Windows double-click or **Open with** is routed into the running/new ScriptCraft desktop window.

## macOS desktop application

```bash
npm install
npm run dist:mac
```

## Repository contents

- `index.html` — complete application and custom PDF renderer
- `main.js` / `preload.js` — Electron desktop shell and secure project-file bridge
- `manifest.json` / `sw.js` — PWA metadata and offline app-shell cache
- `fonts/` — Courier Prime Regular, Bold, Italic, Bold Italic, and OFL licence
- `icons/` — application and project-file icons
- `.github/workflows/build.yml` — Windows and macOS installer workflow

## Project compatibility

ScriptCraft continues to use the existing `ScriptCraftLocal` IndexedDB database and existing `.scriptcraft` JSON project structure. Keep a backup of important projects before installing a new build, as with any application update.

## License

The application source and bundled Courier Prime fonts have their respective licensing terms. Courier Prime is distributed under the SIL Open Font License; see `fonts/OFL.txt`.

## Screenplay export and printing

The screenplay export settings are shared by the custom PDF exporter and the direct print stylesheet. US Letter, 1 in top/bottom/right margins, a 1.5 in left binding margin, Courier Prime 12 pt, and 12 pt single leading are the defaults. A4 and alternate spacing values remain available. Scene numbers and revision annotations default off for spec drafts; revision annotations are only emitted while a non-white revision colour is active. Ctrl+P opens the system print dialog in the browser or Electron desktop app after Courier Prime styles have been prepared.

The settings dialog includes a scaled layout preview and reports the estimated printable line capacity. The preview is an approximation; the actual exported PDF remains authoritative for final pagination.
