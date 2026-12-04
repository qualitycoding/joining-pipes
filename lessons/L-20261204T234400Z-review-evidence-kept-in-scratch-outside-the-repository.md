---
id: L-20261204T234400Z-review-evidence-kept-in-scratch-outside-the-repository
title: The adversarial review cites evidence scripts that were not kept
status: active
supersedes: []
recurrence_of: L-20261204T213000Z-evidence-cited-but-not-committed
occurrences: 1
severity: Medium
tags: [applies:all, kind:records-drift, phase:verification]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:44:00Z
---
## Trigger
A read-only review step may write only its report, and its table names evidence scripts and numbers.
## What went wrong
reviews/ADVERSARIAL_REVIEW.md says scratch scripts were kept outside the repository and cites them (hostile.mjs, fuzz.mjs, fuzz2.mjs, b1.mjs, dev.mjs and others) for 20 000 + 6 000 random inputs, deviation figures of 0.04995 mm and timings. None is in the repository (find over the tree returns nothing). The figures cannot be re-run by the next reader, which repeats the planning lesson about evidence cited but not committed.
## Correction
None possible after the fact; the figures are recorded in knowledge items with confidence single-source.
## Prevention rule
Allow a review step to commit its scripts and outputs under reviews/evidence/, or state in the report that the numbers are single-source and not reproducible.
## Detection check
For each script named in a review report, test -f the path.
## Evidence
reviews/ADVERSARIAL_REVIEW.md header paragraph and sections A to D.
