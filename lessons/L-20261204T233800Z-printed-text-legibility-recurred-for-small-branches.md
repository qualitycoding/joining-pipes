---
id: L-20261204T233800Z-printed-text-legibility-recurred-for-small-branches
title: Printed text was legible only for the inputs the tests measured
status: active
supersedes: []
recurrence_of: L-20261204T210300Z-svg-text-checked-by-textcontent-overflowed-the-sheet
occurrences: 2
severity: Medium
tags: [tech:svg, kind:test-gap, phase:verification]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:38:00Z
---
## Trigger
A sheet or tile carries text whose width depends on the geometry (tick labels spaced by branch radius) or whose meaning is fixed by a decision.
## What went wrong
Adversarial M-1: for branch OD below about 50 mm the five tick labels overlapped (up to 10 mm) and the left label left the sheet below about 7 mm; in a 500-case browser run 35 sheets failed the in-sheet check, all for tick labels. T-029 had measured text inside the sheet only for the planned cases. Adversarial M-2: the user-facing offset and orientation wording omitted 'with the branch above', which D-026 defines; T-015 matched fixed strings that did not include the qualifier. Both repeat the planning lesson about text tested by content rather than by rendered fit.
## Correction
Short tick marks on two rows plus a key line (T-035), qualifier wording (T-036), with the residual below 6 mm accepted as R-033.
## Prevention rule
Measure rendered text bounding boxes against the sheet over a grid that includes the smallest and largest valid values of every input that scales the layout, and test every user-facing definition against the decision that defines it.
## Detection check
Run the in-sheet text check over a generated set that includes the minimum valid branch diameter; grep user-facing text for each qualifier the decision states.
## Evidence
reviews/ADVERSARIAL_REVIEW.md M-1, M-2, D2; plan/DECISIONS.md D-031; premortem/RISK_REGISTER.md R-033.
