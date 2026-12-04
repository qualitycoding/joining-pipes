# Pre-mortem, round 1: joining-pipes (generation branch `gen-20261204T153623Z-pipe-intersection-pages-app`, HEAD `e4bbfca`)

Reviewer: fresh context, read-only. I read `HANDOFF.md`, `plan/*.md`, `plan/templates/*.yml`, every test file, `scripts/*`, `research/claims.json`, `research/PRIOR_KNOWLEDGE.md` (its whole checklist), `premortem/RISK_REGISTER.md` (R-001 to R-007), the round logs, and the research note (`docs/research/Pipe_Intersection_Geometry_Equations.pdf`, text taken with `pdftotext`).

Local checks I ran (in a copy at `/tmp/pmrun`, scripts in `/tmp/pmscripts`):
- `npm ci`, then copied the planning prototype `research/spikes/s09_prototype/src/*.js` over the stubs and ran `npx vitest run`: **115 of 115 tests pass**. The prototype has no datum line, no toe/saddle/heel ticks, no hole centreline and no orientation marks. It also never clears `#print-area`. So the frozen suite does not enforce any of those (this is the evidence behind P1-2, P1-4 and P1-6).
- T-011 timings with the prototype: 1.78 ms (default), 1.67 ms (equal diameters). Largest valid input (D_m = D_b = 10000, θ = 90°): `computeAll` 17 ms, SVG 4 ms, 4255 template tiles built in 18 ms. The 60-tile cap therefore does not hang the page (R-005 holds).
- Geometry numbers quoted below come from the prototype formulas, which match D-002 to D-005 and the note's worked-example table.

**Scenario.** It is six months after release. The site exists and the frozen suite is green. A fabricator has cut steel that does not fit, or has cut the right template for the wrong design. Each incident below shows how that happens while every Done-when in the plan passes.

**What does *not* fail** (I checked this so the findings are not overstated). Wrapping the branch template rotated about the branch axis, or wrapping the hole sheet rotated 180° on the main pipe, gives a correct fit. The pipes are surfaces of revolution, so these moves are rigid motions of the finished joint. I traced the sign conventions too. Template x = r_o·φ increases anticlockwise seen from the branch's free end (û × v̂ = ŵ). Hole sheet +s runs to the right seen from the branch side with +Z up. Both map +Y the same way, so the two sheets are mutually consistent **when both are wrapped printed side out with their text upright**. The real orientation failures are a mirror (handedness) and the lean direction relative to the rest of the assembly. See P1-4.

---

## Incident reports

