# Decisions, interfaces and decision rules

All lengths are millimetres, all angles in the public interfaces are degrees, unless stated. φ (phi) is the branch azimuth: 0° at the crown toe (obtuse side), 90° and 270° at the saddles, 180° at the crown heel (research note, coordinate system section).

## Architecture

### D-001 Module layout and stack
- Plain JavaScript ES modules, built by Vite 8.4.1; three.js 0.187.0 for the 3D view only; inline SVG for the flat patterns; no UI framework. Pins in `plan/ENVIRONMENT.md`.
- Files (all created by the implementer except the stubs committed at planning time, which keep the same exports):
  - `index.html`: the page; form, pattern panels, 3D panel.
  - `src/geometry.js`: pure maths, no DOM.
  - `src/validate.js`: parsing and validation of raw field strings, no DOM.
  - `src/patterns.js`: SVG strings for the two flat patterns, no DOM.
  - `src/scene3d.js`: three.js scene; imported only with dynamic `import()`.
  - `src/app.js`: page glue (reads the form, calls the modules, writes the DOM, URL state, downloads).
  - `src/main.js`: entry; calls `startApp(document, window)` from `src/app.js`.
- Rejected: TypeScript (adds a compile step for a small codebase; owner chose plain JavaScript at intake, A-013); a canvas-drawn 2D pattern (SVG gives true-scale vector output directly, C-012).

### D-002 Sampling of every curve
- `phi` samples: 1440 uniform samples on [0°, 360°), plus the exact azimuths 0°, 90°, 180°, 270° (already in the uniform set; they must be computed from the exact radian values `0`, `Math.PI/2`, `Math.PI`, `3*Math.PI/2`, not from accumulated steps), then adaptive midpoint subdivision of each interval until the distance from the true curve point at the parameter midpoint to the chord is ≤ 0.05 mm, to a maximum depth of 12 halvings per interval.
- Every returned polyline is closed by repeating the first point at φ = 360° (x = 2π r_o for the template).
- Rationale: C-005 (exact corners), research note step 4 (0.05 mm chord tolerance).

### D-003 Radial-cut envelope
- `Lenv(φ) = max over r in [r_i, r_o] of L(r, φ)`. Because L is concave in r (C-004), the maximum is at the stationary radius or at an end of the wall. Compute `r*(φ) = (1/sin φ)·(−sgn(sin φ)·R cos φ cos θ / sqrt(sin²φ + cos²φ cos²θ) − e)` (research note p. 6), and return `{ L: max(L(r_i), L(r_o), L(r*)), rStar }` where `L(r*)` is included only if `r*` is finite and inside `[r_i, r_o]`, and `rStar` is the radius giving the maximum. When `sin φ = 0` (the crowns) L is linear in r and only the two ends are compared.
- The closed form agrees with an independent 200-step ternary search to a relative 6.5e-15 over 200 000 random cases, half with sin φ < 0 and all with e ≠ 0 (spike S20, `research/spikes/s20_rstar_vs_search.out`); T-003b checks the maximum across the wall. The ternary search was rejected because it made the equal-diameter case miss the T-011 budget (21 ms against 20 ms in the sandbox).

### D-004 Seating radii
| Seating | Branch template curves use main radius `R_seat` | Hole bore radius `r_hole` | Hole drawn on main radius |
|---|---|---|---|
| `set-on` (default) | `R_o` | `r_i` | `R_o` |
| `set-in` | `R_i` | `r_o` | `R_o` |
- The OD curve uses `r = r_o`, the ID curve `r = r_i`, both with `R_seat`. Source: research note seating table (p. 5).
- 3D view only: the main pipe's inner surface hole uses `r_hole` on `R_i`.

### D-005 Flat-pattern coordinates and datum
- **Branch template.** x = `r_o · φ` (φ in radians), from 0 to `2π r_o`; φ = 0 at the left edge. A straight datum line at the top of the drawing represents `L_ref = max(Lod_max, Lid_max, Lenv_max) + 20`. Each curve is drawn at `y = L_ref − L(φ)`, so y grows downwards in SVG and the remaining pipe lies between the datum and the curve. Labelled ticks at φ = 0°, 90°, 180°, 270°, 360° with the texts `toe 0°`, `saddle 90° (right-hand side)`, `heel 180°`, `saddle 270°`, `toe 360°` ("right-hand side" as defined in D-028).
- **Header hole.** `computeAll` returns raw `(s_h, Z_h)` points. With `sLeft = min(sMin, 0)` and `sRight = max(sMax, 0)` (so the top centreline is always on the sheet), the SVG maps each point to `x = s_h − sLeft + 20`, `y = zMax − Z_h + 20` (larger Z higher on the sheet). The top centreline `s_h = 0` is `<line data-role="centreline">` at `x = −sLeft + 20` over the drawing height; the work-point plane `Z = 0` is `<line data-role="work-plane">` at `y = zMax + 20`, only if `zMin ≤ 0 ≤ zMax`.
- **Template datum.** `<line data-role="datum">` from (20, 20) to (20 + 2π r_o, 20): the straight edge of the sheet that represents `L_ref`.
- **Sheet sizes.** Widths and heights, and the text band below the drawing, are defined in D-028 (which supersedes the fixed 30 mm band of the first draft). The 20 mm margin is applied once, by the SVG writer (D-006).

