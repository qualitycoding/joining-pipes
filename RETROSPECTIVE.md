# Retrospective: joining-pipes (run gen-20261204T153623Z-pipe-intersection-pages-app)

Written at S-RETRO from the records only (EXECUTION_LOG.md, DEVIATIONS.md, GATE-G-002.md, the two reviews, git history to d932e12, CI history read through `gh api`, research and premortem files, lessons and knowledge). Nothing was re-run except `sha256sum -c`, `python3 scripts/check_knowledge_schema.py` and read-only lookups. No deliverable was changed.

Lesson links use the pattern `lessons/L-...md`; knowledge links use `knowledge/K-...md`. Short labels in brackets (L-a to L-o, K-a to K-i) are defined in the index at the end.

## Implementation results

| Item | Result |
|---|---|
| Delivered | A static GitHub Pages app (Vite 8.4.1, three 0.187.0) drawing two intersecting round pipes, their cutting templates, A4 tiles and a 3D view. 168 unit tests in 9 files, 10 browser tests in 5 Playwright projects, build check, dependency audit. |
| On main | Yes. Merged at gate G-002: pull request 1, merge commit 3190d09 (a merge commit, not a squash), owner response "merged-pages-enabled; site-ok" (GATE-G-002.md). The `pages` run 47445378118 on 3190d09 succeeded in pages-build, pages-deploy and pages-smoke, and `ci` on main succeeded. The owner confirmed the site; the session cannot reach `*.github.io`, so the live page was not checked by the session. |
| Code review (reviews/CODE_REVIEW.md, head 385fb16) | 12 findings: Critical 0, High 0, Medium 3, Low 9. Fixed 8 (M-1, M-2, M-3, L-1, L-2, L-5, L-6, L-7). Accepted 4: L-3, L-4, L-9 as R-031 and L-8 as R-032. |
| Adversarial review (reviews/ADVERSARIAL_REVIEW.md, head b7d1ef5) | 7 breaks confirmed: Critical 0, High 0, Medium 2, Low 5, plus 5 notes. Fixed 5 (M-1, M-2, L-3, L-5, and L-4 in part) with frozen tests T-035 to T-038 (D-031). Accepted: L-1 and L-2 and the notes N-1 to N-5, as R-033 (with R-001 and R-002 for browsers not exercised). |
| Mutation | `S-MUTATE` was not run (omitted by D-012; no mutation floor, so no score to report). |
| Open Critical or High at release | None. |
| Frozen tests | Added by amendment: T-034 (D-030, 21 tests, `tests/unit/scene3d.test.js`) and T-035 to T-038 (D-031, 19 tests, `tests/unit/adversarial.test.js`). No frozen file from planning changed since 973baee (`sha256sum -c tests/FROZEN_MANIFEST.sha256`: 13 of 13 OK; `git diff --stat 973baee HEAD -- tests` shows only the two new files and the manifest). |

BLOCKED.md and TEST_CHALLENGE.md do not exist in the tree, and `git log --all` shows neither was ever committed.

## Answers to the S-RETRO questions

### 1. What went wrong, and what was corrected? Is every correction a lesson?

Corrections already recorded as lessons before this step (15 files, 11 by the planner, 4 by the implementer) cover: the planning errors found by the cold reads, pre-mortems and assumption audit (see lessons/L-20261204T2100* to 2130*) and the implementer's own slips: branch name [existing E1], checkpoint helper [E2], a new test helper [E3], a text edit that broke a frozen substring [E4]. Those are complete for what they cover.

Not previously recorded, now recorded (each with a lesson):

