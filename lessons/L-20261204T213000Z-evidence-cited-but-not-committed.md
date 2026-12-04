---
id: L-20261204T213000Z-evidence-cited-but-not-committed
title: Plan records cited evidence that was never committed or was stale
status: active
supersedes: []
recurrence_of: null
occurrences: 2
severity: High
tags: [applies:all, kind:records-drift, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:30:00Z
---
## Trigger
A decision or environment record cites a figure ("agrees to 5.7e-15", "no findings", "0 vulnerabilities") obtained in an interactive command whose output was printed to the terminal, not written to a committed file, or written before a later change.
## What went wrong
D-003 cited `s09_prototype.out` for the closed-form r* agreement, but that file never contained it (the run printed to the terminal and was later overwritten); ENVIRONMENT.md cited actionlint and npm audit results with no output committed after the last template change. The assumption audit found both.
## Correction
Re-ran the checks as committed spikes (s20, s07 with command and exit code, s21), pointed D-003 and ENVIRONMENT.md at them, and added T-003b so the r* claim is also enforced by a frozen test.
## Prevention rule
Write every figure that a plan record cites to a committed spike output file in the same command that produces it, with the command and exit status, and re-run it after any change to its inputs.
## Detection check
For each spike file named in plan/DECISIONS.md and plan/ENVIRONMENT.md, grep the file for the cited figure.
## Evidence
premortem/ASSUMPTION_AUDIT.md AA-4 and the actionlint/npm audit notes; research/spikes/s20_rstar_vs_search.out, s07_actionlint.out, s21_npm_audit.out.
