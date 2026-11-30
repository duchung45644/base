# Plan: @eiol/ui batch 3 — KanbanBoard, MentionInput

Read first: `CLAUDE.md` (binding), `packages/ui/README.md`, `packages/ui/src/empty/EmptyState.svelte`
(a part of ours), `packages/ui/src/text/uiText.svelte.ts` (library words),
`packages/ui/src/data-table/drag/dropTarget.ts` (how the table decides where a dragged row lands).
`@eiol/ui` knows nothing of the app. No new dependency. Step by step; after each step run its
check and commit with its message (no AI attribution). Never push. End with
`docs/plans/ui-batch-3.STATUS.md`.

## Step 1 — words

Files: `packages/ui/src/text/uiText.svelte.ts`, `src/routes/+layout.svelte`, `messages/en.json`,
`messages/vi.json`. Add `moveCard: (card: string, column: string) => string` ("{card} moved to
{column}"), `columnCount: (column: string, count: number) => string` ("{column}, {count} cards"),
`mentionSuggestions: string` ("People to mention"). Messages `common_move_card`,
`common_column_count`, `common_mention_suggestions`; Vietnamese "{card} đã chuyển sang {column}",
"{column}, {count} thẻ", "Người có thể nhắc tên". Wire them in the `setUiText({...})` call.
Check: `npm run check`, `npm run check:messages`. Commit: `feat(ui): words for kanban and mentions`

## Step 2 — pure rules with tests

Files: `packages/ui/src/kanban/boardMove.ts` + `.test.ts`, `packages/ui/src/mention/mentionQuery.ts` + `.test.ts`.

```ts
// boardMove.ts
export interface BoardCard {
	id: string;
	column: string;
}
/** Where a card lands: target column and the id of the card it goes after (null = top).
 * Moving within the same column skips the card itself. */
export function buildBoardMove(
	cards: readonly BoardCard[],
	cardId: string,
	column: string,
	index: number
): { column: string; afterId: string | null };
/** Keyboard move: Alt+ArrowLeft/Right to the neighbour column (end of it), Alt+ArrowUp/Down
 * one place within the column; null at an edge. */
export function buildKeyboardMove(
	cards: readonly BoardCard[],
	columns: readonly string[],
	cardId: string,
	key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'
): { column: string; afterId: string | null } | null;
```

```ts
// mentionQuery.ts
/** The "@query" being typed at the caret, or null: "@" must start the text or follow a space
 * or newline; the query runs to the caret and holds no space. */
export function findMentionQuery(
	text: string,
	caret: number
): { start: number; query: string } | null;
/** Text with the "@query" at `start` replaced by "@Name " and the new caret position. */
export function insertMention(
	text: string,
	start: number,
	caret: number,
	name: string
): { text: string; caret: number };
```

Tests cover: move to another column at top/middle/end, within a column up and down, keyboard
edges; mention at start, after space, after newline, not inside an email (`a@b`), query with
Vietnamese letters, insert keeps the text after the caret.
Check: `npx vitest run packages/ui/src/kanban packages/ui/src/mention`.
Commit: `feat(ui): board move and mention rules, tested`

## Step 3 — components

Files: `packages/ui/src/kanban/{KanbanBoard.svelte,index.ts}`, `packages/ui/src/mention/{MentionInput.svelte,index.ts}`.

- **KanbanBoard** — generic over cards: Props `columns: readonly { id: string; title: string; tone?: GroupTone }[]`
  (`GroupTone` from `../data-table/tree/groupTone.ts`'s import source), `cards: readonly BoardCard[]`
  (extra fields allowed: make the component generic `<T extends BoardCard>` with
  `generics="T extends BoardCard"`), `card: Snippet<[T]>`, `onmove: (cardId: string, move: { column: string; afterId: string | null }) => void`,
  `canMove?: (card: T) => boolean`, `class?`. Columns side by side (`flex gap-3 overflow-x-auto`),
  each a `section` with `aria-label` = `uiText.columnCount(title, n)` and a list (`ul`) of
  cards (`li`, `tabindex="0"`). Drag with native HTML5 drag events (`draggable`, `dragover`,
  `drop`); the drop index comes from the pointer's Y against card midpoints. Keyboard:
  Alt+Arrows → `buildKeyboardMove` → `onmove`, focus stays on the card. After a move, announce
  `uiText.moveCard(...)` in a visually hidden `aria-live="polite"` region. The board never
  reorders by itself: the caller updates `cards` (optimistically) and the board re-renders.
- **MentionInput** — Props `bind:value: string`, `search: (query: string, signal: AbortSignal) => Promise<readonly { id: string; label: string }[]>`,
  `onmention?: (person: { id: string; label: string }) => void`, `label: string`, `rows?`, `class?`.
  A `Textarea` (`../textarea/index.ts`); on input, `findMentionQuery` at the caret; when found,
  call `search` (abort the previous call) and show results in a `role="listbox"` under the
  textarea, `aria-label` = `uiText.mentionSuggestions`; textarea gets `role="combobox"`,
  `aria-expanded`, `aria-controls`, `aria-activedescendant`. ArrowUp/Down move, Enter/Tab pick
  (`insertMention`, then `onmention`), Escape closes.

Check: `npm run check`, `npm run lint`. No commit yet.

## Step 4 — catalog

Files: `src/routes/dev/ui/entries/data.ts`, `src/routes/dev/ui/entries/fields.ts`,
`src/routes/dev/ui/pages/data/KanbanPage.svelte`, `src/routes/dev/ui/pages/fields/MentionPage.svelte`.
Entries `kanban` (data) and `mention` (fields), same shape as their neighbours. KanbanPage: four
status columns, eight task cards held in `$state`, `onmove` updates the array (set `column`, place
after `afterId`) and prints the last move. MentionPage: local `search` over eight people with a
200 ms delay, the text and the mentioned ids printed below.
Check: `npx vitest run src/routes/dev/ui/catalog.test.ts`, `npm run check`, `npm run lint`,
`npm run check:folders`. Commit (3 + 4): `feat(ui): KanbanBoard and MentionInput`

## Step 5 — README

Rows for `@eiol/ui/kanban` and `@eiol/ui/mention` in the FIRST table, like `@eiol/ui/empty`.
`npx prettier --write packages/ui/README.md`; check `npm run format:check`.
Commit: `docs(ui): kanban and mention`

## Rules

Touch only the files named; need another → stop, write it in STATUS.md. No `any`, no lint
disables, no `<style>`, no literal words inside `packages/ui`. Prettier before each check.
