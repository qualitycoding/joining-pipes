---
id: L-20261204T234800Z-protocol-review-step-lesson-clause
title: The review step's lesson clause has no checkable Done-when
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [kind:protocol, phase:verification]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:48:00Z
---
## Trigger
A review step requires lessons for fixes of the implementer's own mistakes but nothing in its Done-when counts them.
## What went wrong
Table row: problems first found during implementation 9, 6 of them found by the two reviews; PLAN.md S-REVIEW action 4 already says fixes that correct the implementer's own mistake each get a lesson, but the Done-when does not check it, and both reviews wrote none for their own findings. The plan wording is adequate; the miss is that it was not checkable.
## Correction
S-RETRO wrote them.
## Prevention rule
Proposed wording for the Done-when of S-REVIEW and S-ADVERSARIAL: 'the number of lessons recorded equals the number of classes of fixed findings that correct the implementer, or each exclusion is justified in the report.'
## Detection check
Count of lessons whose evidence cites a review finding, per run.
## Evidence
reviews/CODE_REVIEW.md last paragraph; reviews/ADVERSARIAL_REVIEW.md last paragraph.
