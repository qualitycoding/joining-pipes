# Cold read 1: findings (branch gen-20261204T153623Z-pipe-intersection-pages-app @ c254ee6)

Read: HANDOFF.md, plan/*.md, plan/templates/*.yml, tests/ (all 7 frozen test files), scripts/, src/ stubs, index.html, package.json, vite/vitest/playwright configs, .checkpoints/, research/claims.json and the relevant spike outputs. `sha256sum -c tests/FROZEN_MANIFEST.sha256` prints OK for all 10 files. The per-file test counts agree with the plan: 33 + 2 + 56 + 8 + 5 + 8 = 112. `premortem/` does not exist.

## Blocking or forcing a guess

1. **PLAN.md S-000 action 5 (line 25): the red-run check cannot fail.** `npx vitest run 2>&1 | grep '→' | grep -vc 'not implemented'` depends on lines containing `→`. Vitest 5.1.2 prints none: `research/spikes/s08_red_unit.out` has 0 lines with `→`. Its errors appear as `Error: not implemented: <name>` under `FAIL` headings. The pipeline therefore always prints `0`, which breaks Global Rule 14 ("a check that cannot fail"). **Fix:** use `npx vitest run 2>&1 | grep -E '^[A-Za-z]*Error' | grep -vc 'not implemented'` (must print 0). Also require the summary line `Tests  112 failed (112)`.

2. **DECISIONS.md D-005 "Header hole" contradicts itself and D-006.** D-005 gives `x = s_h`, but also says "the top centreline `s_h = 0` is the vertical line at the drawing's horizontal centre". D-005 also adds +20 to y (`y = Z_max + 20 − Z_h`), and D-006 then adds another 20 mm margin, giving 40 mm. D-006 also says "a sheet point (x, y) from `computeAll` is written at (x + 20, y + 20)", but `computeAll` returns the hole in raw (s, z) (interface comment; T-002 relies on this), not in sheet coordinates. If an implementer follows `x = s_h` literally, x is negative for every `s < −20` (sMin ≈ −43 mm by default), so the hole is clipped by `viewBox="0 0 W H"`. T-009 checks only the hole's extents, so this still **passes the frozen tests while producing a wrong cutting sheet**. The planning prototype (`research/spikes/s09_prototype/src/patterns.js` line 20) used `x = s − sMin`, `y = zMax − z`, which is a third mapping. **Fix:** state one mapping, for example x = s − sMin + 20 (or s + max(|sMin|, sMax) + 20 if s = 0 must be centred), y = zMax − z + 20, W, and H. Remove the duplicate +20 and limit the D-006 margin sentence to the template.

3. **app.test.js `buildDom()` (lines 10–49) creates no `#print-tiles` and no `#print-area`.** It also creates no 3D-related or help elements beyond `#view3d`. If an implementer follows D-009 and D-025 literally (`doc.getElementById('print-tiles').addEventListener(...)`), `startApp` throws TypeError and all 8 app tests fail. No part of DECISIONS says `startApp` must tolerate missing optional elements. The prototype used `$('print-tiles')?.` (s09 app.js line 74). **Fix:** add to D-009: "`startApp` must work when `#print-tiles`, `#print-area` or the download buttons are absent (wire only the elements present)."

4. **app.test.js line 143: the test requires `Blob.type === 'image/svg+xml'`.** D-009 names only the file names and the object-URL revocation, not the MIME type. **Fix:** add "Blob type `image/svg+xml`" to D-009.

5. **app.test.js lines 136–138 replace `window.URL.createObjectURL` and spy on `window.HTMLAnchorElement.prototype.click`.** The app passes only if it uses `win.URL`, `win.Blob` and `doc.createElement('a')`. If it uses the bare globals, it may reach Node's own `URL.createObjectURL` under Vitest, and the test fails. DECISIONS never says the module must use the injected `win`/`doc` rather than globals. **Fix:** add to D-009/D-010: "app.js uses only `doc` and `win` (`win.URL`, `win.Blob`, `win.history`, `win.location`, `win.print`, `win.performance`), never globals."

6. **app.test.js lines 66–99 and T-021 need synchronous rendering.** The tests check the SVG immediately after `startApp(...)` returns and immediately after dispatching `input`/`change`. A debounce or `requestAnimationFrame` redraw (a natural performance choice) fails T-012. DECISIONS (D-009, D-010) never says that the first draw happens synchronously inside `startApp`, or that redraw is synchronous in the input handler with no debounce. **Fix:** state both in D-009.

7. **e2e T-020 (app.spec.js lines 182–195) requires zero console errors in every project.** It also accepts `data-state="unavailable"` in Firefox and WebKit (D-016). When three.js's `WebGLRenderer` constructor cannot get a context, it logs `console.error('THREE.WebGLRenderer: …')` before rethrowing. The fallback path D-007 prescribes ("creation of `WebGLRenderer` must throw … it does by default", PLAN S-005) therefore fails T-020 in any engine without WebGL (C-021 is unresolved). **Fix:** in D-007, have the app probe `canvas.getContext('webgl2') || getContext('webgl')` and choose the fallback without constructing `WebGLRenderer`. Alternatively, record that T-020 is expected to fail there and say how the decision rule applies.

8. **PLAN.md S-INTEGRATE action 2 (line 228): `git rm -r --cached --quiet research premortem .checkpoints lessons knowledge` will abort.** `premortem/` does not exist on the branch, so git fails with "pathspec 'premortem' did not match any files" and removes nothing. **Fix:** add `--ignore-unmatch`, or make sure `premortem/` exists before hand-off.

9. **`premortem/RISK_REGISTER.md` is missing.** HANDOFF reading order item 9 names it. S-REVIEW action 4 sends accepted findings to "an `R-###` in `premortem/RISK_REGISTER.md`", S-ADVERSARIAL also uses `R-###`, and D-013, ENVIRONMENT.md and TRACEABILITY.md cite R-001 (Medium). The file does not exist, and R-001 is defined nowhere, so an implementer cannot record an accepted risk anywhere. If the pre-mortem phase will create it later, that is fine; otherwise it must be created. **Fix:** create the register (with R-001) before hand-off, or name a file the implementer may create.

10. **PLAN.md S-INTEGRATE action 4 contradicts DECISIONS.md D-019 on how the PR body is passed.** PLAN uses `-F body=@PR_BODY.md`; D-019 uses `-f body=@-`. With `-f` (raw field) gh does not expand `@`, so D-019's form sends the literal string `@-` (`research/spikes/s15_gh_api.out`: only `-F` reads `@<path>`/`@-`). **Fix:** change D-019 to the PLAN form.

11. **S-ADVERSARIAL action 2 (line 209) contradicts HANDOFF "Immutability Rule".** S-ADVERSARIAL tells the implementer to "unfreeze, add, red-verify against the old code, re-freeze, record a `D-###`" ("Phase 2 machinery"). HANDOFF says the implementer may not modify any file in the manifest; it must halt with `TEST_CHALLENGE.md`, and "the planning agent runs an amendment". The phrase "Phase 2 machinery" is not defined anywhere the implementer can read. A new e2e test would have to go into the frozen `app.spec.js` or a new file. Either way the fixed counts in HANDOFF ("6 files, 112 tests", "10 files"), S-004 and S-000 become wrong. **Fix:** spell out the procedure. State whether a new test file may be added and the manifest extended without a gate, how to red-verify against "the old code", how `D-###` numbers are allocated (D-021 and D-025 already exist out of order), and that the counts are updated.

12. **D-014 and DECISIONS decision rules ("T-011 or T-021 misses its budget … halt at G-002 with the numbers") cannot be reached.** G-002's trigger (GATES.md) is "after S-INTEGRATE is done (pull request open, every check green)". S-CI's Done-when needs the `unit` and `e2e (chromium)` jobs to be `success`, and S-INTEGRATE needs every check green. A budget miss makes those jobs red, so the plan never reaches G-002, and `relax-budget` can never be given. **Fix:** let a budget miss open G-002 early, as an exception to S-CI, S-INTEGRATE and G-002's trigger. Alternatively, define a separate budget gate.

13. **S-006 action 4 (line 147): the README file-name check gives false failures.**
   (a) It runs before push-and-verify's `git add -A`, so the new `README.md`, `THIRD_PARTY_NOTICES.md` and `LICENSE` are untracked, and `git ls-files --error-unmatch` reports any mention of them as missing.
   (b) The regex matches library names such as `three.js` and `Node.js`, which the README will almost certainly contain.
   (c) "Paths that are URLs are excluded by writing them as full URLs" is false. The character class includes `/` and `.`, so `https://github.com/.../README.md` still yields a match.
   (d) `.github/workflows/ci.yml` does not exist until S-CI, so mentioning the workflows fails.
   **Fix:** run `git add -A` first, strip URLs first (`sed -E 's#https?://[^ )]+##g'`), and restrict the match to path-like tokens containing `/`, or allow-list `three.js` and `Node.js`.

14. **DECISIONS.md D-011 says the `unit` job runs "Vitest with coverage".** `plan/templates/ci.yml` runs plain `npx vitest run`, and `@vitest/coverage-v8` (looked up in C-018) is not in `package.json`. S-CI copies the template unchanged; S-REVIEW action 2 then makes every unexplained difference a finding. **Fix:** delete "with coverage" from D-011, or add the package, pin and flag.

15. **S-000 action 2 (line 22): "must print v22.x with x ≥ 22.2" is not a usable condition.** `package.json` engines is `>=22.22.2 <23`, and jsdom needs `^22.22.2`. "Install Node 22.23.5 … from the official tarball" gives no URL and no checksum to verify (Rule 16: pinned, read before running). **Fix:** "must print v22.M.P with M ≥ 22 (and P ≥ 2 when M = 22)". Give the tarball URL and its SHASUMS256 check.

16. **S-KNOW (HANDOFF 3.7.2 step 2; TEMPLATES Appendix C): `python scripts/build_index.py` is not supplied.** Index regeneration depends on it. The branch has only `check_knowledge_schema.py`. If a store lacks the script, or the store has to be created ("create it with the Appendix C layout"), the implementer has no index generator and no index format beyond "tag -> IDs, titles, severity". **Fix:** ship `scripts/build_index.py`, or specify the INDEX.md format precisely.

17. **Push permission to `qualitycoding/Lessons` and `qualitycoding/knowledge` is never checked.** S-000 action 6 checks only `git ls-remote` (read) for the stores. `.checkpoints/state.json` records push as verified only for `joining-pipes`. "Attach them to the session first if the platform requires it" does not say how. **Fix:** add `gh api repos/qualitycoding/Lessons --jq .permissions.push` (and the same for `knowledge`) to S-000. Name the attach mechanism, or say that failure there leads only to the bundle fallback.

18. **S-INTEGRATE actions 2–3: the branch the implementer is on is undefined.** After action 2 the implementer is on `pr-<run_id>`. Action 3 writes `PR_BODY.md` "on `impl-<run_id>` and kept out of `pr-<run_id>`", but no `git switch impl-<run_id>` is given. If the file is written on the PR branch, push-and-verify's `git add -A` puts it into the PR. Action 6 and push-and-verify's `test` line (hard-coded to `refs/heads/impl-<run_id>`) assume the impl branch. **Fix:** insert `git switch impl-<run_id>` before action 3, and say which branch each later action runs on.

19. **S-INTEGRATE "On failure" (line 237): "re-create `pr-<run_id>` from it (repeat action 2)" cannot work as written.** `git switch -c` fails because the branch exists, and the push needs a force-push of `pr-<run_id>`. The plan forbids force-pushing only `main`, so it is unclear whether a force-push of `pr-<run_id>` is allowed. **Fix:** state the allowed command, for example `git switch -C pr-<run_id> impl-<run_id>` … `git push --force-with-lease origin pr-<run_id>`, or "commit the fix on impl, then merge impl into pr and re-run the `git rm --cached`".

20. **S-INTEGRATE action 5: "Expected: the nine `ci` jobs and `pages` `build`" is the wrong count.** `ci.yml` triggers on both `push` and `pull_request`, so the head SHA of `pr-<run_id>` gets two `ci` runs (18 check-runs), plus `pages` `build` and the skipped `deploy`/`smoke`. An implementer counting check-runs will see a mismatch. **Fix:** state the expected set: two `ci` runs × 9 jobs, `pages/build` success, and `deploy`/`smoke` skipped.

21. **HANDOFF "Resuming" (line 34): ".checkpoints/RESUME.md's last commit" does not exist.** RESUME.md has no commit field: it is the planning resume note, and its "Next action" is a planning action. `state.json` is still at `phase: "2"`. The implementer's RESUME.md format is not defined. **Fix:** give the RESUME.md template for implementation, with a `Last commit:` line, or say S-000 overwrites both files.

## Lesser ambiguities (a guess is needed, but tests or later checks catch most wrong guesses)

22. **tiles.test.js line 249: `inner.querySelector('[data-role="tile-frame"]')` must be inside the nested `<svg>`.** Line 250, `:scope > line[data-role="scale-bar"]`, must be a direct child of the tile root. D-025 says only "a thin rectangle … outlines that window" and "the bottom 25 mm hold a `<line …>`". Putting the frame in the outer SVG, or wrapping the footer in `<g>`, fails the test. **Fix:** state both placements in D-025.

23. **patterns.test.js lines 162 and 182 require `stroke-width="0.5"` as an XML attribute.** D-006 gives "stroke widths 0.5 …" but does not say they are attributes, not a `style` or CSS class. **Fix:** say "presentation attributes `stroke-width`, `fill`, `stroke-dasharray`".

24. **T-027 (app.spec.js line 285) requires `#print-area .sheet > svg` to be 180 mm wide under print media.** It also requires the `<svg>` to be a direct child of `.sheet`. D-023's "pattern SVGs `width: 100%; height: auto`" would stretch the tiles to the page width if the selector is not scoped. **Fix:** scope D-023 to `#template svg, #hole svg` and say that tile SVGs keep their mm size and sit directly in `.sheet`.

25. **The formulas for L(φ), C(φ) and Z_h (C-001 to C-003) are only in `research/claims.json` and the PDF.** S-001's inputs and the HANDOFF reading order list the PDF but not `research/claims.json`. DECISIONS cites the claim IDs without giving the formulas, so the implementer has to read the frame (branch axis through (0, e, 0), direction (sin θ, 0, cos θ), X ≥ 0 near side) out of T-004. **Fix:** copy the three formulas and the coordinate frame into DECISIONS D-002/D-003, or list `research/claims.json` as an S-001 input.

26. **D-008 leaves message texts and the offset size rule undefined.**
   - Only the `penetration` message is given. The texts for `not-a-number`, `angle-range`, `too-large`, `positive`, `wall-thick`, `branch-larger` and `bad-choice` are left to the implementer. The tests constrain only the absence of `<`/`script`, and S-004 asks for British English.
   - "`too-large`: every length ≤ 10000" does not say whether the offset counts as |e| (for example `-10001`).
   - PLAN S-002 adds "numbers rounded to 0.01 mm", which D-008 does not state.
   **Fix:** give a message table, define the offset rule as `|e| ≤ 10000`, and move the rounding rule into D-008.

27. **D-007/D-008: the 3D panel after an error→valid transition is undefined.** D-008 empties the panel on error, but nothing says whether the scene is re-mounted (a new `import()` and `mountScene`) when inputs become valid again. Also undefined: `data-state` while loading and after an error, and whether `dispose()` is called on error (the L-…worker-never-terminated lesson is cited). **Fix:** add one sentence to each point.

28. **`ci.yml`/`playwright.config.js` and SC-8, S-004: no test runs at 375 px.** SC-8 and S-004 promise "no horizontal overflow at 375 px", but the narrowest project is Pixel 7 (412 px) or iPhone 15 (393 px), so 375 px is never exercised. **Fix:** record that as a known gap, or restate SC-8 as "≥ 393 px".

29. **PLAN.md line 4 cites "(Global Rule 6)" for push-and-verify.** Rule 6 (quoted in HANDOFF) is the rigour level. Line 9 uses the placeholder `Co-Authored-By: <agent>` with no value given. Several cited sources are not on the branch: "Global Rule 4" (severity scale, S-REVIEW) and store items such as K-20261031T100200Z, K-20261004T162307Z, K-20261102T231600Z and K-20261029T030600Z. **Fix:** correct the rule number, give the trailer value, and quote Rule 4's severity definitions in HANDOFF.

30. **S-000: action 2 writes probe results to `EXECUTION_LOG.md` before action 7 creates the file.** The log is defined as one line per step attempt, but action 2 asks for one row per tool. **Fix:** move action 7 first, and say where the probe results go (a note column, or a separate `ENV_PROBE.md`).

31. **`.checkpoints/state.json` diagnostic says `"gh_cli": "GH_TOKEN invalid"` and `"actions_api": "refused by session proxy (HTTP 403)"`.** C-019 and `s05_api_reach.out` show `actions/runs` reads working, and S-000, S-CI and S-INTEGRATE depend on `gh api`. An implementer reading state.json first cannot tell which record is right. **Fix:** correct the diagnostic, which should read "Actions settings paths refused; runs, jobs and check-runs readable".

32. **The `S-001 ∥ S-002` parallel steps (PLAN line 296) can collide on push.** Both end with push-and-verify on the same branch, and nothing says how to integrate concurrent pushes (rebase, or serialise). **Fix:** say "run sequentially", or "pull --rebase before push".

33. **`scripts/check-build.mjs` line 273 treats any chunk whose text contains `WebGLRenderer` as three.js.** A string such as an error message mentioning `WebGLRenderer` in `app.js` therefore fails the entry-chunk check. D-017 says only "imports nothing from three". **Fix:** add to D-017/D-007: "no string containing `WebGLRenderer` or `three.module` may appear in the entry code."

34. **Minor stale references in the frozen and stub files.**
   - `index.html` stub comment: "S-PAGE writes the page"; the step is S-004.
   - Frozen file headers: "plan/HANDOFF.md, rule 2E.3"; the file is the root `HANDOFF.md`, and rule 2E.3 is not quoted.
   - `app.spec.js` header: "T-020 to T-026"; the file also has T-027.
   They are harmless but confusing. **Fix:** correct the non-frozen ones; note the frozen ones in HANDOFF.

## DECISIONS.md vs frozen tests: summary
Following DECISIONS.md exactly, an implementer would fail or risk failing these tests:
- T-012/T-013: all 8 app tests (items 3, 5, 6).
- The T-012 download test (item 4).
- T-020 in engines without WebGL (item 7).
- T-014 (item 22).
- T-009 (item 23, if style or CSS is used).
- T-027 (item 24, if CSS is unscoped).

The hole-sheet mapping (item 2) is the opposite case: a literal reading passes the tests but draws a wrong sheet.

Everything else checked agrees with DECISIONS:
- T-001 to T-011: formulas, sampling, closure, envelope, radii, datum, NaN, timings.
- T-007: regexes, codes, field attribution, all-errors.
- T-009 root, path and number format.
- T-014 window arithmetic.
- T-021 to T-026.
