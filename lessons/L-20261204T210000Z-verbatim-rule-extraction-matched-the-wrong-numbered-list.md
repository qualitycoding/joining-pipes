---
id: L-20261204T210000Z-verbatim-rule-extraction-matched-the-wrong-numbered-list
title: Verbatim protocol rules were copied from the wrong numbered list
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: High
tags: [applies:all, kind:tooling, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:00:00Z
---
## Trigger
A script copies numbered rules 'verbatim' out of a long protocol file that contains more than one numbered list (Rule 0 items 1 to 9 and Global Rules 1 to 16).
## What went wrong
The extraction regex took the first line starting with '6. **' and '9. **', which were Rule 0's items (rigour level, volatile facts), so HANDOFF.md carried the wrong text under 'Global Rule 6' and 'Global Rule 9'.
## Correction
Anchored the search at the '## Global Rules' heading (research/spikes/gen_handoff.py) and added Rule 4 and the freeze rules.
## Prevention rule
Anchor every verbatim extraction at its section heading and print the first line of each extracted block for comparison with the rule's title before committing.
## Detection check
grep -n '^## Global Rule' HANDOFF.md and compare each heading with the first line of the block under it.
## Evidence
Cold-read pass 1 mechanical item 3 (premortem/coldread-pass1-mechanical.md); fix in commit 56575f3.
