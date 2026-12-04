# Code review (S-REVIEW)

Reviewer: separate fresh-context agent that authored none of the code.

Branch `impl-gen-20261204T153623Z-pipe-intersection-pages-app`, head `385fb16`. Diff base: `origin/gen-20261204T153623Z-pipe-intersection-pages-app...HEAD` (15 files, +1544/-37).

## Verdict

**No Critical finding and no High finding is open.** Three Medium and nine Low findings are open; none blocks S-ADVERSARIAL. Dispositions below are the reviewer's recommendation; no fix commits exist yet because the reviewer may not modify any file except this report.

Counts: Critical 0, High 0, Medium 3, Low 9.

## Checks run (all read-only)

| Check | Result |
|---|---|
| `sha256sum -c tests/FROZEN_MANIFEST.sha256` | 11 of 11 OK; `git status` clean |
| `npx vitest run` (Node v26.13.0) | 7 files, 128 tests passed |
| `npm run build` and `node scripts/check-build.mjs` | built; "all checks passed" (entry 16.8 kB, three chunk 559.5 kB) |
| `npm audit --audit-level=high` | 0 vulnerabilities |
| `actionlint 1.7.9` (installed with `pip install --break-system-packages actionlint-py==1.7.9.24`) on `.github/workflows/*.yml` | exit 0, no findings |
| `diff plan/templates/{ci,pages}.yml .github/workflows/{ci,pages}.yml` | both byte-identical |
| `git diff` of `package.json`, `package-lock.json`, `vite.config.js`, `playwright.config.js`, `vitest.config.js`, `scripts/`, `tests/` against the planning base | no differences |
| Edge probes by script (equal diameters, tangent offsets of plus and minus 48 mm, set-in, 1 degree, 0.5 degree, 10000 mm) | no NaN or non-finite output; invalid cases rejected with the D-008 codes |

### Dependency currency (`npm view <pkg> version deprecated`, 2026-12-04)

| Package | Pinned | Registry latest | Deprecated |
|---|---|---|---|
| three | 0.187.0 | 0.187.0 | none |
| vite | 8.4.1 | 8.4.1 | none |
| vitest | 5.1.2 | 5.1.2 | none |
| jsdom | 31.0.1 | 31.0.1 | none |
| @playwright/test | 1.65.2 | 1.65.2 | none |

### Step 2: package.json, lockfile and workflows against ENVIRONMENT.md, DECISIONS.md, templates

- `package.json` pins equal the ENVIRONMENT.md table (three 0.187.0, vite 8.4.1, vitest 5.1.2, jsdom 31.0.1, @playwright/test 1.65.2); `engines.node` is `>=26.0.0 <27` as D-029 says. Not changed since planning.
- `package-lock.json`: unchanged since planning.
- Workflows: identical to the templates, which D-011 declares authoritative; the four action SHAs and `node-version: 26.14.0` are those in ENVIRONMENT.md. Permissions are least-privilege (`contents: read`; `pages: write`, `id-token: write` only on the deploy job).
- Unexplained differences: none in these files. The recorded local differences are the Node 26.13.0 patch (accepted by D-029) and the bundled Chromium. Two environment observations are not in DEVIATIONS.md (see L-1).

## Findings

### Medium

**M-1. The deployed site ships three.js without its MIT licence notice.**
Evidence: `grep -c "@license\|Copyright" dist/assets/scene3d-*.js` returns 0; `dist/` holds only `index.html` and two JS files; `index.html` does not link `THIRD_PARTY_NOTICES.md`. The notice exists only in the repository (`THIRD_PARTY_NOTICES.md`, `README.md:58`). MIT requires the copyright and permission notice to accompany copies of the software, and the minified chunk is a copy that is distributed from Pages.
Suggested fix: copy the notices into the build (a `public/THIRD_PARTY_NOTICES.txt`, which `scripts/check-build.mjs` does not forbid because it reads only `dist/assets/*.js`) and link it from the page footer, or have Vite/Rolldown preserve the `@license` banner. Disposition: fix before S-RELEASE; not a risk-register candidate.

