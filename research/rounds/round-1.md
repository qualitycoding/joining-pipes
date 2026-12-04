# Research round 1 (the only round: `light` rigour allows 1 to 2; saturation reached)

## R0 Prior knowledge
91 lessons and the matching knowledge items loaded; see `research/PRIOR_KNOWLEDGE.md`.

## R1 Decompose
Question tree in `research/QUESTIONS.md` (one `software` branch with geometry, rendering, tooling, deployment and performance leaves).

## R2 Breadth pass
Claims C-001 to C-024 in `research/claims.json`; knowledge items generated mechanically under `knowledge/` (one per claim).

## R3 Synthesis and gaps
- Contradiction: none between sources. Gaps: WebGL in headless Firefox/WebKit (C-021), PR creation through the proxy (C-023), Safari print scale (C-013) — sent to R5.
- New question raised by R5: print-job shrinking for over-wide content (C-024) — answered within the round by the R5 experiments and source reading; drove D-025.

## R4 Depth pass
Tier 1 sources reached for every load-bearing claim: pinned action files at their tags, npm registry metadata, Playwright source at v1.65.2, Firefox and Blink source, W3C specifications.

## R5 Adversarial pass
Separate agent, fresh context: `research/rounds/round-1-r5-adversarial.md`. Verdicts: C-013 weakened (re-worded, now corroborated), C-021 weakened (re-worded; design unchanged), C-023 weakened/superseded (proxy permits POST /pulls), C-014 stands, C-016 stands with a dot-file caveat (no effect on a Vite build). Note: the R5 agent sent one POST /pulls with an empty body to test the proxy; GitHub rejected it with 422 and no pull request was created.

## R6 Empirical verification
Spikes S01 to S15 in `research/spikes/` with committed outputs. Highlights: the note's equations verified symbolically (S01) and its worked-example table reproduced in JavaScript doubles (S02); three.js bundling and WebGL in headless Chrome (S04); prototype of the specification passes all frozen tests (S09 to S11), after two test defects were found and fixed before freezing (equal-diameter slope expectation at 270°; ternary-search envelope too slow, replaced by the closed form, D-003).

## Termination
Every load-bearing non-mathematical claim is `verified` or `corroborated`, except C-021 (`single-source`, design does not depend on it; risk R-002). Mathematical claims are `numerically-supported` by spikes and frozen tests (the `math` profile is not active, so no proof obligations). The round produced no unresolved contradiction.

## R7 Source register
`knowledge/K-20261204T180000Z-source-register-joining-pipes.md` (50 sources; counts computed by `research/spikes/gen_register.py`).

## Sources checked

