---
id: K-20261204T234100Z-computeall-and-redraw-timings-in-node-26-and-chromium
statement: "computeAll takes a best of 2.2 to 2.7 ms in Node 26.13.0 for hard inputs (at most 1 479 points per curve), and a Chromium input-to-finish redraw with 3D on takes a median of 13.4 ms (default), 20.2 ms (10000 x 10000 at 90 degrees) and 15.9 ms (tangent offset)."
status: current
supersedes: []
tags: [subject:pipe-intersection-geometry, tech:vitest, phase:verification]
applies_to_version: Node 26.13.0, Chromium via Playwright 1.65.2
source: { url: "", doi: "", title: "reviews/ADVERSARIAL_REVIEW.md", locator: "C4, B8; EXECUTION_LOG.md S-001 row (best about 3 ms)", accessed: "2026-12-04", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:41:00Z
---
Replaces nothing: the earlier item measured 4096 samples in Node 22.23.5 at 8.1 ms. A single random-run spike reached 19.8 ms (the budget is best of 20). T-011 and T-021 passed in CI.