**M-2. The 3D geometry has no behavioural test; it is covered only by a smoke check (named gap).**
Evidence: `src/scene3d.js:20-167` (`finish`, `Grid`, `branchSurface`, `ringAt`, `mainSurface`, `build`) and `:171-275` (`update`, `dispose`, resize, `frame`) are never imported by a unit test (`grep scene3d tests/unit` finds only a URL string). `tests/e2e/app.spec.js:19-29` asserts only `data-state="ready"`, one `<canvas>` and no console errors, and only in Chromium (R-002 accepts the others). A wrong hole position, flipped triangle winding, wrong hole radius on the inner wall or a bad `update()` after an input change would pass every frozen test. This is the only module whose output is not checked against an oracle.
Suggested fix: export `build(result)` (or a pure geometry builder) and add a new, separately frozen unit test that checks, for the default case and an offset set-in case, that the intersection-curve points lie on both cylinders, that hole-edge vertices lie on the hole outline, and that `mountScene(...).update()` and `dispose()` can run under a stubbed context. Frozen files must not be edited; add a new file through the HANDOFF re-freeze procedure. If not fixed, accept as a new R-### (Medium, plausible).

**M-3. A throwing 3D update or mount is handled incompletely.**
Evidence: `src/app.js:104-107` calls `scene.update(result)` with no `try`/`catch`. An exception propagates out of the `input` handler after both patterns were written and `data-ready` set, leaving the previous 3D drawing on screen beside new patterns, and skipping nothing else only because `draw3d` is last. In `src/scene3d.js:177-254`, if `populate()` (line 254) or `new WebGLRenderer` throws after the canvas was attached, the `ResizeObserver`, `OrbitControls` listeners, GL context and renderer are not released; `src/app.js:113-116` then only replaces the container text (the leak remains until page unload). D-007 requires the scene to be disposed whenever it is not shown; the update and failure paths are not covered by any test.
Suggested fix: wrap the body of `mountScene` after the probe in `try { ... } catch (e) { dispose-equivalent; throw e; }`, and in `draw3d` catch an `update` failure, call `clearView()` then `showFallback3d()` and set `sceneFailed = true`.

### Low

**L-1. DEVIATIONS.md is malformed and incomplete.** `DEVIATIONS.md` row 2 has 7 cells under a 6-column header (planned value and actual value are shifted, and the "reason" column holds a second reason). The S-000 probe in `EXECUTION_LOG.md` also records npm 11.20.0 (ENVIRONMENT.md names npm 10.9.9 for the sandbox and "bundled with Node 26.14.0" for CI) and Python 3.12.3 (pin "3.13.x, any 3.10 or later"): the Python is within the stated range; the npm version is an unexplained difference from the table text. Fix: repair the row and add one row for npm 11.20.0 (or note that the pin says "the npm bundled with Node").

**L-2. EXECUTION_LOG.md rows S-000 to S-CI-push show commit `pending`** although the commits exist (`git log`). Traceability only. Fix: fill the SHAs.

**L-3. The hole outline is computed twice per sample.** `src/geometry.js:134-141` calls `holePoint` inside `samplePhi` and again in the `map`. Wasteful only (perf test passes, best about 3 ms). Fix: have `samplePhi` return points or memoise.

**L-4. Hole `zMin`/`zMax` come from sampled points, not the exact extrema** (`src/geometry.js:142-147`). The error is bounded by the 0.05 mm chord tolerance, so it is far below cutting accuracy, but the sheet height and the `Z = 0` plane test (`src/patterns.js:135`) use it. Fix (optional): add the exact extremum by a local search, or document the bound.

**L-5. `tilePages` sizes the footer with a fixed two-digit sheet label** (`src/patterns.js:200`, `footer(98, 98, 99, 99)`). If called directly with 100 or more rows or columns, the label could wrap differently from the assumed line count, and tile footers would overlap. Unreachable from the page because `src/app.js:212` stops at 60 tiles in total. Fix: compute the line count from the real `rows` and `cols`.

**L-6. `data-render-error` is not cleared when the next input fails validation** (`src/app.js:138-143` returns before `delete doc.body.dataset.renderError` at line 155). This matches the letter of D-027 ("removed on the next successful redraw") but leaves the attribute beside a validation error. Fix: delete it in the invalid branch too, if D-027 is read as "state of the latest redraw".

