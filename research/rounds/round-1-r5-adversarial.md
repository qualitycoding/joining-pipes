# Round 1, step R5: adversarial review

Reviewer: independent adversarial reviewer (did not author the claims).
Date of all accesses: 2026-12-04.
Method: reading, web research, source-code inspection (sparse clones of public repositories into /tmp), and small local experiments in headless Google Chrome 158.0.8127.88 via Playwright 1.65.2. Nothing was committed or pushed. One deliberately invalid, non-mutating REST call was made (see C-023); no pull request was created.

## Summary of verdicts

| Claim | Verdict | One-line reason |
|---|---|---|
| C-013 | **weakened** (direction holds, two parts mis-stated, one material risk missing) | CSS says "should", not "requires"; the WebKit bug is real and still open (plus an older, more general one); Chrome and Firefox print mm at true size *only while the content fits the page width* — both silently shrink anything wider. |
| C-021 | **weakened** (the "not established" premise is largely refuted; the design rule still stands) | Playwright's own `@smoke` test asserts a WebGL context in Chromium, Firefox and WebKit on Ubuntu 24 runners, unchanged at tag v1.65.2; caveats: Playwright's runners are large custom ones and run under xvfb. |
| C-023 | **weakened / superseded** (no longer "untested") | A POST to `/repos/{o}/{r}/pulls` with an empty body got GitHub's own 422 validation error, not the proxy's 403, so the path is permitted. A real PR still untested. |
| C-014 | **stands** | deploy-pages v5.0.1 still defaults `artifact_name: github-pages`; v5 change is Node 24 runtime only; caveat on enabling Pages (proxy blocks the Pages API). |
| C-016 | **stands**, with an added caveat | `path` default is still `_site/`; v4+ excludes dot-files by default (v5 adds `include-hidden-files`). |

---

## C-013 — true-scale printing of mm-sized SVG

**Claim as registered:** CSS requires absolute units to be exact in printed output, but WebKit/Safari scales mm-sized SVG images when printing at 100 %, so true scale cannot be assumed in every browser.

**Verdict: weakened.**

### Evidence

1. **"CSS requires" is too strong.** CSS Values and Units Level 4 (W3C Working Draft, 12 March 2024), §absolute lengths: for print media the anchor unit *should* be a physical unit — a recommendation, not a requirement. The W3C "CSS tips" page says absolute units are reliable in print, which is advisory guidance. Re-word the claim to "CSS recommends (should)".
   - https://www.w3.org/TR/css-values-4/#absolute-lengths — licence: W3C permissive document licence (stated in the copyright line).
   - https://www.w3.org/Style/Examples/007/units.html — licence: "Copyright 1994–2025 W3C", link to W3C IPR notice; no named licence.

2. **WebKit bug 249886 is still open.** Status NEW, unassigned, P2, component Images; reported 25 Dec 2022 against Safari 16 / macOS 12; last modified 1 Jan 2023 (Radar import only). No patch. The reporter states Chrome and Firefox print the same files correctly. Single reporter, no confirmation from WebKit staff.
   - https://bugs.webkit.org/show_bug.cgi?id=249886 — footer: no licence text.

3. **A second, older and more general WebKit bug corroborates (and strengthens) the Safari half.** WebKit bug 164201, "CSS millimeters don't correspond to printed millimeters": a 100 mm × 100 mm element prints at about 107.2 mm in Safari, whereas Chrome is correct. Status NEW, reported 30 Oct 2016, last modified 4 May 2020, Radar attached, no fix. This affects *any* element in mm, not only images, so an inline SVG is not a work-round in Safari. Cite this alongside 249886; the claim then becomes "corroborated" rather than "single-source".
   - https://bugs.webkit.org/show_bug.cgi?id=164201 — footer: no licence text.

4. **Chrome prints an inline mm SVG at true size — local experiment.** Headless Chrome 158, `page.pdf()` (A4, zero margins, scale 1), inline `<svg width="100mm" height="50mm" viewBox="0 0 100 50">`. The PDF content stream gives 0.24 × 11.8105 = 2.8345 pt per user unit; 100 mm should be 283.46 pt; measured 283.45 pt (error < 0.01 %). Caveat: `page.pdf()` uses the same Blink print path but is not the interactive print dialogue, and printer drivers/OS dialogues can add their own scaling.

