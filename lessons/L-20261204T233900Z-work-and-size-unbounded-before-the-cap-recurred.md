---
id: L-20261204T233900Z-work-and-size-unbounded-before-the-cap-recurred
title: Print tiles and the URL were built or written at unbounded size before a cap or canonical form applied
status: active
supersedes: []
recurrence_of: L-20261204T210800Z-unbounded-output-size-from-a-tiny-angle
occurrences: 2
severity: Medium
tags: [tech:javascript, kind:test-gap, phase:verification]
recorded_by: retrospective
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:39:00Z
---
## Trigger
A valid input can multiply the size of a derived artifact (tile count, query string).
## What went wrong
Adversarial L-3: tilePages built every tile before the 60-tile cap was checked; at 10000 mm x 10000 mm, 90 degrees the count is 9 527 tiles and 577 MB of SVG text in Node (Print click 330 ms in Chromium, repeated on every beforeprint). Adversarial L-5: the URL stored raw typed text, so 200 000 padded zeros gave a 200 125-character URL that the server answered with 431. The planning lesson covered the angle; the same class recurred in two further places.
## Correction
tileCount computes the total first (T-037); long typed text is written in canonical form (T-038).
## Prevention rule
For each derived artifact, compute its size from the inputs before building it, and test the largest valid input for time, memory and the length of any value copied into a URL or file name.
## Detection check
Run the largest valid input through the page and record tile count, heap and URL length.
## Evidence
reviews/ADVERSARIAL_REVIEW.md L-3, L-5, C6, D5; plan/DECISIONS.md D-031.
