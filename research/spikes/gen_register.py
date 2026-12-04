"""Builds research/rounds/round-1.md 'Sources checked', research/SOURCES.md, the knowledge items
generated from research/claims.json (R2), and the R7 source register, from one source table.
Run from the repository root: python3 research/spikes/gen_register.py
"""
import json, pathlib, re

RUN = "gen-20261204T153623Z-pipe-intersection-pages-app"
ACC = "2026-12-04"
NR = "not read"
# (title/owner, url, version/date, tier, outcome, content, claims, licence (where read), permitted use, access notes)
S = [
 ("Geometric Equations for Zero-Gap Circular Pipe Intersections, the owner", "docs/research/Pipe_Intersection_Geometry_Equations.pdf", "sha256 e1362a61", "3", "used", "Derives the coping equation, 3D curve, unrolled hole, regimes, wall-thickness envelope and a worked example; all equations used were re-derived or checked by spikes.", "C-001 to C-008", "none stated; the owner's own document, added to the repository at the owner's request (read: whole PDF)", "redistribute (owner's material)", "none"),
 ("CSS tips: em, px, pt, cm, in, W3C", "https://www.w3.org/Style/Examples/007/units.html", "updated 2025-10-02", "2", "used", "States the fixed ratios between absolute units and advice on absolute units in print.", "C-012, C-013", "W3C copyright line with IPR link (page footer, read by R5)", "quote briefly with attribution", "none"),
 ("CSS Length Explained, Mozilla Hacks", "https://hacks.mozilla.org/2013/09/css-length-explained/", "2013-09", "3", "corroborating", "Explains the CSS reference pixel at 96 dpi.", "C-012", NR, "read only", "search snippet only"),
 ("CSS Units of Measure, Microsoft Learn (archived)", "https://learn.microsoft.com/en-us/previous-versions/msdn10/jj687762(v=msdn.10)", "archived", "3", "not relevant", "Lists mm as about 3.780 px; duplicates the W3C relation.", "none", NR, "read only", "search snippet only"),
 ("CSS unit guide, freeCodeCamp", "https://www.freecodecamp.org/news/css-unit-guide/", "undated", "4", "not relevant", "General unit guide.", "none", NR, "read only", "search snippet only"),
 ("WebKit Bugzilla 249886: Images are scaled for printing", "https://bugs.webkit.org/show_bug.cgi?id=249886", "reported 2022-12-25, status NEW", "2", "used", "Safari prints images sized in mm larger than true size at 100 % scale; Chrome and Firefox reported correct.", "C-013", "no licence shown in footer (R5)", "read only", "none"),
 ("WebKit Bugzilla 164201: CSS millimeters don't correspond to printed millimeters", "https://bugs.webkit.org/show_bug.cgi?id=164201", "reported 2016-10-30, status NEW", "2", "used", "A 100 mm element prints at about 107 mm in Safari; no fix.", "C-013", "no licence shown in footer (R5)", "read only", "none"),
 ("CSS Values and Units Level 4, W3C", "https://www.w3.org/TR/css-values-4/#absolute-lengths", "WD 2024-03-12", "1", "used", "For print the anchor unit should be physical (a recommendation).", "C-013", "W3C document licence (copyright line, read by R5)", "quote briefly with attribution", "none"),
 ("Chromium code review 1817873002: print with correct physical dimensions", "https://codereview.chromium.org/1817873002", "2016", "2", "corroborating", "Chrome's change that made mm print at physical size.", "C-013", NR, "read only", "page truncated"),
 ("Blink print_context.cc and settings.json5, Chromium", "https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/core/page/print_context.cc", "main, 2026-12-04", "1", "used", "Applies a maximum shrink factor when content overflows the page.", "C-024", "BSD-style (file header, R5)", "read only", "none"),
 ("Blink print_context.cc on googlesource", "https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/page/print_context.cc", "n/a", "1", "unreachable", "Mirror of the file above.", "none", NR, "read only", "connection failed"),
 ("Firefox source: print settings and page content frame, Mozilla", "https://github.com/mozilla-firefox/firefox", "commit 4158417d", "1", "used", "Shrink-to-fit defaults to true and only reduces scale when content overflows the page width.", "C-024", "MPL-2.0 (file headers, R5)", "read only", "sparse clone"),
 ("Bugzilla 1608053, Mozilla", "https://bugzilla.mozilla.org/show_bug.cgi?id=1608053", "n/a", "2", "not relevant", "About a user's own scaling code.", "none", NR, "read only", "none"),
 ("Print web pages in Firefox, Mozilla Support", "https://support.mozilla.org/en-US/kb/print-web-pages-firefox", "n/a", "3", "unreachable", "Help page on Firefox printing.", "none", NR, "read only", "site error"),
 ("Searchfox", "https://searchfox.org", "n/a", "3", "unreachable", "Code search for Firefox.", "none", NR, "prohibited (robots disallow automated access)", "robots disallowed"),
 ("Print in Chrome, Google Help", "https://support.google.com/chrome/answer/1069693", "n/a", "3", "not relevant", "No scale information.", "none", NR, "read only", "none"),
 ("Playwright issue 11122", "https://github.com/microsoft/playwright/issues/11122", "n/a", "2", "not relevant", "Install-deps on other distributions.", "none", NR, "read only", "none"),
 ("Lightrun answer page on Firefox WebGL in Playwright", "https://lightrun.com/answers/microsoft-playwright-bug-webgl-is-null-in-firefox-on-ubuntu-2204", "n/a", "4", "rejected", "Redirects to an unrelated blog index.", "none", NR, "read only", "redirect"),
 ("Playwright capabilities tests v1.65.2, Microsoft", "https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/tests/library/capabilities.spec.ts", "v1.65.2", "1", "used", "Test CA-008 expects a WebGL context in all three engines.", "C-021", "Apache-2.0 (file header)", "adapt with attribution", "none"),
 ("Playwright CI workflow tests_primary.yml v1.65.2, Microsoft", "https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/.github/workflows/tests_primary.yml", "v1.65.2", "1", "used", "Linux matrix runs all three browsers headless on custom Ubuntu 24 runners.", "C-021", "Apache-2.0 (repository)", "adapt with attribution", "none"),
 ("Playwright ci-env exec.sh v1.65.2, Microsoft", "https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/.github/actions/ci-env/exec.sh", "v1.65.2", "1", "corroborating", "Wraps Linux test runs in xvfb-run.", "C-021", "Apache-2.0 (repository)", "adapt with attribution", "none"),
 ("Playwright repository main, Microsoft", "https://github.com/microsoft/playwright", "main be9f495d", "1", "corroborating", "Chromium switches include --enable-unsafe-swiftshader; release notes WebGL caveat concerns macOS only.", "C-021", "Apache-2.0 (repository)", "adapt with attribution", "sparse clone"),
 ("Playwright browser download hosts", "https://cdn.playwright.dev", "n/a", "1", "unreachable", "Browser binary downloads for Firefox and WebKit.", "C-011", NR, "read only", "blocked by sandbox egress (HTTP 403)"),
 ("Claude Code docs: Claude Code on the web, Anthropic", "https://code.claude.com/docs/en/claude-code-on-the-web", "2026-12", "1", "used", "Pull requests can be created from the web UI; proxy holds credentials.", "C-023", NR, "read only", "none"),
 ("Claude Code docs: cloud environments, Anthropic", "https://code.claude.com/docs/en/cloud-environments.md", "2026-12", "1", "used", "GitHub proxy: REST via gh api works, GraphQL refused, push rules.", "C-023", NR, "read only", "none"),
 ("GitHub REST API through the session proxy (probes s05 and R5)", "https://api.github.com/repos/qualitycoding/joining-pipes", "2026-12-04", "1", "used", "runs, check-runs, status, pulls readable; POST pulls reaches GitHub (422 on an empty body); pages, environments and Actions settings refused (403).", "C-015, C-019, C-023", "GitHub Terms of Service", "read only", "per-path proxy filtering"),
 ("GitHub Docs: Using custom workflows with GitHub Pages", "https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages", "2026-12", "1", "used", "deploy-pages needs pages: write and id-token: write, needs the build job, uses the github-pages environment.", "C-014", NR, "read only", "search result text"),
 ("actions/deploy-pages v5.0.1, GitHub", "https://github.com/actions/deploy-pages/blob/v5.0.1/README.md", "v5.0.1 (368f8252)", "1", "used", "Permissions, environment and artifact name for deployment; runs on node24.", "C-014, C-017", "MIT (LICENSE file at tag)", "adapt with attribution", "shallow clone"),
 ("actions/deploy-pages releases, GitHub", "https://github.com/actions/deploy-pages/releases", "2026-12", "2", "corroborating", "v5 changes are the Node 24 move and polling back-off.", "C-014", "GitHub Terms of Service (footer, R5)", "read only", "none"),
 ("actions/upload-pages-artifact v5.0.0, GitHub", "https://github.com/actions/upload-pages-artifact/blob/v5.0.0/action.yml", "v5.0.0 (fc324d35)", "1", "used", "Default path _site/, artifact name github-pages, hidden files excluded by default.", "C-016, C-017", "MIT (LICENSE file at tag)", "adapt with attribution", "shallow clone"),
 ("actions/upload-pages-artifact releases, GitHub", "https://github.com/actions/upload-pages-artifact/releases", "2026-12", "2", "corroborating", "v4 dot-file exclusion; v5 include-hidden-files.", "C-016", "GitHub Terms of Service (footer, R5)", "read only", "none"),
 ("actions/upload-artifact releases, GitHub", "https://github.com/actions/upload-artifact/releases", "2026-12", "2", "corroborating", "Node 24 actions need runner 2.327.1 or later (self-hosted only).", "C-017", "GitHub Terms of Service (footer, R5)", "read only", "none"),
 ("actions/configure-pages v6.0.0, GitHub", "https://github.com/actions/configure-pages/blob/v6.0.0/action.yml", "v6.0.0 (45bfe019)", "1", "used", "enablement needs a token other than GITHUB_TOKEN.", "C-015, C-017", "MIT (LICENSE file at tag)", "adapt with attribution", "shallow clone"),
 ("actions/setup-node v7.2.0, GitHub", "https://github.com/actions/setup-node/blob/v7.2.0/action.yml", "v7.2.0 (8fccf151)", "1", "used", "Inputs node-version and cache; runs on node24.", "C-017", "MIT (LICENSE file at tag)", "adapt with attribution", "shallow clone"),
 ("actions/checkout v7.0.1, GitHub", "https://github.com/actions/checkout/blob/v7.0.1/action.yml", "v7.0.1 (3d3c42e5)", "1", "used", "Runs on node24.", "C-017", "MIT (LICENSE file at tag)", "adapt with attribution", "shallow clone"),
 ("actions/upload-artifact v7.0.2, GitHub", "https://github.com/actions/upload-artifact/blob/v7.0.2/action.yml", "v7.0.2 (cf430e03)", "1", "not relevant", "Resolved as a candidate pin; the final workflows do not use it.", "C-017", "MIT (LICENSE file at tag)", "adapt with attribution", "shallow clone"),
 ("actions/node-versions tags, GitHub", "https://github.com/actions/node-versions", "tag 22.23.5-43134205651", "1", "used", "setup-node can supply Node 22.23.5.", "C-018", NR, "read only", "git ls-remote"),
 ("Node.js distribution index", "https://nodejs.org/dist/v22.23.5/SHASUMS256.txt", "v22.23.5", "1", "unreachable", "Checksums of Node 22.23.5.", "C-018", NR, "read only", "blocked by sandbox egress (HTTP 403)"),
 ("npm registry metadata (vite, vitest, @playwright/test, playwright, three, jsdom, @vitest/coverage-v8, eslint)", "https://registry.npmjs.org/", "2026-12-04", "1", "used", "Versions, licences, engines and peer ranges of the pinned packages.", "C-018", "per package: MIT (vite, vitest, three, jsdom), Apache-2.0 (Playwright) from package metadata", "redistribute (bundled three.js under MIT with notice)", "none"),
 ("actions/runner-images README, GitHub", "https://github.com/actions/runner-images", "2026-12-04", "1", "used", "ubuntu-24.04 is a current x64 label; ubuntu-latest maps to it.", "C-020", NR, "read only", "none"),
 ("actionlint-py 1.7.9.24 (PyPI)", "https://pypi.org/project/actionlint-py/", "1.7.9.24", "1", "used", "Wrapper that installs actionlint 1.7.9, used to lint the workflow templates.", "none", NR, "read only", "pip install"),
 ("SymPy 1.14.0 (PyPI)", "https://pypi.org/project/sympy/", "1.14.0", "1", "used", "Computer algebra used by spike S01.", "C-001 to C-005", NR, "read only", "pip install"),
 ("Node.js Releases, OpenJS Foundation", "https://nodejs.org/about/releases/", "2026-12-04", "1", "used", "Release table lists v26 'Lithium' as LTS and describes the move to one major release a year from 27.", "C-027", NR, "read only", "search result text"),
 ("Evolving the Node.js Release Schedule, Node.js Releasers", "https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule", "2026", "1", "corroborating", "Node 26 released April 2026 and enters LTS in October 2026; from 27 every release becomes LTS.", "C-027", NR, "read only", "search result text"),
 ("Node.js 26.0.0 (Current) release notes", "https://nodejs.org/en/blog/release/v26.0.0", "2026-05-05", "1", "corroborating", "Announces Node 26 and its planned October LTS entry.", "C-027", NR, "read only", "search result text"),
 ("endoflife.date: Node.js", "https://endoflife.date/nodejs", "2026-10", "3", "used", "Node 26 security support ends 30 April 2029.", "C-027", NR, "read only", "search result text"),
 ("npm package node@26.14.0", "https://registry.npmjs.org/node", "26.14.0", "1", "used", "Installs the Node 26.14.0 binary in the sandbox (s24).", "C-027", NR, "read only", "npm install"),
 ("Web search: Node.js 26 LTS release schedule end of life", "search:Node.js 26 LTS release schedule end of life", ACC, "4", "used", "Led to the Node.js release pages and endoflife.date.", "C-027", "n/a", "n/a", "none"),
 ("Web search: CSS absolute length units mm 96 px per inch", "search:CSS absolute length units mm 96 px per inch W3C CSS Values", ACC, "4", "used", "Led to the W3C tips page.", "C-012", "n/a", "n/a", "none"),
 ("Web search: GitHub Pages custom workflow deploy-pages permissions", "search:GitHub Pages custom workflow deploy-pages permissions pages write id-token", ACC, "4", "used", "Led to GitHub Docs and the deploy-pages README.", "C-014", "n/a", "n/a", "none"),
 ("Web search: print SVG actual size browser scale", "search:print SVG actual size browser scale 100% fit to page millimetres", ACC, "4", "used", "Led to WebKit bug 249886.", "C-013", "n/a", "n/a", "none"),
 ("Web search (R5): Safari print SVG mm", "search:Safari print SVG mm", ACC, "4", "used", "Led to WebKit bug 164201.", "C-013", "n/a", "n/a", "none"),
 ("Web search (R5): Firefox print fit-to-page-width SVG mm", "search:Firefox print fit-to-page-width SVG mm", ACC, "4", "not relevant", "Bugzilla items, none decisive.", "none", "n/a", "n/a", "none"),
 ("Web search (R5): Chrome print scale default", "search:Chrome print scale default", ACC, "4", "not relevant", "Not decisive; replaced by experiment.", "none", "n/a", "n/a", "none"),
 ("Web search (R5): Playwright headless WebKit WebGL Linux", "search:Playwright headless WebKit WebGL Linux", ACC, "4", "not relevant", "Mostly browser-vendor bugs.", "none", "n/a", "n/a", "none"),
 ("Web search (R5): Playwright headless Firefox WebGL null Linux CI", "search:Playwright headless Firefox WebGL null Linux CI", ACC, "4", "not relevant", "Third-party aggregators.", "none", "n/a", "n/a", "none"),
]

