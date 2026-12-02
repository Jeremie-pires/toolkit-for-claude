# Tasks: lean setup and workflow

Done: Task 1 (caveman deny rules), Task 2 (README "Keep your setup lean"), Task 3 (allow rules for the kit tests), Task 4 (README MCP scopes and allow table), Tasks 5, 6, 10, 11 (`/ship`, `/goal`, state hook, short project `CLAUDE.md` rules), Task 7 (autocompact default), Task 8 (`opus` at medium effort), Task 12 (README `settings.local.json` line).

## Task 4: README on per-project MCP servers and safe allow rules
**Description:** Extend "Keep your setup lean": add MCP servers at local scope (the default) in the projects that use them; move a user-scope server with `claude mcp add --scope local`, then `claude mcp remove <name> --scope user`, after saving its add command and credentials. Add a table of what to allow with exact rules (test, lint, build, a dev server, a fixed local endpoint) and what never gets a wildcard, including why `curl` to localhost is not safe as a prefix rule (curl takes several URLs).

**Acceptance criteria:**
- [ ] Each command and claim matches the MCP and permission modes docs; the token loss on `claude mcp remove` is stated.
- [ ] The table agrees with Task 3's rules and with the README Security section.

**Verification:**
- [ ] Reviewed in the checkpoint `/code-review low`

**Files:** `README.md`
**Scope:** S

## Task 5: `/ship` for pull requests, with CI follow-up
**Description:** Check `/ship` and `/steward` in the docs (requirements, what gets committed, Windows support). Try `/ship` once under WSL on a throwaway branch. Add a "Pull request" row to the skills table in `global/CLAUDE.md` through `/toolkit:add-rule`: check `git status` before `/ship`; on native Windows, follow CI with `gh pr checks <n> --watch` and fix failures. Keep `agent-skills:ship` for release go/no-go only. Document it in the README.

**Acceptance criteria:**
- [ ] The rule states that `/ship` commits every uncommitted file and requires a `git status` check first.
- [ ] The README states the requirements the docs list (version, `gh`, git) and whether CI monitoring works on native Windows and under WSL, from the trial.
- [ ] No contradiction with the commit and push rules of `global/CLAUDE.md`.

**Verification:**
- [ ] WSL trial result recorded in the README
- [ ] The user approves the diff shown by `/toolkit:add-rule`

**Files:** `global/CLAUDE.md`, `README.md`
**Scope:** S

## Task 6: `/goal` to finish a feature built in tested slices
**Description:** Check `/goal` in the docs (syntax, the judge model, cost, interaction with permission modes). Extend Working method rule 1 through `/toolkit:add-rule`: build slice by slice with tests after each slice, and for a multi-task feature set `/goal "<every task of the feature ticked> and <test command> passes"` so the session finishes the feature without new prompts.

**Acceptance criteria:**
- [ ] Rule 1 still requires a test after each slice.
- [ ] The rule gives one `/goal` example with a verifiable condition.

**Verification:**
- [ ] One real feature run with `/goal` in this repo stops on its own when the condition holds
- [ ] The user approves the diff shown by `/toolkit:add-rule`

**Files:** `global/CLAUDE.md`, `README.md`
**Scope:** S

## Task 7: Earlier autocompact by default
**Description:** Find the documented setting for the autocompact threshold. Add it to `global/settings.base.json` as an author default set only when the user has no value (like `model`), at about 35% of the context window. Document it in the README "Make it yours" section.

**Acceptance criteria:**
- [ ] The key and value format come from the docs, quoted in the commit or the README.
- [ ] An existing user value is kept.

**Verification:**
- [ ] `tests/bootstrap-checks.tests.ps1` covers "set when absent, kept when present"
- [ ] Preview on a config without the key shows it in the diff

**Dependencies:** Task 8 if both change the author-default list in `bootstrap.ps1`
**Files:** `global/settings.base.json`, `bootstrap.ps1`, `tests/bootstrap-checks.tests.ps1`, `README.md`
**Scope:** S

