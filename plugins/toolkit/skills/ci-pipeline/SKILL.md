---
name: ci-pipeline
description: Write, review or harden a GitHub Actions pipeline and its Docker image - CI with a single required gate, image build and Trivy scan, SBOM, scheduled re-scan, release from Conventional Commits, deployment with approval and rollback, Dependabot. Use when creating or editing .github/workflows, a Dockerfile or dependabot.yml, when a pipeline must deploy or publish, or when reviewing CI security (pinning, permissions, pull_request_target, secrets).
---

# CI pipeline

Templates in `templates/` (read the one you need, adapt it, never paste blindly):

| File | Saved as | Does |
|---|---|---|
| `ci.yml` | `.github/workflows/ci.yml` | lint workflows (actionlint, zizmor), build and test, secret scan on history, dependency scan, `ci-gate`; a commented `design-check` job (Impeccable detector) for front-end projects |
| `image.yml` | `.github/workflows/image.yml` | build, scan, SBOM, push the scanned bytes as `sha-<SHA>` |
| `security-scan.yml` | `.github/workflows/security-scan.yml` | scheduled scan of `main` and of the released image |
| `release.yml` | `.github/workflows/release.yml` | manual release: refusals, re-scan, version tag on the same image, release with SBOM |
| `deploy.yml` | `.github/workflows/deploy.yml` | one environment, by digest, smoke test; rollback = rerun with the previous version |
| `dependabot.yml` | `.github/dependabot.yml` | action SHAs, packages, base images |
| `Dockerfile`, `dockerignore`, `trivyignore` | repository root (`.dockerignore`, `.trivyignore`) | multi-stage non-root image, build context, dated risk acceptances |

The templates use Node; `ci.yml` and the `Dockerfile` show the Maven variant. Application security (OWASP, auth, input) is `agent-skills:security-and-hardening`, not this skill.

## Process
1. Read what exists: `.github/workflows/`, `Dockerfile`, the build tool and its lockfile, the branch rules (`gh api repos/{owner}/{repo}/rulesets`). Extend; do not replace a working pipeline wholesale.
2. Decide with the user what is not derivable: registry, deploy target, environments and approvers, whether releases are automated.
3. Adapt the templates. Keep the gates in the build tool (npm scripts, the POM) so a local run applies what CI applies; the workflow only calls them.
4. Pin every action to a full SHA you resolved yourself, with the version as a comment: `gh api repos/<owner>/<action>/git/ref/tags/<tag>` (an annotated tag needs a second call on `git/tags/<sha>`). Never copy a SHA from memory.
5. Verify: run actionlint and zizmor locally when they are installed, then push a branch and prove each gate **refuses**: a failing test, a known-vulnerable dependency, a fake secret. A gate never seen failing is decoration.
6. Tell the user which repository settings the pipeline relies on (see "Settings outside the YAML").

## Rules, and why

**Triggers and identity**
- `pull_request` by default. Never build or run PR code under `pull_request_target`: it runs with the base repository's secrets and a write token, so checking out the PR's code hands both to a stranger. Use it only for labels or comments that never check out the PR. `actions/checkout` v7 now refuses fork PR code under `pull_request_target` and `workflow_run` (opt-out `allow-unsafe-pr-checkout`); the rule stays yours.
- Run CI on `push: main` too: the release gate needs check runs on the squashed SHA, which the PR's runs never saw.
- Identities, narrowest first: `GITHUB_TOKEN` (one repository, one job) > OIDC to a cloud (short token, nothing stored) > a GitHub App token (chosen repositories, about an hour) > a personal token (last resort, leaves with the person). Never one write PAT copied into many repositories, never an organization secret visible to all repositories.
- Events created with `GITHUB_TOKEN` start no workflow, except `workflow_dispatch` and `repository_dispatch`: a PR opened by a workflow with it never gets checks and can never merge under a required check. Open it with a GitHub App token.

**Permissions and secrets**
- Top-level `permissions: contents: read`; widen per job (`packages: write`, `contents: write`) only where needed.
- `persist-credentials: false` on every checkout, so later steps and actions cannot read the token from `.git/config`.
- Expressions (`${{ }}`) from inputs, PR titles, branch names go through `env:` and are quoted in the script, never inline in `run:`: inline is shell injection.
- Fork PRs get no secrets and a read-only token. A job failing for that on external PRs is the boundary working, not a bug.

**Supply chain**
- Third-party actions pinned by full commit SHA. In March 2026 attackers force-pushed most `aquasecurity/trivy-action` tags to a payload that stole CI secrets (GHSA-69fq-xp46-6x23); the advisory's first advice: "Pin GitHub Actions to full, immutable commit SHA hashes". A tag is a pointer anyone with write access can move; a SHA names one content.
- Pin what Dependabot cannot see too, and list it for periodic manual review: tool versions passed as inputs (`version: v0.70.0`), images by digest (`@sha256:`), build plugins (a Maven plugin without a version resolves to the latest at build time), wrapper checksums.
- Dependabot keeps action SHAs, packages and base images current; review its PRs like code (release notes, the version comment matches the SHA).

