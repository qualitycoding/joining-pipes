---
id: K-20261204T234400Z-pages-dynamic-build-ran-on-main-before-the-actions-source-was-set
statement: "A 'pages build and deployment' run (event dynamic) completed with success on main at d4cc465 at 21:15:35Z, before the owner switched the Pages source to GitHub Actions at G-002, which suggests Pages was already enabled with a branch source."
status: current
supersedes: []
tags: [subject:github-pages, tech:github-pages, phase:release]
applies_to_version: GitHub Pages, repository qualitycoding/joining-pipes
source: { url: "", doi: "", title: "GitHub REST actions/runs (read-only), run 47426828373", locator: "run list for the repository", accessed: "2026-12-04", tier: 1 }
confidence: inferred
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:44:00Z
---
Inferred from the run list only; the session cannot read the Pages settings (HTTP 403). What that legacy build published, if anything, was not checked. The workflow run 47445378118 on main 3190d09 deployed through Actions after the owner's step.