1. S-000 halted: the implementation sandbox differed from the planning sandbox (Node 26.13.0 against a Node 22 check; no google-chrome; npm 11.20.0; python 3.12.3). Logged as blocked, then resolved by the owner's amendment D-029. No BLOCKED.md was ever committed, although HANDOFF.md asks for one. [L-a](lessons/L-20261204T233500Z-implementation-sandbox-differed-from-planning-sandbox.md), [K-h](knowledge/K-20261204T234300Z-node-26-13-bundles-npm-11-20-and-runs-the-suite.md), [K-b](knowledge/K-20261204T233700Z-playwright-bundled-chromium-runs-webgl-without-system-chrome.md).
2. The plan's `gen-<run_id>` placeholder doubled the prefix (`<run_id>` already starts with `gen-`). It appears in four places in PLAN.md and was found only at S-INTEGRATE (DEVIATIONS.md row 6, 22:48:41Z), after eleven steps had run. [L-i](lessons/L-20261204T234300Z-run-id-placeholder-doubled-the-gen-prefix.md).
3. Both reviews wrote that no finding required a lesson, but PLAN.md S-REVIEW action 4 and Rule 11 require one for fixes that correct the implementer's own mistake. Thirteen fixed findings had no lesson. [L-b](lessons/L-20261204T233600Z-review-caught-defects-not-recorded-as-lessons.md), [L-n](lessons/L-20261204T234800Z-protocol-review-step-lesson-clause.md).
4. Failure paths in the page glue and 3D mount released nothing or were unguarded (code review M-3, L-7); repeats an R0 lesson. [L-c](lessons/L-20261204T233700Z-failure-paths-in-page-glue-released-nothing.md).
5. The adversarial review found rendered-text defects (tick labels for small branches, missing "with the branch above") that the planning lesson on SVG text should have prevented, and unbounded work (all tiles built before the 60-tile cap, unbounded URL) that the planning lesson on unbounded size should have prevented. [L-d](lessons/L-20261204T233800Z-printed-text-legibility-recurred-for-small-branches.md), [L-e](lessons/L-20261204T233900Z-work-and-size-unbounded-before-the-cap-recurred.md), [K-d](knowledge/K-20261204T233900Z-chromium-prints-one-pdf-page-per-180x257-mm-tile.md), [K-e](knowledge/K-20261204T234000Z-print-tile-count-at-the-validated-maxima.md).
6. The deployed site shipped three.js without its MIT notice (code review M-1), although the register already said "redistribute". [L-f](lessons/L-20261204T234000Z-bundled-library-licence-notice-missing-from-the-built-site.md), [K-a](knowledge/K-20261204T233600Z-vite-build-drops-threejs-licence-banner.md). No frozen check asserts that the notice is in `dist/`.
7. Run records: 8 EXECUTION_LOG rows with commit `pending` at 8858084 and one `pending-ci` at 601f964; a malformed 7-cell DEVIATIONS row; rows backfilled at S-REVIEW but stamped with the earlier step time; the notices row stamped 22:00:00Z inside a commit made at 21:50:32Z. [L-g](lessons/L-20261204T234100Z-run-records-written-with-placeholders-and-back-dated-times.md), [L-m](lessons/L-20261204T234700Z-protocol-self-referencing-log-fields.md).
8. plan/DECISIONS.md contains D-029 twice and a mangled D-021 heading (`### D-021 Out-of-scope### D-029 ...`) from Amendment 1; the damaged heading existed before the amendment. Reported for the owner; the retrospective does not edit plan/. [L-h](lessons/L-20261204T234200Z-amendment-inserted-a-decision-twice.md).
9. The adversarial review cites scratch scripts and figures that are not in the repository. [L-j](lessons/L-20261204T234400Z-review-evidence-kept-in-scratch-outside-the-repository.md), [K-g](knowledge/K-20261204T234200Z-drawn-curves-deviate-under-0-05-mm-and-points-lie-on-both-cylinders.md), [K-f](knowledge/K-20261204T234100Z-computeall-and-redraw-timings-in-node-26-and-chromium.md).

Process points assessed honestly:

