# Cold read pass 1: resolution

Pass 1 ran two fresh agents: a dry run (34 items, `coldread-pass1-dryrun.md`) and a mechanical check (14 items, `coldread-pass1-mechanical.md`). Every item was resolved by amending the plan:
- Verbatim rules: the extraction took Rules 6 and 9 from Rule 0's list; fixed (`research/spikes/gen_handoff.py`); Rule 4, the freeze, red-verification, immutability and test-challenge rules and a written procedure "Adding or amending a frozen test" were added to HANDOFF.md.
- Red check at S-000 rewritten on Vitest's JSON report (verified, s16); EXECUTION_LOG created first; Node range made exact; store push rights checked.
- DECISIONS: formulas section; one hole mapping and sheet sizes; XML presentation attributes; WebGL probe before `WebGLRenderer` (no console error); 3D remount after invalid input; download and synchronous-redraw contract; optional print elements; penetration message format; `too-large` covers |e|; entry detection wording; tiles structure; CSS scoping; coverage removed; `-F body=@PR_BODY.md`.
- Gates: G-BUDGET added (budget misses could not reach G-002); G-002 no longer carries `relax-budget`.
- PLAN: S-001 → S-002 → S-003 sequential; README path check after `git add`, backticked paths only; `--ignore-unmatch`; switch back to `impl` before PR_BODY.md; force-with-lease only on `pr-<run_id>`; check-run expectation (ci runs twice); RESUME `Last commit:` convention; attribution trailer; S-KNOW index scripts named.
- Frozen files (re-frozen after red and green re-verification, s08 to s16): header citation fixed, e2e header lists T-027, `mobile-chromium` runs at 375 px.
- `premortem/RISK_REGISTER.md` created (R-001 to R-004); template example IDs and protocol section numbers explained in TEMPLATES.md; state.json diagnostic wording corrected.
- Not changed: item 28 beyond the 375 px project (desktop and 393 px WebKit stay); item 23/24 handled by DECISIONS wording.