**Gates**
- One required check, `ci-gate`, with `if: always()` and `needs:` on every job; it tests each `needs.<job>.result` for `success`. A skipped job would otherwise pass, and naming jobs one by one in the ruleset silently stops covering the next job someone adds.
- Cheap gates first (format, lint) so a failure arrives in seconds.
- A quality tool that only prints is decoration: it must fail the build. Exemptions name one class, file or CVE with a reason, never a whole category.
- Reports and test results upload with `if: always()`: they matter most when the run fails.
- Coverage threshold: decide it, even if the decision is "none"; gate new code rather than the total.

**Images**
- Multi-stage; the runtime stage holds no compiler, no dev dependencies; a non-root `USER`; dependencies copied before the source so their layer stays cached; a `.dockerignore`.
- Scan before pushing and push the scanned bytes (`load: true`, scan, `docker push`): never scan one build and ship another.
- Trivy: `severity: HIGH,CRITICAL`, `ignore-unfixed: true`, `exit-code: '1'`. Without `ignore-unfixed` the job fails on CVEs nobody can fix and the team learns to ignore it. Block where the fix lives (base image, own dependencies); report only what this repository cannot change.
- Risk acceptance in `.trivyignore`: one CVE per entry, the reason, who, the date and a review date.
- Deploy an immutable reference (version tag resolved to a digest), never `latest`.

**Concurrency**
- CI: `cancel-in-progress: true` per ref. Release and deploy: `false`. Cancelling between the release creation and the asset upload leaves an empty release whose tag already exists; what is idempotent may be cancelled, what publishes may not.

**Release and deploy**
- Version derived from Conventional Commits (git-cliff, release-please), never typed. This depends on squash merges with the PR title as the commit message: a merge commit gives empty or wrong notes without any error. Check the repository settings, and lint PR titles.
- `release.yml` refuses before it builds: not `main`, the tag exists, no green `ci-gate` and `image` on this exact SHA. It re-scans the exact image (a CVE published since CI stops here), then creates tag and release in one `gh release create` call.
- Turn on immutable releases (GA since October 2025): the tag and assets cannot change after publication.
- Production behind a protected environment: required reviewers, allowed branches, its own secrets. Smoke test after deploying; rollback is the deploy of the previous version, rehearsed once before it is needed.

**Scans at three moments**: on the PR (does this change add a problem?), at release (is what we ship sound today?), scheduled on `main` and on the released image (is what we shipped still sound?). Only the last catches a CVE published after the tag. GitHub disables a scheduled workflow in a public repository after 60 days without activity; a manual run re-enables it.

## Settings outside the YAML
Tell the user to check these; the pipeline is wrong without them and nothing in the YAML says so.
- Branch ruleset on `main`: PR required, `ci-gate` as the only required check (pick it from the detected list; do not type it).
- Merge settings: squash only, default message = PR title.
- Tag ruleset on `v*`: no bypass. Immutable releases on.
- Environments: `production` with reviewers and `main` only.
- Actions settings: workflow permissions read-only by default; allow only selected actions where the plan offers it.

## Many repositories
- Something with an `on:` (CI, gate, release) is shared as a reusable workflow (`uses: org/repo/.github/workflows/x.yml@<sha>`), called from a thin caller. A shared setup prefix of steps is a composite action. A config file (`dependabot.yml`, `CODEOWNERS`) has no `workflow_call`: template it into each repository.
- A reusable workflow can keep or reduce permissions, never raise them: declare none in it and let the caller own the scopes, documented in a comment.
- Moving jobs into a reusable workflow renames the checks (`<job name> / <reusable job name>`): change the workflow and the ruleset together, or every PR waits forever for a check that no longer exists. Removing the required check to unblock leaves `main` without a gate.
- The repository that hosts a reusable workflow calls it by local path (`uses: ./...`), so a breaking change breaks its own PRs first.

## Red flags
- `uses: owner/action@v4`, `@main`, `@master`; `permissions: write-all` or no `permissions`.
- `pull_request_target` with `actions/checkout` of `github.event.pull_request.head`.
- `${{ github.event.* }}` inside `run:`.
- `continue-on-error: true` or `exit-code: '0'` on a security gate; `|| true` after a test.
- `cancel-in-progress: true` on a workflow that publishes.
- `latest` deployed; an image built in one job and a different build pushed in another.
- Secrets echoed, written to files that become artifacts, or passed as command-line arguments.

## Sources
- GitHub secure use reference: https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions
- `actions/checkout` v7 and `pull_request_target`: https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout/
- Trivy action compromise: https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
- Events and `GITHUB_TOKEN`, schedules: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- Reusable workflows: https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows
- Dependabot options (groups, cooldown): https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
- Immutable releases: https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/immutable-releases
- Code scanning on private repositories needs a GitHub Code Security license: https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning
- Trivy: https://trivy.dev/docs/latest/ · actionlint: https://github.com/rhysd/actionlint · zizmor: https://github.com/zizmorcore/zizmor · CycloneDX: https://cyclonedx.org
- Docker build best practices: https://docs.docker.com/build/building/best-practices/
