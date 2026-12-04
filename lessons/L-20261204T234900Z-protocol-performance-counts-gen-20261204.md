---
id: L-20261204T234900Z-protocol-performance-counts-gen-20261204
title: Protocol performance counts for the joining-pipes run (no change proposed)
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [kind:protocol, phase:retrospective]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:49:00Z
---
## Trigger
Several runs are to be read together.
## What went wrong
Counts: pre-mortem rounds 2 (18 and 12 findings; 9 and 7 Critical or High); cold-read passes 2 (48 and 25 items); assumption audit 50 items, 21 confirmed, 2 falsified, 29 unverifiable; CI 15 completed runs, 0 failed; conditional gates G-PR, G-BUDGET and G-ACTIONS not opened; G-002 answered in round 1 of 3; S-MUTATE omitted (D-012); implementation halts 1; amendments 3 (D-029, D-030, D-031); DEVIATIONS rows 6.
## Correction
None: no check is proposed for removal.
## Prevention rule
A check that found nothing in one run stays; this lesson stores the count so later runs can be compared. Checks that found nothing here: the three conditional gates, the browser projects firefox, webkit and mobile-webkit (0 failures in 15 runs), mutation (not run).
## Detection check
Add this run's counts to the cross-run table.
## Evidence
RETROSPECTIVE.md section Protocol performance.
