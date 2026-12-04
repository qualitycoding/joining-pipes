---
id: L-20261204T233700Z-failure-paths-in-page-glue-released-nothing
title: Failure paths in the page glue and the 3D mount released nothing or were unguarded
status: active
supersedes: []
recurrence_of: L-20261009T191400Z-worker-never-terminated-and-cancel-paths-untested-until-fake-session-tests
occurrences: 1
severity: Medium
tags: [tech:threejs, tech:javascript, kind:test-gap, phase:implementation]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:37:00Z
---
## Trigger
A UI action opens a resource (WebGL renderer, controls, ResizeObserver, history state) and later code can throw.
## What went wrong
Review M-3: if populate() or new WebGLRenderer threw after the canvas was attached, the observer, controls listeners, GL context and renderer were not released, and a throwing scene.update left a stale 3D drawing beside new patterns. L-7: history.replaceState was unguarded, so a throw would abort the redraw before the 3D view. This repeats the R0 lesson on resources opened by a UI action with untested release paths, which the plan's frozen tests did not cover for scene3d.
## Correction
mountScene now releases everything if anything after the probe throws; draw3d falls back on an update failure; replaceState is guarded; new frozen test T-034 (D-030) covers the geometry and dispose.
## Prevention rule
For every resource a UI action opens, write in the same step a test that forces a throw after the resource is acquired and asserts the release and the visible fallback state.
## Detection check
grep each `new WebGLRenderer`, `new ResizeObserver`, `addEventListener` in src/ and find the test that makes the code after it throw.
## Evidence
reviews/CODE_REVIEW.md M-3 and L-7; commit 601f964; plan/DECISIONS.md D-030.
