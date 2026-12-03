# ScriptCraft 3.9.0 — Export and Print Repair Notes

This update aligns screenplay export settings across the custom PDF exporter and the browser/Electron print path.

- US Letter remains the default paper size; A4 remains selectable.
- Default margins are 1 in top, 1 in bottom, 1.5 in left, and 1 in right.
- Courier Prime remains the screenplay typeface, with 12 pt type and 12 pt single leading by default.
- Direct printing now applies the selected paper size, margins, font size, and line-height to the print stylesheet.
- Electron Ctrl+P waits for the renderer to prepare and load Courier Prime styles before opening the native print dialog.
- Scene numbering, revision stars, and revision labels default off for spec drafts. A one-time settings migration applies these defaults to older projects that had only the previous default values; explicit settings can be re-enabled and saved.
- Revision stars and revision labels are suppressed unless a non-white revision colour/mode is active.
- The live export preview now reflects paper ratio, margins, type size, leading, page elements, revision state, and estimated printable line capacity. The preview is a scaled layout preview, not a pixel-identical PDF renderer.
- Character continuation cues and dialogue MORE indicators remain enabled by default.

## Validation performed

- All three inline JavaScript blocks in `index.html` pass `node --check`.
- `main.js` and `preload.js` pass `node --check`.
- `package.json` and `manifest.json` parse as valid JSON.
- Full Windows/macOS installer builds and visual print/PDF output tests still require execution in the target environments.
