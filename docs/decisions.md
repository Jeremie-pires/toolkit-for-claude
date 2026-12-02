# Decisions
Older entries moved out of `AI_STATE.md`, oldest first.

- 2026-10-27 Plugin name `toolkit` — `claude-` prefix is reserved for Anthropic; keeps the "kit/toolbox" idea.
- 2026-10-27 Distribution by fork — the sync hook executes repo code, so each user must run code from a repo they control.
- 2026-10-27 Personal preferences in `~/.claude/rules/` — loaded in every project without prompt and never touched by the kit.
- 2026-10-27 MIT license under the GitHub handle `Jeremie-pires` — permissive, compatible with bundled MIT skills.
- 2026-10-27 No `version` in `plugin.json` — the plugin tracks commits, no bump needed.
- 2026-10-27 Keep `~/.claude-kit` path and `claude-kit-sync.json` names — avoids migrating files on existing machines.
- 2026-10-27 Third-party plugins stay unpinned — their security is their maintainers' responsibility; the README tells users to re-check them.
- 2026-10-27 Auto-sync never fast-forwards changes to `bootstrap.ps1`, `global/settings.base.json`, `global/statusline.js`, plugin hooks or (since 2026-11-01) any script under `plugins/` — they run code; the user reviews them and runs `-Apply` by hand.
- 2026-10-27 Pre-kit backup covers only the files the kit writes — a full copy of `~/.claude` would duplicate credentials and history.
- 2026-10-27 Mods postponed — the API is early access; a Bash guard mod adds little over the documented prefix rules for now.
- 2026-11-01 Dream is per project, on demand, one agent — no always-on agent and no subagents keeps it cheap on a Pro plan; each project keeps its own rules and state.
- 2026-11-01 A local script does every deterministic dream step (digest, redaction, record, cleanup) — zero tokens, and the model never edits JSON or deletes files by hand.
- 2026-11-01 Dream never applies global rules — patterns valid for every project are flagged and go through `/toolkit:add-rule`.
- 2026-11-01 Reminder in the status line, not a hook — free, visible, and never injects text into the session.
- 2026-11-01 Tests at the repo root with `node:test` and synthetic fixtures — nothing test-related ships in the plugin, and no real transcript is committed.
- 2026-11-07 The `:*` check flags only a mid-pattern `:*` — the docs say a trailing `:*` equals a trailing ` *`, so it is not legacy.
- 2026-11-07 With `CLAUDE_CONFIG_DIR` set, bootstrap rewrites the kit's `~/.claude/` paths to that folder — permission rules use the absolute `//<posix path>` form from the docs.
- 2026-11-07 Research is delegated to a Haiku agent with read-only web tools, past 2 searches or pages — keeps fetched pages out of the main context and limits what a hostile page can trigger.
- 2026-11-07 Agent files are held for review by auto-sync — an upstream edit could widen an agent's tools.
- 2026-11-07 `opusplan` is the kit default model — Opus for planning, Sonnet for execution, matching the spec, plan, build workflow.
- 2026-11-07 The researcher load check is a smoke-test delegation — `/agents` no longer lists agents after v2.1.197.
- 2026-12-01 Plugin skills are switched off with `Skill(...)` deny rules — `skillOverrides` does not apply to plugin skills.
- 2026-12-01 Plugins and MCP servers are enabled per project unless every project uses them — each one adds skills, tool names or hooks to every session.
- 2026-12-01 The kit commits only exact allow rules — auto mode drops broad ones, and a wildcard on an interpreter, package runner, `git fetch` or `curl` runs anything.
