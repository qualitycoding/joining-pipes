---
id: L-20261204T234700Z-protocol-self-referencing-log-fields
title: Execution log commit column cannot hold its own commit
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [kind:protocol, phase:implementation]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:47:00Z
---
## Trigger
A step appends a log row naming its commit before the commit exists.
## What went wrong
Table rows: DEVIATIONS.md entries 6; EXECUTION_LOG.md had 8 'pending' commit cells at 8858084, all filled only by S-REVIEW. The protocol's push-and-verify order makes a self-reference impossible.
## Correction
S-REVIEW filled the hashes.
## Prevention rule
Proposed wording: 'The commit column of a log row holds the hash of the previous commit (the commit that the step started from) and the row time is the write time; a later commit may add the step's own hash as a note.'
## Detection check
grep -c pending EXECUTION_LOG.md at each push.
## Evidence
git show 8858084:EXECUTION_LOG.md; reviews/CODE_REVIEW.md L-2.
