---
id: L-20261204T234000Z-bundled-library-licence-notice-missing-from-the-built-site
title: The built site shipped three.js without its MIT notice
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:vite, tech:threejs, kind:scope, phase:specification]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:40:00Z
---
## Trigger
A static build bundles a third-party library whose licence requires the notice to accompany copies.
## What went wrong
The source register already records three.js as MIT with permitted use 'redistribute', and S-006 wrote THIRD_PARTY_NOTICES.md into the repository, but no step or build check put the notice into dist/. Code review M-1 found `grep -c '@license|Copyright' dist/assets/scene3d-*.js` returned 0 and dist/ held only index.html and two JS files. Fixed in S-REVIEW with public/THIRD_PARTY_NOTICES.txt and a footer link. check-build.mjs is frozen and still has no assertion that the notice is in dist/.
## Correction
Added public/THIRD_PARTY_NOTICES.txt and a footer link (DEVIATIONS.md row 5).
## Prevention rule
For every bundled dependency whose licence requires a notice, add a plan step that copies the notice into the deployed output and a check that fails when it is absent from dist/.
## Detection check
After `npm run build`, grep dist/ for the licence text of each bundled package.
## Evidence
reviews/CODE_REVIEW.md M-1; DEVIATIONS.md; research source register row 39; commit 601f964.
