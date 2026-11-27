# @eiol/ui

The EIOL design system as a library: tokens, shadcn-svelte parts (on bits-ui), and the shared
pieces every screen uses — `confirm()`, `FormDialog`, `DataTable`. It lives in this repo as a
workspace package and the app imports it by name:

```ts
import { DataTable, type DataColumn } from '@eiol/ui/data-table';
import { confirm } from '@eiol/ui/confirm';
import { toast } from '@eiol/ui/sonner';
```

```css
@import 'tailwindcss';
@import '@eiol/ui/styles.css'; /* animations + tokens */
@source '../packages/ui/src'; /* let Tailwind see the library's classes */
```

## What it may and may not do

- **Never imports the app** — no `#lib/...`, no SvelteKit `$app/...` (lint-enforced). It knows
  rows and columns, not tasks or people; a feature maps its data onto it.
- **Never calls an API** and holds no server data.
- **No words of its own.** Labels it shows by itself (Close, Cancel, Discard, "3 selected"…) come
  from `setUiText()`, which the app calls once at start with its translated messages. Labels of
  a particular use (a dialog's title, a column header) are props.
- **Colours only from `src/tokens.css`** (shadcn names; Tailwind's palette is off).

## Parts

| Import                   | What                                                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `@eiol/ui/<shadcn part>` | button, input, label, checkbox, switch, select, dialog, alert-dialog, dropdown-menu, tooltip, badge, card, separator, skeleton, avatar, sonner |
| `@eiol/ui/confirm`       | `await confirm({ title, description, tone: 'danger' })` → boolean; mount `<ConfirmHost />` once                                                |
| `@eiol/ui/form-dialog`   | dialog with a form; asks before discarding unsaved changes                                                                                     |
| `@eiol/ui/data-table`    | virtual rows, sorting, selection + bulk bar, resize, column picker, keyboard, pinned columns, groups, tree rows, drag, add                     |
| `@eiol/ui/text`          | `setUiText()`                                                                                                                                  |
| `@eiol/ui/theme`         | `ModeWatcher` (dark mode)                                                                                                                      |
| `@eiol/ui/cn`            | class-name merge helper                                                                                                                        |

## DataTable: groups and tree rows

Both are optional and work together: a group holds top-level rows, each with its subtree.

```svelte
<DataTable
	rows={items}
	{columns}
	getRowId={(row) => row.id}
	label="Tasks"
	groupBy="status"
	groupOrder={['todo', 'doing', 'done']}
	groupTotals={{ done: 120 }}
	bind:collapsedGroupKeys
	getChildren={(row) => childrenById[row.id]}
	hasChildren={(row) => row.childCount > 0}
	loadChildren={(row) => fetchChildren(row.id)}
	bind:expandedIds
/>
```

- **Groups**: `groupBy` is a column id (its value is key and label) or
  `row => { key, label, tone? }`. Each group has a header row: chevron, the label in a pill
  coloured by `tone` (`neutral` | `info` | `success` | `warning` | `danger`; `success` and
  `warning` show as neutral until tokens.css has those colours), a "+" that opens the add input at
  the end of the group (with `oncreate`), the count (`count/total` when `groupTotals` says more
  exist), and its own "select all in group" checkbox. Sorting applies inside each group.
  `groupOrder` entries may carry a `tone` too.
- **(None)**: rows whose group key is empty, null or undefined share one group labelled
  "(None)" (`uiText.none`), listed last unless `groupOrder` places `''` explicitly.
- **Expand / collapse all**: with groups or tree rows, a chevron at the start of the first column
  header opens every group and every loaded parent, or closes them all. Rows whose children are
  not loaded are left alone, so after a later lazy load the toggle may read "Expand all" again;
  that is expected.
- **Tree**: `getChildren(row)` returns the loaded children, or `undefined` when not loaded. Opening
  such a row calls `loadChildren(row)` once and shows a loading row; when it rejects, the row closes
  again and opening it again retries. Children sort among their siblings and stay under their parent.
  Selecting a parent does not select its children.
- **State**: `expandedIds` and `collapsedGroupKeys` are bindable; rows start closed, groups open.
- **Keyboard** (WAI-ARIA treegrid): ArrowRight opens a row or steps to its first child; ArrowLeft
  closes it or steps to its parent / group header. Enter or Space toggles a group header; Shift+Enter on a group header opens the add input at
  the end of that group (with `oncreate`).

## DataTable: drag to move, inline add

Both are opt-in by passing a callback. The table never changes your data: it says where rows
go, and you update your rows at once (optimistic), then save.

```svelte
<DataTable
	{rows}
	{columns}
	getRowId={(row) => row.id}
	label="Tasks"
	onmove={({ ids, target }) => moveTasks(ids, target)}
	oncreate={async ({ text, parentId, groupKey, beforeId, afterId }) => (await createTask(text)).id}
	groupOrder={['todo', 'doing', { key: 'blocked', label: 'Blocked' }]}
	showEmptyGroups
/>
```

- **Target**: `{ parentId: string | null, groupKey?, beforeId? | afterId? }`. Neither neighbour
  means the end of the parent's children (or of the group). `ids` (onmove) are the moved rows
  whose parent is not moved with them, in display order; their children travel along.
- **Drag** (`onmove`): a handle shows on row hover (pointer events: mouse, pen and touch; the list
  scrolls itself near its top and bottom edges). Dragging a checked row moves every checked
  row on screen. A line shows where rows land; with tree rows on, the middle half of a row
  highlights it and makes the rows its children, the top and bottom quarters reorder. Moving
  into another group is allowed (`groupKey` says which). A row never lands in its own subtree.
  Esc cancels. **Keyboard**: Alt+ArrowUp/Down moves the active row among its siblings.
- **Off while sorted**: with a sort on, the handle is hidden and Alt+Arrow does nothing, as in
  Linear and Jira: a manual order only means something when rows show in that order.
- **Add** (`oncreate`): a "+" appears at the left end of the border nearest the pointer; it opens
  an input row right there. With tree rows on, the row menu gets "Add sub-row". An empty table
  or an empty open group (see `showEmptyGroups`) shows an "Add row" item. Enter calls
  `oncreate`; resolve with the new row's id and the input stays open under it for the next
  one. Reject and the text stays with an error. Esc, or leaving it empty, closes it. Sorting
  stays as it is: a new row shows where the sort puts it.
- **Empty groups**: `showEmptyGroups` shows every group listed in `groupOrder`; give a
  `{ key, label }` entry to name a group that has no rows to take its label from.

## Adding a shadcn-svelte part

```bash
npm run ui:add -- <name>     # from the repo root
```

It runs the shadcn-svelte CLI in this package, then rewrites the CLI's alias imports to relative
paths and formats. Pin any dependency the CLI adds to an exact version in this package's
`package.json`. Once added, a part is our code: edit it freely.

## Status

Source-only: the app compiles it directly (Vite + svelte). To publish it to a registry, add a
`svelte-package` build step first.
