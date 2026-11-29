# ScriptCraft 3.9.0 — Stage 7 Release Candidate

Extract the package while preserving folders. Open `ScriptCraft-3.9.0.html` in a modern browser. For service-worker/offline installation, serve the folder from localhost or HTTPS. Direct `file://` opening works without service-worker registration.

The editor uses bundled Courier Prime Regular and Bold. PDF export still uses built-in Courier/Courier-Bold Type 1 fonts and does not embed Courier Prime. The repository did not include a separate italic TTF.

See `ScriptCraft-3.9.0-Stage7-Test-Report.md`: static checks passed, but headless Chromium timed out, so live browser acceptance and real offline reload are not certified.
