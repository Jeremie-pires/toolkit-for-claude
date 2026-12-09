# Spec: CI pipeline skill

## Objective
Give Claude a kit skill to write, review and harden GitHub Actions pipelines and Docker images: build and test, a single required gate, image build and scan, scheduled re-scans, release and deployment with rollback. The `agent-skills:ci-cd-and-automation` templates pin actions by tag, set no `permissions`, have no gate job and do not cover `pull_request_target`, image scanning or an SBOM.

Application security (OWASP Top 10, auth, sessions, input) stays with `agent-skills:security-and-hardening`: this skill does not repeat it.

## Scope
- `plugins/toolkit/skills/ci-pipeline/SKILL.md`: when to use, the process, the rules with their reason.
- `plugins/toolkit/skills/ci-pipeline/templates/`: stack-neutral templates with commented examples for Node and Maven.
  - `ci.yml`: pull request and push to `main`, read-only token, cancel stale runs, reports kept on failure, one `ci-gate` job that checks every result.
  - `image.yml`: multi-stage build, push to GHCR with an immutable tag, Trivy scan as a blocking gate, SBOM.
  - `security-scan.yml`: scheduled scan of `main` for advisories published after the release.
  - `release.yml`: manual trigger only, refuses before it builds (not `main`, existing tag, no green CI on this SHA), never cancelled.
  - `deploy.yml`: protected environment, an immutable tag, rollback by redeploying the previous tag.
  - `dependabot.yml`, `Dockerfile`, `dockerignore`, `trivyignore`.
- `toolkit:references`: CI and supply-chain sources.
- `global/CLAUDE.md`: one skills-table row routing CI work to the new skill.

Out of scope: self-hosted runners, infrastructure as code, signing and provenance beyond a pointer, GitOps, GitLab CI.

## Sources
Course material provided by the user (not committed) and the official sources verified by the researcher agent, quoted in the skill where a rule depends on them.

## Acceptance
- `node --test` passes, including a test that enforces the skill's own rules on its templates: every third-party `uses:` pinned to a 40-character SHA with a version comment, a top-level `permissions` block, no `pull_request_target`, `cancel-in-progress: false` in release and deploy, `persist-credentials: false` on every checkout, no `latest` tag deployed, a non-root `USER` in the Dockerfile.
- `claude plugin validate .` passes.
- The README lists the skill.
