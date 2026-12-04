# Amendment 1: Node 26 instead of Node 22 (owner's instruction, 2026-12-04 21:28)

Scope: runtime pin only (D-029). No interface, decision about the app, or frozen file changed.

- Checked: Node 26 release status and support dates; the newest 26.x; availability to `actions/setup-node`; the engines ranges of every pinned package; installing Node 26 in the sandbox; the full green proof under Node 26 from a clean `npm ci`; `npm audit`; actionlint after the workflow change.
- Results: C-027 (new), C-018 (updated); spikes s23 (pins, engines) and s24 (green proof: 128 unit, build check, 15 Chrome browser tests, 0 vulnerabilities); s07 refreshed.
- Files changed: `package.json` engines, `plan/templates/ci.yml`, `plan/templates/pages.yml`, `plan/ENVIRONMENT.md`, `plan/PLAN.md` (S-000 probe, S-006 README note, status header), `plan/DECISIONS.md` (D-013 waiver wording, decision rule, D-029), `premortem/RISK_REGISTER.md` (R-021 updated), claims, knowledge items and source register.

## Sources checked

| # | Source | URL | Accessed | Outcome | Reason |
|---|---|---|---|---|---|
| 1 | Node.js Releases | https://nodejs.org/about/releases/ | 2026-12-04 | used | v26 Lithium listed as LTS |
| 2 | Evolving the Node.js Release Schedule | https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule | 2026-12-04 | corroborating | Node 26 LTS from October 2026 |
| 3 | Node.js 26.0.0 release notes | https://nodejs.org/en/blog/release/v26.0.0 | 2026-12-04 | corroborating | release and planned LTS |
| 4 | endoflife.date: Node.js | https://endoflife.date/nodejs | 2026-12-04 | used | security support to 30 April 2029 |
| 5 | npm package node@26.14.0 | https://registry.npmjs.org/node | 2026-12-04 | used | sandbox install (s24) |
| 6 | actions/node-versions tags | https://github.com/actions/node-versions | 2026-12-04 | used | 26.14.0-46561881984 (s23) |
| 7 | npm registry metadata (engines) | https://registry.npmjs.org/ | 2026-12-04 | used | s23 |
| 8 | Web search: Node.js 26 LTS release schedule end of life | search | 2026-12-04 | used | led to 1 to 4 |
