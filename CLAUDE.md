# CLAUDE.md — working standards for EIOL Web

> Read this first, before reading or changing code. It applies to people and to AI alike.
> A rule is followed or changed in the open (a `standards:` commit), never quietly broken.
> Architecture, layers and the backend contract are in `README.md`; the design system in
> `packages/ui/README.md`; decisions and their reasons in `docs/adr/`.

## 1. Gates

```bash
npm run verify     # what CI runs: types, lint, lint probes, format, folders, messages,
                   # unit tests, generated code, production build, first-load budget
npm run test:e2e   # Playwright against the dev server and the fake backend
```

- Commit only when `npm run verify` exits 0 — read the exit code itself, never through a
  pipeline or after an `echo`.
- Every logic change ships with a test: a unit test for pure logic, an e2e test for what a
  user does. A bug fix starts with the test that fails without it.
- The rule files — `eslint.config.js`, `eslint/`, `scripts/check-*`, `.prettierrc`,
  `packages/ui/src/tokens.css`, this file — change only in commits whose subject starts with
  `standards:`. Every new lint rule gets a probe in `scripts/check-lint-rules.mjs`.

## 2. Language

- Code, comments, test names, log and `Error` messages: **English**.
- Every word a user reads: a message in `messages/<area>/vi.json` (base) and
  `messages/<area>/en.json` (the area is the key's prefix), named
  by where it lives (`task_list_hide_done`). Never a literal in a component.
- A comment says **why** (the constraint, the bug it prevents, the measurement), not what.

## 3. Naming (lint-enforced: `@typescript-eslint/naming-convention`)

| What                                    | Form                                      | Example                               |
| --------------------------------------- | ----------------------------------------- | ------------------------------------- |
| Variable, function, method, parameter   | `camelCase`                               | `selectedIds`, `buildPageList()`      |
| Module constant                         | `UPPER_CASE`                              | `MAX_FILES`, `ROW_HEIGHT`             |
| Type, interface, class, enum, component | `PascalCase`                              | `DataColumn`, `TaskListState`         |
| Class holding a screen's state          | `<Thing>State`                            | `TaskListState`                       |
| Props callback                          | `on<event>`, lower case (Svelte 5)        | `onmove`, `oncreate`, `onopen`        |
| Boolean                                 | `is`/`has`/`can`/`should` or an adjective | `isLoading`, `canEdit`, `disabled`    |
| Domain event                            | `<entity>.<past verb>`                    | `task.updated`                        |
| Message key                             | `<area>_<place>_<meaning>`                | `common_save`, `error_task_not_found` |
| Query key                               | always `scopedKey(...)` in `api/keys.ts`  |                                       |

Function verbs say what happens: `get*` (throws when absent) and `find*` (may return null) only
read; `list*` returns an array; `is*`/`has*`/`can*` return a boolean; `build*`/`format*`/
`parse*`/`map*` are pure; `create*`/`update*`/`delete*`/`send*`/`save*` write.
No version suffixes (`V2`, `New`, `2`): extend the existing one instead.

### Files

| What                      | Form                                     |
| ------------------------- | ---------------------------------------- |
| Our Svelte component      | `PascalCase.svelte`                      |
| shadcn part (CLI-written) | `kebab-case.svelte`, as shadcn writes it |
| Module                    | `camelCase.ts`                           |
| Module using runes        | `camelCase.svelte.ts`                    |
| Types of a part           | `<part>.types.ts`                        |
| Unit test                 | next to the file: `<file>.test.ts`       |
| e2e test                  | `tests/e2e/<area>-<topic>.test.ts`       |
| Folder                    | `kebab-case`                             |

## 4. Folders (enforced: `npm run check:folders`)

- **At most 12 source files side by side** (tests not counted). Past that, split into
  sub-folders by what the files do — `data-table/header/`, `filters/`, `editing/`… — not by
  file kind (`components/`, `utils/` inside a part is not a split).
- A part's public surface is its `index.ts`; nothing outside imports its inner files.
- shadcn part folders keep shadcn's one-file-per-sub-part layout (exempt).

## 5. Svelte components

- Runes only (`$state`, `$derived`, `$effect`, `$props`); no `svelte/store` (one exception,
  declared in `eslint.config.js`).
- Script order: imports → `Props` interface → `$props()` → `$state` → `$derived` → functions →
  `$effect`.
- Prefer `$derived` to `$effect`; an `$effect` that only copies state into state is a bug.
- A value shown in a template is `$derived` or computed in the template — never a plain `const`
  computed once (it would not follow a language or data change).
- Above ~250 lines or 5 pieces of state, move logic into a `*.svelte.ts` class or pure module
  (hard limits: 400 lines per `.svelte`, 300 per module, 100 per function).
- Colours only from tokens (`bg-accent`, `text-muted`, `bg-default`… — HeroUI's names, see tokens.css); no `<style>` blocks.
- Interactive parts follow WAI-ARIA (roles, names, keyboard) and are checked in e2e.

## 6. Data and state

- Server data: TanStack Query, created only in `features/*/api` or `entities/*/api`.
- Never derive in the browser what the API should send (a missing field is a backend change).
- Dates and numbers: `formatDate`/`formatNumber` from `#lib/core/i18n/locale.ts` (no `Intl`
  elsewhere — lint-enforced).
- No `localStorage` (tokens never go there; preferences go to the server, ADR 0020).

## 7. Search before you create

Before writing a component, function or type, look in `@eiol/ui` (the catalog at `/dev/ui`),
`core/`, `entities/` and the feature itself. Reuse; else extend (a parameter or variant); create
new only when neither fits, and say why in a comment. A component added to `@eiol/ui` gets a
catalog page (a unit test fails otherwise).

## 8. Git

- `main` is the trunk (owner, 30/11/2026). Every branch is cut from `main` —
  `feature/<thing>`, `fix/<thing>`, `docs/<thing>`, `standards/<thing>` — and goes back into
  `main` with `git merge --no-ff`, after which it is deleted. Never cut a branch from another
  feature branch: that chain is how a feature branch ended up acting as the trunk.
- One worktree per parallel job. There is no staging/production branch until the app has a
  deployed environment; that release model will be set up then.
- Commit subject: `type(scope): what changed` — `feat`, `fix`, `refactor`, `perf`, `test`,
  `docs`, `standards`. The body says why. A pure move is its own `refactor` commit.
- No `Co-Authored-By` (or any AI attribution) line in commit messages or PR descriptions
  (owner, 28/11/2026). This rule wins over a tool's default attribution.
- Never push without the owner asking.

## 8a. Delegation to opencode (owner, 30/11/2026: save Claude tokens)

- opencode writes the code by default; Claude plans, writes shared base files and the tricky
  logic, reviews, and runs `verify` and e2e. Skills `opencode`, `opencode-parallel`.
- Review findings go back to opencode as a fix plan; Claude edits by hand only a one-line fix
  or what opencode failed at twice.

## 9. Before saying "done"

- [ ] `npm run verify` exited 0; the e2e tests of the area pass (say which command).
- [ ] New words are messages (vi + en); new identifiers and comments English.
- [ ] Searched before creating; said whether it reused, extended or created.
- [ ] No rule bent: no new `any`, no lint exception, no file or folder over its limit.
- [ ] Anything not done, or a test failing for another reason, said plainly with evidence.
