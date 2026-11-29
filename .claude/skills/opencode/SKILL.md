---
name: opencode
description: Hand a planned coding task to the local opencode CLI to save Claude tokens, then review its work. Use when the user asks to delegate to opencode, or "giao cho opencode".
---

# Delegate to opencode

opencode (`opencode run`) is installed globally. It does the typing; Claude plans and reviews.

## 1. Plan (Claude)

- Read the code the task touches first. Write `docs/plans/<topic>.md`: goal, files, numbered
  steps (one commit each), tests to add, done criteria. Name exact paths — opencode models are
  weaker; vague steps produce wrong code.
- Rules line in every plan: follow CLAUDE.md, commit only when `npm run verify` exits 0, no AI
  attribution in commits, never push, write `docs/plans/<topic>.STATUS.md` at the end
  (commits, commands run + results, what was skipped).
- Each step lists **Files** (exact paths to edit/create) and **Read** (exact paths it may
  read), what to change in each, and the command that proves the step. Detail level: a junior
  could do it without searching. Put code snippets for anything non-obvious.
- Branch first (`feature/<topic>`), commit the plan.

## 1b. Lock opencode to those files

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
  glob: deny
  grep: deny
  list: deny
  webfetch: deny
  websearch: deny
  external_directory: deny
  bash:
    '*': deny
    'npm run verify': allow
    'npm run gen:api': allow
    'npm run test:e2e*': allow
    'npx prettier --write *': allow
    'git status*': allow
    'git diff*': allow
    'git add *': allow
    'git commit *': allow
---

Execute docs/plans/<topic>.md. Touch only the files it names. If a step needs another file,
stop and write the path and reason into docs/plans/<topic>.STATUS.md — do not work around it.
```

Generated code (`npm run gen:api`) writes through the CLI, not the edit tool, so it is not
blocked. Folder globs (`src/lib/features/task/**`) are fine when a step creates files.
Run with `--agent impl-<topic>`.

## 2. Run

One task, foreground-free:

```bash
opencode run --agent impl-<topic> -m <model> --title <topic> "Execute docs/plans/<topic>.md step by step. Read CLAUDE.md first; its rules are binding." > <scratchpad>/opencode-<topic>.log 2>&1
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
4. Re-run `npm run verify` and the area's e2e; read the exit code directly.
5. Fix small issues directly; send larger ones back: `opencode run -c "<fix list>"`.
6. Report to the user with evidence (commands + exit codes).
