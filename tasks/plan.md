# Implementation plan: dream

## Overview
The four modules of [docs/specs/SPEC.md](../docs/specs/SPEC.md) are built: `review-guard`, `dream-digest`, `dream-command`, `dream-reminder`. What remains is one real end-to-end run and the final checks.

## Remaining
See [todo.md](todo.md) for acceptance criteria and verification.

- [ ] Task 6: Accept one dream proposal on this repo
- [ ] Task 7: Manual check of the status line segment
- [ ] Checkpoint 3: dream run end to end with the user approving a proposal; commit
- [ ] Checkpoint 4: all spec success criteria met; push; `-Apply` on a test install; `/toolkit:save-state`

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| The transcript format is internal and changes | Med | Defensive parser, unknown types counted and shown in the digest header |
| A transcript contains a prompt injection | High | Digest framed as data in the command; no write without approval |
