---
name: opencode
description: Hand a planned coding task to the local opencode CLI to save Claude tokens, then review its work. Use when the user asks to delegate to opencode, or "giao cho opencode".
---

# Delegate to opencode

opencode (`opencode run`) is installed globally. It does the typing; Claude plans and reviews.

## 0. Who does what — the token budget (owner, 30/11/2026)

- **Default is opencode.** Claude writes only: the plan, shared base files other tasks depend
  on (core API, messages, routes layout), the hard logic, e2e tests, and the review.
- **Review fixes go to opencode** as a short fix plan (file, line, what is wrong, what to do),
  run with `-c` in the same worktree. Claude fixes by hand only a one-line change, or what
  opencode got wrong twice.
- **Claude's review reads diffs, not whole trees:** `git diff <base>..HEAD -- <file>`, the
  STATUS.md, and `npm run check` output. Screenshots only when a layout question needs one.

## 1. Plan (Claude)

- Read the code the task touches first. Write `docs/plans/<topic>.md`: goal, files, numbered
  steps (one commit each), tests to add, done criteria. Name exact paths — opencode models are
  weaker; vague steps produce wrong code.
- Rules line in every plan: follow CLAUDE.md, run the step's own check, then commit with the
  step's exact message (no AI attribution) before starting the next step, never push, write `docs/plans/<topic>.STATUS.md` at the end
  (commits, commands run + results, what was skipped).
- Each step lists **Files** (exact paths to edit/create) and **Read** (exact paths it may
  read), what to change in each, and the command that proves the step. Detail level: a junior
  could do it without searching. Put code snippets for anything non-obvious.
- Branch first (`feature/<topic>`), commit the plan.

## 1a. What opencode can and cannot do (measured 2026-11-29, default free model)

From the workspace-api-path run (spec change across ~30 files):

- Good at: mechanical, spec-driven edits — renames, new params threaded through callers,
  regenerating code, mock handlers, messages vi+en. Typecheck came out clean.
- Weak at: framework timing (put scope in `$effect` + cleanup, leaving a render without it),
  noticing duplicated code, pages outside the obvious path (missed the `/dev/ui` picker page),
  test updates (touched no e2e), and process (ignored "commit per step"; ~1 h without finishing).
- It never ran e2e, so it could not see its own runtime bugs.

So write plans that:

- Give each step **one verify command it can run fast** (`npm run check`, one vitest file),
  not `npm run verify` (minutes) per step. Claude runs full verify and e2e at review.
- **Name every caller** to change (`grep -rn` the symbol while planning and list the hits),
  including dev/catalog pages and tests. It does not search well beyond what it is told.
- **Write the tricky code in the plan** (where state is set, lifecycle, error handling);
  leave it only the mechanical spreading.
- **Write the e2e tests in the plan** verbatim, or keep tests for Claude.
- Keep a run to **≤ 10 files / ~1 concern**; split bigger work into sequential runs
  (`-c` to continue), each ending in a commit Claude can check.
- Tell it to **stop and commit after each step** with the exact message; check `git log`
  for progress instead of reading its log.
- Budget: if a run passes ~30 min with no commit, stop it and take over.
- **Stalled run** (log empty or unchanged for ~10 min, no new commit): kill it and continue on
  the next model in memory `opencode-model` — do not wait it out. Wrap runs in `timeout 1800`.
- **Check the repo's lint config before prescribing a pattern.** This repo sets
  `noInlineConfig`, so an `eslint-disable` comment in a plan stops the run; give the allowed
  form instead (e.g. `goto(resolve(path))`).

to those files

Write `.opencode/agent/impl-<topic>.md` (gitignored scratch agent; delete after review).
Rules: last matching pattern wins, so `"*": deny` comes first. Paths are relative to the repo.
Non-interactive `ask` = refused, so only `allow`/`deny`.

