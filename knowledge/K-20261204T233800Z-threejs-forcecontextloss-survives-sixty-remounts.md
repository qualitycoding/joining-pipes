---
id: K-20261204T233800Z-threejs-forcecontextloss-survives-sixty-remounts
statement: "Disposing a three.js WebGLRenderer with forceContextLoss() across 60 invalid-then-valid input cycles in headless Chromium left one canvas and produced no console error or context warning; a context lost while the page is open renders again after restoreContext."
status: current
supersedes: []
tags: [subject:playwright-headless-webgl, tech:threejs, phase:verification]
applies_to_version: three 0.187.0, Chromium via Playwright 1.65.2
source: { url: "", doi: "", title: "reviews/ADVERSARIAL_REVIEW.md", locator: "B2, B7", accessed: "2026-12-04", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:38:00Z
---
Observed by one reviewer; the scratch script is not in the repository. A lost context leaves the view blank while data-state stays ready.
