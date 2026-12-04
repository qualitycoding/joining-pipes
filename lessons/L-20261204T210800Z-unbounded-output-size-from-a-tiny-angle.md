---
id: L-20261204T210800Z-unbounded-output-size-from-a-tiny-angle
title: A tiny valid angle would have produced kilometre-long sheets
status: active
supersedes: []
recurrence_of: L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review
occurrences: 1
severity: High
tags: [domain:geometry, kind:test-gap, phase:specification]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:08:00Z
---
## Trigger
A geometric output whose size scales like 1/sin(angle) or another unbounded function of a valid input.
## What went wrong
Angles down to 0.0001 deg were valid; the template would be about 57 km long and tilePages would make about 775 000 tiles, hanging the page. Found by the second cold read, not by the planner.
## Correction
Added the too-long rule (2(R_o + r_o)/sin θ ≤ 20 m) to validation with frozen cases, and a 60-tile print cap.
## Prevention rule
For every input, compute the output size at the edges of its valid range before freezing the validation rules.
## Detection check
T-007 contains a case at the smallest valid input that asserts a bounded output or a validation error.
## Evidence
premortem/coldread-pass2-dryrun.md item 14.
