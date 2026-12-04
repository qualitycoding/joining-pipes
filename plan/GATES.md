# Human gates

At every gate the implementer writes `GATE-<id>.md` from the template in `HANDOFF.md`, commits and pushes it in its own command (never in the same batch as the guarded action, lesson L-20261129T005500Z), reports its path and questions in chat, finishes the steps listed under "Continues meanwhile", and stops. Silence is never a response.

`G-001` does not apply (no `math` or `computational` profile). `G-INT` does not apply (integration route `pull-request`).

## G-PR — open the pull request by hand (conditional)
- **Trigger:** S-INTEGRATE, only if `gh api -X POST repos/qualitycoding/joining-pipes/pulls` is refused by the session proxy (HTTP 403) or fails twice for a reason other than validation of the request body.
- **Evidence bundle:** the compare URL `https://github.com/qualitycoding/joining-pipes/compare/main...pr-<run_id>?expand=1`; the head SHA of `pr-<run_id>`; the CI check-run conclusions for that SHA; the prepared pull-request title and body (file `PR_BODY.md` on `impl-<run_id>`).
- **Questions:** Please open the pull request from the compare URL with the prepared title and body, and reply with its number.
- **Allowed responses:** `opened: <number>`, `stop`.
- **Branches:** `opened: <number>` → S-INTEGRATE continues with that pull request; `stop` → write `BLOCKED.md` and end before S-RELEASE (S-RETRO and S-KNOW still run).

## G-002 — enable Pages, merge and release (external, irreversible publication)
- **Trigger:** S-RELEASE, after S-INTEGRATE is done (pull request open, every check on its head SHA green).
- **Evidence bundle:** pull-request URL; head SHA; the check-run conclusions for every `ci` job and the `pages-build` job on that SHA; `reviews/CODE_REVIEW.md` and `reviews/ADVERSARIAL_REVIEW.md` summaries (open findings by severity); the T-011 and T-021 timings from the CI annotations or job summaries if readable, otherwise "passed within budget"; the repository visibility (public), so that merging publishes the site.
- **Questions:**
  1. In Settings → Pages → Build and deployment, set Source to "GitHub Actions" (needed once; the session cannot change this setting).
  2. Review and merge the pull request (merge commit, not squash), or say what to change.
  3. Optional but recommended: protect `main` (Settings → Branches) so that the `ci` checks must pass before merging (pre-mortem P1-8).
  4. After the `pages` workflow on `main` finishes, open `https://qualitycoding.github.io/joining-pipes/` and say whether the page loads and draws both patterns (the session cannot reach `*.github.io`).
- **Allowed responses:** round 1: `merged-pages-enabled`, `merged-pages-enabled; site-ok`, `hold: <notes>`, `stop`. A later round opened because the post-merge `pages` run failed asks 'The deployment failed in job <name> with <annotation>. Roll back, retry, or leave it?' and allows `rollback`, `retry`, `leave`.
- **Branches:** `merged-pages-enabled` or `merged-pages-enabled; site-ok` → S-RELEASE reads the `pages` run for the merge commit and records its conclusion; `hold: <notes>` → apply the notes on `impl-<run_id>` (new commits, re-run CI, update the pull request), then reopen this gate as round 2; `stop` → no merge; S-RETRO and S-KNOW still run; `rollback` → for the first release, ask the owner to unpublish the site (`plan/OPERATIONS.md`); for later releases run the revert in `plan/OPERATIONS.md` (the owner merges it); `retry` → poll the re-run; `leave` → record the failure in `EXECUTION_LOG.md` and continue to S-RETRO. Round limit: 3.

## G-BUDGET — performance budget missed (conditional)
- **Trigger:** S-001, S-004, S-005 or S-CI, when T-011 or T-021 still misses its budget after two optimisation attempts (decision rule in DECISIONS.md).
- **Evidence bundle:** the measured values (T-011 log line, T-021 log line or the CI annotation), the runner class, what was tried, the commits.
- **Questions:** Relax the budget, and to what value, or stop?
- **Allowed responses:** `relax-budget: <T-011|T-021> <new value>`, `keep-trying: <notes>`, `stop`.
- **Branches:** `relax-budget` → change the threshold through "Adding or amending a frozen test" (HANDOFF.md), quoting the response in the new `D-###`, and log it in `DEVIATIONS.md`; `keep-trying` → continue optimising and reopen this gate as the next round if still missing; `stop` → write `BLOCKED.md`; S-RETRO and S-KNOW still run. Round limit: 3.

## G-ACTIONS — GitHub Actions not running or not readable (conditional)
- **Trigger:** S-CI, when no `ci` run exists for `HEAD_SHA` after 5 polls (2.5 minutes), or when reading a finished job's annotations (`check-runs/<id>/annotations`) is refused or fails for a reason other than "no annotations".
- **Evidence bundle:** `HEAD_SHA`; the `actions/runs?head_sha=` response; the annotation request and its response.
- **Questions:** (a) In Settings → Actions → General, are Actions enabled, are actions created by GitHub allowed, and is the workflow permission at least "Read repository contents"? (b) If annotations cannot be read, please paste the failing step's log excerpt from the run page.
- **Allowed responses:** `actions-fixed`, `log: <excerpt>`, `stop`.
- **Branches:** `actions-fixed` → push an empty commit to re-trigger and resume polling; `log: <excerpt>` → use it to diagnose, then continue S-CI; `stop` → `BLOCKED.md`; S-RETRO and S-KNOW still run. Round limit: 3.

## G-003 — lessons and knowledge push
- **Trigger:** S-KNOW, after S-RETRO.
- **Evidence bundle:** list of `lessons/L-*.md` and `knowledge/K-*.md` (IDs, titles or statements, tags); the source register named on its own line with its source count and the number of rows whose licence was not read or is none stated; `knowledge/TAXONOMY_ADDITIONS.md`.
- **Questions:** Push lessons to `qualitycoding/Lessons` and knowledge items to `qualitycoding/knowledge`?
- **Allowed responses:** `push-to-proposed`, `push-to: <lesson-target> [knowledge-target]`, `do-not-push`.
- **Branches:** as in HANDOFF.md, S-KNOW.
