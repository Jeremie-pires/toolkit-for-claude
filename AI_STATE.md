# Project state
_Updated: 2026-12-12_

## Done
- Front-end design (`docs/specs/SPEC-front-design.md`): the kit knows the third-party `impeccable` marketplace (auto-update on) but keeps `impeccable@impeccable` off at user scope; front-end projects enable it with `claude plugin install impeccable@impeccable --scope project`. `frontend-design@claude-plugins-official` is disabled.
- Skills-table row for visual design routes to `impeccable` and names the tells its detector misses; `humanizer` gains pattern 34 (invented figures, reassurance words in site copy); `ci.yml` gains a commented `design-check` job.
- A second `SessionStart` hook (`front-check.mjs`) detects a front-end project where nobody chose about Impeccable and has Claude offer it once; it never installs.
- `tests/kit-settings.test.mjs` and `tests/front-check.test.mjs` cover the settings and the hook.
- Before: `ci-pipeline` skill and hardened templates (`docs/specs/SPEC-ci-pipeline.md`).

## Current state
Plugin `toolkit`: 5 commands, 4 skills, 1 agent (`researcher`), 3 scripts (`dream-digest.mjs`, `load-state.mjs`, `front-check.mjs`), 2 SessionStart hooks. Tests: `node --test` (57 pass), `tests/review-guard.tests.ps1`, `tests/bootstrap-checks.tests.ps1`, `tests/safe-sync.tests.ps1`. The CI templates are linted but have not run on a real repository.

## Next steps
1. Push, then run `bootstrap.ps1 -Apply`: check that Impeccable is known but not installed, and `frontend-design` is disabled.
2. Open a front-end project: check the offer appears once, then that Impeccable's hooks and `/impeccable critique` run there only.
3. Try the CI templates on a real repository and prove each gate refuses: a failing test, a known-vulnerable dependency, a fake secret.
4. Later: CI for this repository; a Node bootstrap for every OS.

## Open issues
- Unconfirmed in official docs: Dependabot keeping the `# vX.Y.Z` comment next to an updated SHA; a startup failure when a reusable workflow asks for more permissions than its caller.
- Pinned versions outside Dependabot need a periodic manual review: Trivy `v0.70.0`, zizmor `1.33.1`, actionlint and gitleaks image digests, `impeccable@4.13.11` in `design-check`.
- Impeccable ships several releases a day; with auto-update its hooks change without review in the projects that enable it.
- Safe sync rollout on the remaining machines: run `git -C ~/.claude-kit pull --rebase --autostash` once by hand, then `bootstrap.ps1 -Apply`.
- `/ship` CI monitoring does not start on native Windows (per the docs); not tried under WSL.
- With the researcher rule, the main model may stop at the 2-page threshold instead of delegating.
- `bootstrap.ps1`, the PowerShell tests and Docker commands are refused by the auto mode classifier from inside a session; the user runs them.
- Bash deny rules match prefixes only; documented. The transcript format is undocumented. `tests/safe-sync.tests.ps1` takes about 5 minutes.

## Decisions
- 2026-12-09 CI work goes to a kit skill, `toolkit:ci-pipeline`, instead of `agent-skills:ci-cd-and-automation` — its templates pin actions by tag and lack permissions, a gate job and image scanning; application security is not duplicated, since `agent-skills:security-and-hardening` already covers it.
- 2026-12-12 Visual design goes to Impeccable, enabled per front-end project with auto-update, instead of `frontend-design` or Hallmark — it has a deterministic slop detector usable in CI, and its hooks run a downloaded binary on every edit, so projects without a front end never load it.
