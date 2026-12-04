# Cold read pass 2: resolution

Pass 2 (the last pass `light` rigour allows) ran two new fresh agents: dry run 23 items, mechanical 2 items (plus one note). All were resolved by amending the plan; there is no third pass, so the Phase 4 pre-mortem reviews the amended files.

- Frozen tests changed before re-freezing (red re-verified: 115 tests, all `not implemented`; green re-verified on the prototype: 115 unit, 12 Chrome browser tests): T-007 gains the `too-long` rule (sheet length ≤ 20 m, stops 0.0001° angles); T-012 waits for the delayed object-URL revoke and checks the download button is disabled while inputs are invalid.
- DECISIONS: `too-long` rule; one penetration error per failing pair; buttons disabled and `aria-invalid` cleared on recovery; listeners on elements; stale 3D import guard; 60-tile print cap; anchor appended and revoke after 1 s; `zMin`/`zMax` defined; templates authoritative for workflow details; GATE, TEST_CHALLENGE and BLOCKED records travel to `main`, `PR_BODY.md` never; decision rules for Chromium WebGL, poll exhaustion and local Node versions.
- PLAN: full clone and explicit fetch refspecs; README path check moved into `scripts/check-readme-paths.py` (shown failing and passing, s17); LICENSE check fixed for leading blank lines and CRLF; S-005 runs the unit suite; store push right is record-only; `PR_BODY.md` excluded from the PR branch; G-002 later rounds allow `rollback`, `retry`, `leave`.
- HANDOFF: RESUME rule compares with `HEAD~1`; the G-BUDGET threshold change is the one allowed weakening; halt-record template.
- TRACEABILITY and D-013: G-BUDGET reference and the explicit waiver of ARM64, libc-variant and oldest-toolchain jobs; S-000 probes actionlint.
- New risks: R-005 (print cap untested), R-006 (Chromium WebGL in CI), R-007 (downloads in Firefox/WebKit).
