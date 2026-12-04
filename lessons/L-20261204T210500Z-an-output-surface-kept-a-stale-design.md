---
id: L-20261204T210500Z-an-output-surface-kept-a-stale-design
title: A print surface kept the previous design
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Critical
tags: [tech:javascript, kind:test-gap, phase:specification]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:05:00Z
---
## Trigger
A page has several output surfaces (on-screen panels, downloads, a print-only area) that depend on the current inputs.
## What went wrong
Panels were cleared on invalid input but the print area was filled only by a button and never cleared, so Ctrl+P printed the previous design's tiles.
## Correction
D-027: the print area is emptied on every redraw and rebuilt on beforeprint; T-016 checks it after valid, invalid and changed inputs.
## Prevention rule
List every output surface of a page and give each a test that changes the inputs and checks the surface follows or is emptied.
## Detection check
Each output surface named in DECISIONS has a test that changes inputs and asserts its new state.
## Evidence
premortem/round-1.md P1-2.
