---
id: L-20261204T220200Z-step-helper-recorded-a-sub-step-as-complete
title: A checkpoint helper recorded a half-finished step as completed
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [applies:all, kind:process, phase:implementation]
recorded_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:49:47Z
---
## Trigger
A shell helper appends the step id it is given to `completed` in `.checkpoints/state.json`; it was called with a sub-step label (`S-CI-push`) while S-CI was still waiting on CI.
## What went wrong
state.json listed a step id that is not in the plan, and a commit message `S-CI-push` was pushed, so the resume note could have been read as S-CI half done.
## Correction
Removed the bogus entry and wrote `S-CI` with `ci_run` only after the run was green; the helper is used only for finished steps.
## Prevention rule
Call the checkpoint helper only with a step id that exists in plan/PLAN.md, and only after the step's Done-when has been checked.
## Detection check
`python3 -c` over state.json: every entry of `completed` appears as a `### S-` heading in plan/PLAN.md.
## Evidence
Commits 8858084 and 385fb16; `.checkpoints/state.json`.