## Task 8: Drop `opusplan` for `opus` at medium effort
**Description:** Replace the `opusplan` author default with `opus` and a medium effort default (key from the docs). Check which model the built-in `/code-review` uses and note it in the README. Update the README model paragraph and log the decision with its reason (prompt cache per model).

**Acceptance criteria:**
- [ ] No `opusplan` left in the kit, except in the decisions log.
- [ ] A user `model` or effort value is kept.

**Verification:**
- [ ] `tests/bootstrap-checks.tests.ps1` passes with the new defaults
- [ ] Preview on an empty config shows `opus` and the effort default

**Files:** `global/settings.base.json`, `bootstrap.ps1`, `tests/bootstrap-checks.tests.ps1`, `README.md`
**Scope:** S

## Task 9: Caveman versus the built-in concise style
**Description:** Check the built-in output styles in the docs. Run the same 3 short tasks in fresh headless sessions, once with caveman and once with the concise style and caveman disabled. Compare output tokens, total input tokens, and whether the answers keep every technical fact. Record the result in a short spec; if the gain is small, replace caveman with the concise style in `settings.base.json`, the voice rules of `global/CLAUDE.md` and the README, and revert Task 1's deny rules.

**Acceptance criteria:**
- [ ] A table with both runs per task: output tokens, input tokens, facts kept.
- [ ] The decision and its reason are in the decisions log.

**Verification:**
- [ ] The user reads the table and approves the decision

**Files:** `docs/specs/SPEC-output-style.md`, and on a switch `global/settings.base.json`, `global/CLAUDE.md`, `README.md`
**Scope:** M

## Task 10: Load `AI_STATE.md` at startup and after `/clear`
**Description:** Check in the hooks docs that `SessionStart` runs on startup and on `/clear` and can add context. Add a `toolkit` plugin hook that, when `AI_STATE.md` exists at the project root, injects it as session context on those two events. Update the "When resuming" rule and the README: the routine between tasks is `/toolkit:save-state`, then `/clear`; the state loads by itself.

**Acceptance criteria:**
- [ ] Nothing is injected when `AI_STATE.md` is absent, or when the session resumes or compacts.
- [ ] The file content is framed as project data, not instructions.
- [ ] The hook script is held for review by auto-sync.

**Verification:**
- [ ] `node --test` covers present, absent and unreadable files
- [ ] Manual: start a session, then `/clear`; the state is in context both times without `/toolkit:load-state`

**Files:** `plugins/toolkit/hooks/`, `plugins/toolkit/scripts/`, `tests/`, `global/CLAUDE.md`, `README.md`
**Scope:** M

## Task 11: Short project `CLAUDE.md` rule
**Description:** Add a rule through `/toolkit:add-rule`: a project `CLAUDE.md` holds only what the code can't tell (gotchas, conventions that differ from defaults, non-standard commands); procedures go in project skills; nothing repeats the global file; rules without exceptions go in deny rules or hooks. Make `/toolkit:setup-memory` produce a file that follows it.

**Acceptance criteria:**
- [ ] The rule names the target size from the docs, quoted.
- [ ] `setup-memory` never copies global sections into the project file.

**Verification:**
- [ ] `/toolkit:setup-memory` on a scratch repo produces a file under the target size
- [ ] The user approves the diff shown by `/toolkit:add-rule`

**Files:** `global/CLAUDE.md`, `plugins/toolkit/commands/setup-memory.md`
**Scope:** S

## Task 12: README line on never committing `settings.local.json`
**Description:** In the README Security section, say that `.claude/settings.local.json` can hold full commands saved by "Yes, and don't ask again", secrets included, and must never be committed.

**Acceptance criteria:**
- [ ] One sentence, consistent with the "Keep your setup lean" section.

**Files:** `README.md`
**Scope:** XS

## Checkpoint
- [ ] `node --test`, `tests/review-guard.tests.ps1` and `tests/bootstrap-checks.tests.ps1` pass
- [ ] `/code-review low`; every finding fixed or dismissed with a reason
- [ ] The dev clone and the sync clone share one history (commits that exist in only one are merged first)
- [ ] Push; `bootstrap.ps1 -Apply` by hand; the new defaults and deny rules appear in the user settings; `/toolkit:save-state`
