---
id: L-20261204T210900Z-planning-lessons-recorded-late
title: Planning lessons were recorded in a batch at the end, not when each check caught the mistake
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [applies:all, kind:process, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:09:00Z
---
## Trigger
Reviews (cold read, pre-mortem) catch the planner's own mistakes during a long planning run.
## What went wrong
Rule 11 asks for a lesson before continuing; the planner fixed each finding but wrote the lessons only before Phase 5, so a sandbox reset in between would have lost them.
## Correction
Recorded all planning lessons before the final consistency check.
## Prevention rule
After applying any review finding that corrects your own work, write its lesson in the same commit as the fix.
## Detection check
Each commit that applies a review finding also adds or updates a lessons/L-*.md file.
## Evidence
Commits 56575f3 to 4ade552 apply review findings without lessons; this file and its siblings were added before Phase 5.
