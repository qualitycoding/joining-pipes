---
id: L-20261204T210400Z-cutting-instructions-from-the-research-were-not-on-the-template
title: Physical cutting instructions from the research were not on the output
status: active
supersedes: []
recurrence_of: null
occurrences: 3
severity: Critical
tags: [domain:pipe-fabrication, kind:scope, phase:specification]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:04:00Z
---
## Trigger
A tool produces templates that people cut metal from, and the research note gives instructions beyond the curve (torch direction, orientation, which side to keep).
## What went wrong
The plan drew the curves only: no torch-direction instruction (a square cut leaves a set-in hole 13 mm too narrow), no orientation or handedness marks (a mirrored template is up to 43 mm out), no keep/waste legend (cutting the wrong line leaves the branch 8 mm short).
## Correction
D-026 and D-028 put the design data, orientation, legend, keep/waste labels and torch angles on every sheet and tile, with mirror and flip checks (T-014, T-015, T-028).
## Prevention rule
For every output a person will cut or build from, list each physical instruction the research gives (tool direction, orientation, keep/waste, datum) and require each on the output with a frozen test.
## Detection check
TRACEABILITY.md maps each research instruction to a test that reads it from the output.
## Evidence
premortem/round-1.md P1-1, P1-4; premortem/round-2.md P2-3, P2-4, P2-5.
