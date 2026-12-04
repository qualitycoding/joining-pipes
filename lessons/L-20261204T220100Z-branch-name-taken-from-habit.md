---
id: L-20261204T220100Z-branch-name-taken-from-habit
title: Implementation branch created with an invented name instead of the one in the plan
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
Starting S-000 from a checked-out generation branch; the plan names the branch `impl-<run_id>` in S-000 action 1.
## What went wrong
The branch was first created as `impl/v0` from habit, before PLAN.md S-000 had been read.
## Correction
Renamed it with `git branch -m` to `impl-<run_id>` before the first commit; nothing had been pushed.
## Prevention rule
Read the step's Actions in plan/PLAN.md before running the first git command of that step.
## Detection check
`git branch --show-current` equals `impl-<run_id>` before the first commit.
## Evidence
Session start of S-000; `EXECUTION_LOG.md` S-000 rows.
