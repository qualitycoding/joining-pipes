# Pre-mortem, round 2: joining-pipes (generation branch `gen-20261204T153623Z-pipe-intersection-pages-app`, HEAD `4619dad`)

Reviewer: fresh context, read-only. I did not write the plan or the round-1 review. I read `HANDOFF.md`, `plan/*.md` (in particular D-025 to D-027, S-003, S-004 and S-INTEGRATE), `plan/templates/*.yml`, every test file, `scripts/*`, `research/claims.json`, `research/PRIOR_KNOWLEDGE.md`, `premortem/round-1.md` and `premortem/RISK_REGISTER.md` (R-001 to R-023). I also read the research note (`docs/research/Pipe_Intersection_Geometry_Equations.pdf`, text extracted with `pdftotext`).

## Local checks
All checks ran in copies under `/tmp`. My scripts are in `/tmp/pm2checks`.

1. **Frozen suite against the prototype.** In `/tmp/pm2run` I ran `npm ci`, copied `research/spikes/s09_prototype/src/*.js` over the stubs, and ran `npx vitest run`. Result: **123 of 123 pass**. Per file: geometry 34, perf 2, validate 59, patterns 13, tiles 5, app 9, app-errors 1. These counts match the Done-when clauses of S-001 to S-004.
2. **Rendered text against sheet width.** `measure.mjs` opens the prototype's sheets and tiles in system Chrome through Playwright and measures each `text[data-role]` with `getComputedTextLength`. The results are under P2-1.
3. **Mutation checks of orientation** (copies `/tmp/pm2mir*`):
   - Template mirrored in `computeAll` (x → 2πr_o − x): 5 tests fail.
   - Template mirrored inside `templateSvg`: 3 tests fail.
   - Hole sheet mirrored inside `holeSvg` (x = sRight − s, centreline moved to match): **123 of 123 pass**.
   - Hole sheet drawn upside down (y = Z − zMin): **123 of 123 pass**.
   - Mirroring the hole in `computeAll` (s → −s) is caught by 2 tests.
4. **Geometry checks done by hand** (details under "What holds" below):
   - the handedness claim in D-026;
   - the orientation texts;
   - the torch tilt formula.

## What holds (checked, so the findings are not overstated)
- **Handedness (D-026).** u = (cosθ, 0, −sinθ), v = (0, 1, 0), w = (sinθ, 0, cosθ), so u × v = (0·0 − (−sinθ)·1, (−sinθ)·0 − cosθ·0, cosθ·1 − 0) = (sinθ, 0, cosθ) = w. The basis is right-handed.
  - A point on the branch has outward normal n = cosφ·u + sinφ·v. The direction of increasing φ is t = −sinφ·u + cosφ·v, and n × t = w.
  - Take a viewer outside, looking along −n with w up. Their right-hand direction is (−n) × w. At φ = 0 this is −(u × w) = v, which equals t.
  - So φ increases to the right when viewed from outside with the free end up, as D-026 says. With x = r_o·φ and the datum (L_ref, the free-end side) at the top, "printed side out, top edge towards the free end" is correct.
- **Toe and saddle.** The toe (φ = 0) lies along +u, which has a −Z component. The angle between w and −Z is 180° − θ, so the toe is on the obtuse side. φ = 90° is at Y = e + r, the +Y side, which is the offset side when e > 0.
- **Hole sheet.** Take a viewer at α = 0 looking along −X with +Z up. Their right-hand direction is (−X) × Z = +Y, and s grows towards +Y. The branch's free end goes towards +Z. So "top edge towards the way the branch leans, right-hand side = offset side" is correct for e ≥ 0 when the sheet follows D-005.
- **Torch tilt.** n_m = (cosα, sinα, 0) and w·n_m = sinθ·cosα, so γ(α) = arccos(sinθ·cosα) is correct. It reproduces the note's 45.00° at α = 0 and 52.24° at α = 30°. A cut parallel to w produces the cylinder of radius r_hole about the branch axis. That is the right hole for both seatings: r_i for set-on, r_o for set-in.
- **Dry run of the changed steps.** An implementer who follows D-025 to D-027 literally passes T-014 to T-017. T-028 is a containment check on two labels and the torch text, which D-026 fixes word for word. I found no new test that contradicts an older decision. Two places are inconsistent: the D-005 footer band (P2-1) and A-012 (P2-11).

