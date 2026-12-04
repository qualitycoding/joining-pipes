"""Builds HANDOFF.md, inserting protocol text verbatim from qualitycoding/skills (core v4.0, module ephemeral v1.0).
Run from the repository root: python3 research/spikes/gen_handoff.py <path to skills clone>
"""
import re, sys

SK = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/qualitycoding/skills'
P = open(f'{SK}/protocols/planning-protocol.md', encoding='utf-8').read().split('\n')
E = open(f'{SK}/protocols/modules/ephemeral.md', encoding='utf-8').read()


def block(start_pat, stop_pred):
    i = next(k for k, l in enumerate(P) if re.match(start_pat, l))
    out = [P[i]]
    for l in P[i + 1:]:
        if stop_pred(l):
            break
        out.append(l)
    return '\n'.join(out).rstrip()


GLOBAL = next(k for k, l in enumerate(P) if l.startswith('## Global Rules'))


def rule(n):
    # Global Rules only (Rule 0 has its own numbered items 1 to 9).
    i = next(k for k in range(GLOBAL, len(P)) if re.match(rf'^{n}\. \*\*', P[k]))
    out = [P[i]]
    for l in P[i + 1:]:
        if re.match(r'^\d+\. \*\*', l) or l.startswith('---'):
            break
        out.append(l)
    return '\n'.join(out).rstrip()


R = {n: rule(n) for n in (4, 6, 9, 11, 12, 13, 14, 15, 16)}
e3 = block(r'^3\. \*\*Immutability Rule:\*\*', lambda l: l.startswith('4. **Test Challenge Rule'))
e4 = block(r'^4\. \*\*Test Challenge Rule:\*\*', lambda l: l.startswith('---') or l.startswith('## '))
red = block(r'^5\. \*\*Red Verification\*\*', lambda l: l.startswith('### 2C'))
frz = block(r'^2\. \*\*Freeze:\*\*', lambda l: l.startswith('3. **Immutability'))
gate = block(r'^\*\*Gate record\.\*\*', lambda l: l.startswith('### 3.4'))
retro = block(r'^\*\*3\.7\.1 `S-RETRO`', lambda l: l.startswith('**3.7.2'))
know = block(r'^\*\*3\.7\.2 `S-KNOW`', lambda l: l.startswith('These steps also push'))
eph = E[E.index('### 1.5'):E.index('## Checks this module adds')].rstrip()

