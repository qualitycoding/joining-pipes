# Environment

Every pin below was looked up at planning time (1.3.6); the lookup outputs are committed under `research/spikes/`.

## Runtimes and tools

| Item | Pin | Existence check | Used for |
|---|---|---|---|
| Node.js | 26.14.0 (LTS line 26 'Lithium'; changed from 22.23.5 at the owner's request, D-029) | `actions/node-versions` tag `26.14.0-46561881984` (s23); npm package `node@26.14.0` installs and runs in the sandbox (s24) | build, tests, CI (`setup-node` `node-version: 26.14.0`) |
| npm | the npm bundled with Node 26.14.0 in CI; in the sandbox the system npm 10.9.9 ran under Node 26.14.0 (s24) | s24 | `npm ci` (lockfileVersion 3) |
| Python | 3.13.x (any 3.10 or later runs the schema script) | s14 | `scripts/check_knowledge_schema.py` |
| GNU coreutils `sha256sum` | 9.4 | s14 | freeze check |
| git | 2.43.0 | s14 | all steps |
| Google Chrome (system, sandbox only) | Chrome for Testing 158.0.8127.88 | s14 | local Playwright runs with `PW_LOCAL_CHROME=1` (C-011) |
| actionlint (review aid, optional) | 1.7.9 via `pip install --break-system-packages actionlint-py==1.7.9.24` | s07 | linting workflow files in S-REVIEW |

## npm packages (exact, with `package-lock.json` committed)

| Package | Pin | Licence | Check |
|---|---|---|---|
| three | 0.187.0 | MIT | s03 (`npm view`) |
| vite | 8.4.1 | MIT | s03, s23; engines node ^20.19.0 or >=22.12.0 |
| vitest | 5.1.2 | MIT | s03, s23; engines node ^22.12.0, ^24.0.0 or >=26.0.0; peer vite ^6.4/^7/^8 |
| jsdom | 31.0.1 | MIT | s03, s23; engines node ^22.22.2, ^24.15.0 or >=26.0.0 |
| @playwright/test | 1.65.2 | Apache-2.0 | s03 |

`npm audit --audit-level=high` reported 0 vulnerabilities for this set on 2026-12-04 (s21).

## GitHub Actions (pinned to commit SHAs; all lightweight tags, so the SHA is the commit)

| Action | Tag | Commit | Check |
|---|---|---|---|
| actions/checkout | v7.0.1 | 3d3c42e5aac5ba805825da76410c181273ba90b1 | s03 |
| actions/setup-node | v7.2.0 | 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce | s03 |
| actions/upload-pages-artifact | v5.0.0 | fc324d3547104276b827a68afc52ff2a11cc49c9 | s03 |
| actions/deploy-pages | v5.0.1 | 368f82528645a54fb793d4d04e342629a3f51346 | s03 |

Runner label: `ubuntu-24.04` (C-020). The workflows are `plan/templates/ci.yml` and `plan/templates/pages.yml`, linted with actionlint 1.7.9 (s07: command, no findings, exit 0, after the last template change).

## CI platform matrix (3.9)

| Platform at intake (A-020) | CI job | Notes |
|---|---|---|
| Desktop Chromium-based browsers | `ci.yml` `e2e` project `chromium` on `ubuntu-24.04` | also the T-021 performance budget |
| Desktop Firefox | `e2e` project `firefox` | |
| Desktop Safari | `e2e` project `webkit` | Playwright WebKit is not Safari: waived, D-013, R-001 |
| Mobile Chrome ≥ 375 px | `e2e` project `mobile-chromium` (Pixel 7) | emulation only |
| Mobile Safari ≥ 375 px | `e2e` project `mobile-webkit` (iPhone 15) | emulation only, D-013 |
| Node unit tests | `ci.yml` `unit` | T-011 budget |

ARM64, libc-variant and oldest-toolchain jobs (3.9 default extras): waived by D-013 (browser-only static site; no native code; one supported Node pin).

## Setup commands (verified in the planning sandbox under Node 22 (s14) and under Node 26.14.0 (s24))

If `node --version` in the sandbox is not 26.x, install the pin from the npm registry first (verified, s24):

```bash
mkdir -p "$HOME/node26" && npm install --prefix "$HOME/node26" --no-audit --no-fund node@26.14.0
export PATH="$HOME/node26/node_modules/node/bin:$PATH"   # then: node --version  →  v26.14.0
```

```bash
cd <repository root>
npm ci                                   # installs the exact lockfile set
npx vitest run                           # unit suite
npm run build && node scripts/check-build.mjs
PW_LOCAL_CHROME=1 npx playwright test --project=chromium --project=mobile-chromium   # sandbox: system Chrome only
sha256sum -c tests/FROZEN_MANIFEST.sha256
python3 scripts/check_knowledge_schema.py
```

In CI the browsers come from `npx playwright install --with-deps <browser>` (see `plan/templates/ci.yml`). In the sandbox, Playwright's browser downloads are blocked (C-011); Firefox and WebKit run only in CI.

## Tool configuration files (part of the pin, 1.3.6 item 3)

- `vite.config.js`: `base: '/joining-pipes/'`, `outDir: 'dist'` (read by Vite; confirmed by the prototype build in s10, whose asset URLs start with `/joining-pipes/`).
- `vitest.config.js` (frozen): test include pattern, jsdom URL, reporters.
- `playwright.config.js` (frozen): projects, base URL, web server.
- `.gitattributes`: LF line endings for tests and scripts (knowledge K-20261029T030600Z).

## Re-freeze (only inside the procedure 'Adding or amending a frozen test', HANDOFF.md)

```bash
sha256sum tests/unit/app.test.js tests/unit/app-errors.test.js tests/unit/geometry.test.js tests/unit/patterns.test.js tests/unit/perf.test.js tests/unit/tiles.test.js tests/unit/validate.test.js tests/unit/scene3d.test.js tests/unit/adversarial.test.js tests/e2e/app.spec.js scripts/check-build.mjs vitest.config.js playwright.config.js <any new frozen file> > tests/FROZEN_MANIFEST.sha256
sha256sum -c tests/FROZEN_MANIFEST.sha256
```
