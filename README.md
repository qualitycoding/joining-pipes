# Joining pipes

A static web app that shows how two round pipes join. Give it the two pipe sizes, the angle between them, the wall thicknesses, an offset and how the branch seats, and it draws:

- the two pipes and their intersection in 3D;
- the branch template, the end of the branch unrolled onto a flat sheet, so it can be wrapped round the pipe and cut;
- the hole to cut in the main pipe, also unrolled flat.

Both patterns download as true-scale SVG and print as A4 tiles.

Live app: https://qualitycoding.github.io/joining-pipes/

## Inputs and limits

| Field | Meaning | Limits |
|---|---|---|
| Angle | between the pipe centrelines, in degrees (90 = square tee) | greater than 0, at most 90 |
| Main outside diameter, wall | in mm | wall less than half the diameter |
| Branch outside diameter, wall | in mm | not larger than the main pipe; wall less than half the diameter |
| Offset | of the branch centreline, in mm; positive is to the right when looking along the main pipe in the direction the branch leans, with the branch on top (at 90° choose either direction and keep to it for the offset and both sheets) | the branch must stay within the main pipe |
| Seating | set-on or set-in | see below |

Every length is at most 10000 mm, and the flat patterns must come out shorter than 20 m, which rules out extremely small angles. A comma works as a decimal point. Invalid input is reported next to the form and removes the drawings, so a stale template is never left on screen. The exact rules are in `plan/DECISIONS.md` (D-008).

**Set-on** means the branch rests on the outside of the main pipe and the hole is cut to the branch bore. **Set-in** means the branch passes through the wall of the main pipe and the hole is cut to the branch outside diameter.

With set-on and equal outside diameters the branch wall must be at least as thick as the main wall; otherwise the branch bore would not stay inside the main bore.

## How to print

Use "Print on A4 pages". Print at 100 % (Actual size) with any "Fit to page" option off, then measure the 100 mm scale bar on every sheet before cutting. Safari is known to print millimetres about 7 % large, so use another browser for printing. The SVG downloads are in millimetres, so they can also be sent to a poster or tiling tool. The pages are tiled with a 10 mm overlap and carry the design data, orientation and torch instructions.

## Not included

Not built (`plan/ASSUMPTIONS.md`, A-012): end-to-end mitre bends, bevel angles as outputs, weld preparation, root openings and kerf allowance, partial-penetration (overhanging) branches, inch units and non-round sections. The torch tilt is stated on the hole sheet as a cutting instruction.

## Development

Needs Node 26 (see `package.json`).

```bash
npm ci
npx vitest run                     # unit tests
npm run build && node scripts/check-build.mjs
npx playwright test                # browser tests (installs browsers separately)
sha256sum -c tests/FROZEN_MANIFEST.sha256
```

The mathematics is in the research note `docs/research/Pipe_Intersection_Geometry_Equations.pdf`. The plan, decisions and hand-off are in `HANDOFF.md` and `plan/PLAN.md`.

## Maintenance

- The Node pin is 26.x, whose security support ends on 30 April 2029. Update the pin in `package.json` (`engines`) and in both workflows together.
- If `npm audit` fails in CI, a dependency needs updating.

## Licence

Apache License 2.0; see `LICENSE`. The bundled three.js library is MIT licensed; see `THIRD_PARTY_NOTICES.md`.