---

## Incident reports

### P2-1 The cutting and orientation instructions are printed off the edge of the sheet; the tests read `textContent`, so they pass
- **Lens:** technical correctness (end use); integrity (a check that cannot fail); past lessons.
- **Severity: Critical.** The R-008 mitigation (a Critical risk) is invisible on the printed paper, while T-015 and T-028 report success.
- **Likelihood: expected.** D-026 gives each instruction as one `<text>` element. SVG text does not wrap.
  - The torch line is about 137 characters. At any legible size it needs 137 mm (2.5 mm font) to 179 mm (3.5 mm font) after the 20 mm margin.
  - A hole sheet is only `2R·asin(r_hole/R) + 40` mm wide: 126.7 mm for the default joint, 86 mm for a 50 mm branch on a 100 mm main.
- **Description.** These sizes come from the prototype rendered in Chrome (`measure.mjs`). "Right" is where the text ends; "limit" is the right-hand edge of the viewBox.

  | Sheet | design: right / limit | orientation: right / limit | torch: right / limit |
  |---|---|---|---|
  | Default hole sheet | 146 / 127 | 175 / 127 | **199 / 127** |
  | Default hole tile (pageW = 180) | — | — | 199 / 180 |
  | Template, branch below about 54 mm OD | — | 210 / 197 | — |

  - **Default hole sheet.** All three lines are clipped. The tilt angles, the most specific part of the instruction, are cut off: the sheet reads "Cut with the torch parallel to the branch axis, not square to the pi…".
  - **Hole tile.** The torch line appears only inside the copied sheet body and loses its last 19 mm, which hold the angles.
  - **Small-branch templates.** The orientation line is clipped. "The 90° saddle goes on the offset side" disappears, and that is the sentence that prevents the mirror (R-011).
  - **Vertical space.** D-005 also fixes a 30 mm footer band with the scale bar at `y = H − 30 + 10`. That was before D-026 added three lines (design, orientation, torch). The template now needs 4 lines and the hole sheet 5 lines under or around the bar, in 20 mm below it. Followed literally, the last line falls on or past the sheet's bottom edge.
  - **The prototype.** It sidesteps the vertical problem by ignoring the D-005 bar position: its bar is at `H − 40`. No test notices either way.
- **Root cause.** D-026 specifies the *text content* but not the layout: no font size, no wrapping, no minimum sheet width, no footer height. The tests check only `textContent` (T-015) or `toContainText` (T-028), and both are blind to clipping. Lesson L-20261107T135500Z (rendered-text sanity) was applied as a check for "no `[object`", not as "the text is visible".
- **Traces to:** D-005 (sheet sizes, band), D-006, D-025 (tile footer), D-026, T-014, T-015, T-028, R-008, R-010, R-011.
- **Failure path.**
  1. S-003 implements D-026 with one `<text>` per instruction, as specified.
  2. T-015 passes because the strings are in the DOM.
  3. T-028 passes because Playwright's `toContainText` reads `textContent`, not what is visible.
  4. S-REVIEW and S-ADVERSARIAL have no step that looks at a printed or rendered sheet.
  5. A fabricator prints `main-hole.svg` or the tiles and sees a truncated torch sentence with no angles. They cut square, as before round 1. The set-in branch does not enter (13.08 mm too narrow, plus a 10 mm shift).
- **Classification:** residual of R-008, R-010 and R-011. The mitigation exists in the DOM but not on the paper.
- **Mitigation** (half a day plus an amendment; adds tests and does not weaken any):
  - **Decision.** Add a decision `D-028 Sheet text layout`:
    - font size 3 mm (2.5 mm on tile footers);
    - every instruction broken into `<tspan>` lines of at most `floor((W − 40)/1.6)` characters, estimated at 0.53 em per character;
    - the footer band height computed from the number of lines (`H = … + 40 + 10 + 4.5·lines`) instead of a fixed 30 mm;
    - a minimum sheet width of 190 mm, so short sheets do not squeeze the text.
  - **New Chromium e2e test (T-029).** In the downloaded `main-hole.svg` and `branch-template.svg`, and on every `#print-area .sheet`, every `text` element's `getBBox()` lies inside its nearest viewport. Run it for the default joint and for a 50 × 3 on 100 × 3 joint.
  - **New unit test.** No `text[data-role]` has more than N characters per `tspan` for the sheet width.

