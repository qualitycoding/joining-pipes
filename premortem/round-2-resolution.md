# Pre-mortem round 2: resolution

Round 2 (the last round `light` rigour allows) found 12 failure modes: 4 Critical, 3 High, 3 Medium, 2 Low (`premortem/round-2.md`). It confirmed the geometry, the handedness of the sheets and the torch-tilt formula (recorded as C-025 and C-026, spike s19). Every Critical and High finding is mitigated (register rows R-008, R-010, R-011, R-018, R-024 to R-029):

- D-028 (new): wrapped text with a measured fit (T-029), minimum sheet width, computed text bands and tile footers, legend and keep/waste labels, absolute "right-hand side" wording, torch angles at both edges and the centre with direction and a steep-tilt warning, build id in the design line, replace-not-append print area, `#help`.
- Frozen tests changed and added: T-014 (footer read from the tile, torch on hole tiles), T-015 (texts, legend, keep/waste, mirror and flip checks, wrapping, sheet width, torch angles), T-016 (build twice; button with `print` mocked), T-028 (label wording, `#help`), T-029 (rendered text inside every sheet and tile). Red re-verified (127 unit tests, all `not implemented`; 15 Chrome browser tests failing, 5 skipped by design), green re-verified on the prototype (127 unit, 15 Chrome), T-029 shown failing on broken wrapping (s18); re-frozen (11 files).
- Workflows: Pages jobs renamed (`pages-build`, `pages-deploy`, `pages-smoke`); actionlint clean (s07).
- Operations: first-release rollback is unpublishing; later rollbacks keep the workflows and are verified.
- A-012 amended (the torch tilt is now an instruction on the sheet).

No pre-mortem round remains; the assumption audit (4.7) follows.
