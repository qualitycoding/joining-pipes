# Traceability

## Success criterion → evidence → step

| Criterion | Tests / checks | Implemented in | Gated where |
|---|---|---|---|
| SC-1 worked example | T-001, T-002, T-003, T-003b | S-001 | `ci.yml` `unit` |
| SC-2 on-cylinder, chord, corners | T-004, T-005, T-006, T-010 | S-001 | `unit` |
| SC-2 seating radii | T-008 | S-001 | `unit` |
| SC-3 inputs and validation | T-007 (parse and rules), T-012 (page errors, `aria-invalid`, clearing), T-022 (browser) | S-002, S-004 | `unit`, `e2e` |
| SC-4 3D and fallback | T-020 (WebGL in Chromium), T-023 (forced fallback, all projects), T-012 (fallback in jsdom), T-034 (3D surfaces against the geometry oracles, D-030) | S-004, S-005 | `unit`, `e2e` |
| SC-5 SVG format and true scale | T-009, T-024, T-026 | S-003, S-004 | `unit`, `e2e` |
| SC-5 A4 tiles | T-014, T-027 | S-003, S-004 | `unit`, `e2e` |
| SC-6 performance (A-022) | T-011 (Node, 20 ms), T-021 (Chromium, 100 ms) | S-001, S-004 | `unit`, `e2e (chromium)`; misses handled by D-014 and G-BUDGET |
| SC-7 base path and bundle | T-030 (`scripts/check-build.mjs`), T-020 (served under `/joining-pipes/`) | S-005 | `ci.yml` `build`, `pages.yml` `pages-build` |
| SC-7 deployment | T-032 (`pages.yml` `pages-smoke`) | S-RELEASE | G-002 |
| SC-8 phone layout | T-025 (mobile-chromium, mobile-webkit, and desktop) | S-004 | `e2e` |
| SC-9 dependencies, freeze | T-033 (`ci.yml` `audit`), T-031 (`ci.yml` `freeze`) | S-CI | `ci.yml` |
| Rendered-text sanity | T-013 | S-004 | `unit` |
| Sheet data, orientation, torch instruction, reference lines, legend, text fit, mirror and flip checks (D-026, D-028, pre-mortem P1-1, P1-3, P1-4, P1-6, P2-1 to P2-6) | T-014, T-015, T-028, T-029 | S-003, S-004 | `unit`, `e2e` |
| Print area follows the design; drawing failures leave nothing stale (D-027, P1-2, P1-11) | T-016, T-017 | S-004 | `unit` |
| Release workflow runs the tests before deploying (P1-8) | `pages.yml` freeze and unit steps | S-CI | `pages.yml` `pages-build` |
| URL state (A-024, D-010) | T-012 | S-004 | `unit` |

## Test → requirement

