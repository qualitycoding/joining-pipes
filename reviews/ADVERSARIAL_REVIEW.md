# Adversarial review (S-ADVERSARIAL)

Reviewer: separate fresh-context agent that authored none of the code.

Head reviewed: `b7d1ef5` (branch `impl-gen-20261204T153623Z-pipe-intersection-pages-app`), Node v26.13.0, `npm run build` then `vite preview` on port 4190 (stopped afterwards), Playwright's bundled Chromium (headless, software GL), plus direct module calls in Node. Scratch scripts were kept outside the repository. No file other than this report was changed; nothing was committed or pushed. Findings already in `reviews/CODE_REVIEW.md` are not repeated.

## Verdict

**No Critical and no High break is open.** Two Medium and five Low breaks were confirmed (counts at the end). The geometry, validation, URL handling, injection resistance, download, print-area lifecycle, A4 tile sizing and performance all held under attack. The confirmed breaks are legibility and wording defects on the printed sheets and cosmetic or efficiency defects; none gives a silently wrong cut line.

## Attempts and results

"OK" means no break found. Evidence scripts are named in the last column (scratch directory only).

### A. Hostile and malformed values (Node `validate`/`computeAll`, then the browser through the URL query)

| # | Attempt | Result |
|---|---|---|
| A1 | 270 value x field combinations in `validate`: markup (`<img onerror>`, `"><svg onload>`), 100 000 x `x`, 400 digits, 309 digits, `1e308`, `1E5`, Arabic-Indic and full-width digits, `0x10`, `Infinity`, `NaN`, empty, spaces, NBSP, zero-width space, NUL, `1_000`, `1.5.5`, `.`, `,`, `--5`, `-0` | No throw, no echo of raw input in any message, no bad SVG. Accepted forms are exactly D-008's (also `45\n`, `5.`, `.5`, `00045`). `hostile.mjs` |
| A2 | Same markup in URL keys `angle`, `seating` (browser) | Shown as the fixed error text; `img/script` count 0, `window.__pwn` 0, no dialog. `b1.mjs` |
| A3 | 3000-digit and 309-digit `mainOd`, `1e308`, Unicode digits in the URL | `not-a-number`, nothing drawn, no console error. `b1.mjs` |
| A4 | 100 000-character query value | Server answered 431 before the app loaded (vite preview/Node header limit, not an app defect). Long values typed into the field are covered by A5 and F8. |
| A5 | ReDoS: 5 million digits + `x`, 5 million spaces + `x`, `1`+spaces+`x`, `1..1.1..1x`, 5 million zeros + `45` | 2 to 44 ms each, correct codes. `redos.mjs` |
| A6 | Values at exactly 10000 (`mainOd`, `branchOd`, both with 90 degrees; `mainWall`; `offset`), 10000.01, 10000.1 | 10000 accepted where valid, 10000.01 `too-large`, wall and offset 10000 rejected by `wall-thick` and `penetration`. `lim.mjs` |
| A7 | Angles 0, 0.0001 (default pipes and 0.01 mm pipes), 89.9999, 90, 90.0000001 | 0 and 90.0000001 `angle-range`; 0.0001 with default pipes `too-long`; 0.0001 with 0.01 mm pipes draws (25 print tiles); 89.9999 and 90 draw. Browser `b1.mjs` |
| A8 | Default pipes, set-on: offset 42 (the limit from the pair `(Ro, ri)`: 50 + 0 ... 100 - 58 = 42), 42.0000001, -42; set-in: 40 (limit `Ri - ro`) and 40.001 | 42 and -42 draw; 42.0000001 draws (the 1e-7 excess is rounded away by the 3-decimal drawing, no NaN or throw); set-in 40 draws, 40.001 gives the named `penetration` message. |
| A9 | Equal diameters: equal walls; branch wall thinner (set-on); branch wall thicker | Equal walls and thicker branch draw; thinner branch is rejected with the `(Ri, ri)` penetration message (known design choice R-016, not re-reported). |
| A10 | Set-in near the bore limit: `branchOd` 180 in a 200 x 10 main (ro = Ri) | Draws. Set-in with equal outside diameters is rejected with a named message. |
| A11 | Tiny pipes: 0.01 mm main and branch, walls 0.001 | Draws; see finding M-1 (tick labels) and note N-2 (3D). Wall 1e-300 draws (Ri == Ro in floating point, no throw). |
| A12 | Duplicate keys (`angle` twice, `mainOd=300&mainOd=abc`), unknown keys, `__proto__`, `constructor[prototype][y]`, `no3d` duplicated, empty query, hash, percent garbage (`%E0%A4%A`, `%00`), `+` as space | First value of a duplicate wins; unknown and prototype keys ignored; `no3d=0&no3d=1` keeps 3D on (first wins); malformed escapes give `not-a-number`; hash preserved; no error. `b1.mjs` |
| A13 | `no3d=1` with `angle=30&seating=set-in&offset=5`; `no3d=1` with an invalid angle | Patterns drawn, `data-state="unavailable"`, 0 canvases; invalid case shows the error only. |
| A14 | `seating` values: `SET-ON`, ` set-on`, empty, `__proto__`, undefined, null, an array; `?seating=bogus` in the browser | `bad-choice` each time; `raw` of `{}` gives errors; `validate(null)` throws (not reachable from the page, which always builds `raw`). |
| A15 | `1,000` and `1,200` typed as thousands | Read as 1.000 and 1.2 (comma is a decimal point by D-008). See finding L-2. |

