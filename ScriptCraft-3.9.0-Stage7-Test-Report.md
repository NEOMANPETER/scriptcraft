# ScriptCraft 3.9.0 — Stage 7 Test Report

## Passed
- Courier Prime Regular and Bold TTF files are present and recognized as valid fonts.
- Local font-face CSS points to the bundled Regular and Bold files.
- Original ScriptCraft icons, favicons and manifest are retained.
- Service-worker precache includes local fonts and favicon assets; cache namespace advanced to `scriptcraft-v3-9-0-stage7`.
- HTML parsed; static IDs are unique.
- All inline JavaScript blocks pass `node --check`.
- ZIP integrity and package contents verified.

## Not verified
- Chromium headless launch timed out without producing a DOM dump. Live browser interaction, print dialog, font rendering and real offline reload are not verified.
- PDF writer still declares built-in Type 1 Courier and Courier-Bold with WinAnsi encoding. Courier Prime is not embedded in PDF output.

## Typography finding
The repository supplies Courier Prime Regular and Bold but no separate italic TTF. The editor uses the bundled font files. Embedding the font in the custom PDF writer requires changing text encoding, glyph mapping, widths and ToUnicode handling across all PDF layouts; this has not been attempted without comprehensive render validation.

## Result
This is a Stage 7 release candidate, not a fully browser-accepted release. Do not claim PDF Courier Prime embedding or completed browser acceptance.
