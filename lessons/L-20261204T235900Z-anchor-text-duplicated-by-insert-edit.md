---
id: L-20261204T235900Z-anchor-text-duplicated-by-insert-edit
title: An insert-before-anchor edit duplicated its anchor and later edits doubled a section
status: active
supersedes: [L-20261204T234200Z-amendment-inserted-a-decision-twice]
recurrence_of: L-20261204T210000Z-verbatim-rule-extraction-matched-the-wrong-numbered-list
occurrences: 2
severity: Medium
tags: [applies:all, kind:tooling, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:59:00Z
---
## Trigger
A script inserts a new section before an existing heading by slicing the text at the heading and writing new text that itself ends with the heading's opening words.
## What went wrong
Inserting D-028 wrote '### D-021 Out-of-scope' and then the original text from the heading onwards, leaving the line '### D-021 Out-of-scope### D-021 Out-of-scope requests…'. The later Node amendment replaced every '### D-021 Out-of-scope', so D-029 was inserted twice and the glued heading survived. The final consistency check counted decision IDs but did not look for duplicates or glued headings, so the plan was reported READY and the fault reached main through the implementation's pull request; the owner found it.
## Correction
Removed the duplicate block (identical to the kept D-029) and the glued fragment on the planning branch and, through pull request #2, on main; added duplicate-ID and glued-heading checks to research/spikes/final_check.py.
## Prevention rule
After any scripted insertion into a structured document, assert that every heading ID occurs exactly once and that no line contains two headings, and make the edit replace exactly one occurrence (fail if the anchor occurs more than once).
## Detection check
python3 research/spikes/final_check.py reports no 'defined more than once' or 'glued heading' problem.
## Evidence
plan/DECISIONS.md lines 237 to 242 at commit 973baee (reported first by the retrospective as L-20261204T234200Z-amendment-inserted-a-decision-twice, which this entry supersedes); fixed on main by pull request #2 (commit 7dfde5a) and on the planning branch at 1a54537; the extended check fails on the faulty file (research/spikes/s25_heading_check.out).