5. **A downloaded standalone .svg opened in Chrome also prints at true size — local experiment.** Same file as a standalone `t100.svg` loaded via `file://` and printed with `page.pdf()`: 0.24 × 11.8125 = 2.835 pt per unit, i.e. 100.0 mm. Not tested in Firefox or Safari (browsers not installable here — see "unreachable" below).

6. **Material omission — both Chrome and Firefox silently shrink content that is wider than the printable page.** This is the main attack on true-scale printing in the "good" browsers:
   - **Chrome — local experiment:** an inline SVG 250 mm wide printed on A4 portrait came out at 0.24 × 9.937 = 2.385 pt per mm, i.e. scaled to 84.1 % (250 mm → about 210 mm, the page width), with no warning. Blink source (`print_context.cc`) applies a "printing maximum shrink factor" (`settings.json5` initial value 1.5) when content overflows.
     - https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/core/page/print_context.cc and `.../core/frame/settings.json5` — licence: BSD-style (Chromium/Apple copyright header).
   - **Firefox — source reading:** `nsPrintSettings::mShrinkToFit` defaults to `true` (`widget/nsPrintSettingsImpl.h`), i.e. the dialogue's "Fit to page width" is on by default. `nsPageContentFrame.cpp` starts the shrink ratio at 1.0 and only lowers it when content's scrollable overflow extends beyond the page width, so content that fits prints at 100 %, and anything wider — including a stray wide element such as a 3D canvas or a toolbar — shrinks the *whole* print job.
     - https://github.com/mozilla-firefox/firefox (commit 4158417d, 4 Dec 2026), files `widget/nsPrintSettingsImpl.h`, `layout/generic/nsPageContentFrame.cpp`, `layout/printing/nsPrintJob.cpp`, `toolkit/components/printing/content/print.js` — licence: MPL 2.0 (file headers).
   - Consequence for the design (D-006): the claim should state that true scale in Chrome/Firefox holds only if (a) every element in the print layout fits within the printable width of the chosen paper and margins, and (b) the user does not change Scale/Fit settings or a driver-level "fit to page". Templates wider than the paper must be tiled, not printed whole. A printed calibration bar (e.g. a 100 mm ruler with "measure this" text) on every sheet is the only end-user check that works in all browsers including Safari.

7. **Chromium history:** the 2016 change "Print with the correct physical dimensions when specified" (Chromium bug 273306) replaced WebKit's old 1.25 page-scaling factor so that cm/mm print at physical size. This explains why Chrome and Safari diverge (Safari kept the inherited behaviour; compare bug 164201's 107 %).
   - https://codereview.chromium.org/1817873002 — licence: not read (page truncated; no footer seen).

### Residual uncertainty
- Safari behaviour on current Safari (bug reports are against Safari 10 and 16); untested here.
- Firefox and Safari standalone-SVG printing untested.

---

## C-021 — WebGL in headless Firefox and WebKit under Playwright on ubuntu-24.04

**Claim as registered:** not established whether headless Firefox and WebKit provide a WebGL context; the app must not depend on WebGL except for the 3D view.

**Verdict: weakened** — the "not established" premise is largely refuted by strong evidence; the defensive design rule is still sound and should be kept.

### Evidence

1. **Playwright's own test suite asserts WebGL in all three engines on Linux.** `tests/library/capabilities.spec.ts`, test `CA-008 should support webgl @smoke`, expects `canvas.getContext('webgl')` to be non-null with **no skip or fixme for any browser or platform**. `CA-009` (WebGL 2) has only one exception, `fixme` for Firefox on Windows. The file is identical at tag **v1.65.2** (the pinned version) and on `main` (commit be9f495d, 4 Dec 2026). No expectation file overrides it (grep of `tests/`).
   - https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/tests/library/capabilities.spec.ts — licence: Apache 2.0 (file header).
2. **Those tests run headless on Ubuntu 24 for Chromium, Firefox and WebKit.** `.github/workflows/tests_primary.yml` job `test_linux`, matrix `browser: [chromium, firefox, webkit]`, `os: playwright-x64-ubuntu24-64-core`, after `npx playwright install --with-deps`. Tests default to headless (`headless: !headed` in `tests/library/playwright.config.ts`).
   - https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/.github/workflows/tests_primary.yml — licence: Apache 2.0 (repository).