### P2-2 Hole tiles, the main print route, need not carry the torch instruction, and the help text never states it, although R-008 says both do
- **Lens:** integrity (the register claims a mitigation the plan does not require); implementer misinterpretation.
- **Severity: Critical.** The R-008 failure path reopens.
- **Likelihood: plausible.** It depends on how the implementer reads "the same drawing body as the full sheet" in D-025.
- **Description.**
  - Round 1 (P1-1 mitigation a) asked for the torch text "on every hole sheet, every hole tile and in the help". R-008 records the mitigation as "on every hole sheet and in the help text".
  - What the plan actually requires is narrower:
    - D-026 puts the torch text on the full hole sheet only;
    - tiles carry "the design line and the sheet's orientation text in the footer";
    - the S-004 action 1 list for the help text has no torch item;
    - S-006 (README) has none either.
  - The help text tells users to print on A4 tiles (C-024: the full SVG would be shrunk). So the tiles are what reaches the workshop.
  - If "drawing body" is read as the curves and reference lines, which is the natural reading, the hole tiles carry no cutting instruction at all. If the body includes the full-sheet footer, as in the prototype, the text appears only on the bottom row of tiles and is clipped (P2-1).
- **Root cause.** The hardening carried the text into the full-sheet decision but not into the tile footer or the help text. T-014 asserts `design` and `orientation` on tiles, not `torch`.
- **Traces to:** D-025, D-026, S-004 action 1, S-006, T-014, T-028, R-008, premortem/round-1.md P1-1.
- **Failure path.**
  1. S-003 builds tile footers exactly as D-026 lists: design and orientation. T-014 passes.
  2. S-004's help text follows its list. T-028 checks only `#hole svg`.
  3. The user presses "Print on A4 pages", gets hole tiles without the torch line, and cuts square.
- **Classification:** residual of R-008. The register's mitigation text overstates what the plan enforces.
- **Mitigation** (1 hour plus an amendment):
  - D-026: hole tiles carry `text[data-role="torch"]` in the footer. The tile footer grows from 35 mm to 40 mm, or the text wraps per P2-1.
  - Extend T-014 for `kind === 'hole'`: `:scope > text[data-role="torch"]` contains "parallel to the branch axis".
  - Add "Cut the main-pipe hole with the torch parallel to the branch axis, not square to the pipe" to the S-004 help list and to README. Extend T-028 to read it from the help paragraph.
  - Correct R-008's wording to what is enforced.

### P2-3 The sheets do not say which line to cut on; a fabricator cutting on the outside (solid) line is 8 mm short at the toe
- **Lens:** technical correctness (end use).
- **Severity: High** (wrong parts; the joint stands off at the toe and gaps open elsewhere). **Likelihood: plausible.** Downloaded SVGs and printed tiles travel without the web page.
- **Description.**
  - The template carries three curves: OD (thin, solid), ID (thin, dashed) and the radial-cut envelope (thick). Only the S-004 help text explains them. D-026 adds no legend and no "keep" or "waste" mark. Round 1 (P1-4) proposed "keep this side" and "Waste" labels, and they were dropped.
  - The natural reading of a wrap-around template wrapped on the outside is "cut on the outside line". In the default worked example, L_ID − L_OD = 99.42 − 91.42 = **8.00 mm** at the toe. Cut square along the OD line, the bore hits the main pipe first and holds the branch 8 mm off at the toe. In the mid-wall zone (φ ≈ 120°) even the ID line is wrong by 0.02 mm (152.75 against 152.73).
- **Root cause.** The meaning of the line styles lives only on the web page.
- **Traces to:** D-005, D-006, D-026, A-007, T-009, T-014, R-011, round-1 P1-4.
- **Failure path.**
  1. S-003 implements D-006 (stroke widths and dash) and D-026. T-009 checks the stroke widths, not the meaning.
  2. The fabricator receives tiles or `branch-template.svg`, wraps it, and cuts on the solid outside line.
