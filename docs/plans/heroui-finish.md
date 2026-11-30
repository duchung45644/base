# HeroUI look for breadcrumb, toast, scroll area and resizable handle

Branch `feature/heroui-finish`. Goal: the last four parts of `@eiol/ui` take HeroUI's look
(the rest moved in phase 3), with no change to props, markup structure or behaviour.

**Rules (binding):** follow CLAUDE.md. The HeroUI look is one theme, not the product's final
design: every colour, radius and shadow comes from a token or a HeroUI class that reads tokens,
never a literal value in a component. English only in code and comments. Change only the
files a step lists. No new colours: use token classes (`text-muted`, `bg-separator`,
`bg-(--scrollbar-thumb)`), never a raw `oklch(...)`/hex value in a class. After each step run
its check, then `npx prettier --write <the step's files>`, then commit with the step's exact
message (no `Co-Authored-By` or other attribution line). Never push. Do not start the next
step before the commit. At the end write `docs/plans/heroui-finish.STATUS.md`: commits,
each command you ran with its result, anything skipped and why.

## Step 1 — breadcrumb on HeroUI's `breadcrumbs` classes

HeroUI's CSS (`node_modules/@heroui/styles/dist/components/breadcrumbs.css`, read it) styles
`.breadcrumbs` (the list), `.breadcrumbs__item`, `.breadcrumbs__link` (muted, underline on hover,
`[data-current="true"]` → link colour) and `.breadcrumbs__separator`. The link rules are nested
under `.breadcrumbs`, so the list must carry that class.

**Files**

- `packages/ui/src/styles.css`: after the line
  `@import '@heroui/styles/components/chip.css' layer(components);` add
  `@import '@heroui/styles/components/breadcrumbs.css' layer(components);`
- `packages/ui/src/breadcrumb/breadcrumb-list.svelte`: class string becomes
  `'breadcrumbs flex-wrap wrap-break-word'` (keep `className` after it in `cn(...)`).
- `packages/ui/src/breadcrumb/breadcrumb-item.svelte`: `'breadcrumbs__item'`.
- `packages/ui/src/breadcrumb/breadcrumb-link.svelte`: `'breadcrumbs__link'` (replaces
  `'hover:text-foreground transition-colors'`).
- `packages/ui/src/breadcrumb/breadcrumb-page.svelte`: class `'breadcrumbs__link'`, and add the
  attribute `data-current="true"` on the same element (it already has `aria-current="page"`;
  keep that).
- `packages/ui/src/breadcrumb/breadcrumb-separator.svelte`: class
  `'flex items-center text-muted [&>svg]:size-3'` (HeroUI's separator size and colour; the
  `<li>` wraps the icon, so the size goes on the svg).

**Read:** the six files above, `breadcrumb/breadcrumb.svelte`, `breadcrumb/breadcrumbTrail.ts`,
`breadcrumb/BreadcrumbTrail.svelte`, the HeroUI CSS file above.

**Check:** `npx vitest run packages/ui/src/breadcrumb/breadcrumbTrail.test.ts`

**Commit:** `feat(ui): breadcrumb on HeroUI's breadcrumbs look`

## Step 2 — toast with HeroUI's toast shape

HeroUI's toast (`dist/components/toast.css`, read it): surface fill, overlay shadow, radius
`min(32px, var(--radius-3xl))`, no border on the neutral toast. We keep svelte-sonner (stacking,
swipe, undo) and its tone tints; only the shape changes.

**File:** `packages/ui/src/sonner/sonner.svelte`

- In `TONE_STYLE`, replace the first string with
  `'--normal-bg: var(--surface); --normal-text: var(--surface-foreground); --normal-border: transparent; --border-radius: var(--toast-radius);'`
  (svelte-sonner reads `--border-radius` for every toast; `--toast-radius` is a token in
  tokens.css, so a theme can change it — never write a size here).
- `toastOptions.classes.toast` becomes `'cn-toast shadow-overlay'`.
- Update the comment above `tint` so it says the neutral toast is HeroUI's surface chip and the
  tones keep their tint (one sentence; do not delete the rest of the comment).

**Read:** `packages/ui/src/sonner/sonner.svelte`, `packages/ui/src/sonner/toast.svelte.ts`, the
HeroUI CSS file above.

**Check:** `npx vitest run packages/ui/src/sonner/notifyUndo.test.ts`

**Commit:** `feat(ui): toasts take HeroUI's toast shape`

## Step 3 — scroll area thumb and resizable handle on HeroUI's quiet colours

HeroUI's scrollbar thumb is `--scrollbar-thumb` (foreground at 15%, defined by HeroUI's
variables, already loaded); its dividers are `--separator`.

**Files**

- `packages/ui/src/scroll-area/scroll-area-scrollbar.svelte`: on the thumb element, `bg-border`
  → `bg-(--scrollbar-thumb)`. Nothing else.
- `packages/ui/src/resizable/resizable-handle.svelte`: in the handle's class string, `bg-border`
  → `bg-separator`; in the grip `<div>` (`h-6 w-1 ... bg-border`), `bg-border` →
  `bg-(--scrollbar-thumb)`. Nothing else.

**Read:** the two files.

**Check:** `npx vitest run packages/ui/src/tokens.contrast.test.ts` (must still pass; it
guards the tokens these parts read).

**Commit:** `feat(ui): scroll area and resizable handle in HeroUI's quiet colours`

## Not in this plan (Claude does them)

The sheet's motion (stays on our slide + motion tokens), the DataTable corner marks in dark
mode, the keyboard focus ring in menus, badge chip variants, the combobox cold-start test, and
every e2e run.
