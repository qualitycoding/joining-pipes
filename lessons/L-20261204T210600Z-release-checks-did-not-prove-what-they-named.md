---
id: L-20261204T210600Z-release-checks-did-not-prove-what-they-named
title: Release workflow and pull-request checks did not prove what they claimed
status: active
supersedes: []
recurrence_of: null
occurrences: 2
severity: Critical
tags: [tech:github-actions, kind:verification-gap, phase:planning]
recorded_by: planner
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:06:00Z
---
## Trigger
A deployment workflow and a pull-request Done-when that checks CI results by job name.
## What went wrong
pages.yml deployed whatever reached main without running the tests; and ci.yml and pages.yml both had a job named 'build', so the check-run-by-name test passed even if the Pages dry run never ran.
## Correction
Added the freeze check and unit suite to the Pages build job; renamed the Pages jobs (pages-build, pages-deploy, pages-smoke); the Done-when names each expected check-run.
## Prevention rule
Make every job name unique across workflows, run the tests in the deploying workflow itself, and name each expected check-run in the Done-when.
## Detection check
actionlint passes and the job names across .github/workflows are unique (grep the jobs: keys).
## Evidence
premortem/round-1.md P1-8; premortem/round-2.md P2-8.
