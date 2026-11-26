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
| `@eiol/ui/data-table`    | virtual rows, sorting, selection + bulk bar, resize, column picker, keyboard, pinned columns, groups, tree rows                                |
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

- **Groups**: `groupBy` is a column id (its value is key and label) or `row => { key, label }`.
  Each group has a header row (chevron, label, count, `count/total` when `groupTotals` says more
  exist) and its own "select all in group" checkbox. Sorting applies inside each group.
- **Tree**: `getChildren(row)` returns the loaded children, or `undefined` when not loaded. Opening
  such a row calls `loadChildren(row)` once and shows a loading row; when it rejects, the row closes
  again and opening it again retries. Children sort among their siblings and stay under their parent.
  Selecting a parent does not select its children.
- **State**: `expandedIds` and `collapsedGroupKeys` are bindable; rows start closed, groups open.
- **Keyboard** (WAI-ARIA treegrid): ArrowRight opens a row or steps to its first child; ArrowLeft
  closes it or steps to its parent / group header. Enter or Space toggles a group header.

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
