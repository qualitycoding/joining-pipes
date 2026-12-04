---
id: K-20261204T234000Z-print-tile-count-at-the-validated-maxima
statement: "With the validated input limits the tile count can reach 9 527 (10000 mm by 10000 mm pipes at 90 degrees: 4 810 template and 4 717 hole tiles), and 664 of 4 425 valid random inputs exceed the 60-tile print cap; building all tiles first costs about 577 MB of SVG text in Node."
status: current
supersedes: []
tags: [subject:svg-print-scale, subject:pipe-intersection-geometry, tech:svg, phase:verification]
applies_to_version: joining-pipes 0.1.0
source: { url: "", doi: "", title: "reviews/ADVERSARIAL_REVIEW.md", locator: "C6, D5", accessed: "2026-12-04", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:40:00Z
---
Fixed by computing the tile count before building (tileCount, T-037). Figures come from scratch scripts that are not in the repository.
