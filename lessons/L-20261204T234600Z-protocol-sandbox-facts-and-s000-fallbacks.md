---
id: L-20261204T234600Z-protocol-sandbox-facts-and-s000-fallbacks
title: Plan environment facts need a planning-only label and a step fallback
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [kind:protocol, phase:planning]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:46:00Z
---
## Trigger
The implementation sandbox is a different machine from the planning sandbox.
## What went wrong
Table row: Implementation halts 1 (S-000 attempt 1, Node 22 against a Node 26 sandbox; BLOCKED.md never committed). Same class as the project lesson on the implementation sandbox.
## Correction
S-000 probed correctly and the halt was resolved by Amendment 1.
## Prevention rule
Proposed wording for 1.3.6: 'Record each sandbox fact with the label planning-sandbox; each plan step that depends on one names a fallback, and S-000 compares its probe with the planning record and logs differences instead of halting when a fallback exists.'
## Detection check
Count of halts at S-000 across runs.
## Evidence
EXECUTION_LOG.md S-000 attempt 1; protocol performance table, halts row.
