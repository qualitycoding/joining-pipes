---
id: K-20261204T233900Z-chromium-prints-one-pdf-page-per-180x257-mm-tile
statement: "In Chromium, SVG tiles sized 180 x 257 mm printed with preferCSSPageSize give one PDF page per tile (page counts 5, 4, 5, 8, 12, 2, 2, 42, 25 equal the tile counts for nine designs), and a downloaded SVG's 100 mm bar renders at 377.95 px."
status: current
supersedes: []
tags: [subject:svg-print-scale, tech:svg, phase:verification]
applies_to_version: Chromium via Playwright 1.65.2 (Safari not tested)
source: { url: "", doi: "", title: "reviews/ADVERSARIAL_REVIEW.md", locator: "D1, D3", accessed: "2026-12-04", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:39:00Z
---
Safari and Firefox were not exercised; the earlier planning item records the Safari print-size bugs. Tile counts for the default design are 5, of which 2 print no drawing (adversarial L-1, accepted as R-033).