def rounds_md():
    out = ["## Sources checked", "", "| # | Source | URL | Accessed | Outcome | Reason |", "|---|---|---|---|---|---|"]
    for i, s in enumerate(S, 1):
        out.append(f"| {i} | {s[0]} | {s[1]} | {ACC} | {s[4]} | {s[5]} |")
    return "\n".join(out)

def register():
    from collections import Counter
    c = Counter(s[4] for s in S)
    unk = sum(1 for s in S if s[7] in (NR,) or s[7].startswith("none stated") or s[7] == "unknown")
    statement = (f"Source register for the joining-pipes planning research (run {RUN}): {len(S)} external sources checked, "
                 + ", ".join(f"{v} {k}" for k, v in sorted(c.items())) + f"; {unk} have a licence not read or none stated.")
    head = ["---", f"id: K-20261204T180000Z-source-register-joining-pipes", f"statement: \"{statement}\"", "status: current", "supersedes: []",
            "tags: [subject:pipe-intersection-geometry, domain:pipe-fabrication, tech:github-pages, phase:research, kind:source-register]",
            "applies_to_version: version-independent",
            f"source: {{ url: \"\", doi: \"\", title: \"Source register, run {RUN}\", locator: \"table below\", accessed: {ACC}, tier: n/a }}",
            "confidence: verified", "derived_from: [" + ", ".join(f"C-{i:03d}" for i in range(1, 28)) + "]",
            "discovered_by: planner", f"run: {RUN}", "recorded_at: 2026-12-04T18:00:00Z", "---"]
    tbl = ["| # | Source (title, owner) | URL or DOI | Version or date | Accessed | Tier | Outcome | Content (own words) | Claims | Licence or terms (read where) | Permitted use | Access notes |",
           "|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for i, s in enumerate(S, 1):
        tbl.append(f"| {i} | {s[0]} | {s[1]} | {s[2]} | {ACC} | {s[3]} | {s[4]} | {s[5]} | {s[6]} | {s[7]} | {s[8]} | {s[9]} |")
    return "\n".join(head + tbl) + "\n", statement

SUBJ = {
 "mathematical": "subject:pipe-intersection-geometry", "numerical": "subject:pipe-intersection-geometry",
}
TAGS = {
 "C-027": "subject:nodejs-release-lines, tech:nodejs",
 "C-009": "subject:pipe-intersection-geometry, tech:nodejs", "C-010": "subject:vite-threejs-bundling, tech:vite, tech:threejs",
 "C-011": "subject:sandbox-environment, tech:playwright", "C-012": "subject:svg-print-scale, tech:svg", "C-013": "subject:svg-print-scale, tech:svg",
 "C-014": "subject:github-pages, tech:github-actions", "C-015": "subject:github-pages, tech:github-actions", "C-016": "subject:github-pages, tech:github-actions",
 "C-017": "subject:github-actions-pins, tech:github-actions", "C-018": "subject:vite-vitest-node-compat, tech:nodejs, tech:vite, tech:vitest",
 "C-019": "subject:github-access-from-sandbox, tech:github-actions", "C-020": "subject:github-hosted-runner-labels, tech:github-actions",
 "C-021": "subject:playwright-headless-webgl, tech:playwright", "C-022": "subject:vite-vitest-node-compat, tech:vitest",
 "C-023": "subject:github-access-from-sandbox, tech:github", "C-024": "subject:svg-print-scale, tech:svg",
}
VER = {"C-027": "Node.js 26.14.0 (2026-12-04)", "C-010": "vite 8.4.1, three 0.187.0", "C-011": "Playwright 1.65.2", "C-014": "actions/deploy-pages v5.0.1", "C-015": "actions/configure-pages v6.0.0",
       "C-016": "actions/upload-pages-artifact v5.0.0", "C-017": "tags as listed", "C-018": "npm registry 2026-12-04", "C-019": "session proxy 2026-12-04",
       "C-020": "runner-images 2026-12-04", "C-021": "Playwright 1.65.2", "C-022": "vitest 5.1.2, jsdom 31.0.1", "C-023": "session proxy 2026-12-04",
       "C-009": "Node v22.23.5", "C-024": "Chrome 158, Firefox main 4158417d"}

def items(claims):
    out = {}
    for k, c in enumerate(claims):
        cid = c["id"]
        tags = SUBJ.get(c["kind"]) or TAGS.get(cid, "subject:pipe-intersection-geometry")
        if c["kind"] in ("mathematical", "numerical"):
            tags += ", domain:geometry, domain:pipe-fabrication"
        tags += ", phase:research"
        src = c["sources"][0] if c["sources"] else {"url": "", "title": "inferred", "locator": "", "tier": 4}
        kid = f"K-20261204T17{k:02d}00Z-{cid.lower()}"
        stmt = c["claim"].replace('"', "'")
        body = ["---", f"id: {kid}", f"statement: \"{stmt}\"", "status: current", "supersedes: []", f"tags: [{tags}]",
                f"applies_to_version: {VER.get(cid, 'version-independent')}",
                f"source: {{ url: \"{src['url']}\", doi: \"\", title: \"{src['title']}\", locator: \"{src['locator']}\", accessed: \"{ACC}\", tier: {src['tier']} }}",
                f"confidence: {c['confidence']}", f"derived_from: [{cid}]", "discovered_by: planner", f"run: {RUN}", f"recorded_at: 2026-12-04T17:{k:02d}:00Z", "---",
                f"Generated mechanically from research/claims.json ({cid}). Further sources are listed in the claim."]
        out[kid] = "\n".join(body) + "\n"
    return out

if __name__ == "__main__":
    root = pathlib.Path(".")
    claims = json.load(open("research/claims.json"))
    (root / "knowledge").mkdir(exist_ok=True)
    for kid, text in items(claims).items():
        (root / "knowledge" / f"{kid}.md").write_text(text, encoding="utf-8")
    reg, statement = register()
    (root / "knowledge" / "K-20261204T180000Z-source-register-joining-pipes.md").write_text(reg, encoding="utf-8")
    (root / "research" / "rounds" / "_sources_checked.md").write_text(rounds_md() + "\n", encoding="utf-8")
    print(statement)