3. **Caveats that keep this short of proof for *our* runner:**
   - The runner label is a large custom (64-core) Ubuntu 24 runner, not the standard `ubuntu-24.04` hosted image. Both are software-rendered (no GPU), so Mesa llvmpipe / SwiftShader paths should be the same, but this is inference.
   - Playwright's CI wraps the test command in `xvfb-run` on Linux (`.github/actions/ci-env/exec.sh`, present at v1.65.2). The browsers are still launched headless, but an X server is available; whether WebKit's or Firefox's headless GL path ever touches the X display is not shown. A standard `npx playwright test` on `ubuntu-24.04` without xvfb is therefore not identical.
     - https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/.github/actions/ci-env/exec.sh — licence: Apache 2.0.
4. **Chromium:** Playwright 1.65.2 launches Chromium with `--enable-unsafe-swiftshader` (confirmed in `playwright-core/lib/coreBundle.js` of the installed 1.65.2 and in `chromiumSwitches.ts` on main), which keeps SwiftShader WebGL available after Chrome removed the automatic fallback. Planning spike s04 already observed `webgl: true` in headless Chrome.
5. **Playwright docs:** the only WebGL caveat in the release notes concerns WebKit on GitHub's `macos-13` runners, not Linux (`docs/src/release-notes-js.md`, line ~1702).
6. **Local verification was not possible:** downloading Firefox/WebKit builds failed — `cdn.playwright.dev` and `playwright.download.prss.microsoft.com` are blocked by the sandbox egress proxy (HTTP 403).

### Recommendation
Keep the rule (UI and SVG output must not depend on WebGL), but the claim's confidence can move from "inferred" to "corroborated (indirect)". The cheapest proof is a first CI run that logs `!!canvas.getContext('webgl')` for each project; T-023 should include that.

---

## C-023 — creating a pull request through the session's GitHub proxy

**Claim as registered:** creating a PR via `gh api POST repos/<o>/<r>/pulls` through the session proxy is untested; reading pulls works.

**Verdict: weakened / superseded** — the path is now shown to be permitted by the proxy.

### Evidence
1. **Non-mutating probe (this review).** `gh api -X POST repos/qualitycoding/joining-pipes/pulls` with body `{}`. Response: HTTP 422 from GitHub itself — "Invalid request. "base", "head" weren't supplied", with GitHub's own `documentation_url` (docs.github.com/rest/pulls/pulls#create-a-pull-request). An empty body cannot create a pull request; `pulls?state=all` still returns 0 afterwards. Because the request reached GitHub's validator, the proxy did **not** refuse the path. By contrast, `GET repos/qualitycoding/joining-pipes/pages` in the same session returned the proxy's 403 "Access to this GitHub API path is not permitted through this proxy" (matching spike s05's result for `environments`).
2. **Documentation is consistent but silent on per-path filtering.** The Claude Code cloud-environments page ("GitHub proxy" and "Work with GitHub issues and pull requests" sections) says: REST calls via `gh api` work for attached repositories; GraphQL is refused (so `gh pr create` will fail — it uses GraphQL); pushes of branches are allowed, tag pushes and branch deletions are refused; requests for unattached repositories get a 403 "GitHub access to … is not enabled for this session". The docs do **not** mention the per-path 403 seen for Pages/environments, so the docs cannot be relied on to predict which REST paths are allowed — only probes can. The cloud-session overview also says a PR can be created from the claude.ai/code UI when a session completes.
   - https://code.claude.com/docs/en/cloud-environments.md — licence/footer: not read.
   - https://code.claude.com/docs/en/claude-code-on-the-web — licence/footer: not read.
3. **Remaining risk:** a valid request could still fail for other reasons (head branch not pushed, the session credential lacking `pull_requests: write` on the GitHub App installation). Permissions on the repo object read `push: true, admin: true`, which suggests it would succeed, but that reflects the user's token as substituted by the proxy and is not proof.

### Recommendation
Re-register as: "POST /pulls is permitted by the proxy (422 validation response to an empty body, 2026-12-04); a valid PR creation is untested; `gh pr create` will fail because it uses GraphQL — use `gh api -X POST repos/{o}/{r}/pulls -f title=… -f head=… -f base=main`."

---

## C-014 / C-016 — deploy-pages v5.0.1 and upload-pages-artifact v5.0.0

**Verdicts: C-014 stands; C-016 stands with a caveat.**

