# Assumptions

Every intake item below was put to the owner in the Phase 0 intake batch (2026-12-04). The owner replied "Take the defaults" (2026-12-04 16:57 Europe/London), so each proposed default is adopted as answered.

## Common intake (0.3.1)

- **A-001 Goal.** A static web application, hosted on GitHub Pages from `qualitycoding/joining-pipes`, that takes the geometry of two round pipes meeting at an angle and shows (a) the two pipes and their intersection curve in an interactive 3D view and (b) the intersection unrolled onto a flat sheet, as cutting templates.
- **A-002 Inputs.** Text input fields, in millimetres: intersection angle θ (degrees); main pipe outside diameter `D_m`; branch pipe outside diameter `D_b`; main pipe wall thickness `t_m`; branch pipe wall thickness `t_b`; centreline offset `e` (default 0). "Diameter and cross section" from the request is read as one outside diameter per pipe, round section only.
- **A-003 Cross-section shape.** Round pipe only. Square and rectangular hollow sections are out of scope (the research covers circular cylinders only).
- **A-004 Wall thickness.** One field per pipe (`t_m`, `t_b`).
- **A-005 Offset.** Optional offset field, default 0; the equations of the research note (eq. for `L(φ)` with `e`) are used throughout.
- **A-006 Seating.** A control chooses set-on (branch contoured to main outer radius `R_o`; header hole matches branch bore `r_i`) or set-in (branch contoured to main inner radius `R_i`; header hole clears branch outer radius `r_o`), per the research note's seating table. Default: set-on.
- **A-007 Flat-sheet output.** Two unrolled patterns: (1) the branch wrap-around coping template, width `2π r_o` (horizontal `s_b = r_o φ`, vertical `L`), showing the OD curve `L(r_o, φ)`, the ID curve `L(r_i, φ)` and the non-interference envelope `max(L_OD, L_ID, L(r*))` for a radial cut; (2) the main pipe hole unrolled on the main pipe outer surface (`s_h`, `Z_h`).
- **A-008 Print/download.** Both patterns can be downloaded as SVG at true scale (1 SVG user unit = 1 mm, with `width`/`height` in `mm`) and carry a 100 mm scale-check bar and the expected wrap width printed on the sheet. **Amended by D-025** (research finding C-024, recorded for the owner in the Phase 5 report): the page also prints both patterns tiled on A4 sheets with overlap and a scale bar on every sheet, because browsers silently shrink sheets wider than the paper.
- **A-009 3D view.** Interactive, orbit-able 3D view built with three.js, both pipes drawn as annular shells (outer and inner surfaces), the intersection curve drawn as a highlighted line.
- **A-010 Units.** Millimetres only.
- **A-011 Valid inputs.** `0° < θ ≤ 90°`; `D_b ≤ D_m`; `0 < t_b < r_o`, `0 < t_m < R_o`; offset such that the branch is in the full-penetration or single-internal-tangency regime for the radii in use (`|e| + r ≤ R`). Anything else produces a visible error message naming the violated condition, and nothing is drawn from invalid values. Equal diameters (`D_b = D_m`, `e = 0`) are supported, including the exact V-corners at `φ = 90°, 270°`.
- **A-012 Out of scope.** End-to-end mitre bends, bevel angles (`β_N`, `β_M`) as outputs (the torch tilt `γ_h` is stated on the hole sheet as a cutting instruction, D-026 and D-028, amended after pre-mortem round 2), weld preparation, root openings and kerf allowance, partial-penetration (overhanging) branches, inch units, non-round sections.
- **A-013 Stack.** Vite build, plain JavaScript (ES modules), three.js for 3D, inline SVG for the flat patterns, Vitest for unit tests, Playwright for browser tests, GitHub Actions for CI and Pages deployment.
- **A-014 Licence.** Apache-2.0 for the repository.
- **A-015 Rigour.** `light` (owner adopted the proposed default). Eligibility: `software` is the only profile; no personal data, credentials or payments are handled by the deliverable; no package publication, archive deposit or submission (static hosting does not bar `light`).
- **A-016 Integration route.** `pull-request`: the implementer opens a pull request from `impl-<run_id>` into `main`; the owner merges. `main` exists (created by commit d4cc465) and has no branch protection.
- **A-017 Stores.** Lessons read from and pushed to `github.com/qualitycoding/Lessons`; knowledge items to `github.com/qualitycoding/knowledge`.
- **A-018 Project nature.** `hobby` (Rule 15 default). Reference material: redistributable preferred; private references allowed under Rule 15. The plan uses one reference, the owner's research note, which is in the repository already (see R7 register).
- **A-019 Subject and tags.** Subject: browser app for circular pipe intersection geometry and unrolled cutting templates. Tags: `domain:pipe-fabrication`, `domain:geometry`, `domain:web`, `tech:javascript`, `tech:threejs`, `tech:svg`, `tech:vite`, `tech:vitest`, `tech:playwright`, `tech:github-actions`, `tech:github-pages`, `tech:nodejs`.

