# Plan: @eiol/ui batch 1 — sidebar, toggle, toggle-group, collapsible, alert, spinner, kbd

Read first: `CLAUDE.md` (binding), `packages/ui/README.md`. The parts are already added by the
shadcn CLI (unchanged shadcn code). Your job: move them onto our token names and give each a
catalog page. Work step by step; after each step run its check, then commit with the given
message (no AI attribution). Never push. At the end write `docs/plans/ui-batch-1.STATUS.md`.

## Step 1 — token names

Files: `packages/ui/src/{alert,kbd,sidebar,spinner,toggle,toggle-group,collapsible}/**`.

shadcn's colour classes do not exist here; replace them, keeping any `/NN` opacity suffix and any
variant prefix (`hover:`, `data-[state=on]:`, `dark:` …). Replace the longest names first
(`sidebar-accent-foreground` before `sidebar-accent`).

| shadcn class part                                       | ours                 |
| ------------------------------------------------------- | -------------------- |
| `sidebar-accent-foreground`                             | `default-foreground` |
| `sidebar-accent`                                        | `default`            |
| `sidebar-foreground`                                    | `surface-foreground` |
| `sidebar-border`                                        | `separator`          |
| `sidebar-ring`, and `ring` in `ring-ring`/`border-ring` | `focus`              |
| `sidebar-primary-foreground`                            | `accent-foreground`  |
| `sidebar-primary`                                       | `accent`             |
| `sidebar` (as in `bg-sidebar`)                          | `surface`            |
| `muted-foreground`                                      | `muted`              |
| `muted` (as in `bg-muted`)                              | `default`            |
| `card-foreground`                                       | `surface-foreground` |
| `card` (as in `bg-card`)                                | `surface`            |
| `destructive`                                           | `danger`             |
| `primary-foreground`                                    | `accent-foreground`  |
| `primary`                                               | `accent`             |
| `secondary-foreground`                                  | `default-foreground` |
| `secondary`                                             | `default`            |
| `input` (as in `border-input`)                          | `field-border`       |

Keep as they are (they exist): `foreground`, `background`, `border`, `transparent`, `current`.

Check: `npm run check` exits 0, and
`grep -rnoE "(bg|text|border|ring|fill|outline)-(sidebar|muted-foreground|destructive|card|primary|secondary|input|ring)" packages/ui/src/alert packages/ui/src/kbd packages/ui/src/sidebar packages/ui/src/spinner packages/ui/src/toggle packages/ui/src/toggle-group packages/ui/src/collapsible`
prints nothing.

Commit: `refactor(ui): new shadcn parts on HeroUI's token names`

## Step 2 — catalog group "feedback"

Files: `src/routes/dev/ui/catalogModel.ts`, `src/routes/dev/ui/catalogEntries.ts`,
`src/routes/dev/ui/entries/feedback.ts` (new).

- `catalogModel.ts`: add `'feedback'` to `CATALOG_GROUPS` right after `'display'`, and
  `feedback: 'Feedback'` to `GROUP_TITLES`.
- `entries/feedback.ts`: same shape as `entries/navigation.ts`; export `FEEDBACK` with three
  `entry('feedback', id, title, description, importLine)`:
  - `alert`, "Alert", "A message in the page: information, success, warning or an error.",
    "import * as Alert from '@eiol/ui/alert';"
  - `spinner`, "Spinner", "Work in progress where a skeleton does not fit: a button, a next page.",
    "import { Spinner } from '@eiol/ui/spinner';"
  - `kbd`, "Kbd", "A key or shortcut, as in Ctrl K.", "import * as Kbd from '@eiol/ui/kbd';"
- `catalogEntries.ts`: import `FEEDBACK` and spread it right after `...DISPLAY`.

No commit yet; go on to step 3.

## Step 3 — pages