### D-006 SVG output format
- Root element: `<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">` with W and H written with up to three decimals; one user unit is 1 mm.
- Curves as `<path>` with `fill="none"`, a `data-curve` attribute (`od`, `id`, `env` on the template; `hole` on the hole sheet), and a `d` attribute that uses only absolute `M` and `L` commands with space-separated coordinates (`M20.000 31.000 L20.218 31.004 …`); stroke widths 0.5 (cut line: envelope on the template, the hole outline on the hole sheet), 0.25 (OD and ID curves), dashed (`stroke-dasharray="2 1"`) for the ID curve.
- Every number written with `Number.prototype.toFixed(3)`; any non-finite number throws `Error('non-finite coordinate')` before output.
- Drawing coordinates are offset by the 20 mm margin once: a template sheet point (x, y) from `computeAll` is written at (x + 20, y + 20); hole points use the hole mapping of D-005.
- Presentation attributes are XML attributes on each element (`stroke`, `stroke-width`, `fill`, `stroke-dasharray`), not CSS or `style`.
- A scale bar: a `<line data-role="scale-bar">` from x=20 to x=120 with the text `100 mm scale check`; a text line stating the expected wrap width (`Wrap width 2πr_o = {value} mm`, value with one decimal, e.g. `314.2`) on the template, and the hole's circumferential and axial extents on the hole sheet. Positions, fonts and line wrapping: D-028.
- Text content is built only from numbers formatted by the module and fixed strings; no field input string is ever written into SVG or HTML (security, A-023).
- On the page, the help text tells the user to print at 100 % scale, to measure the scale bar, and that some browsers (Safari has been reported to) rescale SVG when printing (C-013).

### D-007 3D view
- `src/scene3d.js` builds, with custom `BufferGeometry` objects:
  - the branch outer surface on `(φ, t)`: from `L(r_o; R_seat)` to `L_end = Lenv_max + 1.5 · D_b` along the branch axis; the inner surface likewise from `L(r_i; R_seat)`; an end ring at `L_end`;
  - the main pipe outer surface (radius `R_o`) and inner surface (radius `R_i`) on `(α, z)` for z in `[zMin − 1.5 D_m, zMax + 1.5 D_m]`, with `zMin`, `zMax` from `result.hole`, where for each α column whose `R sin α` lies inside the hole's span, the z range is split at the hole's exact `Z_h−(α)` and `Z_h+(α)` (C-003: one interval per α), using `r_hole` (outer on `R_o`, inner on `R_i`);
  - the intersection curve `C(φ)` for the branch OD with `R_seat` as a `Line` in a contrasting colour.
- Camera framed on the bounding box; `OrbitControls`; resizes with its container.
- Before constructing `WebGLRenderer`, `mountScene` creates a canvas and calls `getContext('webgl2')`, then `getContext('webgl')` if that is null; if both are null it throws `Error('WebGL unavailable')` without logging (three.js logs `console.error` when its own context creation fails, which T-020 forbids). The probe canvas is passed to `WebGLRenderer({ canvas, context })` when a context was obtained.
- After an invalid input the scene is disposed and `#view3d` emptied with `data-state` removed; the next valid redraw mounts it again through the same lazy path.
- Loaded with `import('./scene3d.js')` after the patterns are drawn. If the import or `WebGLRenderer` creation throws, or the page URL has `no3d=1`, the panel shows the text `3D view unavailable in this browser. The flat patterns are unaffected.` and the element `#view3d` gets `data-state="unavailable"`; on success `data-state="ready"`.

