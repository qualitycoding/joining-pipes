---
id: L-20261204T233600Z-review-caught-defects-not-recorded-as-lessons
title: Defects caught by the two reviews were not recorded as lessons
status: active
supersedes: []
recurrence_of: null
occurrences: 2
severity: Medium
tags: [applies:all, kind:process, phase:verification]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:36:00Z
---
## Trigger
A review step ends with the line 'no finding corrects an implementer error against a decision, so no lesson is required', although PLAN.md S-REVIEW action 4 says fixes that correct the implementer's own mistake each get a lesson.
## What went wrong
Global Rule 11 counts a correction as a check (including review) that caught the agent's own mistake. The code review fixed 8 of 12 findings (M-1 to M-3, L-1, L-2, L-5, L-6, L-7) and the adversarial review fixed 5 of 7 breaks (M-1, M-2, L-3, L-4 in part, L-5). Most are the implementer's own defects (an unguarded failure path, an unguarded replaceState, a missing licence notice in the build). Both reviews read the plan's clause as 'against a decision', which is narrower than both PLAN.md action 4 and Rule 11 and recorded one lesson only for the implementer's own earlier slips (branch name, helper, substring edit).
## Correction
This retrospective records the omitted lessons (see the lessons linked from RETROSPECTIVE.md).
## Prevention rule
After each review step, write one lesson per fixed finding class, or state in the review the Rule 11 clause that excludes each unfixed finding.
## Detection check
For each finding fixed after a review, grep lessons/ for its ID or class; none found means the lesson is missing.
## Evidence
reviews/CODE_REVIEW.md 'Dispositions' last paragraph; reviews/ADVERSARIAL_REVIEW.md last paragraph; 15 lessons in lessons/ before this retrospective, none naming a review finding.
