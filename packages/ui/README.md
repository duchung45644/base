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

## Motion

Small changes take 150 ms (`--motion-fast`), panels and list moves 200 ms (`--motion-panel`);
nothing ever exceeds 300 ms. Enter uses `--ease-enter` (ease-out), leave `--ease-exit` (ease-in),
and only `opacity` and `transform` animate. All CSS animation and transition stops under
`prefers-reduced-motion: reduce` (WCAG 2.3.3): the state change still happens, without the
movement.

Svelte's `flip` / `fade` transitions run in JS and never see that CSS rule. Import `MOTION_MS` and
`prefersReducedMotion()` from `@eiol/ui/cn`, and pass a number — not a CSS variable — as the
duration: `duration: prefersReducedMotion() ? 0 : MOTION_MS.fast` (or `.panel`).

## What it may and may not do

- **Never imports the app** — no `#lib/...`, no SvelteKit `$app/...` (lint-enforced). It knows
  rows and columns, not tasks or people; a feature maps its data onto it.
- **Never calls an API** and holds no server data.
- **No words of its own.** Labels it shows by itself (Close, Cancel, Discard, "3 selected"…) come
  from `setUiText()`, which the app calls once at start with its translated messages. Labels of
  a particular use (a dialog's title, a column header) are props.
- **Colours only from `src/tokens.css`** (HeroUI's names — `accent`, `default`, `muted`, `surface`, `overlay`, `danger`, `focus`, `field-border` — plus our `status-*` text colours; Tailwind's palette is off).

## Parts

| Import                   | What                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@eiol/ui/<shadcn part>` | button, input, label, checkbox, switch, select, dialog, alert-dialog, dropdown-menu, popover, tooltip, badge, card, separator, skeleton, avatar, sonner, sheet, hover-card, context-menu, tabs, breadcrumb, empty, progress, scroll-area, resizable, sidebar, toggle, toggle-group, collapsible, alert, spinner, kbd |
| `@eiol/ui/confirm`       | `await confirm({ title, description, tone: 'danger' })` → boolean; mount `<LazyConfirmHost />` once                                                                                                                                                                                                                  |
| `@eiol/ui/form-dialog`   | dialog with a form; asks before discarding unsaved changes                                                                                                                                                                                                                                                           |
| `@eiol/ui/data-table`    | virtual rows, sorting, selection + bulk bar, resize, column menu/order, filters, cell editing, keyboard, pinned columns, groups, tree rows, drag, add, pages, saved layout, motion, marquee                                                                                                                          |
| `@eiol/ui/sheet`         | side panel (`side`: right / left / bottom / top, `size`: sm / md / lg / xl / full); hosts the task peek (S-P7)                                                                                                                                                                                                       |
| `@eiol/ui/tabs`          | bindable `value` (keep it in the URL with `goto(..., { replace: true })`), `activationMode`, `orientation`; list `variant`: default / line                                                                                                                                                                           |
| `@eiol/ui/breadcrumb`    | `BreadcrumbTrail` (`items`, `maxItems`): first and last levels stay, the middle folds into a "…" menu                                                                                                                                                                                                                |
| `@eiol/ui/empty`         | `EmptyState` (`icon`, `title`, `description`, `action` snippet, `size`); fits DataTable's `empty` slot                                                                                                                                                                                                               |
| `@eiol/ui/status-menu`   | `StatusMenu` (`value`, `options`, `onchange`, `disabled`): a status pill whose menu lists only the transitions the caller allows                                                                                                                                                                                     |
| `@eiol/ui/inline-edit`   | `InlineEdit` (`value`, `onsave`, `label`, `required`, `multiline`): click text to edit; Enter or blur saves, and a failed save keeps the draft                                                                                                                                                                       |
| `@eiol/ui/tag-input`     | `TagInput` (`bind:tags`, `max`, `suggestions`, `label`): chips with remove buttons and an input backed by a datalist                                                                                                                                                                                                 |
| `@eiol/ui/time-input`    | `TimeInput` (`bind:value`, `step` in minutes, `min`, `max`): native time control, wired for FormField's aria-* props                                                                                                                                                                                                 |
| `@eiol/ui/timeline`      | `Timeline` (`items`, `body` snippet): a task's activity on one line, with tone dots or icons                                                                                                                                                                                                                         |
| `@eiol/ui/kanban`        | `KanbanBoard` (`columns`, `cards`, `card` snippet, `onmove`, `canMove?`): columns of cards; drag or Alt+Arrow keys move a card, the caller owns the order and announces the move                                                                                                                                     |
| `@eiol/ui/notification`  | `NotificationItem` (`title`, `body`, `time`, `isUnread`, `href`, `avatar` snippet, `onmarkread`): one notification row with an unread dot and mark-as-read action                                                                                                                                                    |
| `@eiol/ui/mention`       | `MentionInput` (`bind:value`, `search`, `onmention?`, `label`, `rows?`): textarea that opens a person list on `@query` and inserts the chosen mention                                                                                                                                                                |
| `@eiol/ui/avatar`        | `AvatarStack` (`people`, `max`): overlapping avatars, "+N" with the hidden names in a tooltip                                                                                                                                                                                                                        |
| `@eiol/ui/progress`      | `value` (null = indeterminate), `tone`: default / success / warning / destructive                                                                                                                                                                                                                                    |
| `@eiol/ui/resizable`     | `PaneGroup` with bindable `layout` (percent per pane); keep it in a user preference, not paneforge's `autoSaveId` (localStorage)                                                                                                                                                                                     |
| `@eiol/ui/text`          | `setUiText()`                                                                                                                                                                                                                                                                                                        |
| `@eiol/ui/theme`         | `ModeWatcher`, `mode`, `setMode`, `userPrefersMode` (dark mode)                                                                                                                                                                                                                                                      |
| `@eiol/ui/cn`            | class-name merge helper                                                                                                                                                                                                                                                                                              |
| Import                   | What                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------                                                                         |
| `@eiol/ui/<shadcn part>` | button, input, textarea, label, checkbox, radio-group, switch, select, calendar, range-calendar, command, dialog, alert-dialog, dropdown-menu, popover, tooltip, badge, card, separator, skeleton, avatar, sonner                                                                                                    |
| `@eiol/ui/confirm`       | `await confirm({ title, description, tone: 'danger' })` → boolean; mount `<LazyConfirmHost />` once                                                                                                                                                                                                                  |
| `@eiol/ui/form-dialog`   | dialog with a form; asks before discarding unsaved changes                                                                                                                                                                                                                                                           |
| `@eiol/ui/form-field`    | label + control + description + error, wired with for/id, aria-describedby, aria-invalid, aria-required; the base of every form row                                                                                                                                                                                  |
| `@eiol/ui/date-picker`   | `DatePicker` / `DateRangePicker`: ISO values (`YYYY-MM-DD`), typed in the app's order (`uiText.datePattern`), calendar popover, `min` / `max`, clear; `bind:typedError` gives FormField the worded error                                                                                                             |
| `@eiol/ui/combobox`      | `Combobox` (one) / `MultiCombobox` (several): searchable list in a popover; local `options` (accent-insensitive) or the caller's `search(query, signal)` (debounced, stale answers dropped, `AsyncOptions`); empty / loading / failed states                                                                         |
| `@eiol/ui/file-upload`   | button + drop zone; `accept` / `maxSize` / `maxFiles` checked on pick and drop with a message per refused file; list with remove; `bind:files` (File objects only — the library never uploads)                                                                                                                       |
| `@eiol/ui/data-table`    | virtual rows, sorting, selection + bulk bar, resize, column menu/order, filters, cell editing, keyboard, pinned columns, groups, tree rows, drag, add, pages, saved layout, motion, marquee                                                                                                                          |
| `@eiol/ui/text`          | `setUiText()`                                                                                                                                                                                                                                                                                                        |
| `@eiol/ui/theme`         | `ModeWatcher`, `mode`, `setMode`, `userPrefersMode` (dark mode)                                                                                                                                                                                                                                                      |
| `@eiol/ui/cn`            | class-name merge helper                                                                                                                                                                                                                                                                                              |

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
  coloured by `tone` (`neutral` | `info` | `success` | `warning` | `danger`, from the tokens of the same names), a "+" that opens the add input at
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
- **Keyboard**: see "Key map" below.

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

## DataTable: column menu, column order

```svelte
<DataTable
	{rows}
	{columns}
	getRowId={(r) => r.id}
	label="Tasks"
	bind:columnOrder
	bind:pinnedColumnIds
	bind:hiddenColumnIds
/>
```

- **Header menu (⋯)**, shown on hover or focus and reachable with Tab: Sort ascending /
  descending / Clear sort (sortable columns), Move left / right (the keyboard way to reorder),
  Pin to the left / Unpin (unless `pinnable: false`), Hide column (unless `hideable: false`),
  Filter (filterable columns: opens the filter below).
- **Drag a header** to reorder: the press becomes a drag after 5 px (a plain click still sorts),
  a line shows where it lands, Esc cancels. Pinned columns, the checkbox and the ⋮ column stay
  put and are never crossed.
- **"+" on a header's right border** (hover): lists the hidden columns and shows the chosen one
  right there. Only when a hideable column is hidden.
- **State**: `columnOrder` (bindable) lists column ids in order, hidden ones included so a column
  shown again comes back where it was; unlisted columns follow in definition order. Pinned
  columns always come first. `pinnedColumnIds` is bindable too.

## DataTable: header filters

```ts
{ id: 'status', header: 'Status', value: (r) => r.status, filter: 'values', filterLabel: (key) => labels[key] }
```

- **Kinds** (`filter` on the column): `'values'` — the distinct values with counts, a search box,
  Select all / Select none (they act on what the search shows); checked values are kept, none
  checked = no filter. `'text'` — contains, ignoring case and accents. `'dateRange'` — inclusive
  YYYY-MM-DD bounds. `'numberRange'` — inclusive bounds. Filters read `sortValue ?? value`.
- **Counts are faceted**: a value's count is over the rows the OTHER columns' filters keep
  (TanStack column faceting), so choosing a status shows how many rows each title search leaves.
- The funnel in the header is filled while a filter is on; a line above the table says
  "N of M rows" with **Clear filters**; when nothing matches, the body says so, with the same button.
- **State**: `columnFilters` (bindable) is `{ columnId, value }[]` — keep it in the URL or send it
  to a server. Values: `string[]` (`''` = no value), `string`, `{ from?, to? }`, `{ min?, max? }`.
- **Server mode**: `manualFiltering` — rows arrive filtered, the header only edits
  `columnFilters`; `facets` gives the counts (`{ [columnId]: { [value]: count } }`).
- **Order of work**: filter, then sort, then groups and the tree. Groups count what the filter
  keeps. **Tree rows**: a matching row is shown under its ancestors even when they do not match
  (Linear, Notion); those ancestors are dimmed as context (`data-filter-context`). Children of a
  matching row are not added: they show only when they match themselves.

## DataTable: inline cell editing

```svelte
<DataTable
	{rows}
	columns={[{ id: 'title', header: 'Title', value: (r) => r.title, editor: 'text' }]}
	onedit={(row, columnId, value) => saveTask(row.id, { [columnId]: value })}
	canEdit={(row) => row.can.edit}
/>
```

- **Editors** (`editor` on the column): `'text'`, `'number'` (value: number or null), `'date'`
  (YYYY-MM-DD or null), `{ kind: 'select', options }`, or a snippet receiving
  `{ row, columnId, value, commit, cancel }`. `editValue(row)` gives the starting value when it
  differs from `value`. `onedit` on the column overrides the table's.
- **canEdit(row, columnId)** decides per cell — pass the server's capability flags; the table never
  guesses. A cell is editable when it has an editor, a save handler, no save pending, and canEdit
  allows it.
- **Start**: double-click, or Enter / F2 on the focused cell. A click on an editable cell focuses
  it instead of opening the row (like Airtable); other cells still open the row.
- **Finish**: Enter saves and keeps the cell focused, Esc cancels, Tab / Shift+Tab save and edit
  the next / previous editable cell (along the row, then the next rows), leaving the editor saves.
  Picking a select option saves.
- **Saving**: the table never changes the row. While `onedit` is pending the cell shows the new
  value dimmed (`aria-busy`); resolve after your rows hold it. Reject and the cell shows the old
  value again, marked invalid with the message as its title, and a toast says "Could not save the
  change" with the error's message. No failure is silent.

## DataTable: pages and server mode

```svelte
<DataTable
	rows={page?.rows ?? []}
	{columns}
	manualSorting
	manualFiltering
	manualPagination
	rowCount={page?.total ?? 0}
	facets={page?.facets}
	loading={query.isFetching}
	bind:sorting
	bind:columnFilters
	bind:pagination
/>
```

- **Off by default**: without `pagination` every row is on one virtual-scrolled page. Pass
  `pagination` (`{ pageIndex, pageSize }`, bindable) to get the footer: "Showing a–b of n", a page
  size select (`pageSizes`, default 25 / 50 / 100), first / previous / numbered pages (at most 7,
  with … gaps) / next / last, in a `nav` labelled "Pagination".
- **Client mode** pages the sorted, filtered top-level rows; children stay with their parent.
- **Server mode** (`manualPagination`, with `manualSorting` / `manualFiltering` as needed): the
  table stays data-agnostic. It shows `rows` as the current page, `rowCount` as the total, and
  only reports `sorting`, `columnFilters` and `pagination` changes — fetch in your feature's API
  layer (`createQuery` keyed on all three).
- **Reset**: a sort, filter or page-size change sets `pageIndex` to 0 in the same update, so no
  request ever goes out for the stale page.
- **`loading`**: with no rows the table shows placeholder rows; with rows it keeps them on screen,
  dimmed and `aria-busy`, until the new ones arrive. Keep the previous page's rows meanwhile
  (TanStack Query: `placeholderData: keepPreviousData`) — no blank flash.

## DataTable: saved column layout

```ts
const layout = new PersistedLayout({
	store: createUserPreference(`table-layout:${tableId}`),
	columns: () => columns
});
```

```svelte
{#if layout.loaded}
	<DataTable
		bind:columnOrder={layout.current.columnOrder}
		bind:columnSizes={layout.current.columnSizes}
		bind:hiddenColumnIds={layout.current.hiddenColumnIds}
		bind:pinnedColumnIds={layout.current.pinnedColumnIds}
		...
	/>
{/if}
```

- **`TableLayout`**: `{ version, columnIds, columnOrder, columnSizes, hiddenColumnIds,
pinnedColumnIds, sorting? }` — plain JSON. `columnIds` records the columns it was saved with, so
  a new column can be told from one the user chose to show.
- **`mergeLayout(saved, columns)`** fits a saved layout to today's columns: unknown ids are
  dropped, widths clamped to min/max, sorting kept only for sortable columns, a new column goes
  right after the column it follows in the definitions and starts hidden / pinned when declared
  `defaultHidden` / `defaultPinned`. Junk or another `version` gives `buildDefaultLayout(columns)`.
- **Persistence is the caller's**: `PersistedLayout` takes a `LayoutStore` (`load`, `save`),
  loads once, saves 400 ms after the last change and writes a pending save when the component is
  destroyed. The library stores nothing. In the app, `#lib/core/preferences` gives
  `createUserPreference(name)`, scoped to user + workspace (in memory for now; a server-side
  user-preferences endpoint is the durable store to add).
- **Reset layout** in the column picker puts back the declared order, widths, hidden and pinned
  columns. Sorting and filters are not layout and stay.

## DataTable: motion, open button, marquee

- **Motion**: rows glide to their new place when the order changes (sort, drop, filter) and
  columns when their order changes (menu move, header drag) — FLIP with the Web Animations API
  on drawn rows only. The inline style keeps the final place, so virtual positions and pointer
  maths are untouched. Nothing moves on scroll, on first render, on resize, or under
  `prefers-reduced-motion`.
- **Open button**: with `onopen`, the first cell shows an "Open" (↗) button on hover and on the
  active row. Enter opens from the keyboard.
- **Marquee**: in a selectable table, press on a row (not on a control, editor or drag handle)
  and drag: the rows the box crosses are selected. Shift / Ctrl / Cmd adds to the selection, the
  table scrolls at its edges, Esc restores the selection, and the release is not a row click.

## DataTable: key map

| Key                                                | On the whole row                                                                    | On a cell                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| ArrowUp / ArrowDown, PageUp / PageDown, Home / End | move between rows (Shift extends the selection)                                     | same, keeping the column                                 |
| ArrowRight                                         | tree: opens a closed row; an open row or a leaf (and any flat row) → its first cell | next cell                                                |
| ArrowLeft                                          | tree: closes an open row, else steps to the parent / group header                   | previous cell; from the first cell back to the whole row |
| Enter                                              | opens the row                                                                       | edits the cell (opens the row when it cannot be edited)  |
| F2                                                 | —                                                                                   | edits the cell                                           |
| Space                                              | selects the row                                                                     | selects the row                                          |
| Ctrl/Cmd+A, Esc                                    | select all, clear the selection                                                     | same                                                     |
| Alt+ArrowUp / Down                                 | moves the row (with `onmove`, unsorted)                                             | same                                                     |
| Shift+Enter                                        | on a group header: add a row at its end                                             | —                                                        |

On a group header, ArrowRight opens it (or steps to its first row), ArrowLeft closes it, Enter
folds it, Space selects its rows. This follows the WAI-ARIA treegrid pattern: rows are focused
first, cells after ArrowRight.

## Hosts load on first use

`<LazyToaster />` and `<LazyConfirmHost />` (mount each once at the app root) fetch the real
`Toaster` / `ConfirmHost` on the first `toast()` / `confirm()`, or when the browser is idle,
whichever comes first — together with bits-ui they are about 40 KB gzip the first screen does
not need. Nothing is lost on the way: a toast waits in svelte-sonner's store and a confirm in
`confirmQueue` until the host mounts. Both rest on the library-internal, generic `src/lazy/LazyHost.svelte`
(`load`, `demand`). The package declares `"sideEffects": ["**/*.css"]`; that is what lets the
build drop an index's unused exports (such as the eager `Toaster`), so a module here must not do
work at import time beyond defining things.

## Toast conventions

_Proposal — wording to agree on._ `notifyUndo()` implements the undo rule; try every kind at
`/dev/ui/overlays/sonner`.

- **Success closes itself** after about 4 seconds (svelte-sonner's default). It confirms what the
  user just did; it never carries information they must read.
- **Errors stay longer** (about 8 seconds, or until closed) and say what to do next in
  `description`: "Your text is kept; try again."
- **Undo instead of asking first.** After a delete or a move, show a toast with an "Undo" action
  (as Linear and Gmail do) rather than a confirm dialog. Keep `confirm()` for what cannot be undone.
- **An API error gets a toast only when there is no place for it inline.** A field shows its own
  error, a row its own failed state, a form its own message; a toast is for failures with no
  place on screen (a background save, a drag that did not stick).
- **Words come from messages/**, like every other text: `toast.success(m.task_saved())`.

```ts
toast.success(m.task_saved());
toast.error(m.task_save_failed(), { description: m.task_text_kept(), duration: 8000 });
notifyUndo(m.task_deleted(), { onUndo: restore }); // "Undo" from uiText, 8 s, onUndo at most once
toast.promise(save(), {
	loading: m.common_saving(),
	success: m.task_saved(),
	error: m.task_save_failed()
});
```

## Catalog

Every part has a page at `/dev/ui/<group>/<name>` (dev only), registered in
`src/routes/dev/ui/catalog.ts`. A folder added here without a catalog entry and page fails
`catalog.test.ts`, so each new part is seen — in light and dark — before a screen uses it.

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