- **Node 22, then Node 26.13.0 against the 26.14.0 pin.** The pin change was the owner's (D-029) and was handled by an amendment, which was the right route. Local runs used Node 26.13.0 (CI used 26.14.0, all green), accepted by the plan; the DEVIATIONS row was not required by the decision rule and is harmless. The local patch difference is the only environment difference that could have hidden a CI-only failure, and none appeared in 15 completed CI runs. Covered by [L-a].
- **Bundled Chromium instead of system Chrome.** Logged (DEVIATIONS row 4). It ran the WebGL tests (T-020 to T-029 locally) so the deviation lowered no verification, but the "5 skipped as designed" mobile-chromium tests ran only in CI. [K-b].
- **Two reviews by separate agents.** Both reports state fresh-context agents that authored none of the code, and each found real defects. I cannot verify independence beyond the reports. Their dispositions were written by the implementer inside the review files, so the reports mix reviewer and implementer text. [L-b], [L-j].
- **Frozen tests added by amendment (T-034 to T-038).** Followed the written re-freeze procedure: red verification by mutation, manifest re-frozen (11, 12, then 13 files), no earlier frozen file touched (verified by diff and manifest). The plan files PLAN.md, ENVIRONMENT.md, TRACEABILITY.md and DECISIONS.md were edited to match (D-030, D-031), as the procedure allows. Not a defect; it does show that the planned suite lacked a 3D-geometry test and a rendered-text range test. [L-c], [L-d].
- **EXECUTION_LOG `pending` commits.** Filled at S-REVIEW; the current file has none. [L-g], [L-m].
- **First-session history is not available.** I cannot judge: why the first branch was named `impl/v0` (whether the doubled prefix contributed); whether a BLOCKED.md was written and discarded; how long the S-000 block lasted (both S-000 rows carry 21:33:30Z); and anything about the planner's day beyond the committed files.

### 1a. Is EXECUTION_LOG.md complete, and does DEVIATIONS.md record every substitution?

**EXECUTION_LOG.md.** 14 rows: S-000 attempts 1 (blocked) and 2 (pass), S-001 to S-006, S-CI-push, S-CI, S-REVIEW, S-ADVERSARIAL, S-INTEGRATE, S-RELEASE. One row per step attempt, with a commit for each; no `pending` remains. Weak points: the blocked row's commit (2990b66) is the planning head, not an implementation commit; both S-000 rows carry the same time; `S-CI-push` is a sub-step that the plan does not list as a step (see existing lesson [E2]). S-RETRO and S-KNOW rows are not yet due.

**Diff against plan/ENVIRONMENT.md.**

| File | Result |
|---|---|
| `package.json` | Unchanged since planning (`git diff 973baee HEAD` empty). Pins equal ENVIRONMENT.md: three 0.187.0, vite 8.4.1, vitest 5.1.2, jsdom 31.0.1, @playwright/test 1.65.2; `engines.node` `>=26.0.0 <27` per D-029. |
| `package-lock.json` | Unchanged; resolves the same five versions (checked by script). No added package. |
| `.github/workflows/ci.yml`, `pages.yml` | Byte-identical to `plan/templates/` (`git diff --no-index`: empty). Four action SHAs and `node-version: 26.14.0` as in ENVIRONMENT.md. No timeout, permission or version change. Added at 8858084 as planned. |
| `vite.config.js` | Unchanged since planning. `base` and `outDir` as ENVIRONMENT.md; `define: __BUILD_ID__` (D-028) and `emptyOutDir: true` come from the planning base, not from implementation. |
| `public/` | One file added, `THIRD_PARTY_NOTICES.txt` (identical to the repository notices file); has DEVIATIONS.md row 5. |
| `playwright.config.js`, `vitest.config.js`, `scripts/`, `.gitattributes` | Unchanged. |

Local substitutions (Node 26.13.0, npm 11.20.0, git identity, bundled Chromium, notices file, branch-name placeholder) all have a DEVIATIONS.md row now. **No unexplained difference remains.** Two gaps in how they got there: the npm and git rows were missing until the code review (L-1) and are stamped with the earlier step time; and the S-005 row was malformed until then. Python 3.12.3 and a locally missing actionlint are inside the plan's stated ranges or installed at S-REVIEW per ENVIRONMENT.md, so need no row. Lesson: [L-g].

### 2. What was overlooked?

- A plan step and a check that the notice of a bundled library reaches `dist/` ([L-f], [K-a]).
- A behavioural test for the 3D geometry and the failure paths of `scene3d` and the page glue (found by code review M-2, M-3; [L-c]).
- Rendered-text and size tests over the whole valid input range, not the planned cases ([L-d], [L-e]).
- Sandbox facts labelled as planning-only, with fallbacks ([L-a], [L-l]).
- A mechanical check that placeholders resolve to real branch names, and that amendments do not duplicate headings ([L-i], [L-h]).
- Knowledge rediscovered: the bundled Chromium path ([K-b]) and tile-count extremes ([K-e]) were not in the knowledge store when needed.

### 3. Which lessons loaded in R0 were not applied, or recurred?