**L-7. `history.replaceState` is unguarded** (`src/app.js:128`). In a browser context where it throws (for example a restricted `file:` or sandboxed-iframe origin; not reproduced here), the exception aborts `redraw()` after the patterns are written and before `draw3d`, so no 3D view and no error message. Fix: wrap in `try`/`catch`; the URL state (D-010) is a convenience.

**L-8. The README states a live URL before any deployment** (`README.md`, "Live app: https://qualitycoding.github.io/joining-pipes/"). Not verified in this review; S-RELEASE's `pages-smoke` job is the check. Fix: confirm at S-RELEASE or reword until then.

**L-9. Memory use when printing.** `tilePages` repeats the full drawing body in every tile (`src/patterns.js:212`) and `buildPrintArea` inserts up to 60 of them with `innerHTML` (`src/app.js:221-226`). Each is about 70 kB, so about 4 MB in the DOM at the cap; acceptable. Recorded only because on a slow phone this may delay `print()`. Fix: none needed unless the adversarial step shows a problem.

## Security review

- `innerHTML` is used at `src/app.js:159,160,224` only for SVG strings from `src/patterns.js`. Every interpolated value there is a number passed through `num()` (rejects non-finite values) or `fmt()`, a fixed string, or `esc()`-escaped text; `seating` is reduced to one of two literals (`patterns.js:74`). No field string reaches the SVG or HTML (D-006, A-023). Verified by reading every `${}` in `src/patterns.js`.
- Errors, print messages and the 3D fallback go in through `textContent`/`replaceChildren` (`app.js:76-81,94,213-218`). Validation messages contain only fixed text and numbers rounded to 0.01 (`validate.js:266,321`), never raw input.
- URL parameters: values are assigned only through `input.value` (`app.js:34`); `no3d` is compared with the literal `'1'` (line 32); the written query is built by `URLSearchParams` (percent-encoded) and keeps `hash` (`app.js:124-129`). An invalid `seating` in the URL turns the select to an empty value and gives `bad-choice`.
- Downloads: file names are the constants `branch-template.svg` and `main-hole.svg` (`app.js:236-237`); the Blob URL is revoked after 1 s.
- Secrets: grep for token, secret and key patterns across `src/`, `index.html`, `README.md` and workflows finds none; workflows use no secrets and only the built-in `GITHUB_SHA`.
- Supply chain: all four actions are pinned to commit SHAs with the tag in a comment; `npm audit` is clean; no runtime network requests (the only external-looking string is `data:,` for the favicon).
- Result: no security finding. The only licence-related item is M-1.

## Correctness against the decisions

Checked by reading code against the decision text; no deviation found unless listed above.

- D-002: 1440 uniform samples with exact quadrant azimuths assigned from `0`, `Math.PI/2`, `Math.PI`, `3*Math.PI/2`; closed at 2 PI; midpoint subdivision with the 0.05 mm chord test and a depth cap of 12 (`geometry.js:74-103`).
- D-003: envelope compares both wall ends and `r*` (formula as in the decision) only when finite and inside the wall; the `sin φ = 0` case compares the ends only (`geometry.js:19-35`).
- D-004: `Rseat` and `rHole` follow the table (`geometry.js:112-114`); the hole is drawn on `Ro`; the 3D inner main surface uses `rHole` on `Ri` (`scene3d.js:156-157`).
- D-005, D-006, D-028: coordinates, margin applied once, `toFixed(3)` with a throw on non-finite values, M/L-only paths, stroke widths and dash as specified, data-roles, tick texts and anchors, text order, `H` formula and tile footer formula all agree with the decision text.
- D-008: regular expressions are verbatim; rule order, field attribution, "all errors reported" and the cross-field skip logic agree; the `too-long` expression equals `2(Ro+ro)/sin θ`.
- D-009, D-027: listeners are on the elements, not delegated; a redraw counter guards the late import; the first draw is synchronous; the 60-tile cap blocks `print()`; the print area is rebuilt (replaced, not appended) before print and on `beforeprint`; the drawing-failure path empties everything and sets `renderError`.
- D-010: URL state is written after valid redraws only and read through `input.value`.
- D-007: probe canvas with `webgl2` then `webgl`, throwing `Error('WebGL unavailable')` without logging; `dispose()` calls `forceContextLoss()` (D-027). Geometry is not test-verified (M-2).
- D-025, D-026: tiles, windows and footers agree; `params` is returned unchanged in `computeAll`.
- Version string: `VERSION` equals `package.json` version and a frozen test enforces it (`patterns.test.js:123`).