- **Classification:** new. It comes from the part of the round-1 P1-4 mitigation that R-011 did not adopt.
- **Mitigation** (1 hour plus an amendment):
  - Add `<text data-role="legend">` to every template sheet and tile footer: "Cut on the thick line with the torch square to the branch wall. Thin solid = outside wall, dashed = bore. Keep the side towards the top edge."
  - Add a short "waste" label below the thick line at φ = 180°.
  - Add frozen T-015 and T-014 assertions for both.

### P2-4 "Offset side" is never defined; with a negative offset the sheet text points the user to the mirror-image template
- **Lens:** technical correctness (orientation and sign convention); implementer and user misinterpretation.
- **Severity: High.** The parts are wrong. For the worked example (e = ±25) the mirror error is up to 43.39 mm at the saddles (round 1).
- **Likelihood: plausible.** It needs a negative offset: typed by a user who thinks "left = negative", or arriving through a shared URL.
- **Description.**
  - The offset label reads "positive towards the offset side". The template says "The 90° saddle goes on the offset side" and the tick reads "saddle 90° (offset side)". The definition is circular: nothing on the page or the sheets says which physical side the offset side is.
  - For e > 0, a user's natural reading ("the side I moved the branch to") is right. For e < 0, the branch moves *away from* the offset side (φ = 90° is at +Y and the branch centre at Y = e < 0).
  - Suppose such a user follows "90° saddle on the offset side", reading offset side as the side they moved the branch to. The toe/obtuse and printed-side-out instructions then conflict with that placement. The only way to satisfy the saddle sentence is to wrap printed side in, and that produces the mirror template (L₋ₑ(−φ) = Lₑ(φ)).
  - T-015 freezes this ambiguity for exactly a negative case (e = −12.25 must show "saddle 90° (offset side)").
- **Root cause.** R-012 fixed the label wording but did not define the reference side. D-026 texts are fixed strings that ignore the sign of e.
- **Traces to:** D-008, D-026, T-015, T-028, R-011, R-012.
- **Failure path.**
  1. S-003 and S-004 implement the fixed strings, and T-015 and T-028 pass.
  2. A user enters e = −25 for a branch moved 25 mm "to the left".
  3. They read "The 90° saddle goes on the offset side", place φ = 90° on the left, and resolve the conflict by flipping the sheet.
  4. They cut the mirror template.
- **Classification:** residual of R-011 and R-012.
- **Mitigation** (1–2 hours plus a new frozen assertion; additive, so T-015 stays valid):
  - Keep the frozen strings and append a sign-aware clause on both sheets and the tick: for e < 0, "(the offset is negative: the branch centreline is moved *away* from the offset side)".
  - Define the offset side in the help text and README: "the side the branch centreline is moved towards when the offset is positive; on the hole sheet it is the right-hand side".
  - Add a T-015 case with e = −25 asserting the clause, and one with e = 25 asserting its absence.
  - Simpler alternative: reject negative offsets (validation message "enter the offset as a positive distance; the side it moves to is the offset side"). This needs a T-007 amendment, because T-007 accepts signed offsets.

### P2-5 The hole sheet can be drawn mirrored or upside down and every frozen test still passes
- **Lens:** integrity (tests that cannot fail for this defect); technical correctness.
- **Severity: Critical** (silently wrong hole: for e ≠ 0 it is cut on the wrong side of the top line, for θ < 90° with the wrong curvature).
- **Likelihood:** remote at S-003, because D-005 gives the mapping explicitly. Plausible over six months of maintenance edits to `patterns.js`.
- **Description.**
  - I applied two mutations to the prototype's `holeSvg`:
    - x = sRight − s (with the centreline moved to match);
    - y = Z − zMin instead of zMax − Z.
  - Each still passes all 123 tests, because T-009 checks only the hole's extents and T-015 checks only that the text is present and the centreline is inside the sheet.
  - The equivalent mirrors on the template are caught: by T-009's first-point check, and in `computeAll` by T-002, T-005, T-006 and T-010.
  - D-026 now prints "right-hand side = offset side" and "top edge towards the way the branch leans" on a drawing whose handedness no test fixes.
- **Root cause.** R-011's mitigation tests the words, not the drawing they describe.
- **Traces to:** D-005, D-026, T-009, T-015, R-011.
- **Failure path.**
  1. S-003, or a later refactor such as "flip y so the lean arrow points up", writes the hole mapping with one sign wrong.
  2. All CI jobs, including `pages.yml` `build`, are green.
  3. The fabricator lays the sheet as instructed and cuts the hole for −e, or upside down.
