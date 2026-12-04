---
id: K-20261204T233700Z-playwright-bundled-chromium-runs-webgl-without-system-chrome
statement: "In a sandbox without google-chrome, Playwright 1.65.2's bundled Chromium (chromium-1255, no channel) runs the WebGL e2e tests headless: 10 chromium tests pass, and 5 of 10 mobile-chromium tests pass with 5 skipped as designed."
status: current
supersedes: []
tags: [subject:playwright-headless-webgl, tech:playwright, phase:implementation]
applies_to_version: @playwright/test 1.65.2
source: { url: "", doi: "", title: "EXECUTION_LOG.md and DEVIATIONS.md", locator: "S-005 row; DEVIATIONS row 4", accessed: "2026-12-04", tier: 1 }
confidence: verified
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:37:00Z
---
Supplements the planning item that said system Chrome was used; the implementation sandbox had no google-chrome. Firefox and WebKit still ran only in CI. Chromium on software GL logs a 'GPU stall due to ReadPixels' driver warning that is not a console error (adversarial review N-4).
