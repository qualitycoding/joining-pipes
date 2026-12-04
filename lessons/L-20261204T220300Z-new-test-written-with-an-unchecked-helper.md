---
id: L-20261204T220300Z-new-test-written-with-an-unchecked-helper
title: A new frozen test's helper assumed an index buffer on a geometry that has none
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [applies:all, kind:test-gap, phase:implementation]
recorded_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T21:49:47Z
---
## Trigger
Writing a new test (T-034) that reuses one accessor helper for several three.js geometries; the intersection curve is a `Line` with no index.
## What went wrong
The test's first run failed with `Cannot read properties of undefined (reading 'array')` in the shared helper: the test was wrong, not the code.
## Correction
Fixed the test before freezing (a frozen test may be corrected only until it is frozen), then red-verified it under four mutations of the code.
## Prevention rule
Run a new test once against the correct code and read every failure before freezing it; a failure there is a test defect until shown otherwise.
## Detection check
The first run of a new test file is green before `sha256sum` is written to the manifest, and the mutation runs fail with assertions.
## Evidence
tests/unit/scene3d.test.js; decision D-030.