- **Classification:** residual of R-011.
- **Mitigation** (30 minutes plus an amendment; adds assertions). Add to T-015:
  - for e = 25, θ = 45°: the hole path's mean x is greater than the centreline's x;
  - the point drawn for φ = 0 (s ≈ R·asin(e/R)) has y greater than the point for φ = 180°, since Z(0) < Z(180°) and larger Z is drawn higher;
  - the `work-plane` line's y equals `zMax + 20`.

### P2-6 The torch angles are given as magnitudes for "the centreline" and "the sides"; for offset holes they are wrong at the cut, and steep angles are not flagged
- **Lens:** technical correctness (end use).
- **Severity: Medium** (the primary instruction "parallel to the branch axis" is right; the numbers mislead anyone who sets a bevel gauge from them).
- **Likelihood: plausible** for offset and tangential joints, the case the offset input exists for.
- **Description.**
  - **The centreline value can lie outside the hole.** γ0 is always γ(0), labelled "on the centreline", even when the hole does not reach the centreline. Example: main 1000 × 10, branch 200 × 10, e = 390, set-on, θ = 45° (valid).
    - The sheet says "45.0° on the centreline to 78.6° at the sides".
    - The hole spans α = 36.9° to 73.7°, so the true tilt at the cut runs from **55.6°** to 78.6°.
    - T-015 freezes γ(0) for a hole that does not cross the centreline ("offset beyond the bore", e = 48).
  - **Only one side is given.** For e ≠ 0 the two sides differ; for the default joint with e = 25 they are 45.8° and 58.3°.
  - **No direction is given.** The text names the tilt magnitude but not which way to lean the torch: it should lean towards the branch lean (+Z) and towards the offset side.
  - **No feasibility limit.** Values approaching 80–90° are not flagged. Hand plasma and oxy-fuel torches rarely cut cleanly past about 45–60° from square, and nothing suggests the alternative (cut undersize square, then grind to the line).
- **Root cause.** The γ formula was taken from the note's centred example without adapting it to offset holes.
- **Traces to:** D-026, T-015, A-012.
- **Failure path.** S-003 implements D-026 and T-015 passes. A fabricator cutting a tangential inlet sets 45° on the near side, where 55.6° is needed. The hole bore is shifted, and the branch bore steps against it.
- **Classification:** new.
- **Mitigation** (1 hour plus an amendment; additive to T-015):
  - Replace "on the centreline" by the values at the hole's two side edges and at its α nearest 0: "tilt from square {γ(α_near)}° nearest the top line, {γ(α_left)}° left side, {γ(α_right)}° right side; lean the torch towards the top edge".
  - Keep γ(0) in the string only while T-015 requires it, then amend.
  - Add "above 60°: cut square inside the line and grind to it".

### P2-7 `VERSION` is a hand-kept constant; fixes deployed after release carry the same version as the faulty sheets
- **Lens:** operations; integrity (traceability).
- **Severity: Medium.** A recall is impossible, but there is a workaround: compare the files.
- **Likelihood: expected** over six months. The 0.1.0 constant has no tie to the code, and `pages.yml` deploys every push to `main`.
- **Description.** D-026 sets `VERSION` to the `package.json` version, and T-015 checks only that the two are equal. Nothing makes a geometry or pattern change bump the version. After a fix to `geometry.js` merged on `main`, old and new templates both read "joining-pipes 0.1.0", so the owner cannot tell which printed parts are affected. That is exactly what R-010 was meant to allow.
- **Traces to:** D-026, T-015, R-010, D-011.
- **Failure path.**
  1. Owner fixes a bug on `main`.
  2. `pages.yml` runs the freeze check, the unit tests and the build, then deploys.
  3. The version is unchanged; T-015 still passes.
- **Classification:** residual of R-010.
- **Mitigation** (30 minutes, no amendment, since T-015 uses `toContain`):
  - Inject the short commit into the design line at build time through Vite `define`, from `GITHUB_SHA` (`dev` locally): `joining-pipes 0.1.0 (abc1234)`.
  - Make the `smoke` job check that the deployed HTML or JavaScript contains `${GITHUB_SHA::7}`.

