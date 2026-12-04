---
id: L-20261204T234200Z-amendment-inserted-a-decision-twice
title: Amendment 1 inserted decision D-029 twice and left a mangled D-021 heading
status: active
supersedes: []
recurrence_of: null
occurrences: 2
severity: Low
tags: [applies:all, kind:records-drift, phase:planning]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:42:00Z
---
## Trigger
A planning amendment edits plan/DECISIONS.md with a script or a text replace.
## What went wrong
In plan/DECISIONS.md, D-029 appears at line 231 and again, glued to a damaged heading, at line 237 ('### D-021 Out-of-scope### D-029 Node 26 ...'), followed by the real D-021 heading. The commit 973baee diff shows the second copy added and the removal of an earlier damaged heading '### D-021 Out-of-scope### D-021 Out-of-scope requests', so the heading was already damaged before the amendment and the consistency check did not see it. The duplicate does not change behaviour but breaks heading-based lookup of D-021 and D-029.
## Correction
None in this step: plan/ is not edited by the retrospective. The duplicate is reported for the owner.
## Prevention rule
After any amendment, run `grep -n '^### D-' plan/DECISIONS.md | sort | uniq -d` on the heading IDs and fail on a repeated ID or a heading containing two '###'.
## Detection check
grep -c '### D-029' plan/DECISIONS.md returns 2 now; it must be 1.
## Evidence
plan/DECISIONS.md lines 231 to 243; git show 973baee -- plan/DECISIONS.md.
