# Pipe intersection app with flat cutting templates

Static GitHub Pages app: two round pipes, the angle between them, wall thicknesses, an offset and a seating choice go in; the 3D join, the branch wrap-around template and the main-pipe hole come out, as true-scale SVG and A4 tiles.

**Before merging: set Settings → Pages → Source to GitHub Actions.**

## Steps completed
S-000 to S-006 (geometry, validation, SVG patterns and A4 tiles, page, 3D view, documentation and licences), S-CI, S-REVIEW, S-ADVERSARIAL, S-INTEGRATE. S-MUTATE is omitted by D-012. S-RELEASE (gate G-002) follows this pull request. Details: `EXECUTION_LOG.md`.

## Checks (head of the implementation branch before this branch was cut: cd03d12, ci run 47436809979)
- 168 unit tests in 9 files, the build check (`scripts/check-build.mjs`), `npm audit`, the freeze check (13 frozen files) and the browser tests in Chromium, Firefox, WebKit, mobile Chromium and mobile WebKit all passed.
- Geometry about 3 ms against a 20 ms budget; redraw median about 15 ms against 100 ms (local Chromium).

## Reviews
- `reviews/CODE_REVIEW.md` (independent agent): 0 Critical, 0 High, 3 Medium, 9 Low. All fixed or accepted (R-031, R-032).
- `reviews/ADVERSARIAL_REVIEW.md` (independent agent): 0 Critical, 0 High, 2 Medium, 5 Low, 5 notes. Fixed or accepted (R-033). Decisions D-030 and D-031; frozen tests T-034 to T-038 were added through the amendment procedure; no existing frozen test changed.

## Deviations (`DEVIATIONS.md`)
Node 26.13.0 locally against the 26.14.0 pin (CI uses 26.14.0); npm 11.20.0 locally; repository-local git identity; bundled Chromium instead of system Chrome for local browser runs; a copy of the three.js notice served from the site root; branch-name placeholder wording.

## Gates
None open. G-002 (enable Pages, merge, check the live site) is the owner's. Nothing is merged, tagged or released by this pull request's author.

## Branches
Planning and process records are on `gen-20261204T153623Z-pipe-intersection-pages-app` and `impl-gen-20261204T153623Z-pipe-intersection-pages-app`; this pull request is from `pr-gen-20261204T153623Z-pipe-intersection-pages-app`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_015ToSKvDKfQBAtHvvn6zZCa
