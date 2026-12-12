# Spec: front-end design that does not look AI-generated

## Objective
Generated sites share the same tells: eyebrow labels above every heading, cream backgrounds, a blurred halo behind the hero, three icon cards in a row, invented figures. The kit routes UI work to `agent-skills:frontend-ui-engineering`, which covers engineering (accessibility, state, responsive) but not visual direction. Anthropic's `frontend-design` plugin is installed on some machines but disabled.

Adopt Impeccable (`pbakaus/impeccable`, Apache-2.0) for visual design and its slop detector, enabled per front-end project only, and drop `frontend-design`.

## Facts
- Impeccable is "the design vocabulary for your coding agent": 1 skill with 24 commands (`/impeccable critique`, `/impeccable audit`, `/impeccable polish`…), 5 agents, and a detector of 63 deterministic rules, "no LLM, no API key" (README). It started from Anthropic's `frontend-design` skill.
- The Claude Code plugin is `impeccable@impeccable`, from the marketplace at `github.com/pbakaus/impeccable` (`.claude-plugin/marketplace.json`).
- The plugin ships `hooks/hooks.json`: `SessionStart`, `PostToolUse` on `Edit|Write`, and `Stop` (30 s timeout), each running a downloaded engine binary (`scripts/impeccable hook`, checked against `engine-checksums.txt`).
- CLI: `npx impeccable detect <dir|url>`, `--github` for annotations, `--sarif`; exit code 2 means findings, 1 means a target could not be scanned.
- Install scopes: "the local setting overrides the project setting, and the project setting overrides the user setting"; project scope writes `.claude/settings.json`, and each collaborator runs `claude plugin install <name>@<marketplace> --scope project` once per clone (code.claude.com/docs/en/plugins/install).

## Decisions
- Per-project, not global: the hooks run third-party code on every edit and every turn, and the marketplace auto-updates. Projects without a front end never run them.
- Auto-update on, as for `agent-skills`: the user accepts unreviewed upstream updates.
- Offer, never install: a hook that installs would run third-party code the user did not choose, and would write the committed `.claude/settings.json`. Detect the project at startup rather than keywords in prompts, which fire on every message and misread "front" or "site".
- One design plugin: Hallmark (`Nutlope/hallmark`) overlaps and imposes its 50 themes; `frontend-design` is superseded.

## Coverage of the 20 tells from the reference video
Covered by a detector rule: eyebrow labels, cream background, numbered sections, pulsing green dot, blurred halo, left accent border, three icon cards, hero pills, italic serif display (Instrument Serif partly). Partly covered: everything in cards (`nested-cards`), two-word sentences (`aphoristic-cadence`), scroll reveal (`content-hidden-at-rest`), "simple" (`marketing-buzzword`, English only). Not covered: an arrow on every button, middots between words, sparkle icons, pixel effect, the word "vrai" and its equivalents, invented figures.

The visual gaps go into the skills-table row; the copy gaps (filler words, invented figures) go into `toolkit:humanizer`.

## Deliverables
1. `global/settings.base.json`: the `impeccable` marketplace with `autoUpdate: true`; `impeccable@impeccable: false` and `frontend-design@claude-plugins-official: false` in `enabledPlugins`. A Node test checks all three.
2. `global/CLAUDE.md`: a skills-table row for visual design routing to `impeccable` instead of `frontend-design` and Hallmark, naming the detector's gaps.
3. `README.md`: how to enable Impeccable in a front-end project, and how to remove `frontend-design`.
4. `toolkit:humanizer`: a pattern for invented figures and filler words in site copy.
5. `toolkit:ci-pipeline`: an optional, commented `design-check` job in `ci.yml` running a pinned `impeccable detect --github`.
6. `plugins/toolkit/scripts/front-check.mjs`, a second `SessionStart` hook (startup and `/clear`): when the project has a front end (a framework in `package.json` dependencies, or an `index.html` at the root, in `src/` or `public/`) and neither `.claude/settings.local.json` nor `.claude/settings.json` sets `impeccable@impeccable`, it asks Claude to offer enabling it (`--scope project`, run by the user, then `/reload-plugins`). It never installs, and Claude does not run the install for the user. User scope is not read: the kit owns that entry and bootstrap resets it to `false` on every sync, so enabling Impeccable everywhere is not supported. A project-level `false` stops the offer. Tested in `tests/front-check.test.mjs`.

## Out of scope
- Writing our own detector rules, or reporting the gaps upstream (the user decides).
- Monorepos whose front end lives in a workspace package (`apps/web/package.json`): only the root `package.json` and the HTML entries are read.
- Uninstalling `frontend-design` on machines: the user runs `claude plugin uninstall frontend-design@claude-plugins-official`.

## Verification
- `node --test` passes; `bootstrap.ps1 -Apply` (run by the user) leaves Impeccable known but not installed, and `frontend-design` disabled.
- In a front-end project, `claude plugin install impeccable@impeccable --scope project` enables it there only.
