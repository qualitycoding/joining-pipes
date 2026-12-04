# GATE G-003 (round 1 of no limit)
- Status: ANSWERED
- Opened: 2026-12-04T23:29:17Z, commit 71aa1bb, step S-KNOW
- Blocks: the pushes to the lesson and knowledge stores (implementation itself is complete once S-RETRO is done)
- Continues meanwhile: none

## Evidence
- 30 lessons in `lessons/` and 37 knowledge items in `knowledge/`, listed below with their tags; `python3 scripts/check_knowledge_schema.py` exits 0 ("all entries valid"). A scan of `RETROSPECTIVE.md`, `lessons/` and `knowledge/` for token, key and bearer patterns found nothing.
- Source register: `knowledge/K-20261204T180000Z-source-register-joining-pipes.md` — 58 external sources, 28 of them with a licence not read, none stated or not shown (the register's own statement, recounted at S-RETRO).
- New tags for the stores: `knowledge/TAXONOMY_ADDITIONS.md` (to be added to each store's `TAXONOMY.md` in the same commit).
- Proposed targets (the stores named at intake): lessons to `qualitycoding/Lessons`, knowledge items to `qualitycoding/knowledge`. Both are reachable and the session has push rights on both (checked at S-000).
- Retrospective: `RETROSPECTIVE.md`.

### Lessons
| ID | Title | Tags |
|---|---|---|
| L-20261204T210000Z-verbatim-rule-extraction-matched-the-wrong-numbered-list | Verbatim protocol rules were copied from the wrong numbered list | [applies:all, kind:tooling, phase:planning] |
| L-20261204T210100Z-plan-checks-that-cannot-fail | Checks written into plan steps could not fail | [applies:all, kind:verification-gap, phase:planning] |
| L-20261204T210200Z-decisions-did-not-state-what-the-frozen-tests-assert | Decisions omitted requirements the frozen tests assert | [applies:all, kind:process, phase:specification] |
| L-20261204T210300Z-svg-text-checked-by-textcontent-overflowed-the-sheet | SVG text was tested by its content, so text running off the sheet passed | [tech:svg, kind:test-gap, phase:specification] |
| L-20261204T210400Z-cutting-instructions-from-the-research-were-not-on-the-template | Physical cutting instructions from the research were not on the output | [domain:pipe-fabrication, kind:scope, phase:specification] |
| L-20261204T210500Z-an-output-surface-kept-a-stale-design | A print surface kept the previous design | [tech:javascript, kind:test-gap, phase:specification] |
| L-20261204T210600Z-release-checks-did-not-prove-what-they-named | Release workflow and pull-request checks did not prove what they claimed | [tech:github-actions, kind:verification-gap, phase:planning] |
| L-20261204T210700Z-first-release-revert-removes-the-deploy-workflow | Reverting the first release would remove the deploy workflow | [tech:github-pages, kind:wrong-assumption, phase:planning] |
| L-20261204T210800Z-unbounded-output-size-from-a-tiny-angle | A tiny valid angle would have produced kilometre-long sheets | [domain:geometry, kind:test-gap, phase:specification] |
| L-20261204T210900Z-planning-lessons-recorded-late | Planning lessons were recorded in a batch at the end, not when each check caught the mistake | [applies:all, kind:process, phase:planning] |
| L-20261204T213000Z-evidence-cited-but-not-committed | Plan records cited evidence that was never committed or was stale | [applies:all, kind:records-drift, phase:planning] |
| L-20261204T220100Z-branch-name-taken-from-habit | Implementation branch created with an invented name instead of the one in the plan | [applies:all, kind:process, phase:implementation] |
| L-20261204T220200Z-step-helper-recorded-a-sub-step-as-complete | A checkpoint helper recorded a half-finished step as completed | [applies:all, kind:process, phase:implementation] |
| L-20261204T220300Z-new-test-written-with-an-unchecked-helper | A new frozen test's helper assumed an index buffer on a geometry that has none | [applies:all, kind:test-gap, phase:implementation] |
| L-20261204T223000Z-text-edit-broke-a-frozen-substring-check | Editing user-facing text inside a phrase that a frozen test matches as a substring | [applies:all, kind:test-gap, phase:implementation] |
| L-20261204T233500Z-implementation-sandbox-differed-from-planning-sandbox | Implementation sandbox differed from the planning sandbox, which halted S-000 | [tech:nodejs, tech:playwright, kind:environment, phase:implementation] |
| L-20261204T233600Z-review-caught-defects-not-recorded-as-lessons | Defects caught by the two reviews were not recorded as lessons | [applies:all, kind:process, phase:verification] |
| L-20261204T233700Z-failure-paths-in-page-glue-released-nothing | Failure paths in the page glue and the 3D mount released nothing or were unguarded | [tech:threejs, tech:javascript, kind:test-gap, phase:implementation] |
| L-20261204T233800Z-printed-text-legibility-recurred-for-small-branches | Printed text was legible only for the inputs the tests measured | [tech:svg, kind:test-gap, phase:verification] |
| L-20261204T233900Z-work-and-size-unbounded-before-the-cap-recurred | Print tiles and the URL were built or written at unbounded size before a cap or canonical form applied | [tech:javascript, kind:test-gap, phase:verification] |
| L-20261204T234000Z-bundled-library-licence-notice-missing-from-the-built-site | The built site shipped three.js without its MIT notice | [tech:vite, tech:threejs, kind:scope, phase:specification] |
| L-20261204T234100Z-run-records-written-with-placeholders-and-back-dated-times | Run records used placeholder commits, back-dated rows and a malformed row | [applies:all, kind:records-drift, phase:implementation] |
| L-20261204T234200Z-amendment-inserted-a-decision-twice | Amendment 1 inserted decision D-029 twice and left a mangled D-021 heading | [applies:all, kind:records-drift, phase:planning] |
| L-20261204T234300Z-run-id-placeholder-doubled-the-gen-prefix | The plan's gen-<run_id> placeholder doubled the gen- prefix | [applies:all, kind:process, phase:planning] |
| L-20261204T234400Z-review-evidence-kept-in-scratch-outside-the-repository | The adversarial review cites evidence scripts that were not kept | [applies:all, kind:records-drift, phase:verification] |
| L-20261204T234500Z-protocol-r7-register-counts-and-post-r7-sources | R7 register: statement counts, unread licences and sources checked after R7 | [kind:protocol, phase:research] |
| L-20261204T234600Z-protocol-sandbox-facts-and-s000-fallbacks | Plan environment facts need a planning-only label and a step fallback | [kind:protocol, phase:planning] |
| L-20261204T234700Z-protocol-self-referencing-log-fields | Execution log commit column cannot hold its own commit | [kind:protocol, phase:implementation] |
| L-20261204T234800Z-protocol-review-step-lesson-clause | The review step's lesson clause has no checkable Done-when | [kind:protocol, phase:verification] |
| L-20261204T234900Z-protocol-performance-counts-gen-20261204 | Protocol performance counts for the joining-pipes run (no change proposed) | [kind:protocol, phase:retrospective] |

### Knowledge items
| ID | Statement (first 140 characters) | Tags |
|---|---|---|
| K-20261204T170000Z-c-001 | For branch radius r, main radius R, angle theta and offset e, L(phi)=(sqrt(R^2-(e+r sin phi)^2)-r cos phi cos theta)/sin theta places the br | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170100Z-c-002 | The 3D intersection curve is C(phi)=(sqrt(R^2-(e+r sin phi)^2), e+r sin phi, (sqrt(R^2-(e+r sin phi)^2) cos theta - r cos phi)/sin theta). | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170200Z-c-003 | The hole unrolled on a main-pipe cylinder of radius R is s_h=R asin((e+r sin phi)/R), Z_h=(sqrt(R^2-(e+r sin phi)^2) cos theta - r cos phi)/ | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170300Z-c-004 | L(r,phi) is concave in r (d2L/dr2=-R^2 sin^2 phi/(sin theta (R^2-(e+r sin phi)^2)^(3/2)) <= 0), so its maximum over [r_i,r_o] is found exact | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170400Z-c-005 | For r=R, e=0 the coping template has a right-angle corner at phi=90 and 270 degrees (one-sided slopes -tan(theta/2) and +cot(theta/2)), so t | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170500Z-c-006 | IEEE-754 double arithmetic in JavaScript reproduces every L_OD, L_ID, s_b and set-in hole (s_h, Z_h) value of the note's worked-example tabl | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170600Z-c-007 | The mid-wall maxima quoted under the table (152.75 at e=0, phi=120; 148.21 at e=25, phi=135) and the heavy-wall r*=54.16 (protrusion 0.23 mm | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170700Z-c-008 | Every phi has a real near-side root iff /e/+r <= R (full penetration, or single internal tangency at equality). | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T170800Z-c-009 | Computing 4096 samples of the OD, ID and envelope curves plus the hole takes 8.1 ms (best of 20) in Node v22.23.5 in the planning sandbox. | [subject:pipe-intersection-geometry, tech:nodejs, phase:research] |
| K-20261204T170900Z-c-010 | A Vite 8.4.1 production build importing three 0.187.0 (WebGLRenderer, BufferGeometry, Line, OrbitControls from three/addons) loads and rende | [subject:vite-threejs-bundling, tech:vite, tech:threejs, phase:research] |
| K-20261204T171000Z-c-011 | In the planning sandbox Playwright 1.65.2 runs tests with the system Chrome (channel 'chrome'); Firefox and WebKit browser downloads fail, s | [subject:sandbox-environment, tech:playwright, phase:research] |
| K-20261204T171100Z-c-012 | An SVG element with width='100mm' renders 100*96/25.4=377.95 CSS px wide (Chrome measured 377.94); CSS fixes 1in=96px=25.4mm. | [subject:svg-print-scale, tech:svg, phase:research] |
| K-20261204T171200Z-c-013 | CSS recommends (should, not must) that absolute units be physical in print; Chrome prints an inline or standalone mm-sized SVG at true size  | [subject:svg-print-scale, tech:svg, phase:research] |
| K-20261204T171300Z-c-014 | actions/deploy-pages v5.0.1 needs job permissions pages: write and id-token: write and the github-pages environment; it consumes the artifac | [subject:github-pages, tech:github-actions, phase:research] |
| K-20261204T171400Z-c-015 | configure-pages v6.0.0 can enable Pages only with a token other than GITHUB_TOKEN, and the session proxy refuses the Pages API, so the owner | [subject:github-pages, tech:github-actions, phase:research] |
| K-20261204T171500Z-c-016 | actions/upload-pages-artifact v5.0.0 uploads '_site/' by default, so the workflow must pass path: dist. | [subject:github-pages, tech:github-actions, phase:research] |
| K-20261204T171600Z-c-017 | These action tags exist as lightweight tags: checkout v7.0.1 3d3c42e5, setup-node v7.2.0 8fccf151, upload-pages-artifact v5.0.0 fc324d35, de | [subject:github-actions-pins, tech:github-actions, phase:research] |
| K-20261204T171700Z-c-018 | npm has vite 8.4.1 (node ^20.19 or >=22.12), vitest 5.1.2 (node ^22.12, ^24 or >=26; peer vite ^6.4/^7/^8), @playwright/test 1.65.2 (node >= | [subject:vite-vitest-node-compat, tech:nodejs, tech:vite, tech:vitest, phase:research] |
| K-20261204T171800Z-c-019 | From the session, GitHub REST GET of actions/runs, commit check-runs and commit status works; Pages, Actions settings and environments paths | [subject:github-access-from-sandbox, tech:github-actions, phase:research] |
| K-20261204T171900Z-c-020 | ubuntu-24.04 is a current GA x64 GitHub-hosted runner label (ubuntu-latest maps to it); ubuntu-26.04 is in preview. | [subject:github-hosted-runner-labels, tech:github-actions, phase:research] |
| K-20261204T172000Z-c-021 | Playwright's own v1.65.2 suite expects a WebGL context in Chromium, Firefox and WebKit on headless Ubuntu 24 (on large custom runners under  | [subject:playwright-headless-webgl, tech:playwright, phase:research] |
| K-20261204T172100Z-c-022 | Vitest 5.1.2 with jsdom 31.0.1 provides a DOM with the SVG namespace; canvas.getContext returns null there (no WebGL). | [subject:vite-vitest-node-compat, tech:vitest, phase:research] |
| K-20261204T172200Z-c-023 | The session proxy lets POST repos/<o>/<r>/pulls through (GitHub answered 422 to an empty body, so no pull request was created); a valid crea | [subject:github-access-from-sandbox, tech:github, phase:research] |
| K-20261204T172300Z-c-024 | Chrome and Firefox (Fit to page width on by default) shrink the whole print job when any content is wider than the printable page width; a 2 | [subject:svg-print-scale, tech:svg, phase:research] |
| K-20261204T172400Z-c-025 | With the note's basis u=(cos th,0,-sin th), v=(0,1,0), w=(sin th,0,cos th), u x v = w; on a template wrapped printed side out and viewed fro | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T172500Z-c-026 | The torch tilt from square needed to cut the hole parallel to the branch axis at circumferential angle alpha is gamma = arccos(sin th * cos  | [subject:pipe-intersection-geometry, domain:geometry, domain:pipe-fabrication, phase:research] |
| K-20261204T172600Z-c-027 | Node.js 26 ('Lithium') is an LTS line (released May 2026, LTS from October 2026, security support until 30 April 2029); 26.14.0 is its newes | [subject:nodejs-release-lines, tech:nodejs, phase:research] |
| K-20261204T180000Z-source-register-joining-pipes | Source register for the joining-pipes planning research (run gen-20261204T153623Z-pipe-intersection-pages-app): 58 external sources checked, | [subject:pipe-intersection-geometry, domain:pipe-fabrication, tech:github-pages, phase:research, kind:source-register] |
| K-20261204T233600Z-vite-build-drops-threejs-licence-banner | A Vite 8.4.1 production build of an app importing three 0.187.0 contains no licence banner or copyright line in its minified chunk, so the M | [subject:vite-threejs-bundling, tech:vite, tech:threejs, phase:release] |
| K-20261204T233700Z-playwright-bundled-chromium-runs-webgl-without-system-chrome | In a sandbox without google-chrome, Playwright 1.65.2's bundled Chromium (chromium-1255, no channel) runs the WebGL e2e tests headless: 10 c | [subject:playwright-headless-webgl, tech:playwright, phase:implementation] |
| K-20261204T233800Z-threejs-forcecontextloss-survives-sixty-remounts | Disposing a three.js WebGLRenderer with forceContextLoss() across 60 invalid-then-valid input cycles in headless Chromium left one canvas an | [subject:playwright-headless-webgl, tech:threejs, phase:verification] |
| K-20261204T233900Z-chromium-prints-one-pdf-page-per-180x257-mm-tile | In Chromium, SVG tiles sized 180 x 257 mm printed with preferCSSPageSize give one PDF page per tile (page counts 5, 4, 5, 8, 12, 2, 2, 42, 2 | [subject:svg-print-scale, tech:svg, phase:verification] |
| K-20261204T234000Z-print-tile-count-at-the-validated-maxima | With the validated input limits the tile count can reach 9 527 (10000 mm by 10000 mm pipes at 90 degrees: 4 810 template and 4 717 hole tile | [subject:svg-print-scale, subject:pipe-intersection-geometry, tech:svg, phase:verification] |
| K-20261204T234100Z-computeall-and-redraw-timings-in-node-26-and-chromium | computeAll takes a best of 2.2 to 2.7 ms in Node 26.13.0 for hard inputs (at most 1 479 points per curve), and a Chromium input-to-finish re | [subject:pipe-intersection-geometry, tech:vitest, phase:verification] |
| K-20261204T234200Z-drawn-curves-deviate-under-0-05-mm-and-points-lie-on-both-cylinders | Over 26 000 random inputs the template points lay on both cylinders to 1e-7 with no NaN, and the drawn polylines deviated from 4 000-point r | [subject:pipe-intersection-geometry, domain:geometry, phase:verification] |
| K-20261204T234300Z-node-26-13-bundles-npm-11-20-and-runs-the-suite | Node v26.13.0 ships npm 11.20.0 (the planning record named npm 10.9.9), and the 128 unit tests, the build and npm ci run on it with 0 vulner | [subject:nodejs-release-lines, tech:nodejs, phase:implementation] |
| K-20261204T234400Z-pages-dynamic-build-ran-on-main-before-the-actions-source-was-set | A 'pages build and deployment' run (event dynamic) completed with success on main at d4cc465 at 21:15:35Z, before the owner switched the Pag | [subject:github-pages, tech:github-pages, phase:release] |

## Questions
Push lessons to `qualitycoding/Lessons` and knowledge items to `qualitycoding/knowledge`?

## Allowed responses
`push-to-proposed`, `push-to: <lesson-target> [knowledge-target]`, `do-not-push`.

## What happens on `push-to-proposed`
Each store is cloned, its `scripts/build_index.py` and `scripts/check_knowledge_schema.py` are read before being run, the files are copied in the store's layout, the run's new tags are added to its `TAXONOMY.md`, indexes are regenerated and checked, and the result is pushed to the store's default branch (up to 3 retries if the target moved on; a git bundle is written instead if a push still fails).

## Response
- Response: push-to-proposed
- Given by: the repository owner, via chat (after the list in this file was shown)
- Verbatim: "push-to-proposed"
- Recorded by: implementer agent
- Result: lessons pushed to qualitycoding/Lessons (main, commit ea10fc9, 30 entries, indexes regenerated and list every pushed ID, schema check exit 0); knowledge items pushed to qualitycoding/knowledge (main, commit 0c243bd, 37 items including the source register, indexes list every pushed ID, schema check exit 0). New tags added to each store's TAXONOMY.md in the same commit (5 and 9). Both remote heads were read back after the push and equal the local commits. The store scripts were read before they were run; they only read entries and write INDEX.md.
- Note: the Lessons commit message says "15 kind:protocol or process lessons added at the retrospective"; the accurate wording is 15 lessons added at the retrospective, of which 5 are kind:protocol. The message was not rewritten because that would need a force-push to a shared store.