### B. Interaction, events, lifecycle (Chromium)

| # | Attempt | Result |
|---|---|---|
| B1 | 300 rapid iterations of toggling seating (`change`) and typing the angle (`input` plus `change`) with an invalid value every 7th, in one synchronous loop | 859 redraws, last `renderMs` 7.50, one canvas, `data-state=ready`, errors hidden, no console error. `b2.mjs` |
| B2 | 60 cycles of invalid then valid angle with 3D mounted | One canvas at the end, no console errors or warnings about contexts (`forceContextLoss` works). |
| B3 | Valid then invalid synchronously before the 3D import resolves | No canvas, no stale pattern (late-import guard works). |
| B4 | 3D panel width 0, width and height 0, then restored; viewport 100 px; 320 and 375 px | No error; canvas resized back (956 x 350); 320 and 375 px have no horizontal scroll; 100 px scrolls (140 px), below the 375 px requirement (N-3). |
| B5 | Download after an error: buttons are disabled; forcing `disabled=false` and clicking all three | No download event; print area holds only `No valid design to print.`. |
| B6 | `beforeprint` dispatched with no valid design; `page.pdf` in print media | Print area text `No valid design to print.`; PDF produced (7 088 bytes). |
| B7 | Lost WebGL context while open, an input change, then `restoreContext` | Blank while lost (`data-state` still `ready`), renders again after restore; no error. |
| B8 | Typing and redraw timing at the validated extremes with 3D on | Input event to finish, median / max of 10: default 13.4 / 22.5 ms, 10000 x 10000 at 90 degrees 20.2 / 26.7, tangent offset 15.9 / 37.0. The 100 ms budget holds. `b9.mjs` |

### C. Randomised grids of valid inputs (Node)