Files: `src/routes/dev/ui/pages/feedback/{AlertPage,SpinnerPage,KbdPage}.svelte`,
`src/routes/dev/ui/pages/navigation/{SidebarPage,CollapsiblePage,TogglePage,ToggleGroupPage}.svelte`,
`src/routes/dev/ui/entries/navigation.ts`.

Read `src/routes/dev/ui/pages/display/SeparatorPage.svelte` (shape) first. Each page imports the
part and `Example` from `../../catalog/Example.svelte`, then 2–4 `<Example title="…">` blocks that
show real use in this app (tasks, views, shortcuts). English text is fine in catalog pages. Use
only our token classes (step 1). Check real export and prop names in each part's `index.ts`.

- Alert: the default variant and the error variant (see the variant names in
  `packages/ui/src/alert/alert.svelte`), each with `Alert.Title` and `Alert.Description`, and a
  lucide icon (`@lucide/svelte/icons/info`, `@lucide/svelte/icons/circle-alert`).
- Spinner: alone; inside `<Button disabled>` (from `@eiol/ui/button`) with "Saving…"; next to
  "Loading more tasks…".
- Kbd: one key "Esc"; a group "Ctrl" + "K"; a key inside a sentence.
- Toggle: a "Hide done" toggle with `bind:pressed`, its value printed below.
- ToggleGroup: `type="single"` view switcher List / Board / Plan with `bind:value`, value printed
  below; a `type="multiple"` example (Bold / Italic).
- Collapsible: a "Subtasks (3)" trigger revealing a short list.
- Sidebar: it is `position: fixed` by default, so frame it like this (fix names if they differ):

```svelte
<Example title="App sidebar">
	<div class="h-96 w-full overflow-hidden rounded-md border border-border">
		<Sidebar.Provider class="h-full min-h-0">
			<Sidebar.Root collapsible="none" class="h-full">
				<Sidebar.Header>Acme</Sidebar.Header>
				<Sidebar.Content>
					<Sidebar.Group>
						<Sidebar.GroupLabel>Workspace</Sidebar.GroupLabel>
						<Sidebar.Menu>
							{#each ['Home', 'Inbox', 'Tasks', 'Calendar'] as item (item)}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton isActive={item === 'Tasks'}>{item}</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							{/each}
						</Sidebar.Menu>
					</Sidebar.Group>
				</Sidebar.Content>
			</Sidebar.Root>
			<main class="p-4 text-sm text-muted">Page content</main>
		</Sidebar.Provider>
	</div>
</Example>
```

- `entries/navigation.ts`: add four entries after `breadcrumb`, same shape:
  - `sidebar`, "Sidebar", "The app's main navigation: workspace sections, collapsible to icons.",
    "import * as Sidebar from '@eiol/ui/sidebar';"
  - `collapsible`, "Collapsible", "Shows or hides a section in place.",
    "import * as Collapsible from '@eiol/ui/collapsible';"
  - `toggle`, "Toggle", "One on/off button, such as Hide done.",
    "import { Toggle } from '@eiol/ui/toggle';"
  - `toggle-group`, "Toggle group", "Pick one view (List, Board, Plan) or several options.",
    "import * as ToggleGroup from '@eiol/ui/toggle-group';"

Check: `npx vitest run src/routes/dev/ui/catalog.test.ts` passes; `npm run check` and
`npm run lint` exit 0.

Commit (steps 2 and 3): `feat(ui): sidebar, toggle, toggle-group, collapsible, alert, spinner and kbd in the catalog`

## Step 4 — README

File: `packages/ui/README.md`. In the FIRST table, the row starting `` `@eiol/ui/<shadcn part>` ``:
append `, sidebar, toggle, toggle-group, collapsible, alert, spinner, kbd` to its list, then run
`npx prettier --write packages/ui/README.md`.

Check: `npm run format:check` exits 0.

Commit: `docs(ui): list the new parts`

## Rules

- Touch only the files named. Need another file → stop and write path and reason in STATUS.md.
- No `any`, no lint disables, no `<style>` blocks.
- Run `npx prettier --write <files you changed>` before each check.
