---
id: L-20261204T210700Z-first-release-revert-removes-the-deploy-workflow
title: Reverting the first release would remove the deploy workflow
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: High
tags: [tech:github-pages, kind:wrong-assumption, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:07:00Z
---
## Trigger
A rollback plan for a GitHub Pages site whose first release also adds the deploy workflow.
## What went wrong
The rollback reverted the merge commit; for the first release that also deletes pages.yml, so nothing redeploys and the faulty site stays live.
## Correction
OPERATIONS.md: first release rolls back by unpublishing; later releases revert but keep .github/workflows, then verify the redeploy.
## Prevention rule
Check the rollback against the first release separately: if the release adds the deploy mechanism, the rollback must unpublish instead of revert.
## Detection check
plan/OPERATIONS.md names a first-release rollback distinct from later ones.
## Evidence
premortem/round-2.md P2-9.