research/PRIOR_KNOWLEDGE.md lists 91 matching lessons; I checked the ones that the run's own records touch, not all 91.

Recurred or not fully applied:
- `L-20261009T191400Z-worker-never-terminated-and-cancel-paths-untested-until-fake-session-tests` recurred as code review M-3 ([L-c]).
- `L-20261101T041900Z-log-every-substitution-in-the-commit-it-happens` was applied late: the npm and git rows were added 17 minutes after the step, after the reviewer found them ([L-g]).
- Two lessons recorded by the planner in this run recurred inside the run: SVG text overflow (`L-20261204T210300Z`) as adversarial M-1 ([L-d]) and unbounded output size (`L-20261204T210800Z`) as adversarial L-3 and L-5 ([L-e]). Evidence cited but not committed (`L-20261204T213000Z`) recurred in the adversarial report ([L-j]). These were not R0 lessons (recorded during planning), and I did not edit the existing files to raise `occurrences`: the retrospective may only add files, so each recurrence is a new lesson with `recurrence_of`.

Applied (checked): `L-20261119T150000Z-review-agents-assumed-available` (two separate agents ran), `L-20261101T041600Z-vitest-and-tsc-pass-on-bundler-only-errors` (build run from S-004), `L-20261101T042000Z-commit-gate-records-with-the-response` (GATE-G-002.md committed with the response in d932e12), `L-20261031T100100Z-verify-conformance-claims-against-the-tree` (the reviewer opened diffs and grepped the tree).

### 4. New facts about the Subject not yet knowledge items

Nine, now recorded: [K-a] Vite build drops the three.js licence banner; [K-b] Playwright's bundled Chromium runs WebGL without system Chrome; [K-c](knowledge/K-20261204T233800Z-threejs-forcecontextloss-survives-sixty-remounts.md) forced context loss across 60 remounts; [K-d] one PDF page per 180 x 257 mm tile; [K-e] tile counts at the limits; [K-f] timings; [K-g] curve accuracy; [K-h] Node 26.13.0 bundles npm 11.20.0; [K-i](knowledge/K-20261204T234400Z-pages-dynamic-build-ran-on-main-before-the-actions-source-was-set.md) a dynamic Pages build ran on main before the owner set the Actions source (confidence `inferred`; what it published was not checked). Seven of the nine are single-source (one reviewer, scripts not kept, [L-j]).

### 5. Sources checked after R7, and licences never read

