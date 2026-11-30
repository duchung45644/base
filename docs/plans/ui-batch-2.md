# Plan: @eiol/ui batch 2 — StatusMenu, InlineEdit, TagInput, TimeInput, Timeline, NotificationItem

Read first: `CLAUDE.md` (binding), `packages/ui/README.md`, and as models
`packages/ui/src/empty/EmptyState.svelte` (a part of ours: Props interface, `cn`, comment says why)
and `packages/ui/src/text/uiText.svelte.ts` (words the library shows). `@eiol/ui` knows nothing of
the app: no task, no i18n import, no API. Work step by step; after each step run its check and
commit with the given message (no AI attribution). Never push. At the end write
`docs/plans/ui-batch-2.STATUS.md` (commits, checks run with results, anything skipped).

Colours: only token classes. Tones map exactly as `packages/ui/src/data-table/tree/groupTone.ts`
does (`neutral` → `bg-foreground/10 text-foreground`, `info` → `bg-status-info/15 text-status-info`,
`success`, `warning`, `danger` likewise). Import `GROUP_TONE_CLASSES` from there instead of
copying it, and type tones with its key type.

## Step 1 — words (uiText)

Files: `packages/ui/src/text/uiText.svelte.ts`, `src/routes/+layout.svelte`, `messages/en.json`,
`messages/vi.json`.

Add to `UiText` (and to the English fallback object in the same file):
`edit: string` ("Edit"), `changeStatus: string` ("Change status"), `addTag: string` ("Add a tag"),
`removeTag: (tag: string) => string` ("Remove {tag}"), `unread: string` ("Unread"),
`markAsRead: string` ("Mark as read").
In `src/routes/+layout.svelte`, pass them in the existing `setUiText({...})` from new messages
`common_edit`, `common_change_status`, `common_add_tag`, `common_remove_tag` (`{tag}` parameter),
`common_unread`, `common_mark_as_read`, added to both message files next to the other `common_*`
keys. Vietnamese: "Sửa", "Đổi trạng thái", "Thêm nhãn", "Bỏ nhãn {tag}", "Chưa đọc",
"Đánh dấu đã đọc".

Check: `npm run check`, `npm run check:messages`. Commit: `feat(ui): words for batch 2 parts`

## Step 2 — pure helpers with tests

Files: `packages/ui/src/tag-input/tagList.ts`, `packages/ui/src/tag-input/tagList.test.ts`,
`packages/ui/src/inline-edit/inlineEdit.ts`, `packages/ui/src/inline-edit/inlineEdit.test.ts`.

```ts
// tagList.ts
import { foldText } from '../text/index.ts';
/** The list with `raw` added: trimmed, inner spaces collapsed; unchanged when empty, already
 * there (compared with foldText: case- and accent-insensitive), or the list is at `max`. */
export function addTag(tags: readonly string[], raw: string, max = Infinity): string[];
export function removeTag(tags: readonly string[], index: number): string[];
```

```ts
// inlineEdit.ts
/** What leaving the editor means: 'cancel' when the text is unchanged (after trim), 'invalid'
 * when `required` and empty, else 'save' with the trimmed text. */
export type InlineEditOutcome =
	{ kind: 'cancel' } | { kind: 'invalid' } | { kind: 'save'; value: string };
export function decideInlineEdit(
	original: string,
	draft: string,
	required: boolean
): InlineEditOutcome;
```

Tests (vitest, `describe`/`it`, English names): addTag trims and collapses spaces, refuses empty,
refuses "Đà Nẵng" when "da nang" exists, respects max; removeTag by index; decideInlineEdit for
unchanged / whitespace-only change / empty required / empty optional / real change.

Check: `npx vitest run packages/ui/src/tag-input packages/ui/src/inline-edit`.
Commit: `feat(ui): tag list and inline edit rules, tested`

## Step 3 — components

Each folder gets `index.ts` exporting the component (and its types). Files:
`packages/ui/src/status-menu/{StatusMenu.svelte,index.ts}`,
`packages/ui/src/inline-edit/{InlineEdit.svelte,index.ts}`,
`packages/ui/src/tag-input/{TagInput.svelte,index.ts}`,
`packages/ui/src/time-input/{TimeInput.svelte,index.ts}`,
`packages/ui/src/timeline/{Timeline.svelte,index.ts}`,
`packages/ui/src/notification/{NotificationItem.svelte,index.ts}`.

