---
id: L-20261204T210100Z-plan-checks-that-cannot-fail
title: Checks written into plan steps could not fail
status: active
supersedes: []
recurrence_of: L-20261130T175845Z-ci-guard-written-inline-never-run-against-a-pass
occurrences: 2
severity: Critical
tags: [applies:all, kind:verification-gap, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:01:00Z
---
## Trigger
A plan step's Done-when relies on a shell pipeline or grep written from memory (counting lines that match a pattern, or matching backticked paths).
## What went wrong
S-000's red check counted lines containing '→', which Vitest 5 never prints, so it always printed 0; S-006's README check used a backslash-backtick in GNU grep, which matches the start of the buffer, so it never found a path. Both Done-when clauses would have passed without checking anything.
## Correction
Rewrote the red check on Vitest's JSON report and the README check as scripts/check-readme-paths.py; ran each against a failing and a passing input (s16, s17).
## Prevention rule
Before writing any check command into a plan, run it once against an input that must fail and once against an input that must pass, and commit both outputs.
## Detection check
Each check command in plan/PLAN.md cites a spike output showing a failing and a passing run.
## Evidence
Cold-read pass 1 dry-run item 1, mechanical item 7; pass 2 dry-run item 1; research/spikes/s16_s000_red_check.out, s17_readme_check.out.