## Software intake (0.3.2)

- **A-020 Users and platforms.** The owner and other hobby fabricators. Supported: current desktop Chromium-based browsers, Firefox and Safari; mobile Safari and Chrome at 375 px width and wider. CI exercises Playwright's Chromium, Firefox and WebKit engines.
- **A-021 Deployment.** GitHub Pages, source "GitHub Actions", serving the built `dist/` at `https://qualitycoding.github.io/joining-pipes/` (Vite `base: '/joining-pipes/'`). `software.deploys = true`. Enabling Pages in the repository settings is an owner action (the session proxy refuses the Pages API).
- **A-022 Performance.** Recomputing the geometry and redrawing both SVG patterns after an input change completes within 100 ms (measured in the browser from input event to SVG update) on a GitHub-hosted `ubuntu-24.04` runner under Playwright Chromium; the geometry module computes all curves in under 20 ms in Node on the same runner class (measured workload defined in D-014).
- **A-023 Threat model.** Static site, no server, no storage, no network calls at runtime besides loading its own assets. Inputs are numeric text fields; risks are malformed input (NaN, Infinity, huge values, scientific notation, comma decimal separators) and SVG/HTML injection through any echoed input. Data sensitivity: none.
- **A-024 Data handling.** No data is stored or transmitted. The page may encode current inputs in the URL query string so a design can be shared; nothing else persists.
- **A-025 Release channel and versioning.** Continuous deployment of `main` to Pages after the owner merges; semantic version in `package.json` starting at `0.1.0`; tag `v0.1.0` is out of scope.
- **A-026 Maintenance.** Best-effort hobby maintenance by the owner; dependency updates via manual review.

## Success criteria (0.3.1; measurable, traced in plan/TRACEABILITY.md)

- **SC-1** The branch template and hole coordinates reproduce the research note's worked-example table (p. 8) within 0.006 mm (its printed precision), including the mid-wall maxima.
- **SC-2** Every drawn intersection point lies on both cylinders to a relative 1e-9; every template curve deviates from the true curve by at most 0.05 mm between vertices; equal-diameter corners are exact vertices.
- **SC-3** All seven inputs are entered as text fields (seating as a choice); every rule of D-008 rejects bad input with a visible message, marks the field, and leaves no drawing on screen.
- **SC-4** The 3D view shows both pipes and the intersection curve in Chromium; where WebGL is missing a message replaces it and the flat patterns still work.
- **SC-5** Both flat patterns download as standalone SVG files in millimetres whose 100 mm scale bar renders at 96/25.4 px per mm, and print as A4 tiles of 180 × 257 mm with overlap and a scale bar on every sheet.
- **SC-6** A-022: `computeAll` ≤ 20 ms (best of 20, Node, ubuntu-24.04); redraw after an input change ≤ 100 ms (median of 10, Chromium, ubuntu-24.04).
- **SC-7** The production build works under `/joining-pipes/`, keeps three.js out of the entry chunk within the D-017 budgets, deploys to Pages from `main`, and the deployed page answers with its title.
- **SC-8** The page fits a 375 px wide phone viewport without horizontal scrolling.
- **SC-9** No high or critical dependency vulnerability (`npm audit --audit-level=high`); the frozen suite is unchanged (manifest check).
