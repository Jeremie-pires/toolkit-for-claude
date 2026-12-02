# Project state
_Updated: 2026-12-02_

## Done
- Safe sync and conflict context (specs `SPEC-safe-sync.md`, `SPEC-conflict-context.md`): rebase with autostash, three-way merge of deployed files, sync warnings handed to Claude at session start.
- Researcher: evaluation in the spec; the delegation gap is accepted.
- Dream: digest, proposals approved one by one, run recorded; first run on this repo closed with no proposal accepted.
- Lean setup: MCP scopes and exact allow rules in the README, `opus` at medium effort, autocompact at 35%, the `Concise` output style instead of `caveman`, a SessionStart hook that loads `AI_STATE.md`, rules for `/goal`, `/ship` and short project `CLAUDE.md` files.
- The dev and sync clones share one history.

## Current state
Plugin `toolkit`: 5 commands, 3 skills, 1 agent (`researcher`), 2 scripts (`dream-digest.mjs`, `load-state.mjs`), 1 SessionStart hook. Tests: `node --test`, `tests/review-guard.tests.ps1`, `tests/bootstrap-checks.tests.ps1`, `tests/safe-sync.tests.ps1`.

## Next steps
1. Roll out: push, then `bootstrap.ps1 -Apply`; check that the state is in context after a new session and after `/clear`, and the dream segment of the status line.
2. Installs from before this release: uninstall the `caveman` plugin and remove its `Skill(caveman:...)` deny rules from the user settings.
3. Later: CI; a Node bootstrap for every OS.

## Open issues
- Safe sync rollout on the remaining machines: run `git -C ~/.claude-kit pull --rebase --autostash` once by hand, then `bootstrap.ps1 -Apply`.
- Pre-rename installs: on "Marketplace 'workshop' not found", run `claude plugin marketplace add` again, then `bootstrap.ps1 -Apply`.
- `/ship` CI monitoring does not start on native Windows (per the docs); not tried under WSL.
- With the researcher rule, the main model may stop at the 2-page threshold instead of delegating.
- `bootstrap.ps1` and `tests/safe-sync.tests.ps1` are refused by the auto mode classifier from inside a session; the user runs them.
- Bash deny rules match prefixes only; documented.
- The transcript format is undocumented.
- `tests/safe-sync.tests.ps1` takes about 5 minutes.

## Decisions
- 2026-12-02 Drop `opusplan` for `opus` at medium effort — each model has its own prompt cache, so every plan mode switch re-reads the whole conversation uncached.
- 2026-12-02 Features are built slice by slice with tests after each slice; `/goal` only carries the session to the end of the feature — fewer prompts without losing per-slice checks.
- 2026-12-02 Between tasks: `/toolkit:save-state`, then `/clear`, with the state loaded by a hook — saving before compaction keeps detail, and a cleared session costs less than a compacted one.
- 2026-12-02 The built-in `Concise` output style replaces the `caveman` plugin — 34 to 46% fewer output tokens on 3 tasks with the same core facts, and one plugin fewer to load (`docs/specs/SPEC-output-style.md`).
