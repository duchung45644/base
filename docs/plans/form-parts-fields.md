# Form parts: input OTP, input group (search, password), slider, colour swatches

Branch `feature/form-parts-fields`. The shadcn-svelte sources are already in
`packages/ui/src/input-otp`, `input-group`, `slider` (uncommitted, imports fixed); restyle them,
do not rewrite their behaviour (bits-ui handles keyboard and focus).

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

## Step 1 — input OTP

Files: `packages/ui/src/input-otp/*`, `src/routes/dev/ui/entries/fields.ts`,
`src/routes/dev/ui/pages/fields/InputOtpPage.svelte`. HeroUI CSS: `input-otp.css`.
Restyle the slots with HeroUI's input-otp classes (slot, active slot, caret); keep bits-ui PinInput.
Page: a 6-digit code ("Verification code" label via the Label part), a 4+4 grouped one with the
separator, and a disabled one. Check: catalog test.
Commit: `feat(ui): input OTP on HeroUI's look`

## Step 2 — input group, search field, password field

Files: `packages/ui/src/input-group/*` (add `SearchField.svelte`, `PasswordInput.svelte`, export
both from its `index.ts`), `src/routes/dev/ui/entries/fields.ts`,
`src/routes/dev/ui/pages/fields/InputGroupPage.svelte`. HeroUI CSS: `input-group.css`,
`search-field.css`.

- Restyle input-group with HeroUI's input-group classes.
- `SearchField`: props `value = $bindable('')`, `placeholder = uiText.current.searchPlaceholder`,
  plus input attributes. A search icon (`@lucide/svelte/icons/search`) at the start; when value is
  not empty a clear button (`@lucide/svelte/icons/x`, `aria-label={uiText.current.clearSearch}`)
  that sets value to '' and focuses the input. `type="search"`.
- `PasswordInput`: props `value = $bindable('')` plus input attributes. A button at the end toggles
  `type` between password and text; icon `eye` / `eye-off`; `aria-label` is
  `uiText.current.showPassword` / `hidePassword`; `aria-pressed` reflects shown.
  Page: icon + text addons, a SearchField bound to a shown value, a PasswordInput.
  Check: catalog test. Commit: `feat(ui): input group, search field and password field`

## Step 3 — slider

Files: `packages/ui/src/slider/*`, `src/routes/dev/ui/entries/fields.ts`,
`src/routes/dev/ui/pages/fields/SliderPage.svelte`. HeroUI CSS: `slider.css`.
Restyle track, range and thumb with HeroUI's slider classes; the thumb keeps a visible focus ring.
Page: one value 0–100 with the value shown, a range (two thumbs), a disabled one.
Check: catalog test. Commit: `feat(ui): slider on HeroUI's look`

## Step 4 — colour swatches

Files: new folder `packages/ui/src/color-swatch/` (`ColorSwatchPicker.svelte`, `index.ts`),
`src/routes/dev/ui/entries/fields.ts`, `src/routes/dev/ui/pages/fields/ColorSwatchPage.svelte`.
Read: `packages/ui/src/radio-group/*`. HeroUI CSS: `color-swatch.css`, `color-swatch-picker.css`.
Built on the RadioGroup part (bits-ui radio group: arrows move, one choice). Props:
`value = $bindable<string>()`, `options: { value: string; label: string; colour: string }[]`
(`colour` is a CSS colour the APP passes, e.g. a label's colour from the API, so it is applied as
`style="background-color: {option.colour}"` — the only allowed inline colour, because it is data,
not design), `aria-label` default `uiText.current.pickColour`. Each swatch is a round radio item
with `aria-label={option.label}` and a check mark when selected.
Page: 8 label colours (literal demo colours in the page are fine) with the chosen label shown.
Check: catalog test. Commit: `feat(ui): colour swatch picker`
