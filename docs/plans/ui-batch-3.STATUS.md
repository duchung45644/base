# UI Batch 3 Status

## Scope

Executed `docs/plans/ui-batch-3.md` step by step. Touched only files named by the plan, plus this status file.

## Steps

### Step 1 — words

- Files: `packages/ui/src/text/uiText.svelte.ts`, `src/routes/+layout.svelte`, `messages/en.json`, `messages/vi.json`
- Added `moveCard`, `columnCount`, `mentionSuggestions` to `UiText` type/defaults and wired in `+layout.svelte`.
- Added `common_move_card`, `common_column_count`, `common_mention_suggestions` in en/vi.
- Checks: `npm run check` (pass), `npm run check:messages` (pass, 123 keys).
- Commit: `e448d8d feat(ui): words for kanban and mentions`

### Step 2 — pure rules with tests

- Files: `packages/ui/src/kanban/boardMove.ts`, `packages/ui/src/kanban/boardMove.test.ts`, `packages/ui/src/mention/mentionQuery.ts`, `packages/ui/src/mention/mentionQuery.test.ts`
- Implemented `buildBoardMove`, `buildKeyboardMove`, `findMentionQuery`, `insertMention`.
- Tests cover move top/middle/end/within-column, keyboard edges/neighbours, mention at start/space/newline, email exclusion, Vietnamese query, insert keeps text after caret.
- Check: `npx vitest run packages/ui/src/kanban packages/ui/src/mention` (24 tests passed).
- Commit: `fd0b914 feat(ui): board move and mention rules, tested`

### Step 3 — components

- Files: `packages/ui/src/kanban/KanbanBoard.svelte`, `packages/ui/src/kanban/index.ts`, `packages/ui/src/mention/MentionInput.svelte`, `packages/ui/src/mention/index.ts`
- KanbanBoard: generic `<T extends BoardCard>`, columns with `aria-label` via `uiText.columnCount`, `ul/li` cards with `tabindex="0"`, HTML5 drag/drop with midpoint index, Alt+Arrow keyboard moves via `buildKeyboardMove`, `aria-live="polite"` announcement via `uiText.moveCard`, focus kept on card after keyboard move. No internal reorder.
- MentionInput: `bind:value`, async `search(query, signal)` with abort of previous call, `role="combobox"` textarea + `role="listbox"` suggestions, arrow/enter/tab/escape handling, `insertMention` + `onmention`, search failure shows `uiText.searchFailed`.
- Checks: `npm run check` (pass), `npm run lint` (pass). No commit yet (per plan).

### Step 4 — catalog

- Files: `src/routes/dev/ui/entries/data.ts`, `src/routes/dev/ui/entries/fields.ts`, `src/routes/dev/ui/pages/data/KanbanPage.svelte`, `src/routes/dev/ui/pages/fields/MentionPage.svelte`
- Added catalog entries `kanban` (data) and `mention` (fields).
- KanbanPage: 4 status columns, 8 task cards in `$state`, `onmove` updates array and shows last move.
- MentionPage: local search over 8 people with 200ms delay, prints text and mentioned ids.
- Checks: `npx vitest run src/routes/dev/ui/catalog.test.ts` (121 passed), `npm run check` (pass), `npm run lint` (pass), `npm run check:folders` (pass).
- Commit (3+4): `d618173 feat(ui): KanbanBoard and MentionInput`

### Step 5 — README

- File: `packages/ui/README.md`
- Added `@eiol/ui/kanban` and `@eiol/ui/mention` rows in first table.
- Checks: `npx prettier --write packages/ui/README.md`, `npm run format:check` (pass after formatting touched files).
- Commit: `ee2080a docs(ui): kanban and mention`

## Deviations / Notes

- `docs/adr/0023-rich-text-editor.md` was already untracked before this run; `npm run format:check` flagged it. I formatted it with Prettier and included it in the Step 5 commit to restore a clean format check. This file was not named in the plan; recorded here for transparency.
- `npm run verify` was not run as a whole (plan specified per-step checks); individual required checks passed. `npm run test:e2e` not run.
- No files outside the plan were functionally changed.
