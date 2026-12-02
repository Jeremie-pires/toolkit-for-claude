# Spec: output style (caveman versus the built-in Concise style)

## Objective
Decide whether the kit keeps the third-party `caveman` plugin for a terse chat voice, or uses Claude Code's built-in `Concise` output style instead, on measured token counts and kept facts.

## Sources
- Output styles (code.claude.com/docs/en/output-styles): "Claude Code includes four built-in styles besides its default". Concise: "Responses lead with the result and leave out preamble, narration, and recaps". Set with `"outputStyle": "Concise"`; "The value is case-sensitive".

## Method
Run on 2026-12-02, headless (`claude -p --output-format json --tools ""`), model `sonnet`, one fresh session per run, from an empty folder outside any project.
- A: the kit as installed, with `caveman` enabled.
- B: the same with `--settings '{"enabledPlugins":{"caveman@caveman":false},"outputStyle":"Concise"}'`.

The "caveman voice" rule of `global/CLAUDE.md` was loaded in both runs. Input tokens are uncached plus cache read plus cache write.

Tasks:
1. What `git rebase --autostash` does, and when it leaves a stash entry behind.
2. A PowerShell function returning the SHA-256 of a text file with CRLF normalized to LF.
3. Find the bugs in a 2-function JavaScript snippet (`last` reading `a[a.length]`, `avg` calling `reduce` without an initial value).

## Results

| Task | Output tokens A / B | Input tokens A / B | Facts kept |
|---|---|---|---|
| 1 | 901 / 484 (−46%) | 90,493 / 90,960 | Both: stash before and re-apply after, untracked files excluded, entry left on a re-apply conflict, `--quit`. A adds the exit code 0 pitfall and a recovery procedure. |
| 2 | 696 / 459 (−34%) | 100,577 / 90,981 | Both: correct code, UTF-16 caveat. A adds pipeline input and a BOM note. |
| 3 | 531 / 337 (−37%) | 100,640 / 91,044 | Both: `a[a.length]` out of range, `reduce` on an empty array. A adds string concatenation; B notes that `0 / 0` is `NaN`. |

Observations:
- Every run took 1 turn.
- A's answers were explanatory prose, not the caveman voice: the global rule sends questions and explanations to full prose.
- B used about 9,600 fewer input tokens on runs 2 and 3, likely the caveman skill listing and hook context. Run 1 shows no such gap; the cause is unknown.
- One run per case, headless only: the numbers show a direction, not a precise saving.

## Decision
Switch to `Concise` (approved by the user on 2026-12-02): fewer output tokens on every task, no core fact lost, and one plugin fewer to load. The kit drops the `caveman` plugin, its marketplace, its skill deny rules and its status line segment; `outputStyle` is an author default set only when the user has none.
