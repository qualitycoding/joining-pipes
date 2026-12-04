| UTC time | step | what changed | planned value | actual value | reason |
|---|---|---|---|---|---|
| 2026-12-04T21:33:30Z | S-000 | Node patch version | 26.14.0 (D-029) | v26.13.0 (nvm) | PLAN.md S-000 accepts any v26.y.z matching package.json `engines`; CI uses the 26.14.0 pin |
| 2026-12-04T21:33:30Z | S-000 | npm version | the npm bundled with Node 26.14.0 | npm 11.20.0 (bundled with the local Node 26.13.0) | ENVIRONMENT.md names no fixed npm for the sandbox under Node 26; `npm ci` used the committed lockfile and gave 0 vulnerabilities |
| 2026-12-04T21:33:30Z | S-000 | git author identity | none named | repo-local `user.name` Claude, `user.email` noreply@anthropic.com | the machine had no git identity; commits need one; global config untouched |
| 2026-12-04T21:41:03Z | S-005 | local browser for Playwright | system Chrome for Testing 158.0.8127.88 with `PW_LOCAL_CHROME=1` | Playwright bundled chromium-1255 (no channel) | `google-chrome` is absent; the bundled Chromium runs WebGL, so T-020 to T-029 ran locally |
| 2026-12-04T22:00:00Z | S-REVIEW | `public/THIRD_PARTY_NOTICES.txt` and a page footer link added | no such file in the plan | copy of `THIRD_PARTY_NOTICES.md` served from the site root | review finding M-1: the deployed three.js bundle must carry its MIT notice; `scripts/check-build.mjs` still passes |
