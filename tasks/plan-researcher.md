# Implementation plan: researcher

## Overview
The Haiku `researcher` agent from [docs/specs/SPEC-researcher.md](../docs/specs/SPEC-researcher.md) ships in the plugin, with `opusplan` as the kit default and the global delegation rule. The evaluation ran and is recorded in the spec; only the decision on its result remains.

## Remaining
See [todo-researcher.md](todo-researcher.md) for acceptance criteria.

- [ ] Task 4: Decide on the evaluation result and close
- [ ] Checkpoint 2: all spec success criteria met, or the accepted gap recorded; `/toolkit:save-state`; push

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Claude does not delegate on its own | Med | Measured in the evaluation: 1 of 3; the Task 4 decision addresses it |
| Haiku gets facts wrong | Med | Mandatory quotes; one spot check per run; Sonnet fallback |
