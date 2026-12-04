# Sources

The full list, with licences, outcomes and permitted use, is the source register `knowledge/K-20261204T180000Z-source-register-joining-pipes.md`; the per-round list is in `research/rounds/round-1.md` ("Sources checked"). Command and pin verifications (1.3.6) are spike outputs:

| Literal in the plan | Verified by |
|---|---|
| `npm ci`, `npx vitest run`, `npx vite --version`, `npx playwright --version` | s14_setup.out |
| `npm run build`, `node scripts/check-build.mjs` | s10_check_build_green.out, s10_check_build_red.out |
| `npx playwright test --project=...` with `PW_LOCAL_CHROME=1` | s11_e2e_prototype.out, s13_red_e2e.out |
| `npx playwright install --with-deps <browser>` | s03_pins.out (`install --help` of 1.65.2) |
| `sha256sum -c tests/FROZEN_MANIFEST.sha256` | planning freeze (state.json) and S-000 |
| `gh api ... -F body=@file`, `--jq`, `-X POST` | s15_gh_api.out (gh 2.89.0 help); POST /pulls path permitted (R5 report) |
| `gh api repos/.../actions/runs?head_sha=...`, `.../commits/<sha>/check-runs` | s05_api_reach.out, s15_gh_api.out |
| `gh api repos/.../check-runs/<id>/annotations`, `.../actions/runs/<id>/jobs` | s15_gh_api.out: both paths reach GitHub (404 for a non-existent id, not the proxy's 403) |
| `actionlint` | s07_actionlint.out |
| Workflow action pins | s03_pins.out |
| `curl --fail --retry 5 --retry-delay 10 --retry-all-errors --max-time 30` (runner) | curl 7.71+ options; ubuntu-24.04 ships curl 8.x (inference; runs only in CI, R-004) |