### Evidence
1. **deploy-pages v5.0.1 `action.yml`:** `runs.using: node24`; input `artifact_name` default `github-pages`; other inputs (timeout, error_count, reporting_interval, preview) unchanged in meaning from v4.0.5, which used `node20`. Release notes: v5.0.0 (25 Mar) = "Update Node.js version to 24.x" plus maintenance; v5.0.1 (1 Sep) = back-off and jitter on status polling. No breaking change to artifact format or permissions.
   - https://raw.githubusercontent.com/actions/deploy-pages/v5.0.1/action.yml — licence: MIT (repository LICENSE).
   - https://github.com/actions/deploy-pages/releases — footer: "© 2026 GitHub, Inc.", GitHub Terms of Service.
2. **upload-pages-artifact v5.0.0 `action.yml`:** composite action; `path` default `_site/` (so `path: dist` is required — C-016 confirmed); `name` default `github-pages`; tars the directory and uploads via `actions/upload-artifact@bbbca2dd… # v7.0.0` with default zipping (the v7 `archive: false` mode is not used, so the format deploy-pages expects is unchanged). Input `include-hidden-files` default `false`: dot-files and dot-directories are excluded. Release notes: v4.0.0 (14 Aug) made the dot-file exclusion a breaking change; v5.0.0 (10 Apr) bumped upload-artifact to v7 and added `include-hidden-files`.
   - https://raw.githubusercontent.com/actions/upload-pages-artifact/v5.0.0/action.yml — licence: MIT (repository LICENSE).
   - https://github.com/actions/upload-pages-artifact/releases — footer: "© 2026 GitHub, Inc.", GitHub Terms of Service.
3. **Node 24 runtime requirement:** upload-artifact v6 release notes state Node 24 actions need Actions Runner 2.327.1 or later. GitHub-hosted `ubuntu-24.04` runners are auto-updated, so this matters only for self-hosted runners.
   - https://github.com/actions/upload-artifact/releases — footer: "© 2026 GitHub, Inc.", GitHub Terms of Service.

### Caveats to add
- **Dot-files:** anything Vite copies from `public/` whose name starts with "." (e.g. `.well-known/`, `.nojekyll`) will be silently dropped unless `include-hidden-files: true`. `.nojekyll` is not needed for Actions-based Pages deployments, so a standard Vite build is unaffected.
- **Enabling Pages:** the `github-pages` environment and the "Source: GitHub Actions" setting must exist before the first deploy. The session proxy refuses `/pages` and `/environments` (observed above and in s05), so this step must be done by the user in the repository settings, or by `configure-pages` with `enablement: true` and a token with admin rights (the default `GITHUB_TOKEN` cannot enable Pages). This is a dependency of D-011, not a defect in C-014.

No evidence found that v5.0.1/v5.0.0 break a standard build-then-deploy workflow on `ubuntu-24.04`.

---

## Every source opened or queried