### P2-8 S-INTEGRATE's by-name check cannot tell the `pages` `build` job from the `ci` `build` job
- **Lens:** integrity (verification that passes without running); integration.
- **Severity: Critical** (the release dry run is reported as passed without having run).
- **Likelihood: remote.** It needs `pages.yml` not to run on the pull request, or its run to be hidden.
- **Description.**
  - Both workflows name their job `build`, so the check-runs API returns several check-runs called `build`.
  - The hardened Done-when requires each named check-run "with at least one `success` and none `failure`". The two `ci` `build` check-runs (push and pull_request) satisfy "`pages` `build`" by name even if `pages.yml` never ran.
  - The commit check-runs endpoint also defaults to `filter=latest`. I could not confirm whether that de-duplicates by name across check suites. If it does, the response is ambiguous even when all three runs exist.
- **Root cause.** The mitigation for R-018 checks names, and the names collide.
- **Traces to:** S-INTEGRATE actions 5 and 6, D-011, `plan/templates/ci.yml`, `plan/templates/pages.yml`, R-018, Rule 14.
- **Failure path.**
  1. `pages.yml` fails to start on the pull request. For example, an edit during S-REVIEW fixes a finding in `ci.yml`, and a copy-paste breaks `pages.yml` into a `startup_failure` that creates no job check-runs.
  2. The Done-when sees `build` with `success` (from `ci`) and no `failure`, and passes.
  3. The first real run of the release workflow is on `main` after the merge.
- **Classification:** residual of R-018.
- **Mitigation** (15 minutes; the templates are not frozen):
  - Rename the `pages.yml` job to `pages-build`, and update D-011, S-INTEGRATE and OPERATIONS.
  - Alternatively, add to the Done-when: `gh api "repos/…/actions/runs?head_sha=<sha>&event=pull_request" --jq '[.workflow_runs[]|select(.name=="pages")|.conclusion]'` must be exactly `["success"]`.
  - Query check-runs with `filter=all`.

### P2-9 Rolling back the first release by reverting the merge removes `pages.yml`, so nothing redeploys and the faulty site stays live
- **Lens:** operations; integration.
- **Severity: High.** The rollback silently does nothing, and the faulty templates stay online. Taking the site down in the settings is a documented workaround, but the owner has no reason to use it.
- **Likelihood: remote.** It needs a rollback of the first release, or of any change that added or renamed the workflow.
- **Description.**
  - `main` today holds only `docs/research/Pipe_Intersection_Geometry_Equations.pdf` (commit `d4cc465`).
  - OPERATIONS says "Merging that pull request redeploys the previous site through `pages.yml`". But `git revert -m 1 <merge>` of the first release deletes `.github/workflows/pages.yml` together with the app. GitHub runs workflows from the pushed commit, so the revert's push to `main` starts no `pages` run.
  - GitHub Pages keeps serving the last successful deployment, which is the faulty one.
  - S-RELEASE's "rollback" branch has no verification step, and `smoke` checks only the `<title>`.
- **Root cause.** The rollback procedure assumes a previous site exists and that the workflow survives the revert.
- **Traces to:** OPERATIONS.md (Rollback), S-RELEASE action 3, D-020, GATES G-002 round 2.
- **Failure path.**
  1. The post-merge `pages` run succeeds; the owner, or S-ADVERSARIAL in a later round, finds a geometry fault and answers `rollback`.
  2. The implementer runs the documented commands; the owner merges the revert pull request.
  3. No workflow runs, and the site still serves the faulty templates.
- **Classification:** new.
- **Mitigation** (30 minutes, documentation and gate wording):
  - For the first release, rollback is "Settings → Pages → Unpublish site, or Source: None". The implementer then verifies the release through the Actions API, and the owner verifies the URL answers 404.
  - For later releases, revert only the application paths and keep `.github/workflows/`.
  - Add a post-rollback check that the deployed build id (P2-7) is the expected one.

