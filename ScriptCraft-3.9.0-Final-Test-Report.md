# ScriptCraft 3.9.0 — Final Test Report (Repository Assets Integrated)

## Scope
Integrated the user-provided GitHub repository ZIP assets into the Stage 6 release candidate. This report distinguishes automated/static checks from browser behaviors that could not be verified.

## Passed checks
- Repository ZIP opened successfully and contained 28 entries.
- Confirmed Courier Prime Regular and Bold TTF files and included the supplied OFL license.
- Confirmed original `icons/` assets and root favicon files.
- Verified all copied PNG assets decode successfully and have expected pixel dimensions.
- Verified all local `src`/`href` asset references found in the HTML resolve inside the release folder.
- Parsed the HTML and found 135 IDs with no duplicate IDs.
- Extracted all three inline JavaScript blocks; all passed `node --check`.
- Parsed `manifest.json` as valid JSON.
- Updated service-worker cache namespace to `scriptcraft-v3-9-0-stage6`.
- Confirmed service-worker precache list includes local Courier Prime font files and favicon assets.
- Confirmed the app HTML retains its original `icons/mark-128.png` logo references.
- ZIP integrity test passed after packaging.

## Previously completed Stage 6 regression checks
- The prior Stage 6 work reported PDF regression samples for screenplay, A/V script, breakdown, call sheet, outline, shot list and day-out-of-days in A4 and US Letter.
- Representative screenplay, call-sheet and breakdown PDF pages were visually inspected.
- Project-state migration and backup-payload checks passed.
- These prior results are carried forward from the Stage 6 test work; they were not re-run as browser UI interactions during this asset-integration pass.

## Not verified / remaining limitations
- A complete interactive browser end-to-end run remains unverified; the headless Chromium run did not complete.
- Service-worker installation and actual offline reload were not exercised in a live HTTPS/localhost browser session.
- The PDF writer continues to use built-in Type 1 Courier and Courier-Bold fonts. The bundled Courier Prime files are used by the browser editor CSS, not embedded into PDF output.
- The repository ZIP contains Courier Prime Regular and Bold only; no separate italic TTF was found.
- Compatibility with external Final Draft installations was not independently tested.

## Result
The asset-integrated package passes the listed static and packaging checks and is suitable as a **3.9.0 release candidate** for manual browser acceptance testing. It should not be described as fully browser-verified or as embedding Courier Prime in generated PDFs.