| # | Source | Outcome | Reason |
|---|---|---|---|
| 1 | /home/claude/joining-pipes/research/claims.json | used | Claim texts for C-013/014/016/021/023 |
| 2 | research/spikes/s05_api_reach.out | used | Prior proxy reach results (environments 403) |
| 3 | research/spikes/s03_pins.out | used | Pinned versions and SHAs |
| 4 | research/spikes/s04_bundle.out, run.spec.mjs, playwright.config.mjs | corroborating | Prior headless-Chrome WebGL true |
| 5 | https://bugs.webkit.org/show_bug.cgi?id=249886 | used | Status NEW, no fix |
| 6 | https://bugs.webkit.org/show_bug.cgi?id=164201 | used | Older general mm-print bug in Safari, still NEW |
| 7 | https://www.w3.org/Style/Examples/007/units.html | used | Advisory statement on absolute units in print |
| 8 | https://www.w3.org/TR/css-values-4/#absolute-lengths | used | "should", not "must" |
| 9 | https://codereview.chromium.org/1817873002 | corroborating | Chrome's 2016 physical-size print fix |
| 10 | raw.githubusercontent.com chromium/chromium print_context.cc, settings.json5 | used | Blink shrink-on-overflow |
| 11 | chromium.googlesource.com print_context.cc | unreachable | Connection failed (blocked/timeout) |
| 12 | github.com/mozilla-firefox/firefox (sparse clone) | used | Firefox shrink-to-fit default and logic |
| 13 | https://bugzilla.mozilla.org/show_bug.cgi?id=1608053 | not relevant | Duplicate about user's own scaling code |
| 14 | https://support.mozilla.org/en-US/kb/print-web-pages-firefox | unreachable | Site error |
| 15 | https://searchfox.org (search) | unreachable | robots disallowed |
| 16 | https://support.google.com/chrome/answer/1069693 | not relevant | No scale information |
| 17 | Web search: Firefox print fit-to-page-width SVG mm | not relevant | Led to Bugzilla items only; none decisive |
| 18 | Web search: Chrome print scale default | not relevant | Results not decisive; replaced by experiment and source |
| 19 | Web search: Safari print SVG mm | used | Found bug 164201 |
| 20 | Web search: Playwright headless WebKit WebGL Linux | not relevant | Mostly Mozilla/Chromium bugs, not Playwright on Linux |
| 21 | Web search: Playwright headless Firefox WebGL null Linux CI | not relevant | Third-party aggregators; not used |
| 22 | https://github.com/microsoft/playwright/issues/11122 | not relevant | About install-deps on other distros |
| 23 | https://lightrun.com/answers/microsoft-playwright-bug-webgl-is-null-in-firefox-on-ubuntu-2204 | rejected | Page now redirects to an unrelated blog index |
| 24 | github.com/microsoft/playwright (sparse clone, main be9f495d) | used | Capabilities test, CI matrix, xvfb wrapper, Chromium switches, docs |
| 25 | raw.githubusercontent.com microsoft/playwright v1.65.2 capabilities.spec.ts, tests_primary.yml, run-test/action.yml, ci-env/exec.sh | used | Confirms same at pinned tag |
| 26 | gh api repos/microsoft/playwright/contents/… | unreachable | Proxy 403: repository not attached |
| 27 | Local node_modules playwright-core 1.65.2 (browsers.json, coreBundle.js) | used | SwiftShader flag; browser builds (Chromium 159, Firefox 159, WebKit 27.2) |
| 28 | `npx playwright install firefox webkit` | unreachable | cdn.playwright.dev and playwright.download.prss.microsoft.com blocked (403) |
| 29 | Local experiment: Chrome page.pdf, inline 100 mm SVG | used | True size (error < 0.01 %) |
| 30 | Local experiment: Chrome page.pdf, inline 250 mm SVG on A4 | used | Silently scaled to 84.1 % |
| 31 | Local experiment: Chrome page.pdf, standalone .svg via file:// | used | True size |
| 32 | https://code.claude.com/docs/en/claude-code-on-the-web | used | PR creation via UI; proxy holds credentials |
| 33 | https://code.claude.com/docs/en/cloud-environments.md | used | GitHub proxy rules (REST ok, GraphQL refused, push rules) |
| 34 | /root/.ccr/README.md | corroborating | Egress proxy behaviour; not GitHub-path specific |
| 35 | gh api POST repos/qualitycoding/joining-pipes/pulls with `{}` | used | GitHub 422, path permitted; no PR created |
| 36 | gh api repos/qualitycoding/joining-pipes/pages | used | Proxy 403 path not permitted |
| 37 | gh api repos/qualitycoding/joining-pipes (and pulls?state=all) | corroborating | Repo attached; 0 PRs before and after |
| 38 | https://raw.githubusercontent.com/actions/deploy-pages/v5.0.1/action.yml and v4.0.5/action.yml | used | node24; artifact_name default |
| 39 | https://raw.githubusercontent.com/actions/upload-pages-artifact/v5.0.0/action.yml and v3.0.1/action.yml | used | path default `_site/`; hidden files; upload-artifact v7 |
| 40 | raw LICENSE files of deploy-pages and upload-pages-artifact | used | MIT |
| 41 | gh api repos/actions/{deploy-pages,upload-pages-artifact}/releases | unreachable | Proxy 403: repository not attached |
| 42 | https://github.com/actions/deploy-pages/releases | used | v5.0.0/v5.0.1 notes |
| 43 | https://github.com/actions/upload-pages-artifact/releases | used | v4 breaking dot-file change; v5 notes |
| 44 | https://github.com/actions/upload-artifact/releases | used | Node 24 needs runner 2.327.1+; v7 archive input |

## Items possibly worth recording elsewhere
- The session proxy permits `POST /repos/{o}/{r}/pulls` (422 on empty body) while refusing `/pages` and `/environments` (403 "path not permitted"); `gh pr` subcommands fail because they use GraphQL.
- Playwright browser downloads are blocked in the planning sandbox, so Firefox/WebKit cannot be exercised locally; only system Google Chrome is available.
