**Status: READY**

- Active profiles: `software` (`software.deploys = true`); rigour `light`; environment class `ephemeral`; protocol core v4.0 with modules `software-ci` v1.0 and `ephemeral` v1.0. Node 26.14.0 (D-029, amended at the owner's request after Phase 5).
- Claims by confidence: 7 corroborated, 1 single-source, 19 verified (27 in all).
- Tests by category: 168 unit tests in 9 files (Vitest); 10 browser tests (T-020 to T-029) run in 5 Playwright projects; 1 build-output check (T-030); 3 CI or deployment checks (T-031 freeze, T-032 smoke, T-033 dependency audit). The unit, browser and build checks and their configs are frozen in `tests/FROZEN_MANIFEST.sha256` (13 files), red-verified against stubs and shown passable against a throwaway prototype.
- Steps: 14 (S-000 → S-001 → S-002 → S-003 → S-004 → S-005 → S-006 → S-CI → S-REVIEW → S-ADVERSARIAL → S-INTEGRATE → S-RELEASE → S-RETRO → S-KNOW).
- Gates: 5 (G-PR, G-002, G-BUDGET, G-ACTIONS, G-003); G-PR, G-BUDGET and G-ACTIONS are conditional.
- Risks (30, latest row per ID): by severity 6 Critical, 5 High, 7 Low, 12 Medium; by status 10 accepted, 20 mitigated; 0 speculative; Critical or High not mitigated: none.
- Assumption audit: 50 items; 21 confirmed, 2 falsified (amended), 29 unverifiable at planning (each covered by a test, gate or risk).
- Review steps: `S-REVIEW`, `S-ADVERSARIAL`; `S-MUTATE` omitted by D-012 (no mutation floor).

# Plan: joining-pipes GitHub Pages app

Read `HANDOFF.md` first. `<run_id>` below is `gen-20261204T153623Z-pipe-intersection-pages-app`; the implementation branch is `impl-<run_id>`. Every command runs from the repository root with `bash` (not `sh`: the sandbox's `sh` is dash, knowledge K-20261004T162307Z). Every step ends by appending a line to `EXECUTION_LOG.md`, updating `.checkpoints/state.json` and `.checkpoints/RESUME.md` (whose first line is `Last commit: <hash of the previous commit>`), committing, pushing, and checking `git ls-remote origin refs/heads/impl-<run_id>` equals `git rev-parse HEAD` (Global Rule 6, restated in HANDOFF.md).

Common post-step commands (referred to as **"push-and-verify"**):
```bash
git add -A
git commit -m "<step id>: <summary>"   # add the attribution trailer your platform requires, if any
git -c push.negotiate=true push origin HEAD
test "$(git ls-remote origin refs/heads/impl-<run_id> | cut -f1)" = "$(git rev-parse HEAD)"
```
A `push negotiation failed` warning is not a failure; the `test` line decides.

### S-000 Environment & access verification
- Tier: T4
- Profile: software
- Depends on: none
- Inputs: the generation branch head; `plan/ENVIRONMENT.md`
- Actions:
  1. Work in a full (not shallow, not single-branch) clone: `git clone https://github.com/qualitycoding/joining-pipes` (if an existing clone is shallow, run `git fetch --unshallow origin`); then `git fetch origin main:refs/remotes/origin/main gen-<run_id>:refs/remotes/origin/gen-<run_id>` and `git switch -c impl-<run_id> origin/gen-<run_id>` (if `impl-<run_id>` already exists on the remote: `git fetch origin impl-<run_id>:refs/remotes/origin/impl-<run_id>`, `git switch -c impl-<run_id> origin/impl-<run_id>`, and follow "Resuming" in HANDOFF.md).
  2. Create `EXECUTION_LOG.md` with the header `| UTC time | step | attempt | outcome | commit | note |` and `DEVIATIONS.md` with the header `| UTC time | step | what changed | planned value | actual value | reason |`.
  3. Probe every tool named in `plan/ENVIRONMENT.md` and write present/absent with its version to `EXECUTION_LOG.md`: `node --version` (must print `v26.y.z`, the range in `package.json` `engines`; if it prints another major version, install Node 26.14.0 with the two commands under "Setup commands" in `plan/ENVIRONMENT.md` and probe again; if that fails, halt with BLOCKED.md naming the version found), `npm --version`, `python3 --version`, `sha256sum --version | head -1`, `git --version`, `gh --version | head -1`, `google-chrome --version` (absence only disables local browser runs), `actionlint -version` (optional; absent means S-REVIEW installs it per ENVIRONMENT.md).
  4. `npm ci`
  5. `sha256sum -c tests/FROZEN_MANIFEST.sha256`
  6. Red check (the stubs are still in place): `npx vitest run --reporter=json --outputFile=/tmp/red.json; python3 -c "import json; d=json.load(open('/tmp/red.json')); m=[a for f in d['testResults'] for a in f['assertionResults']]; bad=[a['fullName'] for a in m if a['status']!='failed' or not any('not implemented' in x for x in a['failureMessages'])]; print(d['numTotalTests'], len(bad)); raise SystemExit(0 if d['numTotalTests']==128 and not bad else 1)"` must print `128 0` and exit 0 (a crash that collects no tests fails it).
  7. Access: `git ls-remote origin HEAD`; `gh api repos/qualitycoding/joining-pipes --jq '.permissions.push'` must print `true`; `gh api "repos/qualitycoding/joining-pipes/actions/runs?per_page=1" --jq .total_count` must print a number; for each store `qualitycoding/Lessons` and `qualitycoding/knowledge`: make it reachable with push rights in your environment (in a Claude Code cloud session that means the session's repository tool with push access; elsewhere, your GitHub credentials), then `git ls-remote https://github.com/qualitycoding/<store> HEAD` must answer and `gh api repos/qualitycoding/<store> --jq .permissions.push` must print `true` (if push is missing, record it; it matters only at S-KNOW, whose bundle fallback covers it).
  8. push-and-verify.
- Outputs: `impl-<run_id>` on the remote; `EXECUTION_LOG.md`; `DEVIATIONS.md`
- Evidence produced: none
- Done when: every probe in action 3 except `google-chrome` is present; `npm ci` exits 0; the manifest check prints `OK` for all 13 files; action 6 prints `128 0` and exits 0; every access check in action 7 passes except a missing push right on a store, which is recorded and does not fail this step (S-KNOW's bundle fallback covers it); `EXECUTION_LOG.md` and `DEVIATIONS.md` exist and are non-empty; push-and-verify succeeds.
- Checkpoint: `state.json` `phase: "implementation"`, `completed += ["S-000"]`, `environment_class` re-probed (ephemeral unless shown otherwise)
- On failure: halt and write `BLOCKED.md` listing each failed check with its output; start no delivery work.
- Gate: none
- Relevant decisions/claims: D-001, C-011, C-017, C-018, C-019
- Lessons applied: L-20261128T175500Z-page-wiring-untested-below-pure-helpers (red check reads per-test results), L-20261129T002548Z-protocol-probe-every-named-tool-at-s-000, L-20261129T002457Z-environment-text-claimed-playwright-and-node-default, L-20261004T102007Z-sandbox-reset-lost-working-tree
- Exclusive resources: none

### S-001 Geometry module
- Tier: T2
- Profile: software
- Depends on: S-000
- Inputs: `src/geometry.js` (stub); `plan/DECISIONS.md` sections "Formulas", D-002 to D-005 and the `src/geometry.js` interface; `docs/research/Pipe_Intersection_Geometry_Equations.pdf`
- Actions:
  1. Replace the stub bodies in `src/geometry.js` with the formulas of D-002 to D-005: `coping` = L(φ) of C-001 (NaN when the radicand is negative); `envelope` by the closed-form r* of D-003; `curve3d` = C(φ) of C-002; `holePoint` = (R·asin((e + r sin φ)/R), Z(φ)); `holeInterval` from C-003 with null outside `|s/R| ≤ π/2` and `r² − (R sin(s/R) − e)² ≥ 0` (allow −1e-12·r² rounding); `samplePhi` per D-002 (1440 uniform plus exact 0, π/2, π, 3π/2, closing 2π, adaptive midpoint subdivision to 0.05 mm, depth ≤ 12); `computeAll` returning exactly the object shape documented, with `Lref = max over od, id, env of L + 20`, template points `[r_o·φ, Lref − L]`, hole outline sampled with `samplePhi` on `(s, z)`, radii per D-004.
  2. Keep the module free of DOM access and of any import.
  3. `npx vitest run tests/unit/geometry.test.js tests/unit/perf.test.js`
  4. push-and-verify.
- Outputs: `src/geometry.js`
- Evidence produced: T-001, T-002, T-003, T-003b, T-004, T-005, T-006, T-008 (including `result.params`, D-026), T-010, T-011
- Done when: action 3 reports 37 tests passed and none failed or skipped (geometry.test.js 35, perf.test.js 2; counts taken from the planning prototype run, `research/spikes/s09_prototype.out`; a different count means a test was not collected, lesson L-20261128T012000Z); perf 2 tests passed with the logged best times ≤ 20 ms; `src/geometry.js` exports the seven names.
- Checkpoint: `completed += ["S-001"]`
- On failure: compare with the spike formulas (`research/spikes/s02_worked_example.mjs`); if the code matches the formula and a test still fails, follow the first decision rule on frozen-test failures in `plan/DECISIONS.md`, section "Decision rules" — write `TEST_CHALLENGE.md`, never edit the test.
- Gate: G-BUDGET (conditional, budget miss only)
- Relevant decisions/claims: D-002, D-003, D-004, D-005, C-001 to C-009
- Lessons applied: L-20261128T020500Z-lookahead-missed-days-not-seeded (spec prototyped against frozen tests at planning, s09), L-20261130T172523Z-done-when-tests-need-later-steps-stubs
- Exclusive resources: none

### S-002 Validation module
- Tier: T3
- Profile: software
- Depends on: S-001 (sequential, to avoid concurrent pushes to one branch)
- Inputs: `src/validate.js` (stub); D-008
- Actions:
  1. Implement `parseNumber` and `validate` exactly as D-008 states (syntax regexes, comma decimal, rule order, codes, field attribution, all errors reported, messages built only from fixed text and numbers rounded to 0.01 mm).
  2. `npx vitest run tests/unit/validate.test.js`
  3. push-and-verify.
- Outputs: `src/validate.js`
- Evidence produced: T-007
- Done when: `tests/unit/validate.test.js` reports 59 tests passed and none failed or skipped; `DEFAULTS` is unchanged from the stub.
- Checkpoint: `completed += ["S-002"]`
- On failure: as S-001.
- Gate: none
- Relevant decisions/claims: D-008, C-008
- Lessons applied: L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review (hostile and boundary inputs frozen in T-007)
- Exclusive resources: none

### S-003 SVG patterns and A4 tiles
- Tier: T3
- Profile: software
- Depends on: S-002
- Inputs: `src/patterns.js` (stub); D-005, D-006, D-025
- Actions:
  1. Implement `templateSvg`, `holeSvg`, `tilePages` and the `VERSION` constant per D-005, D-006, D-025, D-026 and D-028 (design line with build id, legend, keep/waste labels, orientation texts, labelled ticks, datum, centreline and work-plane lines, torch instruction with edge and centre angles, wrapped text, minimum sheet width, computed tile footer): root `width`/`height` in mm, `viewBox` in mm, paths with `data-curve` and `M`/`L` commands, every coordinate through one formatter that throws `Error('non-finite coordinate')`, 20 mm margins, scale bar `line[data-role="scale-bar"]` 100 mm long, the wrap-width text with one decimal, tile frames and footers.
  2. `npx vitest run tests/unit/patterns.test.js tests/unit/tiles.test.js`
  3. push-and-verify.
- Outputs: `src/patterns.js`
- Evidence produced: T-009, T-014, T-015
- Done when: the run reports 22 tests passed (patterns.test.js 17, tiles.test.js 5) and none failed or skipped; no field input string can reach the output (the functions take only the `computeAll` result).
- Checkpoint: `completed += ["S-003"]`
- On failure: as S-001.
- Gate: none
- Relevant decisions/claims: D-005, D-006, D-025, D-026, D-028, C-012, C-013, C-024, C-025, C-026
- Lessons applied: none
- Exclusive resources: none

### S-004 Page and page glue
- Tier: T3
- Profile: software
- Depends on: S-002, S-003
- Inputs: `index.html` (stub); `src/app.js` (stub); `src/main.js`; D-007 to D-010, D-023, D-025
- Actions:
  1. Write `index.html` (British English, `lang="en-GB"`, keep `<title>Joining pipes</title>` and `<link rel="icon" href="data:,">`): a heading; a help paragraph `<p id="help">` (D-028: the torch instruction, the right-hand-side definition; what the patterns are; set-on and set-in; print at 100 % / Actual size with 'Fit to page' off, measure the 100 mm bar on every sheet before cutting; Safari prints millimetres about 7 % large, so use another browser for printing; the templates show the outside (solid), inside (dashed) and safe cutting line (thick)); a form with text inputs `#angle`, `#mainOd`, `#mainWall`, `#branchOd`, `#branchWall`, `#offset` (each with a `<label for=…>` and units, `inputmode="decimal"`; the angle and offset labels exactly as D-026) and `<select id="seating">` with options `set-on` (label 'Set-on: branch rests on the main pipe') and `set-in` (label 'Set-in: branch passes through the wall'); `<ul id="errors" hidden>`; sections with `#template`, `#download-template`, `#hole`, `#download-hole`; `<button id="print-tiles">Print on A4 pages</button>`; `#view3d`; `<div id="print-area"></div>`; CSS: pattern SVGs `width: 100%; height: auto` (D-023), a layout with no horizontal overflow at 375 px, and the print rules of D-025.
  2. Implement `startApp(doc, win)` in `src/app.js` per D-007 (3D lazy load and fallback, `no3d=1`), D-008 (errors, `aria-invalid`, clearing every drawing), D-009 (ids, dataset `ready`, `renderCount`, `renderMs`, downloads with object URLs revoked after `a.click()`), D-010 (URL state with `history.replaceState`, fields filled from the URL through `.value` only), D-025 and D-027 (`#print-area` emptied on every redraw, rebuilt by `#print-tiles` and on `beforeprint`, 60-tile cap, `try`/`catch` around drawing with the fixed failure message and `data-render-error`). Use `textContent` or `replaceChildren` with nodes for all text; `innerHTML` only for SVG strings produced by `src/patterns.js`.
  3. `npx vitest run` (whole unit suite).
  4. `npm run build` (must succeed although `src/scene3d.js` is still the stub; `scripts/check-build.mjs` is not expected to pass until S-005).
  5. push-and-verify.
- Outputs: `index.html`, `src/app.js`
- Evidence produced: T-012, T-013, T-016, T-017; T-028, T-029 (browser, S-005 onwards)
- Done when: the whole unit suite reports 168 tests passed in 9 files and none failed or skipped (app.test.js 9, app-errors.test.js 1, scene3d.test.js 21 from S-005 onwards, D-030; adversarial.test.js 19 from S-ADVERSARIAL, D-031); `npm run build` exits 0.
- Checkpoint: `completed += ["S-004"]`
- On failure: as S-001.
- Gate: G-BUDGET (conditional, budget miss only)
- Relevant decisions/claims: D-007 to D-010, D-023, D-025, D-026, D-027, D-028, C-022
- Lessons applied: L-20261128T175500Z-page-wiring-untested-below-pure-helpers (T-012 drives the page script), L-20261102T230300Z-dom-append-given-arrays-dropped-content, L-20261107T135500Z-shallow-flatten-rendered-object-text (T-013), L-20261009T191400Z-worker-never-terminated-and-cancel-paths-untested-until-fake-session-tests (object URLs revoked, scene disposed on error)
- Exclusive resources: none

### S-005 3D view
- Tier: T3
- Profile: software
- Depends on: S-004
- Inputs: `src/scene3d.js` (stub); D-007, D-016, D-017
- Actions:
  1. Implement `mountScene(container, result)` per D-007 with named imports from `three` and `three/addons/controls/OrbitControls.js`: branch outer and inner surfaces and end ring; main pipe outer and inner surfaces split per α column at the exact hole interval from `holeInterval`; the intersection curve as a `Line`; lights; camera framed on the bounding box; `OrbitControls`; a `ResizeObserver` on the container; `update(result)` rebuilds geometries and disposes the old ones; `dispose()` releases renderer, geometries, materials, controls and observer. Creation of `WebGLRenderer` must throw when WebGL is unavailable (it does by default).
  2. `npx vitest run`, then `npm run build && node scripts/check-build.mjs`
  3. If `google-chrome` was present at S-000: `PW_LOCAL_CHROME=1 npx playwright test --project=chromium --project=mobile-chromium`.
  4. push-and-verify.
- Outputs: `src/scene3d.js`
- Evidence produced: T-030; T-020 to T-027 in Chromium (local)
- Done when: `check-build.mjs` exits 0 and prints the entry and three chunk sizes; the unit suite still passes; if Chrome is present, every Chromium and mobile-Chromium test passes (skips as designed: T-021, T-024, T-026, T-027, T-029 in mobile-chromium); if Chrome is absent, the browser tests are listed as "implemented, unverified" in `EXECUTION_LOG.md` until S-CI.
- Checkpoint: `completed += ["S-005"]`
- On failure: as S-001; for a bundle-size miss, move code out of the entry chunk (never raise the budget without a gate).
- Gate: G-BUDGET (conditional, budget miss only)
- Relevant decisions/claims: D-007, D-016, D-017, C-010, C-021
- Lessons applied: L-20261009T150101Z-a-default-import-of-basic-pitch-passed-vitest-but-the-vite-p (named imports; production build run), L-20261009T191600Z-large-wasm-shipped-twice-and-ort-leaked-into-entry-chunk-no-build-output-check (T-030), L-20261101T041500Z-verify-worker-bundle-before-freezing-architecture (bundling path spiked in s04 and s10)
- Exclusive resources: none

### S-006 Documentation and licences
- Tier: T3
- Profile: software
- Depends on: S-005
- Inputs: D-018; `node_modules/three/LICENSE`
- Actions:
  1. `LICENSE`: the Apache License 2.0 text. Obtain it with `curl -fsSL https://www.apache.org/licenses/LICENSE-2.0.txt -o LICENSE`; if that host is unreachable, copy `node_modules/@playwright/test/LICENSE` (Apache-2.0 full text); then run `sed -i 's/\r$//' LICENSE` and, as its own command, `grep -q 'Apache License' LICENSE && grep -q 'TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION' LICENSE` (exit 0 required; leading blank lines or spaces are fine); record which source was used in `DEVIATIONS.md` if the fallback was taken. `.gitattributes` keeps `LICENSE` at LF.
  2. `THIRD_PARTY_NOTICES.md`: three.js 0.187.0, MIT, with the copyright notice and licence text copied from `node_modules/three/LICENSE`.
  3. `README.md` in British English: what the app does; the live URL `https://qualitycoding.github.io/joining-pipes/`; inputs and their limits (D-008); set-on and set-in; how to print (A4 tiles, 100 %, measure the bar; Safari caveat); out-of-scope items (A-012); that set-on with equal outside diameters needs the branch wall at least as thick as the main wall (D-008 `penetration`, pre-mortem P1-10); maintenance notes (the Node pin is 26.x, whose security support ends on 30 April 2029: update the pin in `package.json` `engines` and both workflows together; `npm audit` failures in CI need a dependency update — pre-mortem P1-15); development commands from `plan/ENVIRONMENT.md`; the research note's path; licence.
  4. Write every repository path in `README.md` inside backticks (do not mention `.github/workflows` files; they arrive in S-CI); then `git add -A` and run, as its own command, `python3 scripts/check-readme-paths.py`. It must exit 0 (it fails if no path is found, so it cannot pass vacuously).
  5. push-and-verify.
- Outputs: `LICENSE`, `THIRD_PARTY_NOTICES.md`, `README.md`
- Evidence produced: none
- Done when: the three files exist and are non-empty; `LICENSE` passes the checks in action 1; action 4 exits 0.
- Checkpoint: `completed += ["S-006"]`
- On failure: default rule (DECISIONS.md).
- Gate: none
- Relevant decisions/claims: D-018
- Lessons applied: L-20261004T162226Z-stale-reference-to-missing-file, L-20261102T232000Z-american-conventions-and-us-sources-for-british-english-user
- Exclusive resources: none

### S-CI Continuous integration on the implementation branch
- Tier: T3
- Profile: software
- Depends on: S-006
- Inputs: `plan/templates/ci.yml`, `plan/templates/pages.yml`
- Actions:
  1. `mkdir -p .github/workflows && cp plan/templates/ci.yml plan/templates/pages.yml .github/workflows/` (unchanged; `cmp` each pair must report no difference).
  2. push-and-verify; record the head SHA as `HEAD_SHA`.
  3. Poll until the `ci` run for `HEAD_SHA` has completed: every 30 s, at most 40 polls (if no `ci` run exists after 5 polls, open gate G-ACTIONS), `gh api "repos/qualitycoding/joining-pipes/actions/runs?head_sha=$HEAD_SHA" --jq '.workflow_runs[] | select(.name=="ci") | {id, status, conclusion}'` (lesson L-20261203T101700Z: match the SHA).
  4. Read the job conclusions: `gh api repos/qualitycoding/joining-pipes/actions/runs/<id>/jobs --jq '.jobs[] | {name, conclusion}'`. For any failed job read its annotations: `gh api repos/qualitycoding/joining-pipes/check-runs/<job id>/annotations --jq '.[] | {path, start_line, message}'` (job logs are not reachable from the sandbox, C-019). On the first completed run, read the annotations of one finished job even if it passed, to show the path works (an empty list is fine); if the request is refused, open gate G-ACTIONS.
  5. Fix app defects and repeat from action 2; engine limitations follow the decision rule in DECISIONS.md.
  6. Record the run id and every job's conclusion in `EXECUTION_LOG.md` and `.checkpoints/state.json` (`ci_run`).
- Outputs: `.github/workflows/ci.yml`, `.github/workflows/pages.yml`; CI run record
- Evidence produced: T-020 to T-027 in all five projects, T-011 and T-021 budgets on `ubuntu-24.04`, T-030, T-031 (freeze job), T-033 (audit job)
- Done when: one `ci` run for the current head SHA has conclusion `success` with jobs `freeze`, `unit`, `build`, `audit`, `e2e (chromium)`, `e2e (firefox)`, `e2e (webkit)`, `e2e (mobile-chromium)`, `e2e (mobile-webkit)` all `success`; the run id is recorded.
- Checkpoint: `completed += ["S-CI"]`, `ci_run: <id>`
- On failure: decision rules in DECISIONS.md; never add `continue-on-error`, `|| true` or a skip to a workflow or test.
- Gate: G-BUDGET (conditional, budget miss only); G-ACTIONS (conditional)
- Relevant decisions/claims: D-011, D-013, D-014, D-016, D-024, C-017, C-019, C-020, C-021
- Lessons applied: L-20261009T191300Z-browser-suite-first-ran-after-the-whole-implementation-was-pushed (CI right after the first complete UI, before reviews), L-20261009T150601Z-browser-tests-could-not-run-in-the-sandbox-so-four-defects-i, L-20261203T101700Z-ci-run-must-be-matched-to-the-head-sha, L-20261130T175845Z-ci-guard-written-inline-never-run-against-a-pass (check-build shown green and red at planning, s10), L-20261009T150801Z-the-plan-s-ci-workflow-template-failed-to-parse-because-gha- (actionlint s07)
- Exclusive resources: GitHub Actions runs for this repository

### S-REVIEW Traditional code review
- Tier: T2 (fresh context, authored none of the code; if no separate agent can be started, run the review in a new session that reads only the branch, and say so at the top of the report — lesson L-20261119T150000Z)
- Profile: software
- Depends on: S-CI
- Inputs: `git diff origin/gen-<run_id>...impl-<run_id>`; frozen tests; `plan/ENVIRONMENT.md`; `plan/DECISIONS.md`
- Actions:
  1. Review the full diff for bad code and anti-patterns, untested code paths (each new path mapped to a frozen test or named as a gap), security (injection through `innerHTML`, URL parameters, download names; secrets), and dependency currency (compare each pinned version with the registry's current release and deprecation notices: `npm view <pkg> version deprecated`).
  2. Diff `package.json`, `package-lock.json` and `.github/workflows/*` against `plan/ENVIRONMENT.md` and `plan/DECISIONS.md`; every unexplained difference is a finding and a missing `DEVIATIONS.md` row.
  3. Run `actionlint .github/workflows/*.yml` (install per ENVIRONMENT.md if absent).
  4. Write `reviews/CODE_REVIEW.md`: findings with severity (Critical, High, Medium, Low per Global Rule 4), each linked to its fix commit or to an `R-###` in `premortem/RISK_REGISTER.md` if accepted. Critical and High are fixed before S-ADVERSARIAL starts; fixes that correct the implementer's own mistake each get a lesson.
  5. push-and-verify; then repeat S-CI actions 3 to 6 for the new head.
- Outputs: `reviews/CODE_REVIEW.md`
- Evidence produced: none
- Done when: `reviews/CODE_REVIEW.md` exists, lists every finding with severity and disposition, has no open Critical or High finding; the `ci` run for the new head is green.
- Checkpoint: `completed += ["S-REVIEW"]`
- On failure: halt with BLOCKED.md if a Critical finding cannot be fixed without touching a frozen test.
- Gate: none
- Relevant decisions/claims: D-011, D-018
- Lessons applied: L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts, L-20261101T041900Z-log-every-substitution-in-the-commit-it-happens, L-20261031T100100Z-verify-conformance-claims-against-the-tree
- Exclusive resources: none

### S-ADVERSARIAL Adversarial review
- Tier: T2 (fresh context; same fallback as S-REVIEW)
- Profile: software
- Depends on: S-REVIEW
- Inputs: the built site (`npm run build && npm run preview`), the source, `plan/ASSUMPTIONS.md`
- Actions:
  1. Try to break the application: hostile and malformed values in every field and in the URL query (markup, very long strings, Unicode digits, `1e308`, values at 10000, angles 0.0001 and 89.9999, offsets at exactly `R − r`, set-in near the bore limit), rapid repeated input, toggling seating, printing with no valid drawing, downloading after an error, `no3d=1` with other parameters, resizing the 3D panel to zero width. Challenge every `A-###` that the code embodies.
  2. Each confirmed break becomes a new frozen test (procedure "Adding or amending a frozen test" in HANDOFF.md) or an accepted risk `R-###` with severity. Critical and High breaks block release.
  3. Write `reviews/ADVERSARIAL_REVIEW.md`; push-and-verify; repeat S-CI actions 3 to 6.
- Outputs: `reviews/ADVERSARIAL_REVIEW.md`
- Evidence produced: new `T-###` if any
- Done when: the report exists with every attempt and its result; no open Critical or High break; the `ci` run for the new head is green.
- Checkpoint: `completed += ["S-ADVERSARIAL"]`
- On failure: halt with BLOCKED.md if a Critical break needs a scope or interface change.
- Gate: none
- Relevant decisions/claims: D-008, D-012, A-011, A-023
- Lessons applied: L-20261029T002530Z-premortem-evidence-specificity
- Exclusive resources: none

### S-INTEGRATE Pull request into main
- Tier: T3
- Profile: software
- Depends on: S-ADVERSARIAL
- Inputs: `impl-<run_id>`; D-015, D-019
- Actions:
  1. `git fetch origin main:refs/remotes/origin/main`; if `origin/main` is not an ancestor of HEAD (`git merge-base --is-ancestor origin/main HEAD` fails), `git merge origin/main`, then `sha256sum -c tests/FROZEN_MANIFEST.sha256` and `npx vitest run`; a conflict in a frozen file → `TEST_CHALLENGE.md`.
  2. `git switch -c pr-<run_id>`; `git rm -r --cached --quiet --ignore-unmatch research premortem .checkpoints lessons knowledge PR_BODY.md` (D-015; files stay on `impl-<run_id>`); add those five paths to `.gitignore` on this branch only, anchored to the root (`/research/`, `/premortem/`, `/.checkpoints/`, `/lessons/`, `/knowledge/`, `/PR_BODY.md`, so `docs/research/` is unaffected); add at the top of `HANDOFF.md` on this branch only the line `Planning records (research/, premortem/, .checkpoints/, lessons/, knowledge/) are on branches gen-<run_id> and impl-<run_id>.`; commit; `git -c push.negotiate=true push -u origin pr-<run_id>`; verify with `git ls-remote`.
  3. `git switch impl-<run_id>`; write `PR_BODY.md` there (it never goes on `pr-<run_id>`): steps completed, gate records, `DEVIATIONS.md` summary, review report summaries, links to `gen-<run_id>` and `impl-<run_id>`, and the line "Before merging: set Settings → Pages → Source to GitHub Actions."
  4. `gh api -X POST repos/qualitycoding/joining-pipes/pulls -f title="Pipe intersection app with flat cutting templates" -f head=pr-<run_id> -f base=main -F body=@PR_BODY.md --jq '.number'` (C-023; `gh pr create` uses GraphQL and fails here). If refused with HTTP 403, or it fails twice otherwise, open gate G-PR.
  5. Poll the check-runs for the head SHA of `pr-<run_id>` until all are completed (every 30 s, at most 40 polls): `gh api repos/qualitycoding/joining-pipes/commits/<sha>/check-runs --jq '.check_runs[] | {name, status, conclusion}'`. Expected: every check-run `success` — the `ci` jobs appear twice (push and pull_request events) and `pages-build` once (the release dry run, D-011) — except `pages-deploy` and `pages-smoke`, which are `skipped` on pull requests.
  6. Record the pull-request URL and the check results in `EXECUTION_LOG.md` (on `impl-<run_id>`), push-and-verify.
- Outputs: `pr-<run_id>` branch; pull request; `PR_BODY.md`
- Evidence produced: none
- Done when: the pull request exists; the check-runs on its head SHA include, by name, `freeze`, `unit`, `build`, `audit`, `e2e (chromium)`, `e2e (firefox)`, `e2e (webkit)`, `e2e (mobile-chromium)`, `e2e (mobile-webkit)` and `pages-build`, each with at least one `success` and none `failure` (a missing name fails this step; job names are unique across the two workflows); only `pages-deploy` and `pages-smoke` are `skipped`; the pull-request URL is in `EXECUTION_LOG.md`.
- Checkpoint: `completed += ["S-INTEGRATE"]`, `pull_request: <number>`
- On failure: fix on `impl-<run_id>`, then re-create the pull-request branch: `git switch -C pr-<run_id> impl-<run_id>`, repeat the `git rm --cached` and `.gitignore` edit of action 2 (its list includes `PR_BODY.md`), commit, `git push --force-with-lease origin pr-<run_id>` (force-pushing this branch only is allowed; never force-push `main`); never merge.
- Gate: G-PR (conditional)
- Relevant decisions/claims: D-015, D-019, C-023
- Lessons applied: L-20261009T150901Z-the-deploy-workflow-broke-on-an-empty-ref-input-and-its-depl (pages build dry run on the PR), L-20261015T090000Z-public-repo-artifacts-are-publication (repository is public: merge = publication, gated by G-002)
- Exclusive resources: GitHub Actions runs for this repository

### S-RELEASE Owner merge and deployment check
- Tier: T4
- Profile: software
- Depends on: S-INTEGRATE
- Inputs: the pull request; `plan/OPERATIONS.md`
- Actions:
  1. Open gate G-002 (write `GATE-G-002.md`, commit and push it on `impl-<run_id>` as its own command; report in chat; stop).
  2. On `merged-pages-enabled` (with or without `site-ok`): copy the response verbatim into the gate record, commit; find the merge commit `gh api repos/qualitycoding/joining-pipes/pulls/<number> --jq '.merge_commit_sha'`; poll the `pages` run for it as in `plan/OPERATIONS.md` (every 30 s, at most 40 polls); record `pages-build`, `pages-deploy`, `pages-smoke` conclusions in `EXECUTION_LOG.md`.
  3. If the run fails: open G-002 round 2 with the failing job and annotations; on `rollback`, run the rollback commands in `plan/OPERATIONS.md` (they open a revert pull request; the owner merges it); on `retry`, ask the owner to re-run the workflow and poll again; on `leave`, record it and continue.
  4. push-and-verify.
- Outputs: `GATE-G-002.md` (and rounds); deployment record
- Evidence produced: T-032 (smoke)
- Done when: the gate record has `Status: ANSWERED` with an allowed response, and either the `pages` run for the merge commit has `pages-build`, `pages-deploy`, `pages-smoke` all `success`, or the response was `stop` and that is recorded.
- Checkpoint: `completed += ["S-RELEASE"]`, `pages_run: <id>`
- On failure: as action 3; a first run stuck in `queued` or `startup_failure` follows OPERATIONS.md.
- Gate: G-002
- Relevant decisions/claims: D-020, C-014, C-015, C-016
- Lessons applied: L-20261101T042000Z-commit-gate-records-with-the-response, L-20261129T005500Z-gate-and-push-sent-as-parallel-calls
- Exclusive resources: none

### S-RETRO Retrospective
- Tier: T2 (fresh context); T4 collects the digest first
- Profile: software
- Depends on: S-RELEASE
- Inputs: `EXECUTION_LOG.md`, commits, `DEVIATIONS.md`, `BLOCKED.md`, `TEST_CHALLENGE.md`, `GATE-*.md`, CI history, `research/PRIOR_KNOWLEDGE.md`, `lessons/`, `knowledge/`, `reviews/`
- Actions: answer every question listed for `S-RETRO` in `HANDOFF.md` (including the protocol-performance table and the diff of workflows and manifests against `plan/ENVIRONMENT.md`); write `RETROSPECTIVE.md` opening with the implementation results header (code-review findings by severity and how many fixed or accepted; adversarial breaks confirmed; `S-MUTATE` not run, D-012); add a lesson for every unrecorded correction, a knowledge item for every missing fact, and register rows for every source checked after R7; run `python3 scripts/check_knowledge_schema.py`; push-and-verify.
- Outputs: `RETROSPECTIVE.md`; new `lessons/L-*.md` and `knowledge/K-*.md`
- Evidence produced: none
- Done when: every finding links to an `L-` or `K-` file; the schema check exits 0; the retrospective states whether the work is on `main` (merged at G-002 or not).
- Checkpoint: `completed += ["S-RETRO"]`
- On failure: fix the entries the schema check names and re-run.
- Gate: none
- Relevant decisions/claims: none
- Lessons applied: L-20261004T102010Z-plan-controls-not-traced-to-delivery, L-20261130T203014Z-source-register-counts-typed-not-computed
- Exclusive resources: none

### S-KNOW Lessons and knowledge push
- Tier: T4
- Profile: software
- Depends on: S-RETRO
- Inputs: `lessons/`, `knowledge/`, `knowledge/TAXONOMY_ADDITIONS.md`
- Actions: follow "S-KNOW" in `HANDOFF.md` (gate G-003, store layout, indexes, retries, bundle fallback). Read each store's `scripts/build_index.py` and `scripts/check_knowledge_schema.py` before running them (Rule 16: they come from a repository, and the session holds push credentials); then regenerate indexes with `python3 scripts/build_index.py` run from the store's root (both stores ship it), then `python3 scripts/check_knowledge_schema.py` there; add the tags in `knowledge/TAXONOMY_ADDITIONS.md` to each store's `TAXONOMY.md` in the same commit.
- Outputs: commits in `qualitycoding/Lessons` and `qualitycoding/knowledge`, or bundles
- Evidence produced: none
- Done when: as stated in HANDOFF.md, S-KNOW.
- Checkpoint: `completed += ["S-KNOW"]`
- On failure: bundle fallback.
- Gate: G-003
- Relevant decisions/claims: none
- Lessons applied: L-20261007T150100Z-no-credentials-in-command-lines
- Exclusive resources: none

## Steps at a glance
S-000 → S-001 → S-002 → S-003 → S-004 → S-005 → S-006 → S-CI → S-REVIEW → S-ADVERSARIAL → S-INTEGRATE (G-PR if needed) → S-RELEASE (G-002) → S-RETRO → S-KNOW (G-003). `S-MUTATE` is omitted (D-012).
