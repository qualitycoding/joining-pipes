---
id: L-20261204T210300Z-svg-text-checked-by-textcontent-overflowed-the-sheet
title: SVG text was tested by its content, so text running off the sheet passed
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Critical
tags: [tech:svg, kind:test-gap, phase:specification]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:03:00Z
---
## Trigger
Instructions are printed as SVG <text> on a sheet of fixed physical size, and tests check them with textContent.
## What went wrong
The torch, orientation and design texts were single lines wider than the sheet (199 mm on a 127 mm hole sheet); every test passed because textContent ignores layout, so the tilt angles would have been cut off on paper.
## Correction
Wrapped texts into tspans with a width rule, set a minimum sheet width, and added T-029, which measures getBBox of every text in real browsers; shown failing when the wrapping is broken (s18).
## Prevention rule
Test any printed or drawn text by measuring its rendered box against the sheet in a real browser, not only by its content.
## Detection check
A browser test calls getBBox on every text element of each output sheet and fails on overflow; a mutation that breaks wrapping makes it fail.
## Evidence
premortem/round-2.md P2-1; research/spikes/s18_t029_mutation.out.