### D-008 Input parsing and validation rules
- Fields (element ids and URL keys): `angle` (θ, degrees, default `45`), `mainOd` (`D_m`, default `200`), `mainWall` (`t_m`, default `10`), `branchOd` (`D_b`, default `100`), `branchWall` (`t_b`, default `8`), `offset` (`e`, default `0`), `seating` (`set-on` or `set-in`, default `set-on`).
- Accepted number syntax: optional surrounding spaces; for `offset` an optional leading `+` or `-`; digits with at most one decimal separator, `.` or `,` (`,` read as a decimal point); a leading separator (`.5`) is accepted. Regular expression for unsigned fields: `/^\s*(\d+([.,]\d*)?|[.,]\d+)\s*$/`; for `offset`: `/^\s*[+-]?(\d+([.,]\d*)?|[.,]\d+)\s*$/`. Anything else (empty, `NaN`, `Infinity`, exponent notation, thousands separators, letters, markup) is rejected with code `not-a-number`.
- Range rules, checked in this order, each with a code and message:
  - `angle-range`: `0 < θ ≤ 90`.
  - `too-large`: every length ≤ 10000.
  - `positive`: `D_m, D_b, t_m, t_b > 0`.
  - `wall-thick`: `t_m < D_m/2` and `t_b < D_b/2`.
  - `branch-larger`: `D_b ≤ D_m`.
  - `penetration`: for every radius pair in use, `|e| + r ≤ R`. Pairs: set-on: `(R_o, r_o)`, `(R_o, r_i)`, `(R_i, r_i)`; set-in: `(R_i, r_o)`, `(R_i, r_i)`, `(R_o, r_o)`. One error (and one message) per failing pair, in the order listed.
  - `too-long`: `2 · (R_o + r_o) / sin θ ≤ 20000` mm (an upper bound on both sheets' lengths, since every L and Z is at most `(R + r)/sin θ` in magnitude); belongs to field `angle`. It stops tiny angles (for example 0.0001°) from producing sheets kilometres long and hundreds of thousands of print tiles. Message: `At this angle the flat patterns would be longer than 20 m; increase the angle or reduce the diameters.`
- `seating` must be exactly `set-on` or `set-in`; anything else gives code `bad-choice` on field `seating`.
- Field attribution: parse and range errors belong to the field they test (`wall-thick` to the wall field, `branch-larger` to `branchOd`); a `penetration` error belongs to `offset` when `e ≠ 0`, otherwise to `branchOd`. All errors found are reported, not only the first; range rules for a field are skipped when that field failed to parse, and the cross-field rules (`wall-thick`, `branch-larger`, `penetration`) run only when every field they read parsed.
- Messages are fixed British English text plus numbers rounded to 0.01 mm and written without trailing zeros; they never contain the raw field text. The `penetration` message reads `The {branch radius name} plus the offset ({r + |e|} mm) must not exceed the {main radius name} ({R} mm).`, with names from: branch outside radius, branch bore, main outside radius, main bore. The `too-large` rule applies to |e| as well as to the four sizes.
- On any error: both pattern panels and the 3D panel are emptied (no stale drawing remains to be printed or cut from), each failing field gets `aria-invalid="true"`, `#errors` lists the messages, and the download and print buttons are `disabled` and do nothing if clicked. On the next valid redraw every field's `aria-invalid` attribute is removed and the buttons are enabled again. Rationale: a stale template that no longer matches the inputs could be cut by mistake.

### D-009 Page outputs that tests read
- `#template` contains the branch template `<svg>`; `#hole` the hole `<svg>`; `#view3d` the 3D panel (D-007); `#errors` the error list (empty and `hidden` when valid).
- Button `#print-tiles` and container `#print-area` (D-025).
- Buttons `#download-template` and `#download-hole` save `branch-template.svg` and `main-hole.svg`: `new win.Blob([svg], { type: 'image/svg+xml' })`, `win.URL.createObjectURL(blob)`, an anchor made with `doc.createElement('a')` with `href` and `download` set, appended to `doc.body`, `a.click()`, removed, then `win.URL.revokeObjectURL(href)` scheduled with `win.setTimeout(…, 1000)` (revoking at once can cancel the download in some engines). Use the `doc` and `win` passed to `startApp`, never globals.
- Event listeners are attached to the elements themselves (never delegated on `document`), so starting the app on a fresh set of elements never doubles a handler.
- A 3D import that resolves after the inputs became invalid, or after a newer redraw, does nothing (the app keeps a redraw counter and mounts only if it still matches and the last result is valid).
- Printing: if `tilePages` would give more than 60 tiles in total, `#print-tiles` shows the message `Too many sheets to print ({n}); download the SVG and print it with a poster or tiling tool.` in `#errors`-style text next to the button and does not call `print()`.
- `startApp` draws the first time synchronously before it returns, and redraws synchronously on every `input` and `change` event of the fields (no debounce). Elements other than the form fields, `#errors`, `#template`, `#hole`, `#view3d` and the two download buttons are optional: if `#print-tiles` or `#print-area` is absent, that feature is simply not wired.
- After every successful redraw of both patterns, `document.body.dataset.renderCount` is incremented (starting from `"1"`), and `document.body.dataset.renderMs` holds the time from the start of handling the input event to the end of writing both SVGs, from `performance.now()`, with two decimals; `document.body.dataset.ready` is `"1"` after the first redraw.

### D-010 URL state
- After each valid redraw, the inputs are written to the query string with `history.replaceState` (keys as in D-008). On start, values from the query string fill the fields (through `input.value` only) before the first validation; invalid values from the URL are shown as errors like typed ones. `no3d=1` is preserved.

## Formulas (from the research note; checked by spikes S01, S02)
With θ the angle in radians, φ the branch azimuth, R the main radius in use, r the branch radius in use, e the offset:
- `L(φ) = ( sqrt(R² − (e + r sin φ)²) − r cos φ cos θ ) / sin θ` (NaN when the radicand is negative) — `coping`.
- `C(φ) = ( sqrt(R² − (e + r sin φ)²),  e + r sin φ,  ( sqrt(R² − (e + r sin φ)²) cos θ − r cos φ ) / sin θ )` — `curve3d`.
- Hole on radius R: `s = R · asin((e + r sin φ)/R)`, `z = Z(φ)` from `C(φ)` — `holePoint`; for a given s: `Y = R sin(s/R)`, `q = r² − (Y − e)²`; null if `|s/R| > π/2` or `q < −1e-12 r²`; otherwise `zLow, zHigh = ( R cos(s/R) cos θ ∓ sqrt(max(0, q)) ) / sin θ` — `holeInterval`.
- `r*(φ)` and the envelope: D-003.

## Public interfaces (stubs committed at planning time)

### `src/geometry.js`
```js
// All functions are pure. Angles in radians inside this module.
export function coping(R, r, e, theta, phi)          // -> L (number) or NaN if the radicand < 0
export function envelope(R, rIn, rOut, e, theta, phi) // -> { L, rStar }  (D-003)
export function curve3d(R, r, e, theta, phi)          // -> [X, Y, Z] on the main cylinder (C-002)
export function holePoint(R, r, e, theta, phi)        // -> { s, z } unrolled on radius R (C-003)
export function holeInterval(R, r, e, theta, s)       // -> { zLow, zHigh } or null outside the hole span
export function samplePhi(f, tolerance = 0.05)       // -> sorted array of phi values in [0, 2*PI] per D-002;
                                                      //    f(phi) -> [x, y] in mm
export function computeAll(params)                    // params = validated object from validate.js
  // -> { template: { width, Lref, od: [[x,y]...], id: [[x,y]...], env: [[x,y]...] },
  //      hole:     { outline: [[s,z]...], sMin, sMax, zMin, zMax },
  //      radii:    { Ro, Ri, ro, ri, Rseat, rHole }, thetaRad, e }
  // template points are already in sheet coordinates (x = r_o·phi, y = Lref − L); hole points in (s, z) mm.
```

### `src/validate.js`
```js
export const DEFAULTS // { angle: '45', mainOd: '200', mainWall: '10', branchOd: '100', branchWall: '8', offset: '0', seating: 'set-on' }
export function parseNumber(text, { signed = false } = {}) // -> number or null (D-008 syntax)
export function validate(raw)  // raw: object of strings keyed as DEFAULTS
  // -> { ok: true, params: { thetaDeg, Dm, tm, Db, tb, e, seating } }
  //  | { ok: false, errors: [{ field, code, message }] }
```

### `src/patterns.js`
```js
export function templateSvg(result) // result from computeAll -> SVG string (D-005, D-006)
export function holeSvg(result)     // -> SVG string
export function tilePages(result, kind, opts) // -> [{ row, col, rows, cols, svg }]  (D-025)
```

### `src/scene3d.js`
```js
export function mountScene(container, result) // -> { update(result), dispose() }; throws if WebGL is unavailable
```

### `src/app.js`
```js
export function startApp(doc, win) // wires the form; returns { redraw() }
```

### D-026 Design data, orientation and cutting instructions on every sheet (pre-mortem P1-1, P1-3, P1-4; wording and layout amended by D-028)
- `src/patterns.js` exports `VERSION`, equal to `package.json` `version` (`0.1.0`), and `BUILD` (D-028). `computeAll` returns the validated `params` object unchanged as `result.params`.
- Every SVG (template, hole, every tile) carries the design line, an orientation text and a legend; hole sheets and hole tiles also carry the torch instruction. Exact texts, the definition of "right-hand side", positions and wrapping: D-028.
- The page labels: `<label for="angle">` text `Angle between the pipe centrelines (degrees, 90 = square tee)`; `<label for="offset">` text `Offset of the branch centreline (mm, positive = to the right when looking along the main pipe in the direction the branch leans)`.
- Handedness (C-025): with the research note's basis u × v = w, φ increases to the right on a template wrapped printed side out and viewed from outside with the free end up; the 90° saddle is on the +Y side, which is the right-hand side when looking along the main pipe (+Z) in the direction the branch leans with the branch above. On the hole sheet, printed side out with its top towards +Z, right is +Y.

### D-027 Print area lifecycle and drawing failures (pre-mortem P1-2, P1-11)
- `#print-area` is emptied at the start of every redraw (valid or not). Its tiles are built by `buildPrintArea()`, called by the `#print-tiles` button before `win.print()` and by a `beforeprint` listener on `win` (so Ctrl+P and the browser menu also print the current design). With no valid design it holds one `<p>` reading `No valid design to print.`; with more than 60 tiles one `<p>` with the 'Too many sheets' text of D-009 (and the button does not call `print()`).
- `computeAll`, `templateSvg`, `holeSvg` and `tilePages` run inside `try`/`catch` in the app. On an exception: both pattern panels, `#print-area` and `#view3d` are emptied, the buttons disabled, `#errors` shows `The drawing could not be produced for these inputs. Please report them.` (fixed text), and `document.body.dataset.renderError` is `"1"` (removed on the next successful redraw). No partial or previous drawing remains.
- `dispose()` in `src/scene3d.js` also calls `renderer.forceContextLoss()` (pre-mortem P1-18).

## Engineering decisions

### D-011 CI and deployment workflows
- The workflow files `plan/templates/ci.yml` and `plan/templates/pages.yml` are authoritative for every detail (matrix entries, timeouts, cache, concurrency, curl flags); this summary does not repeat them, and S-REVIEW compares the delivered workflows with the templates.
- `.github/workflows/ci.yml` on `push` and `pull_request`: jobs `unit` (Vitest), `build` (production build with `base: '/joining-pipes/'` plus `scripts/check-build.mjs`), `e2e` (Playwright matrix `chromium`, `firefox`, `webkit`, `fail-fast: false`), `freeze` (`sha256sum -c tests/FROZEN_MANIFEST.sha256` run from the repository root), `audit` (`npm audit --audit-level=high`). All on `ubuntu-24.04`, all with `shell: bash` (pipefail, knowledge K-20261031T100200Z). Reporters: Vitest `default` plus `github-actions`; Playwright `list` plus `github`, so failures appear as check-run annotations readable through the REST API (C-019).
- `.github/workflows/pages.yml` on `push` to `main` and `workflow_dispatch`: job `pages-build` (checkout, setup-node, `npm ci`, the freeze check, `npx vitest run`, `npm run build`, `node scripts/check-build.mjs`, `actions/upload-pages-artifact` with `path: dist`), job `pages-deploy` (`needs: pages-build`, `permissions: pages: write, id-token: write, contents: read`, `environment: github-pages`, `actions/deploy-pages`), job `pages-smoke` (`needs: pages-deploy`, fetches the deployed `page_url` with `curl --fail --retry 5 --retry-delay 10 --max-time 30` and checks the HTML contains `<title>Joining pipes</title>`). Pins C-017.
- The `pages-build` job also runs on `pull_request` (`pages-deploy` and `pages-smoke` are skipped there by `if: github.event_name != 'pull_request'`): this is the dry run of the release workflow on a non-production ref (lesson L-20261009T150901Z).

### D-012 Mutation testing opt-out
`S-MUTATE` is omitted. The geometry is checked against independent oracle values (the note's worked-example table), symbolic spikes, and property tests that every sampled point lies on both cylinders (T-004), which kill the classes of mutant that matter (sign, factor and branch errors). A mutation tool adds pins, a floor and a trigger design out of proportion to a `light` hobby plan. S-ADVERSARIAL covers the remaining inputs.

### D-013 Platform matrix and waivers
- CI: Playwright projects `chromium`, `firefox`, `webkit` (desktop viewport 1280×800) and `mobile-chromium` (`devices['Pixel 7']`), `mobile-webkit` (`devices['iPhone 15']`), all on `ubuntu-24.04`.
- Waived: real Safari (macOS, iOS) and real Android Chrome. Playwright's WebKit is not Safari (knowledge K-20261009T160116Z); there is no hosted runner for iOS Safari. Accepted as risk R-001 (Medium).
- Waived: Windows and macOS runners; the deliverable is browser-only, and engine coverage on Linux is what matters.
- Waived (3.9 default extras): an ARM64 Linux job, a libc-variant container job and an oldest-toolchain job. The artefact is static HTML, CSS and JavaScript with no native code, so CPU architecture and libc do not affect it; there is one supported Node pin (26.14.0, D-029) used only to build and test, so there is no range whose lower bound needs testing.
- Locally (sandbox), only Chrome via `channel: 'chrome'` can run (C-011); Firefox and WebKit results come from CI only.

### D-014 Performance measurement
- Node: T-011 times `computeAll` on the default inputs and on the equal-diameter case (D_m = D_b = 200, t = 10, θ = 60°); best of 20 runs of each ≤ 20 ms. This replaces the '4096 samples' wording of A-022: the real workload is the adaptive sampling of D-002, not a fixed count on `ubuntu-24.04` (CI `unit` job); the sandbox figure is 8.1 ms (C-009). Miss rule: optimise; a relaxation is a human decision at gate G-BUDGET.
- Browser: T-021 changes the angle field 10 times in Chromium (`ubuntu-24.04`, CI `e2e` chromium project) and asserts the median of `body[data-render-ms]` ≤ 100. The metric is set by the code path the test drives (D-009). Miss rule: optimise; relaxation only at G-BUDGET.

### D-015 Planning artefacts that travel to `main`
Travel: `HANDOFF.md`, `plan/`, `tests/`, `scripts/check_knowledge_schema.py`, `EXECUTION_LOG.md`, `DEVIATIONS.md`, `reviews/`, `GATE-*.md`, `TEST_CHALLENGE.md` and `BLOCKED.md` if present. Never travel: `PR_BODY.md`. Stay on the generation and implementation branches: `research/`, `premortem/`, `.checkpoints/`, `lessons/`, `knowledge/`, `RETROSPECTIVE.md`. S-INTEGRATE removes the staying paths from the pull-request branch with `git rm -r --cached` in a final commit on a branch `pr-<run_id>` cut from `impl-<run_id>`, so `impl-<run_id>` keeps everything.

### D-016 WebGL in tests
- T-020 asserts a WebGL canvas (`#view3d[data-state="ready"] canvas`) in the `chromium` project only (C-010). In `firefox` and `webkit`, T-020 accepts `data-state` of `ready` or `unavailable` (C-021 unresolved); T-023 forces `no3d=1` in every project and asserts the fallback text and that both patterns are drawn.

### D-017 Bundle budgets
`scripts/check-build.mjs` (frozen) asserts: `dist/index.html` exists; every `src`/`href` asset URL in it starts with `/joining-pipes/`; the entry script named in `index.html` contains no three.js code (detected by the string `WebGLRenderer`, so app code must not contain that word) and is ≤ 60 000 bytes; the three.js code is in a separate chunk ≤ 800 000 bytes; no file in `dist/assets` exceeds 800 000 bytes. Exit status 0 only if all hold.

### D-018 Licensing
Repository licence Apache-2.0 (`LICENSE`, full text from https://www.apache.org/licenses/LICENSE-2.0.txt). `THIRD_PARTY_NOTICES.md` lists three.js (MIT, copyright notice from `node_modules/three/LICENSE`). The research note is the owner's own document, added at the owner's request.

### D-019 Pull request creation
S-INTEGRATE opens the pull request with `gh api -X POST repos/qualitycoding/joining-pipes/pulls -f title=... -f head=pr-<run_id> -f base=main -F body=@PR_BODY.md`. If the call is refused (HTTP 403 from the proxy), the implementer writes the compare URL `https://github.com/qualitycoding/joining-pipes/compare/main...pr-<run_id>?expand=1` into `EXECUTION_LOG.md` and halts at gate `G-PR`; the owner opens the pull request from that URL. Pull-request check results are read from `repos/<o>/<r>/commits/<sha>/check-runs`.

### D-020 Release and Pages enablement
The owner merges (route `pull-request`, A-016). Before merging, the owner sets Settings → Pages → Build and deployment → Source to "GitHub Actions" (C-015). Gate `G-002` holds the implementer until the owner reports the merge; the implementer then checks the `pages.yml` run for the merge commit through `actions/runs?head_sha=<sha>` and records its conclusion (the sandbox cannot load `*.github.io`, knowledge K-20261004T162305Z; the `pages-smoke` job does that from the runner).

### D-022 Operational test categories for a static site
Startup is T-020; configuration errors (wrong base path, missing assets) are T-030; resource exhaustion is bounded by the `too-large` rule (T-007) and the adaptive depth cap (D-002); graceful shutdown and resume do not apply (no server, no state beyond the URL). Monitoring and alerting: none beyond the `pages-smoke` job and GitHub's workflow-failure e-mail to the owner; recorded in `plan/OPERATIONS.md`.

### D-023 On-screen display of the patterns
On the page each pattern SVG is scaled to its panel by CSS (`width: 100%; height: auto`), so the on-screen size is not true scale; the downloaded file keeps the mm `width` and `height` and is the printable output. T-026 measures the downloaded file, not the on-page preview.

### D-024 Workflow files
The two workflows are written at planning time as `plan/templates/ci.yml` and `plan/templates/pages.yml` (not under `.github/workflows/`, so that they do not run on the generation branch against stubs); S-CI copies them unchanged into `.github/workflows/`.

### D-025 Tiled A4 printing (mitigation for C-024)
- Reason: a branch template is `2π r_o + 40` mm wide (354 mm for the default 100 mm branch), wider than A4, and Chrome and Firefox silently shrink an over-wide print job (C-024), which would give a wrong-size template with no warning. Adopted during research as a mitigation of the true-scale requirement A-008; it adds no new geometry.
- Interface (in `src/patterns.js`):
  ```js
  export function tilePages(result, kind, { pageW = 180, pageH = 257, overlap = 10 } = {}) // footer height F: D-028
  // kind: 'template' | 'hole'. Returns [{ row, col, rows, cols, svg }], row-major order.
  ```
- Each tile is a standalone SVG `width="{pageW}mm" height="{pageH}mm" viewBox="0 0 {pageW} {pageH}"` (written with `toFixed(3)`). Its top `winH = pageH − F` mm (F from D-028) hold a nested `<svg x="0" y="0" width="{pageW}" height="{winH}" viewBox="{x0} {y0} {pageW} {winH}">` whose content is the same drawing body as the full sheet (paths in full-sheet coordinates), so the viewport clips it; inside that nested `<svg>`, a thin `<rect data-role="tile-frame">` outlines the window. The bottom F mm hold, as direct children of the tile's root `<svg>`, a `<line data-role="scale-bar">` 100 mm long and the footer texts of D-028, including `{Template|Hole} sheet {row+1}/{rows} × {col+1}/{cols}, overlap {overlap} mm — print at 100 %` and `100 mm scale check`.
- Windows: `x0 = col · (pageW − overlap)`, `y0 = row · (winH − overlap)`; `cols = max(1, ceil((W − overlap)/(pageW − overlap)))`, `rows = max(1, ceil((H − overlap)/(winH − overlap)))`, where W and H are the full sheet's width and height from D-006.
- Page: a button `#print-tiles` ('Print on A4 pages') fills `#print-area` with one `<div class="sheet">` per tile (template tiles, then hole tiles) and calls `window.print()`. CSS: `@page { size: A4 portrait; margin: 10mm; }`; under `@media print` every body child except `#print-area` is `display: none` and `.sheet` has `break-after: page`; under `@media screen` `#print-area` is `display: none`. The on-screen scaling rule of D-023 applies only to `#template svg` and `#hole svg`; tile SVGs keep their mm size. A 180 × 257 mm tile fits the 190 × 277 mm printable area, so nothing overflows.
- The page help text says: print at 100 % ('Actual size'), with any 'Fit to page' option off, then measure the 100 mm scale bar on each sheet before cutting; Safari is known to print millimetres about 7 % large (C-013).

### D-028 Sheet text, layout and orientation checks (pre-mortem round 2: P2-1 to P2-7, P2-10)
- **Fonts and wrapping.** Every text element on a sheet has `font-family="DejaVu Sans, Arial, Helvetica, sans-serif"`; `font-size="3.5"` on full sheets, `"2.5"` in tile footers. A text longer than the line limit is split at spaces into `<tspan x="{x}" dy="{step}">` lines (first `dy="0"`), `step = 1.4 · font-size`; every line except the last ends with one space, so `textContent` equals the sentence. Line limit in characters: `floor((W − 40) / (0.65 · font-size))` on full sheets, `floor((pageW − 40) / (0.65 · font-size))` on tiles. T-029 measures the rendered boxes in real browsers.
- **Full-sheet sizes.** `W = max(drawingWidth + 40, 180)` where drawingWidth is `2π r_o` (template) or `sRight − sLeft` (hole); the drawing stays at the left margin. `bottom` = the largest SVG y of any drawn curve (template) or `zMax − zMin + 20` (hole). Template only: `<text data-role="waste">WASTE (below the thick line)</text>` at x = 24, y = `bottom + 6`. The band starts at `yB = bottom + 12`: scale bar line at `y = yB + 4`, then the texts in this order, each starting on a new line at x = 20 from `y = yB + 12` with line step 4.9: `100 mm scale check`; the extents line; `legend`; `orientation`; `torch` (hole only); `design`. `H = yB + 12 + 4.9 · n + 6`, n = total lines.
- **Tile footer.** Texts at font-size 2.5 in this order: `100 mm scale check`, the sheet label (D-025), `legend`, `orientation`, `torch` (hole tiles), `design`. `F = ceil(12 + 3.5 · n)` with n the total wrapped lines (the same for every tile of one kind); scale bar at `y = winH + 5`, first text line at `winH + 10`, step 3.5.
- **Texts.**
  - `design`: `joining-pipes {VERSION} (build {BUILD}) · angle {θ}° · main OD {D_m} × {t_m} · branch OD {D_b} × {t_b} · offset {e} · {seating}`; numbers with at most two decimals, no trailing zeros. `BUILD` is the Vite define `__BUILD_ID__` = the first 7 characters of `GITHUB_SHA` at build time, or `local` when unset (`vite.config.js` `define`); where the define is absent (Vitest) it is `dev`.
  - Template `legend`: `Cut along the thick line (safe line for a square cut through the wall). Thin line = outside surface, dashed = inside surface. Keep the side towards the top edge; below the thick line is waste.`; plus `<text data-role="keep">KEEP</text>` at x = 24, y = 31 (between the datum at y = 20 and the curves, which start at y ≥ 40).
  - Hole `legend`: `Cut along the line; the inside is the hole.`
  - Template `orientation`: `Wrap printed side out, top edge towards the free end of the branch, left edge (toe) on the side the branch leans away from. The 90° saddle goes on the right-hand side (right when looking along the main pipe in the direction the branch leans).`
  - Hole `orientation`: `Lay printed side out on the main pipe, top edge towards the way the branch leans; right-hand side = right when looking along the main pipe in the direction the branch leans.`
  - Hole `torch`: `Cut with the torch parallel to the branch axis (tilted towards the way the branch leans), not square to the pipe. Tilt from square: {γL}° at the left edge, {γC}° on the centreline, {γR}° at the right edge.` with `γ(α) = arccos(sin θ · cos α)` in degrees, one decimal (C-026), `γL = γ(sMin/R_o)`, `γR = γ(sMax/R_o)`, `γC = γ(0)`; the centreline part is omitted when `0` is outside `[sMin, sMax]`; when the largest of the stated angles exceeds 45.0, append ` Tilts above 45° are hard to hold by hand; use a cutting guide.`
- **Tick labels** sit 6 mm above the datum, centred on their tick (`text-anchor="middle"`), except `toe 0°` (`start`) and `toe 360°` (`end`), so none leaves the sheet.
- **Orientation is checked, not only texts** (P2-5): T-015 asserts, for an offset case, that the hole outline's widest point is lower on the sheet than the middle of its height (θ < 90°), that the right-most outline point is `sMax` to the right of the centreline, and that the template's OD point at φ = 90° has the sheet y of `computeAll`.
- **Print area** (P2-10): `buildPrintArea()` replaces the contents of `#print-area` (never appends); building twice gives the same tiles.
- **Help text**: an element `#help` on the page states the torch instruction (`parallel to the branch axis`), the right-hand-side definition, printing at 100 % and measuring the bar, and the Safari caveat.

### D-029 Node 26 instead of Node 22 (owner's instruction, 2026-12-04 21:28)
- The owner asked for Node 26 in place of Node 22. Pin: Node 26.14.0, the newest 26.x release (s23); `package.json` `engines.node` `>=26.0.0 <27`; both workflows `node-version: 26.14.0`.
- Node 26 is an LTS line with security support until 30 April 2029 (C-027). Every pinned package accepts Node 26 (vitest ^22.12, ^24 or >=26; jsdom ^22.22.2, ^24.15 or >=26; vite ^20.19 or >=22.12; Playwright >=20; s23).
- Verified under Node 26.14.0 in the sandbox from a clean `npm ci`: 128 unit tests, the build check, 15 Chrome browser tests against the planning prototype, and `npm audit` with 0 vulnerabilities (s24). The frozen files are unchanged. Firefox and WebKit run only in CI, as before.
- The sandbox's default Node is 22; S-000 installs 26.14.0 from the npm registry when needed (plan/ENVIRONMENT.md).

### D-021 Out-of-scope### D-029 Node 26 instead of Node 22 (owner's instruction, 2026-12-04 21:28)
- The owner asked for Node 26 in place of Node 22. Pin: Node 26.14.0, the newest 26.x release (s23); `package.json` `engines.node` `>=26.0.0 <27`; both workflows `node-version: 26.14.0`.
- Node 26 is an LTS line with security support until 30 April 2029 (C-027). Every pinned package accepts Node 26 (vitest ^22.12, ^24 or >=26; jsdom ^22.22.2, ^24.15 or >=26; vite ^20.19 or >=22.12; Playwright >=20; s23).
- Verified under Node 26.14.0 in the sandbox from a clean `npm ci`: 128 unit tests, the build check, 15 Chrome browser tests against the planning prototype, and `npm audit` with 0 vulnerabilities (s24). The frozen files are unchanged. Firefox and WebKit run only in CI, as before.
- The sandbox's default Node is 22; S-000 installs 26.14.0 from the npm registry when needed (plan/ENVIRONMENT.md).

### D-021 Out-of-scope requests during implementation
Anything in A-012 is not built even if it looks easy; it is listed in `RETROSPECTIVE.md` as future work.

### D-030 Frozen test T-034 for the 3D geometry (S-REVIEW finding M-2)
- The independent code review (`reviews/CODE_REVIEW.md`, M-2) found that no test checked the 3D surfaces: a wrong hole position, a flipped winding or a wrong radius would pass every frozen test. `src/scene3d.js` therefore exports a pure `buildGeometry(result)` (no WebGL) in addition to `mountScene`; `mountScene` uses it.
- New frozen file `tests/unit/scene3d.test.js` (T-034, 21 tests in 5 describe blocks: 4 cases x 5 checks plus the no-WebGL check): finite, indexed, unit-normal surfaces; triangle winding agrees with the normals; branch surfaces lie on the branch cylinder and start on the seat radius; main surfaces have the right radii and their hole-edge vertices equal `holeInterval`; the intersection curve lies on both cylinders; `mountScene` throws `WebGL unavailable` without a context.
- Red verification (procedure in HANDOFF.md, step 3, by mutation because the function did not exist before): four mutations of `src/scene3d.js` each made the test fail with an assertion, not an import error: winding flip disabled; wrong bore radius on the inner main wall; branch cut on the outside radius instead of the seat radius; hole edges swapped. The unmutated code passes.
- Counts after this amendment: 149 unit tests in 8 files; the manifest holds 12 files. The S-000 red check (128 tests, all 'not implemented') describes the suite as frozen at planning and is not re-quoted.

### D-031 Fixes and frozen tests T-035 to T-038 from the adversarial review (S-ADVERSARIAL)
- Source: `reviews/ADVERSARIAL_REVIEW.md`; new frozen file `tests/unit/adversarial.test.js` (19 tests, jsdom). Amends D-008 (messages), D-009 (print cap), D-010 (URL), D-026 and D-028 (wording, tick labels) as below.
- **T-035, M-1 tick labels.** On a template with `r_o · π/2 < 66 mm` between ticks (branch OD under about 84 mm), the five tick labels are the short marks `0°`, `90°`, `180°`, `270°`, `360°` on two rows (the odd ones 5 mm higher), and the text band gains a `ticks-key` line, `Marks along the top edge: toe 0°, saddle 90° (right-hand side), heel 180°, saddle 270°, toe 360°.`, between the extents line and the legend (also in tile footers). Wider templates keep the full labels of D-005 (no key line). The test measures estimated label boxes (0.65 em per character) for branch ODs 10 to 300 mm: all inside the sheet, none overlapping. Remaining limit: below about 6 mm branch OD the short marks still touch (accepted, R-033).
- **T-036, M-2 handedness wording.** Template orientation text gains `The main pipe lies with the branch above it.`; hole orientation text reads `... in the direction the branch leans, with the branch above.`; at exactly 90° both gain `At 90° the branch does not lean: look along the main pipe in either direction, and use that same direction for the offset and for both sheets.`; the page help text and the offset label say `with the branch on top` (the label keeps the D-026 text and adds the words after its closing bracket).
- **T-037, L-3 print cap.** `src/patterns.js` exports `tileCount(result, kind, opts)` (the same layout as `tilePages`, without building tiles); `buildPrintArea()` compares the total with the 60-tile cap before calling `tilePages`.
- **T-038, L-5 and L-4.** The URL carries typed text as typed when it has at most 24 characters, otherwise the canonical value (up to 10 decimals, trailing zeros removed); `not-a-number`, `too-large` and `positive` messages begin with the field's label.
- Red verification (HANDOFF.md procedure, step 3, by mutation because the exports did not exist before): crowded labels disabled; wording removed (template, hole, 90° sentence); count check moved after the build; raw text written to the URL; unnamed messages; page wording removed: each made the new test fail with an assertion (the count check removed altogether crashed the worker out of memory, so the build-before-check order was used). The unmutated code passes.
- Not changed, accepted as R-033: L-1 (blank-looking tiles; T-014 pins the tile counts to the full sheet size) and L-2 (`1,200` reads as 1.2; D-008 and T-007 define the comma as a decimal point).
- Counts: 168 unit tests in 9 files; the manifest holds 13 files.

## Decision rules (if → then)

- **npm install fails for a pinned version** → retry twice with 30 s pauses; if it still fails, halt with `BLOCKED.md` (never change a pin without a `DEVIATIONS.md` entry and, for a major-version change, a halt).
- **A frozen unit test fails after implementation and the code matches the formula in this file** → re-run the matching spike (`research/spikes/s01_symbolic.py`, `s02_worked_example.mjs`); if the spike passes and the test fails, write `TEST_CHALLENGE.md`; never edit the test.
- **T-020 fails in CI `chromium` because `#view3d` is `unavailable`** (WebGL missing in Playwright's bundled Chromium, contrary to C-010 and C-021) → confirm from the annotation, then write `TEST_CHALLENGE.md`; do not weaken the test (risk R-006).
- **A polling loop reaches its limit** (40 polls) → record `timeout` in `EXECUTION_LOG.md`, poll once more up to the same limit; if still not complete, halt with `BLOCKED.md` naming the run id.
- **Local Node is another 26.x version within the allowed range** → record it in `EXECUTION_LOG.md`; no `DEVIATIONS.md` row (CI uses the pin).
- **T-029 fails in any project because of text width** (runner fonts wider than the 0.65 em rule) → this is an app defect: lower the character factor in `src/patterns.js` (a code change), never the test.
- **A Playwright test fails only in `firefox` or `webkit`** → read the check-run annotations; if the cause is an app defect, fix it; if it is an engine limitation outside the app (for example no WebGL), record it in `DEVIATIONS.md` with the annotation text and write `TEST_CHALLENGE.md`; do not weaken the test.
- **T-011 or T-021 misses its budget** → profile and optimise (reduce adaptive depth only if T-006 still passes); if still missing after two attempts, halt at gate `G-BUDGET` with the numbers. A relaxed budget changes a frozen test, so it goes through "Adding or amending a frozen test" (HANDOFF.md) with the owner's response quoted in the new `D-###`.
- **`npm audit --audit-level=high` reports a finding** → update the affected package within the same major version if a fix exists (log in `DEVIATIONS.md`); otherwise halt with `BLOCKED.md`.
- **The pages `build` dry run fails on the pull request** → fix before S-INTEGRATE completes; never merge or ask for a merge with it red.
- **The post-merge `pages.yml` run fails** → report at G-002 round 2 with the failing job and annotations; rollback is reverting the merge commit through a new pull request (plan/OPERATIONS.md).
- **Default rule** → Choose the most reversible option that does not expand scope, log it in `DEVIATIONS.md` with rationale, and continue — **unless** it touches frozen tests, security, data integrity, a public interface, research integrity, or (upward) a statement's evidence class, in which case halt and write `BLOCKED.md`.
