---
name: opencode-parallel
description: Split a larger job into independent tasks and run several opencode agents at once, one git worktree each, then review and merge. Use when the user asks to split work across many agents / "chia nhiều agent" with opencode.
---

# Parallel opencode agents

Builds on the `opencode` skill (plan format, file-locked `impl-<topic>` agent, model choice,
detailed review). Read it first; everything there applies to each task here.

## 1. Split (Claude) — the step that decides success

- A task may run in parallel only if its **Files** list shares no path with any other task's,
  and it needs nothing another task produces. Shared files (`messages/*.json`, `openapi/*.json`,
  generated code, `package.json`, a shared `index.ts`) → give each such file to exactly one
  task, or do it first in a serial "base" task that lands before the fan-out.
- Dependent steps stay in one task. Do not split a refactor that one spec change drives.
- 2–4 tasks, each within the `opencode` skill's run size (≤ 10 files, one concern). More
  means more merge and review than it saves.
- Keep the hard part for Claude: tasks with framework lifecycle, routing or e2e tests stay
  out of the fan-out (Claude does them, before or after).
- Write one plan per task: `docs/plans/<job>/<task>.md`, plus `docs/plans/<job>/README.md`
  listing tasks, their Files, and the merge order. Commit on `feature/<job>`.
- No split is clean → say so and fall back to the single-agent `opencode` skill.

## 2. Worktrees

Per task, from the repo root:

```bash
git worktree add ../Base-wt-<task> -b feature/<job>-<task> feature/<job>
cd ../Base-wt-<task> && npm ci          # each worktree needs its own node_modules
```

Copy the task's agent to `../Base-wt-<task>/.opencode/agent/impl-<task>.md` (allowlist =
that task's Files only).

## 3. Run

One Bash call per task, all in one message, each `run_in_background: true`:

```bash
opencode run --dir ../Base-wt-<task> --agent impl-<task> -m <model> --title <job>-<task> \
  "Execute docs/plans/<job>/<task>.md. Read CLAUDE.md first; its rules are binding." \
  > <scratchpad>/opencode-<job>-<task>.log 2>&1
```

e2e in parallel: give each worktree its own port, `PW_PORT=<5180+n> npm run test:e2e`
(playwright.config reads it). Put the port in that task's plan.

Wait for notifications; do not poll.

## 4. Review and merge (Claude)

Per finished task, the full review from the `opencode` skill, in its worktree. Then on
`feature/<job>`, in the README's merge order:

```bash
git merge --no-ff feature/<job>-<task>
npm run verify          # after every merge; read the exit code directly
```

Conflict = the split was wrong: resolve by hand, note it in the README. After the last merge:
`npm run verify` and `npm run test:e2e` on `feature/<job>`.

Clean up: `git worktree remove ../Base-wt-<task>` and `git branch -d feature/<job>-<task>`
per task, once merged. Report per task: model, commits, review findings, verify/e2e results.
