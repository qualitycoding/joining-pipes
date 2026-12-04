---
id: K-20261204T233600Z-vite-build-drops-threejs-licence-banner
statement: "A Vite 8.4.1 production build of an app importing three 0.187.0 contains no licence banner or copyright line in its minified chunk, so the MIT notice must be shipped separately (for example from public/)."
status: current
supersedes: []
tags: [subject:vite-threejs-bundling, tech:vite, tech:threejs, phase:release]
applies_to_version: vite 8.4.1, three 0.187.0
source: { url: "", doi: "", title: "reviews/CODE_REVIEW.md", locator: "M-1: grep -c '@license|Copyright' dist/assets/scene3d-*.js returned 0; dist/ held index.html and two JS files", accessed: "2026-12-04", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:36:00Z
---
Observed by the code reviewer on the build at head 385fb16. Which tool removes the banner (minifier or bundler) was not isolated. Fixed by public/THIRD_PARTY_NOTICES.txt, which Vite copies to dist/ unchanged.