| # | Attempt | Result |
|---|---|---|
| C1 | 20 000 generated inputs (7 077 valid; main 0.01 to 10000 mm, angles incl. 0.0001, 89.9999, 90, offsets at the limit, equal diameters, walls 0.1 % to 99.9 %) through `computeAll`, `templateSvg`, `holeSvg` | 0 thrown exceptions, 0 NaN/Infinity/`undefined`/`null` in any SVG or curve, every template point lies on both cylinders to 1e-7 (independent 3D check). `fuzz.mjs` |
| C2 | 6 000 more (4 425 valid): brute-force check that the envelope is at least `L(r)` over 201 radii at 24 azimuths; closure and monotonic x of all three curves; hole outline on the branch cylinder to 1e-6; hole outline self-intersection on 10 % of cases; tile totals | 0 failures. `fuzz2.mjs` |
| C3 | Deviation of the drawn polylines from 4 000-point reference curves for 96 cases (10000 mm pipes, tangent offsets, 1 to 90 degrees) | Hole 0.016 mm worst; template 0.04995 mm worst (limit 0.05 mm, SC-2). `dev.mjs` |
| C4 | Runtime of `computeAll`: 5 hard inputs x 60 runs; 4 425 random inputs | Best 2.2 to 2.7 ms, median 2.3 to 3.7 ms, worst single run 19.8 ms in the random run (a GC/JIT spike; the A-022 budget is best of 20). At most 1 479 points per curve. `perf.mjs`, `pts.mjs` |
| C5 | 6 000 near-boundary decimal inputs (pipe sizes from standard tube sizes, offsets rounded to the penetration limit at 3, 4 and 6 decimals; 4 049 valid) for NaN or a thrown `num()` (a first 150 000-iteration run was abandoned as too slow) | 0 failures. `edge.mjs` |
| C6 | Tile counts: 4 425 valid random inputs; the validated maximum | 664 of 4 425 valid inputs exceed 60 tiles (the cap message appears; correct). Largest: 10000 mm x 10000 mm at 90 degrees: 4 810 template + 4 717 hole = 9 527 tiles. |

### D. Printed tiles

| # | Attempt | Result |
|---|---|---|
| D1 | Print button on 9 designs (default, 90, equal diameters, offset 42, set-in, 20 mm pipe, 0.01 mm pipe, 3 degrees, 600/400) then `page.pdf` with `preferCSSPageSize` | Every tile `<svg>` is `180.000mm x 257.000mm`; PDF page count equals the tile count in every case (5, 4, 5, 8, 12, 2, 2, 42, 25). `print()` called once. `b3.mjs` |
| D2 | Text bounding boxes of every full sheet and tile footer against its viewBox, 367 valid random designs and 599 tiles | Only the template tick labels escape the sheet (finding M-1). Torch, orientation, design and extents lines always stay inside. `b8.mjs` |
| D3 | Downloaded `branch-template.svg` and `main-hole.svg` opened as files | Well-formed XML (no parser error); 100 mm bar renders at 377.95 px (= 96/25.4 per mm). `b7.mjs` |
| D4 | Visual check of tiles (PDF to PNG) | Content, frames, overlap and footer correct; blank tiles occur (finding L-1). |
| D5 | Time and memory at the limit | Chromium: print click 330 ms, `beforeprint` 272 ms, 60 MB heap afterwards, message shown, `print()` not called. Node: the 9 527 tiles are fully built first, 577 MB of strings in 353 ms (finding L-3). |

### E. Assumptions and orientation claims challenged

| # | Attempt | Result |
|---|---|---|
| E1 | D-026 handedness with the research basis: u = (cos t, 0, -sin t), v = (0,1,0), u x v = (sin t, 0, cos t) = w (checked algebraically) | Viewed from outside with the free end up, increasing phi moves to the right (tangent = w x n = right vector); phi = 90 degrees is at +Y. Holds. |
| E2 | Looking along +Z with the branch (at +X) above: right = Z x X = +Y; hole sheet printed side out, top toward +Z: right = (-X) x Z = +Y | Both sheets agree with +Y and with the positive-offset rule. Holds only when the branch is above (finding M-2). |
| E3 | Torch tilt `gamma = arccos(sin t cos a)` is the angle between the branch axis w and the surface normal (cos a, sin a, 0) | Correct (w . n = sin t cos a). |
| E4 | Toe/heel: L(0) = (x - r cos t)/sin t < L(pi), so the long (acute) side is at 180 degrees, on the side the branch leans toward | Consistent with "toe on the side the branch leans away from". |
| E5 | A-011 (walls, penetration), A-022 (perf), A-023 (injection), A-024 (URL), A-020 (375 px) | Hold; exceptions are L-5 (A-024: unbounded URL) and the 100 px note. A-012/A-006 hole radius `ri` (set-on) and `ro` (set-in) match the geometry checks in C2. |
| E6 | Challenge to "nothing is drawn from invalid values" | Holds: B1, B3, B5. |

## Confirmed breaks

Severity per Global Rule 4 in `HANDOFF.md`.

### Medium

