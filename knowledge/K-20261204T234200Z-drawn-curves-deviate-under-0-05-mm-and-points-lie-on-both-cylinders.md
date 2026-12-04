---
id: K-20261204T234200Z-drawn-curves-deviate-under-0-05-mm-and-points-lie-on-both-cylinders
statement: "Over 26 000 random inputs the template points lay on both cylinders to 1e-7 with no NaN, and the drawn polylines deviated from 4 000-point references by at most 0.04995 mm (template) and 0.016 mm (hole), against the 0.05 mm limit."
status: current
supersedes: []
tags: [subject:pipe-intersection-geometry, domain:geometry, phase:verification]
applies_to_version: joining-pipes 0.1.0
source: { url: "", doi: "", title: "reviews/ADVERSARIAL_REVIEW.md", locator: "C1 to C3", accessed: "2026-12-04", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:42:00Z
---
The template figure is within 0.1 percent of the limit, which is the chord tolerance in D-002. Scripts are not in the repository.
