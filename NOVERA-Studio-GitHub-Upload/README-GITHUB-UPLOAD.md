# NOVERA Studio 3.9.0 — GitHub upload package

This is a **complete repository-root replacement/update set** for the existing
`NEOMANPETER/scriptcraft` repository. It keeps the Electron packaging approach
and GitHub Actions workflow, while changing the desktop product identity to
NOVERA Studio.

## Upload instructions

1. Download and extract this ZIP on your computer.
2. Open https://github.com/NEOMANPETER/scriptcraft.
3. Before replacing files, download a backup of the current repository using
   **Code → Download ZIP**.
4. In the repository, choose **Add file → Upload files**.
5. Open the extracted `NOVERA-Studio-GitHub-Upload` folder and select its
   contents, including the hidden `.github` folder. If your browser's file
   picker hides hidden folders, upload `.github/workflows/build.yml` separately
   by creating the `.github/workflows` folders in GitHub first.
6. Upload to the repository root. Keep the folder paths exactly as supplied.
   Replace existing `index.html`, `main.js`, `package.json`, `manifest.json`,
   `sw.js`, favicon files and the `.github/workflows/build.yml` workflow.
   Add the supplied `icons/novera.ico` and `icons/novera.icns` files.
7. Review the changed-file list, then commit to `main`.

## Build Windows and macOS installers

1. Open the repository's **Actions** tab.
2. Select **Build NOVERA Studio installers**.
3. Choose **Run workflow** on `main`.
4. Wait for both platform jobs to finish successfully.
5. Open the workflow run and download the artifacts:
   - `NOVERA-Studio-Windows-x64` — Windows `.exe` installer.
   - `NOVERA-Studio-macOS-x64-arm64` — macOS `.dmg` and `.zip` builds for Intel and Apple Silicon.

Pushing a version tag beginning with `v` (for example `v3.9.0`) also triggers a build.

## Important release notes

- These builds are **unsigned**. Windows may show SmartScreen warnings; macOS
  may require a user to approve the app in Privacy & Security. Public commercial
  distribution should add Windows code signing and Apple Developer ID signing
  plus notarization.
- The macOS artifacts are built on GitHub-hosted macOS runners. Test both
  architectures on actual devices before broad distribution.
- The app's existing `.scriptcraft` project extension and internal storage
  identifiers are intentionally preserved for backward compatibility. They
  are legacy data-format identifiers, not the displayed product name.
- The included Courier Prime fonts are the two files present in the source
  bundle: Regular and Bold. No separate Italic font file was supplied.
- This package is prepared for GitHub upload; no repository changes have been
  committed or pushed on your behalf.
