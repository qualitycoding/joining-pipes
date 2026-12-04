---
id: L-20261204T233500Z-implementation-sandbox-differed-from-planning-sandbox
title: Implementation sandbox differed from the planning sandbox, which halted S-000
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:nodejs, tech:playwright, kind:environment, phase:implementation]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:35:00Z
---
## Trigger
A plan states tool facts (Node line, npm, Python, system Chrome, actionlint) that were probed in the planning sandbox, and the implementation starts in a fresh sandbox.
## What went wrong
The planning record `.checkpoints/state.json` listed node v22.23.5, npm 10.9.9, python 3.13.18 and /usr/bin/google-chrome. The S-000 probe in the implementation sandbox found node v26.13.0, npm 11.20.0, python 3.12.3, no google-chrome and no actionlint. The first S-000 attempt failed the Node 22 check and was logged as blocked (EXECUTION_LOG, commit field 2990b66, which is a planning commit); the owner's amendment D-029 moved the pin to Node 26.14.0. The local run then used Node 26.13.0 and Playwright's bundled Chromium instead of system Chrome, each logged in DEVIATIONS.md. No BLOCKED.md exists in the tree or in any commit (`git log --all -- BLOCKED.md` is empty), although HANDOFF.md asks for a committed halt record. The first session's history is not available, so whether one was written and discarded cannot be judged.
## Correction
Amendment D-029 changed the pin; S-000 accepted any v26.y.z; local browser tests ran on the bundled Chromium and Firefox and WebKit ran only in CI.
## Prevention rule
Label every sandbox fact in the plan 'planning sandbox only', and for each step that depends on one write the fallback in the step (install from the registry, bundled browser, pip install) so a different sandbox does not halt it.
## Detection check
For each tool named in a plan step's Actions, grep the step for a fallback line; compare `.checkpoints/state.json` diagnostic against the S-000 probe line in EXECUTION_LOG.md.
## Evidence
EXECUTION_LOG.md S-000 attempts 1 and 2; DEVIATIONS.md rows 1, 2, 4; .checkpoints state.json at 973baee; commit 973baee.
