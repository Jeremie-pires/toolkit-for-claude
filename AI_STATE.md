# Project state
_Updated: 2026-12-02_

## Done
- Researcher: the evaluation is committed in the spec's "Evaluation" section. 3 of 5 success criteria pass; both delegation criteria fail at 1 of 3 because two questions needed only 2 pages.
- Lean setup and workflow (plan `tasks/plan-lean-setup.md`), Tasks 1 to 3: `global/settings.base.json` denies the caveman skills the routing table replaces; the README has a "Keep your setup lean" section and a "Tests" line; a committed `.claude/settings.json` allows exactly the three test commands, so they run in auto mode without a classifier block.
- Task files now list only open work.

## Current state
Plugin `toolkit`: 5 commands, 3 skills, 1 agent (`researcher`), 1 script (`dream-digest.mjs`). Tests: `node --test` (29), `tests/review-guard.tests.ps1` (14), `tests/bootstrap-checks.tests.ps1` (9), all passing. Four local commits are not pushed.

## Next steps
1. Lean setup Task 4 with `/build`: README on per-project MCP servers and safe allow rules. Then Task 12, the workflow tasks (5 `/ship`, 6 `/goal`, 10 auto-loaded state, 11 short project `CLAUDE.md`), then cost (7 autocompact, 8 drop `opusplan`, 9 caveman evaluation), then the checkpoint.
2. Close researcher Task 4: rerun with 3 harder questions (recommended), lower the delegation threshold, or keep the result; then Checkpoint 2.
3. Dream Task 6: once real sessions show a recurring pattern, run `/toolkit:dream` and accept one proposal; then Checkpoints 3 and 4.
4. Later: digest ignores "no match" exits; `bootstrap.ps1` creates or reports `~/.claude/rules/`; CI; a Node bootstrap for every OS.

## Open issues
- The dev clone and the sync clone have diverged: commits for kit sync warnings exist only in the sync clone. Merge before the next push.
- Every Claude Code feature in lean setup Tasks 5 to 10 comes from a video review and must be confirmed in the official docs first.
- `/ship` CI monitoring reportedly does not start on native Windows; Task 5 tries it under WSL.
- With the researcher rule, the main model may stop at the 2-page threshold instead of delegating; it re-checked 3 quotes instead of one.
- `bootstrap.ps1 -Apply` from inside a session is refused by the auto mode classifier (self-modification); the user runs it.
- Bash deny rules match prefixes only; documented.
- The transcript format is undocumented.
- The digest counts any non-zero Bash exit as a tool error, and counted the `--record` output as an error of an unknown tool.
- `bootstrap.ps1` creates the config folder even in preview mode.

## Decisions
- 2026-12-02 Drop `opusplan` for `opus` at medium effort — each model has its own prompt cache, so every plan mode switch re-reads the whole conversation uncached.
- 2026-12-02 Features are built slice by slice with tests after each slice; `/goal` only carries the session to the end of the feature — fewer prompts without losing per-slice checks.
- 2026-12-02 Between tasks: `/toolkit:save-state`, then `/clear`, with the state loaded by a hook — saving before compaction keeps detail, and a cleared session costs less than a compacted one.