### P2-10 The print button builds the tiles, then `print()` fires `beforeprint`, which builds them again; appending prints every tile twice
- **Lens:** implementer misinterpretation; technical correctness (page glue).
- **Severity: Medium** (wasted paper and duplicated sheet numbers that confuse assembly; no wrong geometry). **Likelihood: plausible.**
- **Description.**
  - D-025 says the button "fills" `#print-area`. D-027 says `buildPrintArea()` is called by the button before `win.print()` *and* by `beforeprint`. Neither says that `buildPrintArea` replaces the existing content. Only a redraw empties it.
  - An implementation that appends passes T-016, because each `beforeprint` there follows an emptying redraw. It also passes T-027, which replaces `window.print`, so `beforeprint` never fires.
- **Traces to:** D-025, D-027, T-016, T-027.
- **Failure path.**
  1. S-004 implements `buildPrintArea` with `append`.
  2. In a real browser the button builds tiles, `print()` fires `beforeprint`, and the tiles are appended a second time.
  3. Pressing Ctrl+P twice without editing does the same.
- **Classification:** new.
- **Mitigation** (15 minutes plus an amendment):
  - D-027: "`buildPrintArea()` replaces the whole content of `#print-area`".
  - Add to T-016: dispatch `beforeprint` twice and assert the sheet count equals `tilePages(...).length` for both kinds.

### P2-11 A-012 still says the torch angle γ_h is out of scope as an output, and D-021 forbids building anything in A-012
- **Lens:** implementer misinterpretation (documentation).
- **Severity: Low** (the frozen T-015 and D-026 are explicit, so the implementer follows them). **Likelihood: plausible** that S-REVIEW or S-ADVERSARIAL raises it as a scope breach and wastes a round.
- **Traces to:** A-012, D-021, D-026, T-015.
- **Classification:** new.
- **Mitigation** (5 minutes): amend A-012 to "bevel angles β_N and β_M as outputs; γ_h is shown only as a cutting instruction (D-026)".

### P2-12 The orientation and torch texts rest on no research claim
- **Lens:** invalid or unrecorded research assumptions; research integrity.
- **Severity: Low.** I verified both derivations; they are correct.
- **Likelihood: remote** that this causes harm now. It is plausible that a later amendment changes the texts without re-deriving them.
- **Description.** `research/claims.json` has 24 claims and none covers the handedness (φ to the right seen from outside), the hole-sheet right-hand side, or γ(α). D-026 cites "the research note" and the round-1 reviewer's reasoning. No spike checks them numerically, and no claim records their evidence class.
- **Traces to:** D-026, research/claims.json, TRACEABILITY.
- **Classification:** new.
- **Mitigation** (30 minutes):
  - Add C-025 (handedness and sheet orientation) and C-026 (γ formula and its reproduction of 45.00° and 52.24°), evidence class numerically supported.
  - Add a small spike that computes n × t = w and the viewer-right vectors.
  - Trace T-015 to both claims.

---