| Test | File | Enforces |
|---|---|---|
| T-001 | tests/unit/geometry.test.js | SC-1, C-001, C-006 |
| T-002 | tests/unit/geometry.test.js | SC-1, C-003, C-006 |
| T-003 | tests/unit/geometry.test.js | SC-1, C-004, C-007, D-003 |
| T-003b | tests/unit/geometry.test.js | SC-1, SC-2, C-004, C-007, D-003 (maximum across the whole wall; shown failing on an r* sign error, s22) |
| T-004 | tests/unit/geometry.test.js | SC-2, C-001, C-002 |
| T-005 | tests/unit/geometry.test.js | SC-2, C-005, D-002 |
| T-006 | tests/unit/geometry.test.js | SC-2, D-002 |
| T-007 | tests/unit/validate.test.js | SC-3, D-008, C-008, A-011, A-023 |
| T-007a | tests/unit/validate.test.js (parseNumber syntax) | SC-3, D-008 |
| T-007b | tests/unit/validate.test.js (validate rules, codes, fields, messages) | SC-3, D-008, C-008 |
| T-008 | tests/unit/geometry.test.js | D-004, A-006 |
| T-009 | tests/unit/patterns.test.js | SC-5, D-005, D-006 |
| T-010 | tests/unit/geometry.test.js | D-005, C-003 |
| T-011 | tests/unit/perf.test.js | SC-6, A-022, D-014 |
| T-012 | tests/unit/app.test.js | SC-3, SC-4, D-007 to D-010 |
| T-013 | tests/unit/app.test.js | rendered-text sanity (lesson L-20261107T135500Z) |
| T-014 | tests/unit/tiles.test.js | SC-5, D-025, D-026, C-024 |
| T-015 | tests/unit/patterns.test.js | SC-5, D-005, D-026 |
| T-016 | tests/unit/app.test.js | SC-5, D-027 |
| T-017 | tests/unit/app-errors.test.js | SC-3, D-027 |
| T-020 | tests/e2e/app.spec.js | SC-4, SC-7, D-016 |
| T-021 | tests/e2e/app.spec.js | SC-6, A-022, D-014 |
| T-022 | tests/e2e/app.spec.js | SC-3 |
| T-023 | tests/e2e/app.spec.js | SC-4, D-016 |
| T-024 | tests/e2e/app.spec.js | SC-5, D-009 |
| T-025 | tests/e2e/app.spec.js | SC-8, A-020 |
| T-026 | tests/e2e/app.spec.js | SC-5, C-012 |
| T-027 | tests/e2e/app.spec.js | SC-5, D-025 |
| T-028 | tests/e2e/app.spec.js | SC-3, D-026, D-028 |
| T-029 | tests/e2e/app.spec.js | SC-5, D-028 (text fits on every sheet and tile; shown failing when wrapping is broken, s18) |
| T-030 | scripts/check-build.mjs | SC-7, D-017 |
| T-031 | ci.yml `freeze` (`sha256sum -c tests/FROZEN_MANIFEST.sha256`) | SC-9, freeze rules in HANDOFF.md |
| T-032 | pages.yml `pages-smoke` | SC-7, D-020 |
| T-033 | ci.yml `audit` (`npm audit --audit-level=high`) | SC-9, A-023 |
| T-035 | tests/unit/adversarial.test.js | SC-5, D-005, D-028, D-031 (tick labels on narrow templates) |
| T-036 | tests/unit/adversarial.test.js | SC-5, D-026, D-031 (handedness wording) |
| T-037 | tests/unit/adversarial.test.js | SC-5, D-009, D-025, D-031 (print cap before building) |
| T-038 | tests/unit/adversarial.test.js | SC-3, D-008, D-010, D-031 (URL length, messages name their field) |
| T-034 | tests/unit/scene3d.test.js | SC-4, D-004, D-007, D-030 (shown failing under four mutations of `src/scene3d.js`) |

## CI platform mapping (3.9)

| Platform (A-020) | Job | Waiver |
|---|---|---|
| Desktop Chromium | `e2e (chromium)` | — |
| Desktop Firefox | `e2e (firefox)` | — |
| Desktop Safari | `e2e (webkit)` | real Safari not exercised: D-013, R-001 |
| Mobile Chrome | `e2e (mobile-chromium)` | emulation only: D-013 |
| Mobile Safari | `e2e (mobile-webkit)` | emulation only: D-013, R-001 |
| ARM64, libc variant, oldest toolchain | none | D-013 |

## Numeric intake targets and their gates (lesson L-20261130T165503Z)

| Target | Test | Fails the build in |
|---|---|---|
| 20 ms geometry (A-022) | T-011 | `ci.yml` `unit` |
| 100 ms redraw (A-022) | T-021 | `ci.yml` `e2e (chromium)` |
| 0.05 mm chord (D-002) | T-006 | `unit` |
| 60 kB entry, 800 kB chunk (D-017) | T-030 | `ci.yml` `build`, `pages.yml` `pages-build` |
| 10000 mm size limit (D-008) | T-007 | `unit` |

## Integration
Route `pull-request` (A-016); `S-INTEGRATE` opens it; what travels to `main` is D-015.