**M-1. Template tick labels overlap into an unreadable smear, and clip off the sheet, for branches under about 50 mm outside diameter.**
Reproduction: `?no3d=1&mainOd=200&mainWall=5&branchOd=10&branchWall=2` (angle 45, set-on), or any branch OD below about 50 mm.
Evidence: `getBBox` of the five `data-role="tick-label"` texts for `branchOd` 1, 5, 10, 13, 14, 16, 20, 30, 50: label pairs that overlap 10, 10, 8, 7, 7, 6, 5, 3, 0; the left edge of `saddle 90° (right-hand side)` is at x = -3.8 (Db 1), -0.7 (5) and 3.2 (10) of a 180 mm sheet, so it is clipped where that edge is below 0 (Db below about 7 mm; also on tile 1 and in the downloaded SVG). The screenshot for `branchOd=10` shows the labels printed on top of each other. In a 500-case random browser run 35 sheets failed the in-sheet check, all 35 for `tick-label` and none for any other text. The ticks and labels are what lets the fabricator check handedness (R-011); the Wrap-width and orientation paragraphs are still correct, so the cut line is not wrong.
Suggested fix: when `ro * pi/2` spacing is below the label width, print short labels (`0°`, `90°`, `180°`, `270°`, `360°`) and move the full words (`saddle 90° = right-hand side`) into the legend; or stagger the labels on two rows; also set a minimum left margin so no label can leave the sheet. Add a frozen test measuring tick-label boxes for a 10 mm and a 40 mm branch.

**M-2. The right-hand-side and offset-sign wording omits "with the branch above", and is undefined at 90 degrees.**
Reproduction: read the `offset` label in `index.html`, `ORIENTATION` in `src/patterns.js:93-96`, and the help paragraph: all say "right when looking along the main pipe in the direction the branch leans". `grep -n -i "above\|on top" index.html src/patterns.js README.md` finds no such qualifier (only the unrelated "Tilts above 45°"). D-026 defines handedness with "the branch above"; the user-facing text does not.
Evidence: with the main axis along +Z and the branch at +X (E1, E2 above), the positive-offset side is +Y; looking along the same direction with the branch below, +Y is on the left. A user whose pipe lies with the branch underneath, or sideways, can mirror the offset or the saddle side; the hole sheet and template stay consistent with each other, so the error is a branch placed 2e on the wrong side. At exactly 90 degrees the branch does not lean, so "the direction the branch leans" has no meaning (with an offset the hole is symmetric along the axis, so only the sign of the offset matters).
Suggested fix: say "looking along the main pipe with the branch on top (at 90 degrees either direction is fine; use the same one for the offset and both sheets)" in the label, the help text and both orientation texts; keep the frozen text checks in step (new frozen test per HANDOFF).

### Low

**L-1. Blank-looking tiles are printed.** The tile row and column counts use the full sheet size, whose width includes the 20 mm right margin and whose height includes the text band that is replaced by the tile footer. Default design (45 degrees, 200 x 10, 100 x 8): 5 tiles, of which template tile `1/1 x 3/3` and hole tile `2/2 x 1/1` show no drawing at all (only frame and footer); 90 degrees: 4 tiles, 1 empty. Evidence: counting curve vertices inside each tile window (`blank.mjs`): 2 of 5, 1 of 4, 2 of 5. Cost is paper only. Fix: compute rows and columns from the drawing extent (`drawingWidth + MARGIN` and `bottom`), not W and H, or accept and document.

**L-2. `1,000` is read as 1, not 1000.** D-008 makes `,` a decimal point; only a second separator is rejected. A user who types `1,200` for a 1.2 m main pipe gets 1.2 mm; the error list usually catches it (wall, branch larger), but a consistently tiny design (`1,200` / `0,5` / `0,1` / `0,2`) draws without complaint and the sheet header reads `main OD 1.2 × 0.2`. Fix: reject a comma followed by exactly three digits and ask for a plain number, or show the interpreted values next to the fields.

