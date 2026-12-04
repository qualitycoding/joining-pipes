---
id: L-20261204T234300Z-run-id-placeholder-doubled-the-gen-prefix
title: The plan's gen-<run_id> placeholder doubled the gen- prefix
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [applies:all, kind:process, phase:planning]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:43:00Z
---
## Trigger
A plan defines a placeholder whose value already contains a prefix and then writes the prefix again before the placeholder.
## What went wrong
PLAN.md line 3 defines <run_id> as gen-20261204T153623Z-pipe-intersection-pages-app, but four places (S-000 clone step, the S-REVIEW diff input, PR steps) wrote gen-<run_id>, which would name gen-gen-.... The doubling was found and logged only at S-INTEGRATE (DEVIATIONS.md, 22:48:41Z), after S-000 to S-ADVERSARIAL had run; an earlier branch name `impl/v0` (recorded in an existing lesson) shows the branch naming was already unclear. Whether the doubling caused that name cannot be judged without the first session's history.
## Correction
The real generation branch name was used; the deviation row records it.
## Prevention rule
Resolve every placeholder in a plan by substitution and fail the cold read on any resulting name that does not exist on the remote (`git ls-remote`).
## Detection check
grep -n 'gen-<run_id>' plan/*.md HANDOFF.md must return nothing.
## Evidence
DEVIATIONS.md row 6; plan/PLAN.md lines 3, 31, 195, 238, 239.
