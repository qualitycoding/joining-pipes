| UTC time | step | what changed | planned value | actual value | reason |
|---|---|---|---|---|---|
| 2026-12-04T21:33:30Z | S-000 | Node patch version | 26.14.0 (D-029) | v26.13.0 (nvm) | PLAN.md S-000 accepts any v26.y.z matching package.json engines; CI uses the 26.14.0 pin |
| 2026-12-04T21:41:03Z | S-005 | local browser | Playwright browser | system Chrome for Testing 158 (PW_LOCAL_CHROME=1) | Playwright bundled chromium-1255 (no channel) | google-chrome absent; the cached bundled Chromium runs WebGL, so T-020 to T-029 ran locally |