The source register item (`knowledge/K-20261204T180000Z-source-register-joining-pipes.md`) had 56 rows. Two sources were used in implementation and were missing: the Apache License 2.0 text for LICENSE (S-006) and the MIT licence file of three 0.187.0 (notices). Both now have rows 57 and 58, licences read from the source. The register statement said 26 rows had a licence not read or none stated; the table holds 25 "not read", 1 "none stated" and 2 "no licence shown in footer", so the statement now says 28 for 58 sources. Rows with a licence still not read: 3, 4, 5, 9, 11, 13 to 18, 23 to 25, 27, 37, 38, 40 to 47 (all research sources whose content was summarised in the register's own words, none copied). I cannot read them now (no network). The `npm view` currency check at S-REVIEW and the `gh api` run lookups used hosts already in rows 26 and 39. [L-k](lessons/L-20261204T234500Z-protocol-r7-register-counts-and-post-r7-sources.md).

## Protocol performance

| Measure | Value |
|---|---|
| Protocol core and module versions; rigour level | Core v4.0 (qualitycoding/skills@3f33f54f, protocols/planning-protocol.md), software-ci v1.0, ephemeral v1.0; rigour `light`. |
| Research rounds run; round of the last new load-bearing claim | 1 round (light allows 1 to 2), with R5 adversarial check by a separate agent. Last new load-bearing claim: C-024 (print shrinking), within round 1. A later owner-requested Amendment 1 added C-027 (Node 26) after Phase 5. 27 claims: 19 verified, 7 corroborated, 1 single-source. |
| Cold-read passes; items found in each | 2. Pass 1: 34 dry-run + 14 mechanical = 48 items. Pass 2: 23 + 2 = 25 items (plus one note). All resolved by amendment. |
| Pre-mortem rounds; new Critical and High risks; mitigations | 2 rounds. Round 1: 18 incidents (5 Critical, 4 High, 5 Medium, 4 Low; 16 classified new). Round 2: 12 (4 Critical, 3 High, 3 Medium, 2 Low; 6 classified new, 6 residual). Mitigations: frozen suite re-frozen 115 to 123 to 127 to 128 tests; decisions D-025 to D-028; G-BUDGET; risks R-001 to R-030 (6 Critical, 5 High, 7 Low, 12 Medium; 10 accepted, 20 mitigated). |
| Assumption-audit verdicts | 50 items: 21 confirmed, 2 falsified (both amended), 29 unverifiable at planning. The 2 falsified overlap the 29 (AA-4 is also counted unverified), so the three counts sum to 52, not 50. |
| Implementation halts, amendments and DEVIATIONS entries | Halts (BLOCKED.md): 1 recorded as a blocked S-000 attempt, no file ever committed. Amendments (TEST_CHALLENGE.md): 0 files; 3 amendments in practice (D-029 Node 26, D-030, D-031). DEVIATIONS entries: 6. |
| Rounds at each gate | G-002: round 1 of 3, answered in round 1. G-PR, G-BUDGET, G-ACTIONS: not opened. G-003: not yet opened (GATE-G-003.md absent; the owner has not answered). Intake batch: 1 round ("Take the defaults"). |
| Problems first found during implementation, and the planning phase that should have caught each | 9. (1) sandbox facts differ, found at S-000: 1.3.6 environment probe. (2) bundled-library notice, code review: 3.x plan content (S-006) and the register's "redistribute" note. (3) no 3D geometry test, code review: 2E test design. (4) failure paths and unguarded `replaceState`, code review: 2E and R0 lesson. (5) tick-label overlap and wording, adversarial review: 4.4 pre-mortem round 2 (P2-1) and 2E. (6) unbounded tile work and URL, adversarial review: 4.4 and 2E. (7) run records (pending, malformed row), code review: HANDOFF record rules. (8) `gen-<run_id>` doubling, found at S-INTEGRATE: 3.6 cold-read mechanical pass. (9) duplicate D-029, found by this retrospective: Phase 5 consistency check. Six of the nine were found by the two reviews. |
| Planning checks that found nothing in this run | Conditional gates G-PR, G-BUDGET and G-ACTIONS (never opened); CI never failed (15 completed runs, 0 failed, all nine ci jobs green on the first run); the firefox, webkit and mobile-webkit projects found nothing in any run; mutation testing (not run). Whether those checks could fail is evidenced only by the planning red-verification spikes (s08, s13, s18, s22), not by this run. |

Five-line answer:

1. Prevented a real problem: the pre-mortems (9 and 7 Critical or High findings, including the torch-direction instruction and the stale print area) and the S-000 probe; the two separate review agents caught the licence notice and failure-path defects that no frozen test would have.
2. Cost effort and found nothing: the three conditional gates and the Firefox and WebKit projects this time (counts stored, no removal proposed: [L-o](lessons/L-20261204T234900Z-protocol-performance-counts-gen-20261204.md)).
3. No rule: shipping the bundled-library notice in `dist/` ([L-f]); carrying planning-sandbox facts into a different sandbox ([L-l](lessons/L-20261204T234600Z-protocol-sandbox-facts-and-s000-fallbacks.md)); the self-referencing commit column ([L-m]); register counts computed by hand ([L-k]).
4. Wording proposals are in the `kind:protocol` lessons [L-k], [L-l], [L-m], [L-n] and [L-o].
5. I cannot judge how much the planning cost against the 12 minutes taken by S-000 to S-CI, or anything that happened only in the first session.

## Future work (D-021: A-012 items not built)

End-to-end mitre bends, bevel angles as outputs, weld preparation, root openings and kerf allowance, partial-penetration (overhanging) branches, inch units, non-round sections. Also accepted residuals: R-031, R-032, R-033 (tick marks still touch below about 6 mm branch OD; blank-looking tiles; `1,200` read as 1.2; Firefox, WebKit and Safari print not exercised).

## Index of lessons and knowledge

| Label | File |
|---|---|
| L-a | lessons/L-20261204T233500Z-implementation-sandbox-differed-from-planning-sandbox.md |
| L-b | lessons/L-20261204T233600Z-review-caught-defects-not-recorded-as-lessons.md |
| L-c | lessons/L-20261204T233700Z-failure-paths-in-page-glue-released-nothing.md |
| L-d | lessons/L-20261204T233800Z-printed-text-legibility-recurred-for-small-branches.md |
| L-e | lessons/L-20261204T233900Z-work-and-size-unbounded-before-the-cap-recurred.md |
| L-f | lessons/L-20261204T234000Z-bundled-library-licence-notice-missing-from-the-built-site.md |
| L-g | lessons/L-20261204T234100Z-run-records-written-with-placeholders-and-back-dated-times.md |
| L-h | lessons/L-20261204T234200Z-amendment-inserted-a-decision-twice.md |
| L-i | lessons/L-20261204T234300Z-run-id-placeholder-doubled-the-gen-prefix.md |
| L-j | lessons/L-20261204T234400Z-review-evidence-kept-in-scratch-outside-the-repository.md |
| L-k | lessons/L-20261204T234500Z-protocol-r7-register-counts-and-post-r7-sources.md |
| L-l | lessons/L-20261204T234600Z-protocol-sandbox-facts-and-s000-fallbacks.md |
| L-m | lessons/L-20261204T234700Z-protocol-self-referencing-log-fields.md |
| L-n | lessons/L-20261204T234800Z-protocol-review-step-lesson-clause.md |
| L-o | lessons/L-20261204T234900Z-protocol-performance-counts-gen-20261204.md |
| E1 to E4 (existing) | lessons/L-20261204T220100Z-branch-name-taken-from-habit.md; L-20261204T220200Z-step-helper-recorded-a-sub-step-as-complete.md; L-20261204T220300Z-new-test-written-with-an-unchecked-helper.md; L-20261204T223000Z-text-edit-broke-a-frozen-substring-check.md |
| K-a | knowledge/K-20261204T233600Z-vite-build-drops-threejs-licence-banner.md |
| K-b | knowledge/K-20261204T233700Z-playwright-bundled-chromium-runs-webgl-without-system-chrome.md |
| K-c | knowledge/K-20261204T233800Z-threejs-forcecontextloss-survives-sixty-remounts.md |
| K-d | knowledge/K-20261204T233900Z-chromium-prints-one-pdf-page-per-180x257-mm-tile.md |
| K-e | knowledge/K-20261204T234000Z-print-tile-count-at-the-validated-maxima.md |
| K-f | knowledge/K-20261204T234100Z-computeall-and-redraw-timings-in-node-26-and-chromium.md |
| K-g | knowledge/K-20261204T234200Z-drawn-curves-deviate-under-0-05-mm-and-points-lie-on-both-cylinders.md |
| K-h | knowledge/K-20261204T234300Z-node-26-13-bundles-npm-11-20-and-runs-the-suite.md |
| K-i | knowledge/K-20261204T234400Z-pages-dynamic-build-ran-on-main-before-the-actions-source-was-set.md |
| Register | knowledge/K-20261204T180000Z-source-register-joining-pipes.md (rows 57 and 58 added) |

## Implementer's addendum (points the retrospective could not judge from the records)

Written by the implementing agent after S-RETRO; it changes no finding above.

- **Branch name `impl/v0`.** The first local branch was named from habit before `plan/PLAN.md` S-000 was read; it was renamed to `impl-<run_id>` before the first commit and nothing was pushed under the wrong name. Recorded as `lessons/L-20261204T220100Z-branch-name-taken-from-habit.md`. The doubled `gen-` prefix in the plan did not contribute.
- **BLOCKED.md.** One was written during the Node 22 stop (S-000, action 3) and shown to the owner in chat; it was deleted without being committed or pushed once the planner's amendment D-029 arrived. That is why git history has none.
- **Timestamps of the two S-000 rows.** Both rows in `EXECUTION_LOG.md` carry 21:33:30Z because attempt 1 (blocked) was written retrospectively when attempt 2 was recorded; the block itself lasted from the first probe until the owner relayed the planner's amendment, and its length is not recorded. The log therefore does not show it. This is a gap in the record, not a change to any outcome.
- **Reviewer independence.** Both reviews were run by separate agents started with no conversation history and a prompt that forbade edits outside their own report; the implementer did not see their reasoning, only their reports.