## Lens coverage
- **Technical correctness:** P2-1, P2-3, P2-4, P2-5, P2-6. The geometry, the seating radii, the handedness and γ are correct (see "What holds").
- **Dependency drift:** nothing new beyond R-021 (Node 22 end of life) and P2-7. All pins are SHAs or lockfile entries, and `pages.yml` has no `audit` step, so an advisory cannot block a geometry fix from deploying.
- **Invalid research assumptions:** P2-6 (the note's centred example generalised to offset holes), P2-12.
- **Implementer misinterpretation and dry run:** P2-1 (the D-005 band against D-026), P2-2 ("drawing body"), P2-10, P2-11. T-014 to T-017 and T-028 pass with a literal implementation (prototype: 123 of 123).
- **Integrity and verification that can pass without running:** P2-1 (`textContent`), P2-5 (orientation mutations survive), P2-8 (name collision).
- **Past lessons:** L-20261107T135500Z (rendered text) is applied too narrowly (P2-1). L-20261009T191400Z (release paths) is applied, but the double-build path is untested (P2-10).
- **Untrusted content:** no new finding. Knowledge items contain only source URLs; no embedded instructions.
- **Integration:** P2-8, P2-9.
- **Security:** no new finding. The design line is built only from validated numbers and the two allowed seating strings; `innerHTML` is used only for SVG strings from `patterns.js`.
- **Operations:** P2-7, P2-9.
- **CI platform coverage:** no new finding beyond R-001 and R-022. The P2-1 test should run in Chromium, where `getBBox` agrees with print; Firefox and WebKit could be added informationally.

## Findings table

| ID | Description | Lens | Severity | Likelihood | Classification | Traces to | Mitigation (cost) |
|---|---|---|---|---|---|---|---|
| P2-1 | Torch, orientation and design texts are one-line `<text>` wider than the sheet. They are clipped on the default hole sheet (torch ends at 199 mm on a 127 mm sheet), on hole tiles and on small-branch templates. The D-005 30 mm band cannot hold the D-026 lines. Tests read `textContent`. | correctness / integrity | Critical | expected | residual R-008, R-010, R-011 | D-005, D-025, D-026, T-015, T-028 | D-028 layout (font, `tspan` wrapping, band from line count, minimum width); Chromium e2e `getBBox`-inside-viewport test (½ day plus amendment) |
| P2-2 | Hole tiles need not carry the torch text; help text and README never state it; R-008 claims they do | integrity / misinterpretation | Critical | plausible | residual R-008 | D-025, D-026, S-004, S-006, T-014 | Torch text in the hole-tile footer plus T-014 assertion; help and README sentence plus T-028; correct R-008 (1 h plus amendment) |
| P2-3 | No legend or keep/waste marking on template sheets or tiles; cutting on the OD line is 8.00 mm short at the toe (default joint) | correctness (end use) | High | plausible | new | D-006, D-026, A-007, T-009 | Legend and "waste" texts on sheets and tiles plus frozen assertions (1 h plus amendment) |
| P2-4 | "Offset side" is undefined; with e < 0 "90° saddle on the offset side" leads to the mirror template (up to 43.39 mm wrong) | correctness / misinterpretation | High | plausible (e < 0) | residual R-011, R-012 | D-008, D-026, T-015, T-028 | Sign-aware clause appended to the fixed texts; definition in help and README; T-015 cases e = ±25 (1–2 h) |
| P2-5 | Hole sheet mirrored (x = sRight − s) or upside down (y = Z − zMin) passes 123 of 123 | integrity / correctness | Critical | remote at S-003; plausible in maintenance | residual R-011 | D-005, D-026, T-009, T-015 | T-015 assertions: hole right of centreline for e > 0, φ = 0 drawn lower than φ = 180°, work-plane y (30 min plus amendment) |
| P2-6 | Torch angles: γ(0) "on the centreline" even when the hole misses it (45.0° stated, 55.6° true, e = 390 example); one side only; no direction; no feasibility limit | correctness (end use) | Medium | plausible | new | D-026, T-015 | Per-edge angles, lean direction, "above 60°: cut square undersize and grind" (1 h, additive) |
| P2-7 | `VERSION` constant not tied to the build; post-release fixes print the same version | operations / traceability | Medium | expected | residual R-010 | D-026, T-015, D-011 | Commit SHA in the design line through Vite `define`; smoke checks it (30 min) |
| P2-8 | `ci` and `pages` both have a job named `build`; the by-name S-INTEGRATE check passes without the pages dry run | integrity / integration | Critical | remote | residual R-018 | S-INTEGRATE, ci.yml, pages.yml | Rename to `pages-build`, or check the `pages` workflow run by name; `filter=all` (15 min) |
| P2-9 | Reverting the first release deletes `pages.yml`; no redeploy; faulty site stays live; rollback unverified | operations / integration | High | remote | new | OPERATIONS.md, S-RELEASE, D-020 | First-release rollback = unpublish plus 404 check; later reverts keep workflows; verify the deployed build id (30 min) |
| P2-10 | Button builds tiles, then `print()` fires `beforeprint`, which builds again; append gives duplicate tiles; T-027 mocks `print` | misinterpretation / page glue | Medium | plausible | new | D-025, D-027, T-016, T-027 | "replaces content" in D-027; T-016 double-`beforeprint` count (15 min plus amendment) |
| P2-11 | A-012 still puts γ_h out of scope and D-021 forbids building it, against D-026 and T-015 | documentation | Low | plausible | new | A-012, D-021, D-026 | Amend A-012 (5 min) |
| P2-12 | No claim records the D-026 handedness and γ derivations (checked here: correct) | research integrity | Low | remote | new | D-026, claims.json | C-025 and C-026 plus a small spike; trace T-015 (30 min) |
