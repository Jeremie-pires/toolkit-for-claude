# Project state
_Updated: 2026-12-02_

## Done
- Safe sync and conflict context (specs `SPEC-safe-sync.md`, `SPEC-conflict-context.md`): rebase with autostash, three-way merge of deployed files, sync warnings handed to Claude at session start. Rolled out on one machine.
- Researcher: evaluation committed in the spec; 3 of 5 success criteria pass, both delegation criteria fail at 1 of 3.
- Lean setup (plan `tasks/plan-lean-setup.md`): Tasks 1 to 4 and 12 — caveman deny rules, "Keep your setup lean" README section with MCP scopes and an exact allow-rule table, committed allow rules for the kit tests, `settings.local.json` warning.
- The dev clone now includes the sync clone's commits.

## Current state
Plugin `toolkit`: 5 commands, 3 skills, 1 agent (`researcher`), 1 script (`dream-digest.mjs`). Tests: `node --test`, `tests/review-guard.tests.ps1`, `tests/bootstrap-checks.tests.ps1`, `tests/safe-sync.tests.ps1`.

## Next steps
1. Lean setup Tasks 7 and 8 (autocompact, `opusplan`), then 5, 6, 10, 11, then 9, then the checkpoint.
2. Close researcher Task 4 and dream Tasks 6 and 7.
3. Fix the open issues below, then delete finished task files.
4. Later: CI; a Node bootstrap for every OS.

## Open issues
- Safe sync rollout on the remaining machines: run `git -C ~/.claude-kit pull --rebase --autostash` once by hand, then `bootstrap.ps1 -Apply`.
- Pre-rename installs: on "Marketplace 'workshop' not found", run `claude plugin marketplace add` again, then `bootstrap.ps1 -Apply`.
- Every Claude Code feature in lean setup Tasks 5 to 10 must be confirmed in the official docs first.
- `/ship` CI monitoring reportedly does not start on native Windows; Task 5 tries it under WSL.
- With the researcher rule, the main model may stop at the 2-page threshold instead of delegating.
- `bootstrap.ps1 -Apply` from inside a session is refused by the auto mode classifier; the user runs it.
- Bash deny rules match prefixes only; documented.
- The transcript format is undocumented.
- The digest counts any non-zero Bash exit as a tool error, and counted the `--record` output as an error of an unknown tool.
- `bootstrap.ps1` creates the config folder even in preview mode, and preview still runs `git fetch` in the clone.
- `tests/safe-sync.tests.ps1` takes about 5 minutes.

## Decisions
- 2026-12-02 Drop `opusplan` for `opus` at medium effort — each model has its own prompt cache, so every plan mode switch re-reads the whole conversation uncached.
- 2026-12-02 Features are built slice by slice with tests after each slice; `/goal` only carries the session to the end of the feature — fewer prompts without losing per-slice checks.
- 2026-12-02 Between tasks: `/toolkit:save-state`, then `/clear`, with the state loaded by a hook — saving before compaction keeps detail, and a cleared session costs less than a compacted one.
- 2026-12-02 The built-in `Concise` output style replaces the `caveman` plugin — 34 to 46% fewer output tokens on 3 tasks with the same core facts, and one plugin fewer to load (`docs/specs/SPEC-output-style.md`).