doc = f"""# HANDOFF — joining-pipes implementation

You are the implementing agent. This file and the files it names are your only instructions; no conversation history is needed. Pause only at the human gates in `plan/GATES.md`.

## Purpose
Build and release a static GitHub Pages app (`qualitycoding/joining-pipes`) that takes two round pipes' sizes, the angle between them, wall thicknesses, an offset and a seating choice, and shows the two pipes and their intersection in 3D plus the intersection unrolled onto flat sheets (the branch wrap-around template and the main-pipe hole), downloadable as true-scale SVG and printable as A4 tiles.

## Active profile
`software` only, with `software.deploys = true`; rigour `light`; environment class `ephemeral`. See `plan/PROFILE.md`.

## Reading order
1. This file. 2. `plan/PLAN.md` (steps). 3. `plan/DECISIONS.md` (interfaces, decisions, decision rules). 4. `plan/ASSUMPTIONS.md`. 5. `plan/GATES.md`. 6. `plan/ENVIRONMENT.md`. 7. `plan/TRACEABILITY.md`. 8. `plan/OPERATIONS.md`. 9. `premortem/RISK_REGISTER.md`. 10. `plan/TEMPLATES.md`. The research note is `docs/research/Pipe_Intersection_Geometry_Equations.pdf`.

## Environment setup
Run the commands under "Setup commands" in `plan/ENVIRONMENT.md`. In the sandbox only the system Chrome runs Playwright (`PW_LOCAL_CHROME=1`); Firefox and WebKit results come from CI.

## Frozen suite
- Unit: `npx vitest run` (7 files, 128 tests). Browser: `npx playwright test` (starts `npm run build && npm run preview` itself). Build checks: `npm run build && node scripts/check-build.mjs`.
- Verify the freeze manifest: `sha256sum -c tests/FROZEN_MANIFEST.sha256` (11 files, all must print `OK`).
- **Immutability Rule:** you cannot modify, skip, mark as expected-failure, or weaken frozen tests or any file in the manifest. If you find one invalid, halt and write `TEST_CHALLENGE.md` (item ID, evidence, proposed fix); the planning agent runs an amendment.

## Steps at a glance
The plan begins with `S-000`, then S-001 to S-006, S-CI, S-REVIEW, S-ADVERSARIAL, `S-INTEGRATE` (pull request into `main`, route `pull-request`), S-RELEASE (gate G-002), and ends with the closing steps `S-RETRO` and `S-KNOW` (gate G-003). `S-MUTATE` is omitted (D-012). While halted at a gate you may continue any step that does not depend on that gate's outcome, but never an external or irreversible action.

## Human gates
G-PR (conditional), G-BUDGET (conditional), G-ACTIONS (conditional), G-002 (Pages enablement, merge, release), G-003 (lessons and knowledge push). Definitions: `plan/GATES.md`.

## Halt and deviation protocol
- Unanticipated situation: **default rule** — choose the most reversible option that does not expand scope, log it in `DEVIATIONS.md` with rationale, and continue — unless it touches frozen tests, security, data integrity, a public interface, research integrity, or (upward) a statement's evidence class, in which case halt and write `BLOCKED.md`.
- Every substitution of a planned tool, version pin, flag, timeout or config file goes into `DEVIATIONS.md` in the same commit that makes it.
- `EXECUTION_LOG.md`: one line per step attempt: UTC time, step ID, attempt number, outcome (`pass`, `fail`, `blocked`), commit hash, short note.

## Resuming (ephemeral environment)
At the start of every turn: `git -C <repo> rev-parse HEAD` (re-clone from the remote if it fails); read `.checkpoints/RESUME.md`: every implementer checkpoint writes a first line `Last commit: <hash of the commit before the checkpoint commit>`; if that line is missing (the note is still the planner's) start at S-000; if it differs from `git rev-parse HEAD~1`, commits were made after the last checkpoint, so rebuild the note from `git log`; read every `GATE-*.md` first (`OPEN` means halted); re-run `npm ci` if `node_modules` is missing.

## Global Rule 4: severity rubric (verbatim)
{R[4]}

## Global Rule 9 (verbatim)
{R[9]}

## Global Rule 6 (verbatim)
{R[6]}

## Global Rule 11 (verbatim)
{R[11]}

## Global Rule 12 (verbatim)
{R[12]}

## Global Rule 13 (verbatim)
{R[13]}

## Global Rule 14 (verbatim)
{R[14]}

## Global Rule 15 (verbatim)
{R[15]}

(Plan note, not part of the rule: the plan's only reference material is the owner's research note in the repository, redistributable, source register row 1.)

## Global Rule 16 (verbatim)
{R[16]}

## Adding or amending a frozen test (the 'Phase 2 machinery')
Used when a review, the adversarial step or an amendment calls for a new or changed test. Procedure: (1) record the reason as a new `D-###` in `plan/DECISIONS.md`; (2) write the test with the `FROZEN — DO NOT MODIFY` header and a new `T-###`, add it to `plan/TRACEABILITY.md`; (3) red-verify it: run it against the code as it was before the fix (`git stash` the fix or check out the previous commit in a worktree) and confirm it fails with an assertion, not a syntax or import error; (4) apply the fix and confirm it passes; (5) regenerate the manifest with the command in `plan/ENVIRONMENT.md` ("Re-freeze") and commit test, manifest and fix together; (6) update the test counts quoted in `plan/PLAN.md` Done-when clauses and in this file, and the manifest file count, in the same commit. Existing frozen tests are never weakened by this procedure, with one exception: a threshold change authorised by the owner at G-BUDGET, which skips step (3), quotes the owner's response and records the old and new values in the `D-###` and `DEVIATIONS.md`. The protocol text behind it:

{frz}

{red}

{e3}

{e4}

## Gate record template and rules (verbatim from 3.3)
{gate}

## Ephemeral-environment protections (verbatim from module `ephemeral` v1.0, section 1.5)
{eph}

## Halt records (`BLOCKED.md`, `TEST_CHALLENGE.md`)
Write them with the same sections as the gate record: `Status: OPEN`, opened (time, commit, step), what is blocked, evidence, the proposed fix or the decision needed, `Continues meanwhile` (steps that do not depend on it), and `Response`. Commit and push in its own command, report the path in chat, finish the independent steps, and stop. Resume only when the file has `Status: ANSWERED` with the owner's or planner's words copied in.

## Lessons, knowledge and templates
- Lessons accumulate in `lessons/` and knowledge items in `knowledge/` on the working branch during the run; lessons ultimately go to the lesson store (`qualitycoding/Lessons`) and knowledge items to the knowledge store (`qualitycoding/knowledge`), only after gate G-003.
- Templates and tag rules: `plan/TEMPLATES.md`. Schema check: `python3 scripts/check_knowledge_schema.py` (run from the repository root; exit 0 means every entry is valid).
- New tags for the stores are listed in `knowledge/TAXONOMY_ADDITIONS.md`.

## S-RETRO (verbatim from 3.7.1)
{retro}

## S-KNOW (verbatim from 3.7.2)
{know}
"""
open('HANDOFF.md', 'w', encoding='utf-8').write(doc)
print('HANDOFF.md written', len(doc))