## Test coverage map for new paths

| New path | Frozen test |
|---|---|
| `geometry.js` all exports | `geometry.test.js` (35), `perf.test.js` |
| `validate.js` | `validate.test.js` (59) |
| `patterns.js` sheets and tiles | `patterns.test.js`, `tiles.test.js`, e2e T-026, T-027, T-029 |
| `app.js` draw, errors, URL, download, print, no3d, drawing failure | `app.test.js`, `app-errors.test.js`, e2e T-020 to T-028 |
| `app.js` late 3D import, success mount in jsdom | not testable in jsdom (no WebGL, C-022); the success mount is covered only by e2e T-020 in Chromium |
| `app.js:105-107` `scene.update` and its failure | gap (M-3) |
| `app.js:128` `replaceState` failure | gap (L-7) |
| `scene3d.js` geometry, update, dispose | gap beyond smoke (M-2) |
| `patterns.js:200` three-digit sheet labels | gap (L-5) |

## Disposition summary

All findings are open. Critical and High: none, so S-ADVERSARIAL may start. Fix commits are pending; M-1 should be fixed before S-RELEASE, and M-2 and M-3 are best fixed now because a later step cannot detect them. Any that are not fixed need an R-### row in `premortem/RISK_REGISTER.md`. None of the fixes touches a frozen test (M-2 adds a new test file through the re-freeze procedure). Lessons (S-REVIEW action 4): none of the findings is a correction of an implementer error against a decision, so none requires a lesson.

## Dispositions (implementer, after the review)

Fixes are in the commit that begins "S-REVIEW" on `impl-gen-20261204T153623Z-pipe-intersection-pages-app`. Critical and High: none were found. Every finding is closed or accepted:

| ID | Disposition | Where |
|---|---|---|
| M-1 | Fixed: `public/THIRD_PARTY_NOTICES.txt` is copied into `dist/` and linked from a footer in `index.html`; logged in `DEVIATIONS.md`. `dist/` now holds the notice and `check-build` still passes. | `index.html`, `public/` |
| M-2 | Fixed: `buildGeometry` exported from `src/scene3d.js`; new frozen test T-034 (`tests/unit/scene3d.test.js`, 21 tests), decision D-030, manifest re-frozen (12 files), red-verified under four mutations. | `plan/DECISIONS.md` D-030 |
| M-3 | Fixed: `scene.update` failure falls back (clears the view, sets the fallback state); `mountScene` releases the renderer, controls, observer and context if anything after the probe throws; `dispose` and the failure path share one `release()`. | `src/app.js`, `src/scene3d.js` |
| L-1 | Fixed: `DEVIATIONS.md` rewritten with six cells per row; rows added for npm 11.20.0, the git identity, the bundled Chromium and the notices file. | `DEVIATIONS.md` |
| L-2 | Fixed: commit hashes filled in `EXECUTION_LOG.md`. | `EXECUTION_LOG.md` |
| L-3, L-4, L-9 | Accepted: R-031. | `premortem/RISK_REGISTER.md` |
| L-5 | Fixed: the footer size is computed with a three-digit sheet label (still one line). | `src/patterns.js` |
| L-6 | Fixed: `data-render-error` is removed when a later redraw fails validation. | `src/app.js` |
| L-7 | Fixed: `history.replaceState` is guarded; the URL state is a convenience. | `src/app.js` |
| L-8 | Accepted: R-032. | `premortem/RISK_REGISTER.md` |

Lessons (S-REVIEW action 4): the reviewer judged that no finding corrects an implementer error against a decision, so no lesson is required. The implementer's own corrections during S-000 to S-REVIEW (the wrong first branch name `impl/v0`, the bogus `S-CI-push` checkpoint entry, a helper bug in the new test T-034 before it was frozen) are recorded as `lessons/L-20261204T220100Z-branch-name-taken-from-habit.md`, `lessons/L-20261204T220200Z-step-helper-recorded-a-sub-step-as-complete.md` and `lessons/L-20261204T220300Z-new-test-written-with-an-unchecked-helper.md`.
