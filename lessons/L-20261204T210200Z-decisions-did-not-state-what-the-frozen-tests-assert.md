---
id: L-20261204T210200Z-decisions-did-not-state-what-the-frozen-tests-assert
title: Decisions omitted requirements the frozen tests assert
status: active
supersedes: []
recurrence_of: L-20261009T140006Z-cold-read-pass-1-found-six-interface-gaps-that-the-draft-spe
occurrences: 2
severity: High
tags: [applies:all, kind:process, phase:specification]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:02:00Z
---
## Trigger
Frozen tests were written alongside an interface document, and a throwaway prototype was used to show the tests can pass.
## What went wrong
The prototype passed, but DECISIONS.md did not state several things the tests require (listeners on elements, Blob type, synchronous redraw, optional print elements, one penetration message per pair); an implementer following DECISIONS literally would have failed T-012. The passing prototype hid the gaps.
## Correction
Added each requirement to DECISIONS (D-008, D-009) after the dry-run cold read listed them.
## Prevention rule
For every assertion in a frozen test, quote the DECISIONS sentence that requires it; a passing prototype does not show the decisions are complete.
## Detection check
A cold-read agent asked 'would an implementer following DECISIONS exactly pass each frozen test?' reports zero items.
## Evidence
premortem/coldread-pass1-dryrun.md items 3 to 6; premortem/coldread-pass2-dryrun.md items 10 and 11.
