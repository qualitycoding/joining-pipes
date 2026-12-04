---
id: L-20261204T234500Z-protocol-r7-register-counts-and-post-r7-sources
title: R7 register: statement counts, unread licences and sources checked after R7
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [kind:protocol, phase:research]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:45:00Z
---
## Trigger
Rows for sources are added after R7 (implementation) or the register statement is written by hand.
## What went wrong
Table row: Research rounds 1 (plus R5 and Amendment 1); register has 56 rows, statement said 26 with a licence not read or none stated, the table has 25 'not read', 1 'none stated' and 2 'no licence shown in footer' (28). Two sources used in implementation (Apache License 2.0 text for LICENSE; the three.js MIT text from the installed package) were not in the register.
## Correction
S-RETRO adds the two rows and corrects the statement to 58 sources and 28.
## Prevention rule
Proposed wording: 'The register statement's counts are computed from the table by a script in the R7 completeness check; every external source fetched during implementation or release is appended as a row in S-RETRO; a row whose licence column says not read is listed by number in the S-KNOW gate record.'
## Detection check
Compare the statement counts with a count of the table rows.
## Evidence
Protocol performance table rows 'Research rounds' and the source register item.