| # | Source | URL | Accessed | Outcome | Reason |
|---|---|---|---|---|---|
| 1 | Geometric Equations for Zero-Gap Circular Pipe Intersections, the owner | docs/research/Pipe_Intersection_Geometry_Equations.pdf | 2026-12-04 | used | Derives the coping equation, 3D curve, unrolled hole, regimes, wall-thickness envelope and a worked example; all equations used were re-derived or checked by spikes. |
| 2 | CSS tips: em, px, pt, cm, in, W3C | https://www.w3.org/Style/Examples/007/units.html | 2026-12-04 | used | States the fixed ratios between absolute units and advice on absolute units in print. |
| 3 | CSS Length Explained, Mozilla Hacks | https://hacks.mozilla.org/2013/09/css-length-explained/ | 2026-12-04 | corroborating | Explains the CSS reference pixel at 96 dpi. |
| 4 | CSS Units of Measure, Microsoft Learn (archived) | https://learn.microsoft.com/en-us/previous-versions/msdn10/jj687762(v=msdn.10) | 2026-12-04 | not relevant | Lists mm as about 3.780 px; duplicates the W3C relation. |
| 5 | CSS unit guide, freeCodeCamp | https://www.freecodecamp.org/news/css-unit-guide/ | 2026-12-04 | not relevant | General unit guide. |
| 6 | WebKit Bugzilla 249886: Images are scaled for printing | https://bugs.webkit.org/show_bug.cgi?id=249886 | 2026-12-04 | used | Safari prints images sized in mm larger than true size at 100 % scale; Chrome and Firefox reported correct. |
| 7 | WebKit Bugzilla 164201: CSS millimeters don't correspond to printed millimeters | https://bugs.webkit.org/show_bug.cgi?id=164201 | 2026-12-04 | used | A 100 mm element prints at about 107 mm in Safari; no fix. |
| 8 | CSS Values and Units Level 4, W3C | https://www.w3.org/TR/css-values-4/#absolute-lengths | 2026-12-04 | used | For print the anchor unit should be physical (a recommendation). |
| 9 | Chromium code review 1817873002: print with correct physical dimensions | https://codereview.chromium.org/1817873002 | 2026-12-04 | corroborating | Chrome's change that made mm print at physical size. |
| 10 | Blink print_context.cc and settings.json5, Chromium | https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/core/page/print_context.cc | 2026-12-04 | used | Applies a maximum shrink factor when content overflows the page. |
| 11 | Blink print_context.cc on googlesource | https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/page/print_context.cc | 2026-12-04 | unreachable | Mirror of the file above. |
| 12 | Firefox source: print settings and page content frame, Mozilla | https://github.com/mozilla-firefox/firefox | 2026-12-04 | used | Shrink-to-fit defaults to true and only reduces scale when content overflows the page width. |
| 13 | Bugzilla 1608053, Mozilla | https://bugzilla.mozilla.org/show_bug.cgi?id=1608053 | 2026-12-04 | not relevant | About a user's own scaling code. |
| 14 | Print web pages in Firefox, Mozilla Support | https://support.mozilla.org/en-US/kb/print-web-pages-firefox | 2026-12-04 | unreachable | Help page on Firefox printing. |
| 15 | Searchfox | https://searchfox.org | 2026-12-04 | unreachable | Code search for Firefox. |
| 16 | Print in Chrome, Google Help | https://support.google.com/chrome/answer/1069693 | 2026-12-04 | not relevant | No scale information. |
| 17 | Playwright issue 11122 | https://github.com/microsoft/playwright/issues/11122 | 2026-12-04 | not relevant | Install-deps on other distributions. |
| 18 | Lightrun answer page on Firefox WebGL in Playwright | https://lightrun.com/answers/microsoft-playwright-bug-webgl-is-null-in-firefox-on-ubuntu-2204 | 2026-12-04 | rejected | Redirects to an unrelated blog index. |
| 19 | Playwright capabilities tests v1.65.2, Microsoft | https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/tests/library/capabilities.spec.ts | 2026-12-04 | used | Test CA-008 expects a WebGL context in all three engines. |
| 20 | Playwright CI workflow tests_primary.yml v1.65.2, Microsoft | https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/.github/workflows/tests_primary.yml | 2026-12-04 | used | Linux matrix runs all three browsers headless on custom Ubuntu 24 runners. |
| 21 | Playwright ci-env exec.sh v1.65.2, Microsoft | https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/.github/actions/ci-env/exec.sh | 2026-12-04 | corroborating | Wraps Linux test runs in xvfb-run. |
| 22 | Playwright repository main, Microsoft | https://github.com/microsoft/playwright | 2026-12-04 | corroborating | Chromium switches include --enable-unsafe-swiftshader; release notes WebGL caveat concerns macOS only. |
| 23 | Playwright browser download hosts | https://cdn.playwright.dev | 2026-12-04 | unreachable | Browser binary downloads for Firefox and WebKit. |
| 24 | Claude Code docs: Claude Code on the web, Anthropic | https://code.claude.com/docs/en/claude-code-on-the-web | 2026-12-04 | used | Pull requests can be created from the web UI; proxy holds credentials. |
| 25 | Claude Code docs: cloud environments, Anthropic | https://code.claude.com/docs/en/cloud-environments.md | 2026-12-04 | used | GitHub proxy: REST via gh api works, GraphQL refused, push rules. |
| 26 | GitHub REST API through the session proxy (probes s05 and R5) | https://api.github.com/repos/qualitycoding/joining-pipes | 2026-12-04 | used | runs, check-runs, status, pulls readable; POST pulls reaches GitHub (422 on an empty body); pages, environments and Actions settings refused (403). |
| 27 | GitHub Docs: Using custom workflows with GitHub Pages | https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages | 2026-12-04 | used | deploy-pages needs pages: write and id-token: write, needs the build job, uses the github-pages environment. |
| 28 | actions/deploy-pages v5.0.1, GitHub | https://github.com/actions/deploy-pages/blob/v5.0.1/README.md | 2026-12-04 | used | Permissions, environment and artifact name for deployment; runs on node24. |
| 29 | actions/deploy-pages releases, GitHub | https://github.com/actions/deploy-pages/releases | 2026-12-04 | corroborating | v5 changes are the Node 24 move and polling back-off. |
| 30 | actions/upload-pages-artifact v5.0.0, GitHub | https://github.com/actions/upload-pages-artifact/blob/v5.0.0/action.yml | 2026-12-04 | used | Default path _site/, artifact name github-pages, hidden files excluded by default. |
| 31 | actions/upload-pages-artifact releases, GitHub | https://github.com/actions/upload-pages-artifact/releases | 2026-12-04 | corroborating | v4 dot-file exclusion; v5 include-hidden-files. |
| 32 | actions/upload-artifact releases, GitHub | https://github.com/actions/upload-artifact/releases | 2026-12-04 | corroborating | Node 24 actions need runner 2.327.1 or later (self-hosted only). |
| 33 | actions/configure-pages v6.0.0, GitHub | https://github.com/actions/configure-pages/blob/v6.0.0/action.yml | 2026-12-04 | used | enablement needs a token other than GITHUB_TOKEN. |
| 34 | actions/setup-node v7.2.0, GitHub | https://github.com/actions/setup-node/blob/v7.2.0/action.yml | 2026-12-04 | used | Inputs node-version and cache; runs on node24. |
| 35 | actions/checkout v7.0.1, GitHub | https://github.com/actions/checkout/blob/v7.0.1/action.yml | 2026-12-04 | used | Runs on node24. |
| 36 | actions/upload-artifact v7.0.2, GitHub | https://github.com/actions/upload-artifact/blob/v7.0.2/action.yml | 2026-12-04 | not relevant | Resolved as a candidate pin; the final workflows do not use it. |
| 37 | actions/node-versions tags, GitHub | https://github.com/actions/node-versions | 2026-12-04 | used | setup-node can supply Node 22.23.5. |
| 38 | Node.js distribution index | https://nodejs.org/dist/v22.23.5/SHASUMS256.txt | 2026-12-04 | unreachable | Checksums of Node 22.23.5. |
| 39 | npm registry metadata (vite, vitest, @playwright/test, playwright, three, jsdom, @vitest/coverage-v8, eslint) | https://registry.npmjs.org/ | 2026-12-04 | used | Versions, licences, engines and peer ranges of the pinned packages. |
| 40 | actions/runner-images README, GitHub | https://github.com/actions/runner-images | 2026-12-04 | used | ubuntu-24.04 is a current x64 label; ubuntu-latest maps to it. |
| 41 | actionlint-py 1.7.9.24 (PyPI) | https://pypi.org/project/actionlint-py/ | 2026-12-04 | used | Wrapper that installs actionlint 1.7.9, used to lint the workflow templates. |
| 42 | SymPy 1.14.0 (PyPI) | https://pypi.org/project/sympy/ | 2026-12-04 | used | Computer algebra used by spike S01. |
| 43 | Web search: CSS absolute length units mm 96 px per inch | search:CSS absolute length units mm 96 px per inch W3C CSS Values | 2026-12-04 | used | Led to the W3C tips page. |
| 44 | Web search: GitHub Pages custom workflow deploy-pages permissions | search:GitHub Pages custom workflow deploy-pages permissions pages write id-token | 2026-12-04 | used | Led to GitHub Docs and the deploy-pages README. |
| 45 | Web search: print SVG actual size browser scale | search:print SVG actual size browser scale 100% fit to page millimetres | 2026-12-04 | used | Led to WebKit bug 249886. |
| 46 | Web search (R5): Safari print SVG mm | search:Safari print SVG mm | 2026-12-04 | used | Led to WebKit bug 164201. |
| 47 | Web search (R5): Firefox print fit-to-page-width SVG mm | search:Firefox print fit-to-page-width SVG mm | 2026-12-04 | not relevant | Bugzilla items, none decisive. |
| 48 | Web search (R5): Chrome print scale default | search:Chrome print scale default | 2026-12-04 | not relevant | Not decisive; replaced by experiment. |
| 49 | Web search (R5): Playwright headless WebKit WebGL Linux | search:Playwright headless WebKit WebGL Linux | 2026-12-04 | not relevant | Mostly browser-vendor bugs. |
| 50 | Web search (R5): Playwright headless Firefox WebGL null Linux CI | search:Playwright headless Firefox WebGL null Linux CI | 2026-12-04 | not relevant | Third-party aggregators. |
