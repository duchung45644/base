# Accordion, button group / toolbar, progress circle and meter, bottom drawer

Branch `feature/form-parts-nav`. The shadcn-svelte sources are already in
`packages/ui/src/accordion` and `button-group` (uncommitted, imports fixed); restyle them, keep
their behaviour (bits-ui).

**Rules (binding):** follow CLAUDE.md. English in code and comments. The HeroUI look is one
theme, not the final design: every colour, radius, shadow and duration comes from a token class
(`bg-surface`, `text-muted`, `border-field-border`, `rounded-field`, `duration-(--motion-fast)`…)
or a HeroUI class that reads tokens (read the HeroUI CSS file named in the step for the class
names: `node_modules/@heroui/styles/dist/components/<name>.css`). Never a raw value (hex, oklch,
px colour) in a class. shadcn token names do not exist here: replace `primary`→`accent`,
`primary-foreground`→`accent-foreground`, `muted-foreground`→`muted`, `muted` (fill)→`default`,
`secondary`→`default`, `accent` (hover fill)→`default`, `destructive`→`danger`, `input`→
`field-border`, `ring`→`focus`, `card`→`surface`, `popover`→`overlay`. Words a user reads come
from `uiText.current.<key>` (`packages/ui/src/text/uiText.svelte.ts`), never a literal; catalog
demo text may be literal English. Files at most 400 lines (.svelte) / 300 (.ts). Change only the
files a step lists. After each step: run its check, `npx prettier --write <its files>`, then
commit with its exact message (no attribution line). Never push. At the end write
`docs/plans/<plan>.STATUS.md` (commits, commands with results, anything skipped and why).

Each new part needs its catalog page in the SAME step (a test fails when a folder in
packages/ui/src has no page). Catalog entry: add an `entry(group, id, Title, one-line purpose,
import line)` to `src/routes/dev/ui/entries/<group>.ts` (copy the shape of the entries there);
the page is `src/routes/dev/ui/pages/<group>/<PascalId>Page.svelte` built from
`<Example title="…">` blocks (copy `pages/navigation/TogglePage.svelte`). Page check:
`npx vitest run src/routes/dev/ui/catalog.test.ts`.

## Step 1 — accordion

Files: `packages/ui/src/accordion/*`, `src/routes/dev/ui/entries/navigation.ts`,
`src/routes/dev/ui/pages/navigation/AccordionPage.svelte`. HeroUI CSS: `accordion.css`.
Restyle with HeroUI's accordion classes; the chevron turns when open, on
`duration-(--motion-fast)`. Page: three FAQ items (single), a "multiple" one, one item disabled.
Check: catalog test. Commit: `feat(ui): accordion on HeroUI's look`

## Step 2 — button group and toolbar

Files: `packages/ui/src/button-group/*`, `src/routes/dev/ui/entries/navigation.ts`,
`src/routes/dev/ui/pages/navigation/ButtonGroupPage.svelte`. HeroUI CSS: `button-group.css`,
`toolbar.css`. Restyle with HeroUI's button-group classes. Add a `role` prop to ButtonGroup:
`'group'` (default) or `'toolbar'`; with `'toolbar'` also apply HeroUI's toolbar class.
Page: List / Board / Calendar view switch, a text-format toolbar (bold, italic, link) with
`role="toolbar"` and `aria-label="Formatting"`, a vertical group.
Check: catalog test. Commit: `feat(ui): button group and toolbar`

## Step 3 — progress circle and meter

Files: `packages/ui/src/progress/*` (add `ProgressCircle.svelte`, `Meter.svelte`, export them),
`src/routes/dev/ui/pages/display/ProgressPage.svelte`. HeroUI CSS: `progress-circle.css`,
`meter.css`. Read: `packages/ui/src/progress/progress.svelte`.

- `ProgressCircle`: props `value: number` (0–100), `size?: 'sm' | 'md' | 'lg'`,
  `aria-label: string`. An SVG circle with `role="progressbar"`, `aria-valuenow/min/max`; the
  arc uses `stroke-dasharray` from value; colours from tokens (track `stroke-default`, arc
  `stroke-accent`).
- `Meter`: like Progress but `role="meter"` (a measured amount: storage used, credits), props
  `value`, `max = 100`, `aria-label`; the bar turns `bg-status-warning` above 80% and
  `bg-danger` above 95% of max.
  Page: add examples for both under the existing ones. Check: catalog test.
  Commit: `feat(ui): progress circle and meter`

## Step 4 — bottom drawer (a Sheet variant)

Files: `packages/ui/src/sheet/sheet-content.svelte`, `src/routes/dev/ui/pages/overlays/SheetPage.svelte`.
HeroUI CSS: `drawer.css`. Read: `packages/ui/src/sheet/*`.
With `side="bottom"`, the content takes HeroUI's drawer look: rounded top corners, a small
grabber bar at the top centre (`h-1.5 w-12 rounded-full bg-default`, `aria-hidden="true"`),
`max-h-[85dvh]`, content scrolls. Keep the existing slide motion and tokens. No swipe gesture.
Page: a "Filters" bottom drawer example. Check: catalog test.
Commit: `feat(ui): bottom drawer as a Sheet variant`