- **StatusMenu** — `export interface StatusOption { value: string; label: string; tone: GroupTone }`.
  Props: `value: StatusOption`, `options: readonly StatusOption[]` (the statuses it may move to;
  the caller passes the server's list), `onchange: (option: StatusOption) => void`,
  `disabled?: boolean`, `class?`. Trigger: a pill (tone classes, rounded-full, text-xs, px-2 py-0.5)
  with the label and a chevron (`@lucide/svelte/icons/chevron-down`), `aria-label` =
  `` `${uiText.changeStatus}: ${value.label}` ``. Menu: `@eiol/ui` dropdown-menu (`../dropdown-menu/index.ts`)
  with one item per option (a small tone dot + label). No options or `disabled` → render the pill
  as plain text (no button).
- **InlineEdit** — Props: `value: string`, `onsave: (value: string) => Promise<void>`,
  `required?: boolean` (default true), `label: string` (accessible name), `multiline?: boolean`,
  `class?`. Shows the text in a button (`aria-label` = `` `${uiText.edit}: ${label}` ``); click or
  Enter opens an `Input` (`../input/index.ts`; `Textarea` when multiline) focused with the text
  selected. Enter (Ctrl+Enter when multiline) or blur → `decideInlineEdit`: cancel closes, invalid
  keeps it open with `aria-invalid`, save calls `onsave`; while it runs the input is
  `aria-busy`; if it rejects, stay open with the draft. Escape cancels and returns focus to the
  button.
- **TagInput** — Props: `bind:tags: string[]`, `max?: number`, `suggestions?: readonly string[]`
  (shown in a `<datalist>`), `label: string`, `class?`. Chips (`Badge`, `../badge/index.ts`) each
  with a remove button (`aria-label` = `uiText.removeTag(tag)`), then an input (placeholder
  `uiText.addTag`). Enter or comma → `addTag`; Backspace in an empty input removes the last.
  Wrapped in an element with `role="group"` and `aria-label={label}`.
- **TimeInput** — the native control: `<input type="time">` with the classes of
  `../input/input.svelte` and props `bind:value: string` ("HH:mm" or ""), `step?: number`
  (minutes, default 15, passed as seconds), `min?`, `max?`, `id?`, `disabled?`, `class?`, rest
  props spread (FormField passes aria-*). A comment says why native (keyboard, a11y and 24h/12h by
  locale come with it).
- **Timeline** — `export interface TimelineItem { id: string; title: string; meta?: string; icon?: Component; tone?: GroupTone }`.
  Props: `items: readonly TimelineItem[]`, `body?: Snippet<[TimelineItem]>`, `class?`. An `<ol>`;
  each `<li>` has a dot (tone colour, or the icon in a muted circle) on a vertical line
  (`border-l border-border`), the title, `meta` in `text-xs text-muted`, then `body`.
- **NotificationItem** — Props: `title: string`, `body?: string`, `time: string` (already
  formatted by the caller), `isUnread: boolean`, `href?: string`, `avatar?: Snippet`,
  `onmarkread?: () => void`, `class?`. A row: avatar slot, title (bold when unread), body (two
  lines max, `line-clamp-2`), time; an unread dot with `sr-only` text `uiText.unread`; a "mark as
  read" icon button (`@lucide/svelte/icons/check`, `aria-label` = `uiText.markAsRead`) when
  `isUnread && onmarkread`. With `href` the title is a link.

Check: `npm run check`, `npm run lint`. No commit yet (the catalog test needs the pages).

## Step 4 — catalog

Files: `src/routes/dev/ui/catalogModel.ts`, `src/routes/dev/ui/catalogEntries.ts`,
`src/routes/dev/ui/entries/fields.ts` (new), `src/routes/dev/ui/entries/data.ts`,
`src/routes/dev/ui/pages/fields/{StatusMenuPage,InlineEditPage,TagInputPage,TimeInputPage}.svelte`,
`src/routes/dev/ui/pages/data/{TimelinePage,NotificationItemPage}.svelte`.

- New group `fields` (title "Fields") after `forms` in `CATALOG_GROUPS` / `GROUP_TITLES`; entries
  in `entries/fields.ts` (same shape as `entries/navigation.ts`), spread after `...FORMS` in
  `catalogEntries.ts`. Ids: `status-menu`, `inline-edit`, `tag-input`, `time-input`.
- Two entries appended to `entries/data.ts`: `timeline`, `notification` (component folder
  `notification`, page `NotificationItemPage.svelte` → id must make `buildPageFileName` give that
  name: use id `notification-item` and check how `entry()` takes the component folder; read
  `catalogModel.ts`).
- Pages: like `src/routes/dev/ui/pages/display/SeparatorPage.svelte`, 2–3 `Example`s each with
  realistic task data; StatusMenu with To do / In progress / Done / Cancelled (tones neutral /
  info / success / neutral) and the chosen value printed; InlineEdit with a fake `onsave` that
  waits 300 ms (and one that rejects when the text is "fail"); TagInput with suggestions;
  TimeInput inside `FormField` (`@eiol/ui/form-field`); Timeline of a task's activity;
  NotificationItem read and unread.

Check: `npx vitest run src/routes/dev/ui/catalog.test.ts`, `npm run check`, `npm run lint`,
`npm run check:folders`.
Commit (steps 3 and 4): `feat(ui): StatusMenu, InlineEdit, TagInput, TimeInput, Timeline and NotificationItem`

## Step 5 — README

`packages/ui/README.md`: add one row per new import to the FIRST table, same style as the
`@eiol/ui/empty` row (what it is and its main props). `npx prettier --write packages/ui/README.md`.
Check: `npm run format:check`. Commit: `docs(ui): batch 2 parts`

## Rules

- Touch only the files named. Need another → stop and write path and reason in STATUS.md.
- No `any`, no lint disables, no `<style>` blocks, no literal user-facing words inside
  `packages/ui` (they come from `uiText`).
- `npx prettier --write <changed files>` before each check.
