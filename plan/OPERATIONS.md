# Operations

The deliverable is a static site on GitHub Pages: there is no server, database or secret to operate.

## Release
1. The owner sets Settings → Pages → Source to "GitHub Actions" (once).
2. The owner merges the pull request into `main` (merge commit).
3. `.github/workflows/pages.yml` runs on the push to `main`: `build` → `deploy` → `smoke`.

## Post-release verification
- From the session: `gh api "repos/qualitycoding/joining-pipes/actions/runs?head_sha=<merge sha>&event=push" --jq '.workflow_runs[] | select(.name=="pages") | {id, status, conclusion}'` must show `conclusion: "success"`; then `gh api repos/qualitycoding/joining-pipes/actions/runs/<id>/jobs --jq '.jobs[] | {name, conclusion}'` must show `build`, `deploy`, `smoke` all `success`. Poll every 30 s, at most 20 minutes; a first run stuck in `queued` or ending in `startup_failure` is re-triggered by the owner with "Re-run all jobs" or by a new commit (knowledge K-20261102T231600Z).
- From the owner: open `https://qualitycoding.github.io/joining-pipes/` and check both patterns draw (G-002 question 3).

## Monitoring and alerting
- The `smoke` job is the health check; a failing `pages` run e-mails the owner by GitHub's default notification settings. No other monitoring is planned (D-022).

## Rollback
- Rollback command (run by the owner, or by the implementer only on the owner's instruction at a gate): revert the merge commit on a branch and merge it through a pull request:
  ```bash
  git fetch origin main
  git switch -c revert-<merge sha> origin/main
  git revert -m 1 <merge sha> --no-edit
  git push -u origin revert-<merge sha>
  gh api -X POST repos/qualitycoding/joining-pipes/pulls -f title="Revert <merge sha>" -f head=revert-<merge sha> -f base=main -f body="Rollback of the Pages release."
  ```
  Merging that pull request redeploys the previous site through `pages.yml`.
- Emergency: the owner can set Pages Source to "None" in the settings to take the site down at once.

## Escalation
The owner is the only escalation point. The implementer never merges, never force-pushes `main`, and never changes repository settings.
