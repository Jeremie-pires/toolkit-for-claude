# Implementation plan: lean setup and workflow

## Overview
Make the kit cheaper to run on a Pro plan and its workflow more reliable: deny the skills the routing table replaces, keep plugins and MCP servers per project, allow the kit's own tests in auto mode, add `/ship` and `/goal` to the workflow, compact earlier, drop `opusplan`, evaluate caveman against the built-in concise style, load `AI_STATE.md` automatically, and keep project `CLAUDE.md` files short. Findings come from a `/doctor` health check and a review of recent Claude Code features.

## Architecture decisions
- **Deny rules for plugin skills.** "Plugin skills are not affected by `skillOverrides`. Manage those through `/plugin` instead." (code.claude.com/docs/en/skills). A `Skill(<plugin>:<skill>)` deny rule is the only per-skill switch.
- **Global only for what every project uses.** Other plugins are enabled in each project's `.claude/settings.local.json`; MCP servers are added at local scope, which "loads only in the project where you added it" (code.claude.com/docs/en/mcp).
- **Exact allow rules only.** "Narrow rules like `Bash(npm test)` stay in effect" in auto mode (code.claude.com/docs/en/permission-modes); the kit never commits a wildcard on an interpreter, package runner, `git fetch`/`pull`, `gh api` or `curl`.
- **One model per session.** "Each model has its own prompt cache, so the first request after a switch re-reads the whole conversation uncached" (code.claude.com/docs/en/settings). `opusplan` switches model on every plan mode change, so the default becomes `opus` at medium effort.
- **Slices stay tested.** A feature is built slice by slice with tests after each slice; `/goal` only keeps the session going until the whole feature is done and its tests pass.
- **Verify before writing.** Every Claude Code feature in Tasks 5 to 10 is checked in the official docs first; a feature the docs don't confirm is dropped from its task.
- **No local setup in tracking files.** Moving one machine's MCP servers or plugins, and refactoring other projects' `CLAUDE.md`, happen outside this plan.

## Dependency graph
```
Task 4: README MCP + allow table     Task 12: README settings.local.json
Task 5: /ship workflow ──┐
Task 6: /goal rule ──────┴── both edit global/CLAUDE.md through /toolkit:add-rule
Task 7: autocompact default ──┐
Task 8: drop opusplan ────────┴── both edit settings.base.json and the bootstrap author defaults
Task 9: caveman evaluation ──── may revert Task 1 and change the "caveman voice" rule
Task 10: auto load-state hook ── needs the plugin hook held for review
Task 11: project CLAUDE.md rule ── edits global/CLAUDE.md and setup-memory
                    │
               Checkpoint
```

## Remaining
See [todo-lean-setup.md](todo-lean-setup.md) for acceptance criteria and verification.

Done: Task 1 (caveman deny rules), Task 2 (README "Keep your setup lean"), Task 3 (allow rules for the kit tests), Task 4 (README MCP scopes and allow table), Tasks 5, 6, 10, 11 (`/ship`, `/goal`, state hook, short project `CLAUDE.md` rules), Task 7 (autocompact default), Task 8 (`opus` at medium effort), Task 12 (README `settings.local.json` line).

### Phase 1: Permissions and per-project setup
- [x] Task 4: README on per-project MCP servers and safe allow rules
- [x] Task 12: README line on never committing `settings.local.json`

### Phase 2: Workflow
- [x] Task 5: `/ship` for pull requests, with CI follow-up
- [x] Task 6: `/goal` to finish a feature built in tested slices
- [x] Task 10: Load `AI_STATE.md` at startup and after `/clear`
- [x] Task 11: Short project `CLAUDE.md` rule

### Phase 3: Cost
- [x] Task 7: Earlier autocompact by default
- [x] Task 8: Drop `opusplan` for `opus` at medium effort
- [ ] Task 9: Caveman versus the built-in concise style

### Checkpoint (complete)
- [ ] Tests pass; `/code-review low`; one shared history between the dev and sync clones; push; `bootstrap.ps1 -Apply`; `/toolkit:save-state`

## Risks and mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| A feature named in a video does not exist or works differently | Med | Each task starts with a docs check; unconfirmed features are dropped |
| `/ship` commits every uncommitted file, new ones included | High | The rule requires a `git status` check first; `AI_STATE.md` changes stay in their own commit |
| `/ship` CI monitoring does not start on native Windows | Med | Task 5 tests it under WSL; the fallback is `gh pr checks <n> --watch` |
| An `AI_STATE.md` injected at every start costs tokens in projects that don't need it | Low | Only when the file exists; it stays under 500 words |
| Dropping caveman changes the voice every kit user is used to | Med | Decided on measured numbers in Task 9, recorded in the decisions log |
| A committed allow rule widens what runs for every contributor | Med | Exact commands only, reviewed at the checkpoint |
| The dev clone and the sync clone have diverged | Med | Merge before the push at the checkpoint |
