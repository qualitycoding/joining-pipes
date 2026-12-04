---
id: L-20261204T234100Z-run-records-written-with-placeholders-and-back-dated-times
title: Run records used placeholder commits, back-dated rows and a malformed row
status: active
supersedes: []
recurrence_of: L-20261101T041900Z-log-every-substitution-in-the-commit-it-happens
occurrences: 3
severity: Medium
tags: [applies:all, kind:records-drift, phase:implementation]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:41:00Z
---
## Trigger
EXECUTION_LOG.md and DEVIATIONS.md are written in the same commit that they describe.
## What went wrong
At 8858084 EXECUTION_LOG.md had 8 rows with commit 'pending', and 601f964 had one 'pending-ci' (code review L-2). DEVIATIONS.md at 3a62985 had a 7-cell row under a 6-column header (L-1). The rows for npm 11.20.0 and the git identity were added in 601f964 (S-REVIEW, 21:50) but are stamped 21:33:30Z (S-000), and the notices row is stamped 22:00:00Z although its commit is 21:50:32Z, so the time column is neither the write time nor consistent with the commit. The R0 lesson asks for each substitution to be logged in the commit where it happens; two were logged 17 minutes later, after the reviewer found them.
## Correction
S-REVIEW filled the hashes and rewrote DEVIATIONS.md (L-1, L-2).
## Prevention rule
Fill the commit column with the previous commit's hash plus a note, never a placeholder; stamp each row with the time it is written; check the column count of every table row with a script before committing.
## Detection check
grep -c pending EXECUTION_LOG.md must be 0 at each push; run a cell-count check on DEVIATIONS.md.
## Evidence
git show 8858084:EXECUTION_LOG.md; git show 601f964:EXECUTION_LOG.md; git diff 3a62985 601f964 -- DEVIATIONS.md; reviews/CODE_REVIEW.md L-1, L-2.