**L-3. `tilePages` builds every tile before the 60-tile cap is checked.** `src/app.js:211-222` calls `tilePages` for both kinds and only then compares the count. At 10000 mm x 10000 mm, 90 degrees (valid): 9 527 tiles, 577 MB of SVG text in 353 ms in Node; in Chromium the Print click took 330 ms and every `beforeprint` (Ctrl+P) repeats it (272 ms), with a transient peak that can exhaust memory on a phone. Fix: compute `rows * cols` from the sizes first (the formulas are in D-025) and build tiles only if the total is at most 60.

**L-4. The "not a number" message does not name the field, and some messages quote a negative bore.** Two bad fields give two identical lines `Enter a number, for example 12.5.` (A2/A3 runs); the field is marked only by colour (`aria-invalid` with no `aria-describedby`). A-011 asks for a message "naming the violated condition". A 10000 mm wall gives the line `... must not exceed the main bore (-9.4 mm)` and up to five messages for one slip (`1,200` run). Fix: prefix each line with the field label and omit penetration lines while a wall error exists.

**L-5. The URL gets the raw field text, unbounded.** `writeUrl` stores what was typed, not the parsed value. A valid padded entry (`'0' x 200000 + '45'` in the angle field, accepted and drawn in 14 ms) produces a 200 125-character URL, and reloading it is answered with 431 by the server (`b10.mjs`), so the shared link does not work. Fix: write `String(parsed)` (or the canonical value) for numeric fields.

### Notes (not breaks)

- N-1. Each transient invalid keystroke (for example typing `-` in the offset) disposes the 3D scene and its WebGL context and collapses the 3D panel, then rebuilds it on the next valid keystroke; no failure was seen in 60 cycles.
- N-2. With 0.0001 degrees and 0.01 mm pipes the 3D view shows only the 5.7 m intersection line; the pipes are invisible at that scale. Valid input, extreme.
- N-3. At a 100 px viewport the page scrolls horizontally (140 px); below the supported 375 px.
- N-4. Chromium logs the warning `GL Driver Message ... GPU stall due to ReadPixels` with software GL; it is a warning from the driver, not `console.error`.
- N-5. Not exercised: real Safari, Firefox and WebKit (not installed here; R-001, R-002 accepted); a physical print or the actual `beforeprint` event from the browser UI (it was dispatched by script).

## Release gate

Open Critical: 0. Open High: 0. Release is not blocked by this review. The two Medium findings should each become a new frozen test or an accepted `R-###` before S-INTEGRATE; the Low findings may be accepted as risks.

## Counts

| Severity | Count |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 2 (M-1, M-2) |
| Low | 5 (L-1 to L-5) |

## Dispositions (implementer, after the review)

Decision D-031 records the changes; new frozen tests T-035 to T-038 are in `tests/unit/adversarial.test.js` (19 tests, red-verified under mutations; manifest re-frozen, 13 files). Critical and High: none were found, so release was not blocked.

| ID | Disposition | Evidence |
|---|---|---|
| M-1 | Fixed: crowded templates get short tick marks on two rows plus a `ticks-key` line in the text band. Below about 6 mm branch OD the marks still touch (R-033). | T-035 |
| M-2 | Fixed: "with the branch above" in both orientation texts, "with the branch on top" in the help text and the offset label, and a 90° sentence (choose one direction and keep to it). | T-036 |
| L-1 | Accepted: R-033 (T-014 pins the tile counts to the full sheet size). | `premortem/RISK_REGISTER.md` |
| L-2 | Accepted: R-033 (D-008 and T-007 define the comma as a decimal point). | `premortem/RISK_REGISTER.md` |
| L-3 | Fixed: `tileCount` computes the total first; no tile is built above the 60-tile cap. | T-037 |
| L-4 | Fixed in part: `not-a-number`, `too-large` and `positive` messages name their field. Penetration lines that quote a negative bore while a wall error exists are unchanged (D-008 reports every error). | T-038 |
| L-5 | Fixed: long typed text is written to the URL in canonical form. | T-038 |
| N-1 to N-5 | Accepted: R-033, R-001, R-002. | `premortem/RISK_REGISTER.md` |

The implementer's correction during this step is recorded as `lessons/L-20261204T223000Z-text-edit-broke-a-frozen-substring-check.md`.