```markdown
---
description: Implements docs/plans/<topic>.md only.
mode: primary
permission:
  read:
    '*': deny
    'CLAUDE.md': allow
    'docs/plans/<topic>*': allow
    "<every path from the plan's Read + Files lists>": allow
  edit:
    '*': deny
    'docs/plans/<topic>.STATUS.md': allow
    "<every path from the plan's Files lists>": allow
  glob: allow # read-only; models that cannot search give up (big-pickle aborted)
  grep: allow
  list: allow
  webfetch: deny
  websearch: deny
  external_directory: deny
  bash:
    '*': deny
    'npm run check': allow
    'npm run gen:api': allow
    'npx vitest run *': allow
    'npm run lint': allow
    'npx prettier --write *': allow
    'git status*': allow
    'git diff*': allow
    'git add *': allow
    'git commit *': allow
---

Execute docs/plans/<topic>.md. Touch only the files it names. If a step needs another file,
stop and write the path and reason into docs/plans/<topic>.STATUS.md — do not work around it.
```

Write the agent file with `set -f` (or a heredoc) so the shell does not expand `**` in the
allowlist into real paths. The worktree needs its own `npm ci`: a symlinked `node_modules`
breaks SvelteKit's `$types`, and `npm run check` is how opencode sees its own type errors —
always allow it and say "run `npm run check` before each commit" in the plan.

Generated code (`npm run gen:api`) writes through the CLI, not the edit tool, so it is not
blocked. Folder globs (`src/lib/features/task/**`) are fine when a step creates files.
Run with `--agent impl-<topic>`.

## 2. Run

One task, foreground-free:

```bash
opencode run --agent impl-<topic> -m <model> --title <topic> "Execute docs/plans/<topic>.md step by step. Read CLAUDE.md first; its rules are binding. After each step run its check and commit with its message before the next step." > <scratchpad>/opencode-<topic>.log 2>&1
```

Run it with Bash `run_in_background: true`; wait for the notification, do not poll.
Always pass `-m provider/model` with the strongest model available (owner's rule): run
`opencode models`, prefer a paid/large model over free ones, and among free ones prefer the
largest non-`flash`/`lightning`/`mini` model. Current default: `opencode/big-pickle` (see memory). Unsure which is strongest → ask the user once and
note the answer in memory. Pass the same `-m` to the reviewer run.

Independent tasks in parallel: one git worktree each, one `opencode run --dir <worktree>` each.
Never two runs in the same tree. Dependent steps stay in one run.

Free models are rate-limited (no published number). Log shows `429` / `FreeUsageLimitError` → continue the same session on the next-best model: `opencode run -c -m <other>` (parallel runs hit the limit faster).

Progress check (only when the user asks): `tail` the log, `git log --oneline`, `git status --short`.

## 3. Review (Claude, always)

1. Read `STATUS.md` and `git log <base>..HEAD`.
2. Cheap first pass: `opencode run --agent reviewer "Review git diff <base>..HEAD against CLAUDE.md and docs/plans/<topic>.md"`.
3. Claude reviews in detail itself — free models are weaker; the reviewer's output is a hint,
   not a verdict. Read every changed file (not just the diff stat), and check:
   - every plan step landed; nothing out of scope changed; no files deleted by accident;
   - logic is correct at edge cases (empty, null, errors, races), not just the happy path;
   - no hand edits in generated code; no `any`, lint disables, `@ts-ignore`, skipped tests,
     weakened assertions or tests changed just to pass;
   - CLAUDE.md: naming, messages vi+en, file/folder limits, commit format, no attribution;
   - tests fail without the change (spot-check: revert one line, run the test);
   - STATUS.md claims match the real commands and exit codes;
   - `git diff --stat <base>..HEAD` lists only the plan's files; any "needs another file"
     note in STATUS.md is decided by Claude (widen the allowlist and `-c` continue, or do it).
4. Claude runs `npm run verify` and the area's e2e (opencode never does); read the exit code
   directly. On Windows, `check:folders` and `build:like-prod` fail for reasons of their own
   (path separators, `VAR=x` under cmd): run the other steps and the build through bash.
5. Send the findings back as a fix list: `opencode run -c --dir <worktree> "<fix list>"`.
   Fix by hand only a one-line change or what opencode got wrong twice (section 0).
6. Report to the user with evidence (commands + exit codes).
