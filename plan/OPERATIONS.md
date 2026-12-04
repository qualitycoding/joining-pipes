# Operations

The deliverable is a static site on GitHub Pages: there is no server, database or secret to operate.

## Release
1. The owner sets Settings → Pages → Source to "GitHub Actions" (once).
2. The owner merges the pull request into `main` (merge commit).
3. `.github/workflows/pages.yml` runs on the push to `main`: `pages-build` → `pages-deploy` → `pages-smoke`.

## Post-release verification
- From the session: `gh api "repos/qualitycoding/joining-pipes/actions/runs?head_sha=<merge sha>&event=push" --jq '.workflow_runs[] | select(.name=="pages") | {id, status, conclusion}'` must show `conclusion: "success"`; then `gh api repos/qualitycoding/joining-pipes/actions/runs/<id>/jobs --jq '.jobs[] | {name, conclusion}'` must show `pages-build`, `pages-deploy`, `pages-smoke` all `success`. Poll every 30 s, at most 20 minutes; a first run stuck in `queued` or ending in `startup_failure` is re-triggered by the owner with "Re-run all jobs" or by a new commit (knowledge K-20261102T231600Z).
- From the owner: open `https://qualitycoding.github.io/joining-pipes/` and check both patterns draw (G-002 question 3).

## Monitoring and alerting
- The `pages-smoke` job is the health check; a failing `pages` run e-mails the owner by GitHub's default notification settings. No other monitoring is planned (D-022).

## Rollback
- **First release** (there is no earlier site to return to; reverting the merge would also remove `pages.yml`, so nothing would redeploy): the owner unpublishes the site — Settings → Pages → "Unpublish site", or set Source to "None". The implementer cannot do this (the session cannot reach the Pages API). Verify: the owner opens the URL and sees a 404.
- **Later releases:** revert the faulty merge but keep the workflows, so the previous version is rebuilt and redeployed (run by the owner, or by the implementer on the response `rollback` at G-002):
  ```bash
  git fetch origin main:refs/remotes/origin/main
  git switch -c revert-<merge sha> origin/main
  git revert -m 1 <merge sha> --no-commit
  git checkout origin/main -- .github/workflows
  git commit -m "Revert <merge sha> (workflows kept)"
  git push -u origin revert-<merge sha>
  gh api -X POST repos/qualitycoding/joining-pipes/pulls -f title="Revert <merge sha>" -f head=revert-<merge sha> -f base=main -f body="Rollback of a Pages release; workflows kept."
  ```
  After the owner merges it, verify as in "Post-release verification" that `pages-build`, `pages-deploy`, `pages-smoke` succeed for the revert's merge commit, and ask the owner to check that the design line shows the previous build id.
- Emergency at any time: the owner unpublishes as for the first release.

## Escalation
The owner is the only escalation point. The implementer never merges, never force-pushes `main`, and never changes repository settings.
