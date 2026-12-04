---
id: L-20261204T223000Z-text-edit-broke-a-frozen-substring-check
title: Editing user-facing text inside a phrase that a frozen test matches as a substring
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [applies:all, kind:test-gap, phase:implementation]
recorded_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T22:20:00Z
---
## Trigger
A review finding asks for extra wording in a label or sheet text that frozen tests (T-028 e2e, T-015) match with `toContainText` or `toContain` on a longer fixed phrase.
## What went wrong
The offset label was first edited by inserting ", with the branch on top" inside its closing bracket, which would have broken the frozen T-028 substring `...in the direction the branch leans)`. It was noticed on re-reading the diff, before the browser tests ran.
## Correction
The words were moved after the closing bracket, and the orientation texts were changed by appending, so every frozen phrase stays intact.
## Prevention rule
Before editing any user-facing text, grep `tests/` for the phrase and change it only by appending or prepending outside the matched substring.
## Detection check
`grep -rn "<fixed phrase>" tests/` before the edit; the whole frozen suite (unit and the Chromium e2e project) is green after it.
## Evidence
`index.html` offset label; D-031; `tests/e2e/app.spec.js` T-028.