### P1-1 Set-in hole cut square to the main pipe: the branch will not enter (and set-on leaves a lip in the bore)
- **Lens:** technical correctness (geometry, end use); invalid research assumption (a note caveat was dropped).
- **Severity:** Critical (silently wrong result: the app's output, followed literally, produces a hole that does not fit). **Likelihood:** expected for any set-in user who cuts with a hand torch, plasma cutter, grinder or hole saw held square to the pipe, which is the default way to cut a marked outline. Plausible overall.
- **Description.** The hole sheet is the hole outline on the main pipe's **outer** surface (D-004: r_hole on R_o). The research note says this outline fits only if the torch is held **parallel to the branch centreline**. Cut radially, the hole narrows at the bore and shifts axially. For the default set-in case the note gives 13.08 mm too narrow at the saddles (6.54 mm per side) plus a 10.00 mm axial shift (t_m·cot θ) at the crowns. The torch tilt γ_h runs from 45° to 52.24° (note, section 'Header Cutout Inner-Wall Overhang and Torch Orientation'). Set-on has the same problem in a milder form. The r_i outline cut radially leaves a lip of about 4.2 mm per side at the saddles and 10 mm axially at the crowns inside the branch bore (my calculation: 42 − 90·0.42 and t_m·cot 45°). That restricts flow but does not stop fit-up.
- **Root cause.** A-012 moves γ_h out of scope as an *output*. Nothing replaces it: the plan has no instruction about cut direction and no radial-cut-safe hole outline, although it does provide one for the branch (the D-003 envelope). `grep -ri torch plan HANDOFF.md research/claims.json` finds only A-012.
- **Traces to:** A-006, A-007, A-012, D-004, D-005, D-006, S-004 action 1 (help-text list), S-006 action 3 (README list), C-003, T-009.
- **Failure path.** S-004 action 1 lists the help paragraph's contents (patterns, set-on/set-in, 100 % printing, Safari, line styles), with no cut direction. D-006 fixes the hole sheet's text as 'circumferential and axial extents'. T-009 checks only the path and extents, so S-003, S-004 and S-006 all pass. The user selects `set-in`, prints the hole, wraps it, cuts square to the pipe, and the branch cannot be inserted.
- **Classification:** new.
- **Mitigation.** (a) Fixed text on every hole sheet, every hole tile and in the help: 'Cut this hole with the torch parallel to the branch centreline, not square to the main pipe; a square cut leaves the hole too small at the bore.' Freeze a T-009 addition asserting that text in `holeSvg` for both seatings (cost: about 1 hour plus an amendment). (b) Better: for set-in, also draw a thick 'safe line for a square cut'. That is the union of the outer outline and the inner-surface footprint (`curve3d(R_i, r_o)` projected radially to R_o, i.e. s = R_o·atan2(Y, X)). Test it like T-002 (every vertex lies outside both footprints). This is the hole's analogue of the D-003 envelope (cost: about half a day plus an amendment). This is an owner decision because it changes A-007.

### P1-2 Ctrl+P prints stale or blank tiles
- **Lens:** technical correctness (page glue); past lessons.
- **Severity:** Critical (silently wrong template). **Likelihood:** plausible. It needs a user who presses 'Print on A4 pages' once, cancels or prints, changes any input, then prints with the browser (Ctrl+P, the File menu, or the mobile share sheet).
- **Description.** Under `@media print`, D-025 hides every body child except `#print-area`. `#print-area` is filled only by the button and is never cleared. D-008 empties only 'both pattern panels and the 3D panel' on error, and nothing clears it on a valid redraw. A later browser print therefore shows the previous design's tiles. The tile footer (D-025) carries no input values, so nothing on the paper reveals that the tiles are stale. A first-time user who presses Ctrl+P without the button gets blank pages.
- **Root cause.** The clearing rule lists the visible panels, not every output surface. The print flow's 'cancel' and 'later change' paths were never specified.
- **Traces to:** D-008, D-009, D-025, T-012, T-027. Lessons L-20261009T191400Z (release after success, error and cancel: only partly applied) and L-20261130T203002Z (first-use flow: browser printing is a first-use path and is untested).
- **Failure path.** S-004 action 2 implements D-008 and D-025 as written. The prototype (`s09_prototype/src/app.js` lines 41–50 and 79–89) shows exactly this behaviour and passes T-012 and T-027. T-012 checks `#template`, `#hole` and `#view3d` only. T-027 clicks once, on an unchanged design.
- **Classification:** new.
- **Mitigation.** Clear `#print-area` at the start of every redraw and on every error. Rebuild it on the window's `beforeprint` event from the current valid result, so the browser's own Print gives current tiles, and clear it on `afterprint`. If the inputs are invalid, put a print-only message in it ('No valid pattern to print'). Freeze an app test: click print, change `angle`, then assert `#print-area` is empty or its first tile matches `tilePages(newResult)`. Add an e2e step: after an input change, `emulateMedia('print')` must not show old tiles. Cost: about 2 hours plus an amendment.

### P1-3 Sheets carry no design data, so files and prints get mixed up and cannot be traced after a fix
- **Lens:** technical correctness (end use); operational (incident response).
- **Severity:** High (it leads to wrong cuts through user mix-ups, and makes an affected-template recall impossible). **Likelihood:** plausible. Fixed download names mean `branch-template.svg`, `branch-template (1).svg` and so on.
- **Description.** D-006 lets a sheet show only the wrap width (template) or the extents (hole). D-025 tiles show only the sheet index. The sheets do not show seating, θ, the diameters, the walls, the offset, which pipe the sheet belongs to, or the app version. A set-on and a set-in template for the same pipes differ only by t_m in the saddle depth, so a fabricator with both files cannot tell them apart. If a geometry bug is fixed later, nobody can tell which printed templates were affected.
- **Traces to:** D-006, D-009, D-025, A-008, T-009, T-014, OPERATIONS.md (no incident procedure).
- **Failure path.** S-003 action 1 implements D-006 and D-025 as written, and T-009 and T-014 pass with no data line.
- **Classification:** new.
- **Mitigation.** Add one text line, built only from validated numbers and fixed strings (A-023 still holds), on every full sheet and every tile. For example: `Branch template · set-in · θ 45° · main 200 × 10 · branch 100 × 8 · offset +25 · joining-pipes 0.1.0 (abc1234)`, with the commit injected by Vite `define`. Make the download names include the seating and angle. Freeze a test asserting the line on sheets and tiles. Cost: about 2 hours plus an amendment.

### P1-4 Handedness and lean direction are undefined: an offset branch is cut for the mirror-image joint
- **Lens:** technical correctness (datum, orientation, sign convention); implementer misinterpretation.
- **Severity:** High (wrong parts, found only at fit-up or in service; Critical when the user needs a particular hand, e.g. a tangential inlet whose swirl direction matters). **Likelihood:** plausible whenever e ≠ 0 and θ < 90°, or the main pipe has distinguishable ends (flow direction, flanges already welded).
- **Description.** For e ≠ 0 and θ < 90° the joint is chiral. A mirrored branch template is the template for −e, and no rotation fixes it. For the worked example (e = 25 mm) the mirrored template is wrong by up to **43.39 mm** at the saddles: 93.54 is placed where 136.93 is needed (note table). A mirror happens when one sheet is wrapped printed side in (tracing film, card templates, scribing from inside), or when the user cannot tell which side +e is. The plan defines neither of these for the user:
  - the help-text list (S-004) and README (S-006) do not say which side a positive offset goes;
  - the hole sheet has no mark for the direction the branch leans (sheet 'up' = +Z = the branch's lean, D-005 is silent about telling the user) and no 'printed side out';
  - the template's datum, ticks and keep/waste sides are specified (D-005) but not tested, and the prototype passes without any of them;
  - the 3D view, the only place a user could *see* the offset side, has no test of handedness. An axis swap when mapping (X, Y, Z) into three.js without negating one axis shows a mirror image and still passes T-020.
- **Root cause.** The plan treats orientation as part of the drawing rather than a requirement with tests; sign conventions live only in DECISIONS.md.
- **Traces to:** D-005, D-006, D-007, A-005, S-004 action 1, T-009, T-020.
- **Failure path.** S-003 implements the minimum T-009 accepts (as the s09 prototype did, still green), S-005 maps axes as convenient, and S-004's help text follows the list given. The user enters +25 believing it means 'to the left', or traces the template through from the back, and cuts both pieces.
- **Classification:** new.
- **Mitigation.** Fixed sheet text and marks, all asserted by a frozen T-009 extension:
  - Template: `[data-role="datum"]` line labelled 'Datum — towards the free end of the branch; keep this side', 'Waste' below the cut line, the toe/saddle/heel ticks, and 'Wrap printed side out'.
  - Hole sheet: `[data-role="lean"]` arrow 'Branch leans this way ↑', '+ offset side →', and 'printed side out'.
  - Help text: a one-sentence definition of +e with a small diagram.
  - 3D handedness: `mountScene` exposes the curve's world points (or a `data-offset-side` attribute) and a unit test checks that +e lies on +Y in three.js space.

  Cost: half a day plus an amendment.

### P1-5 Angle and offset are not defined on the page: a user enters '30° off square' and gets a 30° lateral
- **Lens:** implementer misinterpretation; technical correctness (end use).
- **Severity:** High (silently wrong template; the 3D view would show it, but only if the user looks and 3D is available). **Likelihood:** plausible. Fabricators often quote a lateral by its deviation from square or by its cut angle.
- **Description.** S-004 action 1 requires each input to have 'a `<label>` and units' but gives no wording, and the help-text list does not define θ ('between centrelines, 90° = square tee') or e ('perpendicular distance between the centrelines'). An implementer can label `#angle` 'Angle (°)' and pass every test. Entering 30 for a branch 30° off square (θ = 60°) produces a 30° lateral.
- **Traces to:** A-002, D-008, S-004 action 1, T-012, T-020.
- **Failure path.** S-004 passes with any label text, since no test reads label text.
- **Classification:** new.
- **Mitigation.** Fix the label text in D-008: 'Angle between the pipe centrelines (90° = square tee)'. Fix the offset label: 'Offset between centrelines (0 = centred)'. Print 'θ = 30° between centrelines (60° off square)' on every sheet (with P1-3). Freeze an e2e or app assertion on the label text. Cost: about 1 hour.

### P1-6 Sheet references required by D-005 are untested, and the hole centreline falls off the sheet for large offsets
- **Lens:** technical correctness (datum); integrity of tests against decisions.
- **Severity:** Medium (the user can still align with the sheet edges; the wrap width is printed). **Likelihood:** plausible.
- **Description.** D-005 requires a datum line, labelled ticks, the hole's top centreline at `x = −sMin + 20` and the work-point line. No frozen test asserts any of them (the s09 prototype omits them all and passes 115/115). The centreline formula is also unconditional. When the offset is large relative to the hole, sMin is positive and the line leaves the viewBox. For D_m 1000 × 10, D_b 200 × 10, e = 390 (valid set-on) the centreline lands at **x = −301.75 mm**, so the hole sheet has no line parallel to the main axis at all. A skewed wrap then gives a skewed hole.
- **Traces to:** D-005, D-006, T-009, T-010.
- **Failure path.** S-003 passes on T-009 with or without these lines.
- **Classification:** new (overlaps P1-4, which covers the orientation labels).
- **Mitigation.** Draw an axial reference line on the hole sheet at every point: at s = 0 when it is inside the sheet, otherwise at the hole's centre s with the label 'offset from top line = … mm'. Add `data-role` attributes and frozen assertions for the datum, ticks and axial reference. Cost: about 2 hours plus an amendment.

### P1-7 Tiled prints: no registration marks and only a horizontal scale check
- **Lens:** technical correctness (end use); CI platform coverage (real printing is never exercised).
- **Severity:** Medium (the wrap-width text gives a workaround if the user measures it). **Likelihood:** plausible for multi-tile templates (every template wider than 170 mm, i.e. any branch above about 50 mm OD).
- **Description.** (a) Tiles overlap by 10 mm, but each tile draws only its own frame. Nothing on tile n+1 marks where tile n's edge falls, so the user aligns on the curves. Where the curves are nearly flat (the crowns) the horizontal shift is undetermined, and errors build up across columns. (b) The 100 mm bar is horizontal only. Printers and drivers scale x and y differently (feed-roller error is typically 0.5–1 %), and some 'fit' modes scale only one way. A vertical error on a tall lateral template (e.g. 600 mm OD at 30°) is never detected. (c) No test prints. T-027 measures CSS pixels under `emulateMedia('print')`, so a real change in browser print scaling would not be seen.
- **Traces to:** D-025, R-003, T-014, T-027, C-013, C-024.
- **Failure path.** S-003 and S-004 pass T-014 and T-027 as written. The user tapes the tiles, checks the horizontal bar, and cuts.
- **Classification:** residual of R-003. Its mitigation (a horizontal bar on every sheet) does not detect vertical scaling or tile misregistration.
- **Mitigation.** Add a vertical 100 mm bar on every tile, and registration crosses at fixed full-sheet coordinates inside each overlap band, with tile n's edge drawn as a dashed 'align here' line on tile n+1. Freeze T-014 assertions for both. Add a Chromium e2e test that uses `page.pdf({ format: 'A4' })` after the print button and checks the scale bar's length in the PDF (e.g. with pdf.js or by parsing the PDF path operators). Cost: half a day plus an amendment.

### P1-8 The release workflow deploys whatever lands on `main`, untested
- **Lens:** operational realities; integration.
- **Severity:** Critical (silently wrong templates published). **Likelihood:** plausible during six months of hobby maintenance (A-026), because `main` has no branch protection (A-016).
- **Description.** `pages.yml` `build` runs `npm ci`, `npm run build` and `check-build.mjs`, then uploads. It runs no unit tests, no freeze check and no e2e. `pages.yml` does not depend on `ci.yml`. Any later push or merge to `main` (an owner quick fix, a dependency bump) therefore deploys even when T-001 to T-010 fail in the parallel `ci` run. The first release is safe only because S-INTEGRATE checks the pull request.
- **Traces to:** D-011, D-020, A-016, A-026, `plan/templates/pages.yml`, OPERATIONS.md.
- **Failure path.** The owner edits `src/geometry.js` on `main`. `pages.yml` goes build → deploy → smoke (title only) and succeeds, while `ci.yml` `unit` fails. The broken site serves templates.
- **Classification:** new.
- **Mitigation.**
  - Add `sha256sum -c tests/FROZEN_MANIFEST.sha256` and `npx vitest run` to `pages.yml` `build` before `upload-pages-artifact` (about 40 s more per deploy).
  - Alternatively, trigger deployment with `workflow_run` on a successful `ci` run on `main`, after checking GitHub's documented `workflow_run` behaviour (lesson L-20261107T201004Z).
  - Add a G-002 question asking the owner to enable branch protection that requires the `ci` jobs.
  - Cost: 30 minutes (workflow templates are not frozen, so there is no amendment).

### P1-9 No monitoring after the one smoke check; browser drift goes unnoticed
- **Lens:** operational realities; dependency drift.
- **Severity:** Medium. **Likelihood:** plausible over six months. Chrome, Firefox and Safari release about monthly, and print scaling and WebGL fallback are exactly the engine behaviours this app depends on (C-013, C-024, C-021).
- **Description.** `smoke` runs once per deployment and checks only the `<title>`. There is no scheduled CI. A browser change that breaks printing, WebGL or layout appears only as a user complaint. If a scheduled workflow is added, GitHub disables it after 60 days without repository activity (lesson L-20261107T201004Z), so it would quietly stop.
- **Traces to:** D-022, OPERATIONS.md 'Monitoring and alerting', T-032.
- **Classification:** new.
- **Mitigation.** Run `ci.yml` on a weekly `schedule` that uses `@playwright/test` at the *current* release in a separate job (an informational drift check; record it as having no acceptance criterion, per Rule 14), plus the P1-7 PDF scale test. Put the 60-day note and a re-enable instruction in OPERATIONS.md. Cost: about 1 hour.

### P1-10 Valid set-on joints are rejected because of a 3D-only rule
- **Lens:** technical correctness (validation); invalid assumption.
- **Severity:** Medium (the feature fails for a common joint; an undocumented workaround exists). **Likelihood:** plausible. Equal-OD tees with a thinner-wall branch are common (mixed schedules).
- **Description.** D-008 requires the pair (R_i, r_i) for set-on, because the 3D view draws the bore hole on R_i (D-004 note). The set-on templates use only R_o, r_o and r_i, so t_m does not affect them. Main 200 × 10 with branch 200 × 8 is rejected with 'branch bore … must not exceed the main bore', and T-007 freezes that rejection. Tangential set-on inlets (e = R_o − r_o) are rejected whenever t_b < t_m. The workaround (enter t_m ≤ t_b) gives correct set-on templates, but nothing tells the user.
- **Traces to:** D-004, D-008, A-011, T-007 ('equal diameters set-on with the branch wall thinner …').
- **Failure path.** S-002 passes T-007; the user sees an error for a joint they can build.
- **Classification:** new.
- **Mitigation.** Owner decision at amendment. Either drop (R_i, r_i) for set-on and clip the 3D inner hole (amend T-007; about 3 hours), or keep the rule and add the workaround to the error message and help (about 1 hour).

### P1-11 What the page does when a pattern writer throws is unspecified, and a stale drawing can remain
- **Lens:** technical correctness (page glue).
- **Severity:** Critical if it fires (a stale template is shown under new inputs). **Likelihood:** remote. The trigger is partly **speculative**: I found no concrete NaN-producing input in 2·10⁶ random trials.
- **Description.** By design `templateSvg` and `holeSvg` throw `Error('non-finite coordinate')` (D-006), but D-008 and D-009 do not say what `startApp` does then. In the prototype (app.js lines 53–56) the buttons are re-enabled and `last` is set before `innerHTML` throws. The previous SVG stays on screen and in `#print-area`, while the fields show the new values. Possible triggers:
  - `holePoint` written without a clamp (S-001 action 1 gives a bare `asin`; the prototype clamps);
  - `R_i` computed differently in `validate.js` and `geometry.js`, so that |e| + r = R passes validation but gives a negative radicand at φ = 90°;
  - any future bug.
- **Traces to:** D-006, D-008, D-009, S-001 action 1, S-004 action 2.
- **Failure path.** S-001 and S-004 pass. Nothing in the suite feeds a throwing writer into `startApp`.
- **Classification:** new.
- **Mitigation.**
  - Specify the rule: compute both SVG strings before touching the DOM. On any exception, run the D-008 error path (clear every output, disable the buttons, show 'Internal error: please report these inputs').
  - Clamp the `asin` argument to [−1, 1] in S-001.
  - Compute R_i and r_i in one shared helper.
  - Add an app test using `vi.mock` of `patterns.js` to throw, asserting that no SVG remains.
  - Cost: about 1 hour plus an amendment.

### P1-12 S-INTEGRATE's Done-when passes if an expected check-run never appears
- **Lens:** integrity (verification that cannot fail, Rule 14); integration.
- **Severity:** Critical by the rubric (success reported without the check running), although the impact is limited because S-RELEASE would then see the post-merge `pages` run fail. **Likelihood:** remote. `pages.yml` first runs on this pull request (it does not run on pushes to `impl-*`), and a workflow that fails to load creates a run with no check-runs.
- **Description.** The Done-when says 'every check on its head SHA is `success` (skipped only for `deploy` and `smoke`)'. It does not require the named check-runs to exist. Action 5 lists the expected set but nothing asserts it.
- **Traces to:** S-INTEGRATE actions 5 and 6, D-011, D-019, Rule 14.
- **Classification:** new.
- **Mitigation.** Change the Done-when to say that the check-runs named `freeze`, `unit`, `build`, `audit`, the five `e2e (…)` jobs (twice each) and `pages` `build` all exist and succeeded, and `deploy` and `smoke` exist and were skipped. Use a `jq` assertion that exits non-zero on a missing name. Cost: 15 minutes.

### P1-13 Records and gate evidence never reach `main`; the `.gitignore` entries can hide future docs
- **Lens:** integration; past lessons.
- **Severity:** Low. **Likelihood:** expected.
- **Description.**
  - D-015 says `GATE-*.md` and `EXECUTION_LOG.md` travel to `main`. But `GATE-G-002.md`, the post-merge log lines and the `pages` run record are written on `impl-*` after the pull request's head is final, so `main` never holds them. That is contrary to lesson L-20261101T042000Z ('merge checklist includes GATE-*.md for every gate passed').
  - HANDOFF.md and `plan/*.md` on `main` refer to `research/…` paths that are removed from the pull-request branch (lesson L-20261004T162226Z; S-006 checks only README paths).
  - S-INTEGRATE action 2 says 'add those five paths to `.gitignore`'. A bare `research` entry also ignores any future file under `docs/research/`.
- **Traces to:** D-015, S-INTEGRATE action 2, S-RELEASE, S-RETRO.
- **Classification:** new.
- **Mitigation.** Write anchored patterns (`/research/`, `/premortem/` and so on). After S-RETRO, open a records-only follow-up pull request (owner merges, no gate needed beyond G-002's scope), or amend D-015 to say these records stay on `impl-*`. Cost: 30 minutes.

### P1-14 Code from outside the plan runs with push credentials
- **Lens:** untrusted content (Rule 16); supply chain.
- **Severity:** Low (the owner's own repositories and a pinned PyPI wheel). **Likelihood:** remote.
- **Description.** S-KNOW runs `python3 scripts/build_index.py` from each store repository at whatever its HEAD is, unread and unpinned, in a session that holds push rights to both stores. S-REVIEW installs `actionlint-py==1.7.9.24` (a wheel that bundles a binary) in the implementer's session. Rule 16's 'read line by line, run without the push credential' applies to spikes only, so neither command is covered.
- **Traces to:** S-KNOW, S-REVIEW action 3, ENVIRONMENT.md, Rule 16.
- **Classification:** new.
- **Mitigation.** Record each store's commit at S-000. At S-KNOW, diff `scripts/build_index.py` against that commit and read any change before running it. Install actionlint with `--require-hashes` (hash recorded in ENVIRONMENT.md). Cost: 30 minutes.

### P1-15 Toolchain end-of-life and an untriaged audit gate
- **Lens:** dependency and supply-chain drift; maintenance burden.
- **Severity:** Medium. **Likelihood:** expected by six months.
- **Description.**
  - Node 22 reaches end of life on 30 April 2027, about five months after release.
  - `package.json` `engines` is `>=22.22.2 <23`, and jsdom 31.0.1 declares `^22.22.2` (C-018). Moving to Node 24 therefore needs a coordinated bump of frozen-harness dependencies.
  - `ci.yml` `audit` runs `npm audit --audit-level=high` over the dev dependencies too (Vite's dev server has a history of high-severity advisories that do not affect a static build). After release it will turn red on `main` with no owner process to deal with it, and there is no Dependabot. Combined with P1-8, owners learn to ignore red CI.
- **Traces to:** ENVIRONMENT.md, D-011, A-026, SC-9, T-033.
- **Classification:** new.
- **Mitigation.**
  - Add `.github/dependabot.yml` (npm and github-actions, monthly).
  - Split the audit: `npm audit --omit=dev --audit-level=high` gates (shipped code is only three.js); the full audit runs on the schedule of P1-9 and opens an issue.
  - Note the Node end-of-life date in README 'Maintenance'.
  - Cost: about 1 hour.

### P1-16 WebGL missing in CI Chromium halts the release, and the fix needs a frozen-file amendment
- **Lens:** CI platform coverage; dependency drift.
- **Severity:** High (the implementer is blocked; the release never happens without a planning amendment). **Likelihood:** remote (R5 found that Playwright 1.65.2 enables SwiftShader).
- **Description.** The R-006 decision rule ends in `TEST_CHALLENGE.md`. The obvious fix (Chromium launch arguments such as `--use-angle=swiftshader` / `--enable-unsafe-swiftshader`, or `xvfb-run`) lives in `playwright.config.js` or the workflow. The config is frozen, so any fix waits for a planning-agent amendment. No pre-approved amendment text exists.
- **Traces to:** R-006, D-016, C-010, C-021, T-020.
- **Classification:** restated (R-006). The mitigation prevents a wrong release but has no pre-decided fallback.
- **Mitigation.** Pre-write the amendment now. Decision D-0xx: 'if T-020 fails on WebGL in CI chromium, add `launchOptions.args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']` to the chromium project; owner sign-off not needed; re-freeze'. Spike it once in CI on a throwaway branch before S-CI. Cost: 1 hour.

### P1-17 The 375 px promise is not tested on WebKit, and real print paths run in no engine
- **Lens:** CI platform coverage.
- **Severity:** Low. **Likelihood:** plausible.
- **Description.** A-020 promises mobile Safari at 375 px and wider. `mobile-webkit` uses the iPhone 15 viewport (393 px); only `mobile-chromium` is forced to 375 px. Printing is checked only by `emulateMedia` in the desktop projects (see P1-7).
- **Traces to:** A-020, D-013, `playwright.config.js`, T-025.
- **Classification:** new (R-001 covers real Safari, not this viewport gap).
- **Mitigation.** Set `viewport: { width: 375, height: 667 }` for `mobile-webkit` (frozen-config amendment), or record a waiver in D-013. Cost: 15 minutes.

### P1-18 WebGL contexts pile up when the page re-mounts the 3D view
- **Lens:** scale and performance.
- **Severity:** Low. **Likelihood:** plausible. Clearing a field to retype it makes the page invalid and then valid again, so the 3D view is disposed and re-mounted (D-007).
- **Description.** D-007's `dispose()` list does not include `renderer.forceContextLoss()`. Each re-mount creates a new canvas and context. After about 16 such edits Chromium warns 'Too many active WebGL contexts' and drops the oldest. Usually that is a disposed one, but no test covers the case, and the warnings make console noise.
- **Traces to:** D-007, S-005, T-020.
- **Classification:** new.
- **Mitigation.** Call `forceContextLoss()` in `dispose()`, or keep one renderer and hide it rather than disposing on error. Add an e2e step that toggles invalid/valid 20 times and asserts there are no console warnings or errors. Cost: 1 hour.

---

## Review of single-source and inferred claims

| Claim | Evidence class | Verdict |
|---|---|---|
| C-021 (WebGL in headless CI) | single-source | Load-bearing for T-020; covered by R-002, R-006; residual in P1-16. |
| C-009 (8.1 ms geometry) | one sandbox | I measured 1.7–1.8 ms; 17 ms at the largest input. No risk. |
| C-010, C-011, C-022 | spike only | Spikes committed; consistent with my unit run. No new risk. |
| C-016, C-017, C-019, C-020 | one source each | Pins are SHAs (C-017). `ubuntu-24.04` stays GA through mid-2027. No new risk. |
| C-023 (valid PR creation untested) | inferred | Covered by G-PR. |
| R-004 (`--retry-all-errors`) | inferred | Ubuntu 24.04 ships curl 8.x, and the option dates from curl 7.71, so R-004 is very unlikely to fire. |
| Note caveats not carried as claims | — | The torch-orientation requirement for the hole has no claim, decision or test. This is P1-1. |

## Prior-knowledge checklist (applied or justified)

I checked all 91 lessons in the R0 checklist against the plan; the table in `research/PRIOR_KNOWLEDGE.md` is accurate except for these:
- **L-20261009T191400Z** (release resources after success, error and cancel): applied to object URLs and the 3D scene, not to `#print-area` or the print-cancel path. That gap is P1-2.
- **L-20261130T203002Z** (test the first-use flow): first-use printing with Ctrl+P is untested (P1-2).
- **L-20261128T175500Z** (test page glue for each degraded condition): the print and writer-exception conditions are untested (P1-2, P1-11).
- **L-20261101T042000Z** (gate records on the merging branch): `GATE-G-002.md` cannot reach `main` (P1-13).
- **L-20261004T162226Z** (stale file references): checked for README only; HANDOFF.md and `plan/` on `main` refer to removed `research/` paths (P1-13).
- **L-20261107T201004Z** (60-day rule): not relevant now; it becomes relevant to the P1-9 mitigation.
- **L-20261009T150501Z** (spike every e2e assertion in every engine): not done for Firefox or WebKit; justified by C-011 and accepted as R-002 and R-007 (restated, nothing new).
- **L-20261029T002530Z** (maximum workload): I verified the 60-tile cap at the largest valid input (4255 tiles, 18 ms), so R-005 holds.

Every other lesson is applied as its table row says, or reasonably marked not applicable.

---

## Table of findings

| ID | Description | Lens | Severity | Likelihood | Classification | Traces to | Mitigation (cost) |
|---|---|---|---|---|---|---|---|
| P1-1 | Set-in hole cut square to the main pipe is 13.08 mm too narrow plus a 10 mm shift, so the branch will not enter; set-on leaves a lip of about 4 mm | geometry / end use | Critical | expected (set-in) | new | A-012, D-004, D-006, S-004, S-006, C-003 | 'Torch parallel to branch' text on every hole sheet plus frozen test (1 h); radial-safe outline for set-in (½ day) |
| P1-2 | `#print-area` never cleared: Ctrl+P prints stale (or blank) tiles | page glue | Critical | plausible | new | D-008, D-009, D-025, T-012, T-027 | Clear on redraw/error, fill on `beforeprint`; frozen app and e2e tests (2 h) |
| P1-3 | No design data, seating or version on sheets and tiles; mix-ups; no recall after a fix | end use / ops | High | plausible | new | D-006, D-025 | Data line on every sheet and tile; descriptive file names; test (2 h) |
| P1-4 | Offset handedness and lean direction undefined; mirrored template wrong by up to 43.39 mm; 3D handedness untested | geometry / orientation | High | plausible (e≠0, θ<90°) | new | D-005, D-006, D-007, S-004 | Datum, keep/waste, lean arrow, +e side, printed-side-out marks; 3D handedness test (½ day) |
| P1-5 | Angle and offset not defined in labels; '30° off square' entered as 30 | misinterpretation | High | plausible | new | D-008, S-004 | Fixed label text, angle echoed on sheets, test (1 h) |
| P1-6 | D-005 references untested; hole centreline at x = −301.75 mm for large offsets | datum | Medium | plausible | new | D-005, T-009 | Axial reference always on the sheet; `data-role` assertions (2 h) |
| P1-7 | Tiles lack registration marks and a vertical scale bar; real print never tested | end use / CI | Medium | plausible | residual R-003 | D-025, T-014, T-027 | Vertical bar, registration crosses, `page.pdf` scale test (½ day) |
| P1-8 | `pages.yml` deploys `main` without unit or freeze tests; `main` unprotected | operations | Critical | plausible | new | D-011, A-016, A-026 | Run tests in `pages` build or `workflow_run`; branch protection at G-002 (30 min) |
| P1-9 | No monitoring beyond one smoke check; browser drift unnoticed; 60-day schedule rule | operations | Medium | plausible | new | D-022, OPERATIONS.md | Weekly scheduled CI plus a drift job (1 h) |
| P1-10 | Set-on rejects equal-OD tees with a thinner branch wall (3D-only rule), frozen by T-007 | validation | Medium | plausible | new | D-004, D-008, T-007 | Owner decision: drop the pair for set-on, or document the workaround (1–3 h) |
| P1-11 | Writer exceptions unhandled: stale drawing under new inputs | page glue | Critical | remote (trigger partly speculative) | new | D-006, D-008, S-001, S-004 | Build both SVGs before the DOM; error path; clamp `asin`; shared radii; test (1 h) |
| P1-12 | S-INTEGRATE Done-when passes if expected check-runs are missing | integrity | Critical (rubric) | remote | new | S-INTEGRATE, Rule 14 | Assert named check-runs exist (15 min) |
| P1-13 | Gate records never reach `main`; stale `research/` references; unanchored `.gitignore` | integration | Low | expected | new | D-015, S-INTEGRATE | Anchored patterns; records follow-up PR or amend D-015 (30 min) |
| P1-14 | Store index script and actionlint wheel run unread or unhashed with push credentials | untrusted content | Low | remote | new | S-KNOW, S-REVIEW, Rule 16 | Diff the script against the recorded commit; `--require-hashes` (30 min) |
| P1-15 | Node 22 end of life (30 April 2027); dev-dependency audit red with no triage; no Dependabot | dependency drift | Medium | expected | new | ENVIRONMENT.md, D-011, T-033 | Dependabot; split audit; maintenance note (1 h) |
| P1-16 | WebGL missing in CI halts the release; the fix needs a frozen-config amendment with no pre-decided text | CI coverage | High | remote | restated R-006 | D-016, C-021, T-020 | Pre-write the amendment and spike it in CI (1 h) |
| P1-17 | 375 px not tested on WebKit (393 px used) | CI coverage | Low | plausible | new | A-020, D-013 | 375 px viewport or waiver (15 min) |
| P1-18 | WebGL contexts pile up on invalid/valid toggles | performance | Low | plausible | new | D-007, S-005 | `forceContextLoss()`; toggle test (1 h) |
