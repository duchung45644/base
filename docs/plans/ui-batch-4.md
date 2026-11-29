# Plan: @eiol/ui batch 4 — motion

Read first: `CLAUDE.md` (binding), `packages/ui/README.md`, `packages/ui/src/tokens.css`,
`packages/ui/src/styles.css`, and how one overlay animates today:
`packages/ui/src/dialog/dialog-content.svelte`, `packages/ui/src/sheet/sheet-content.svelte`
(they use `tw-animate-css` classes such as `data-[state=open]:animate-in`). No new dependency.
Step by step; after each step run its check and commit with its message (no AI attribution).
Never push. End with `docs/plans/ui-batch-4.STATUS.md`.

Principles: short and purposeful (150 ms for small things, 200 ms for panels, never over 300 ms);
ease-out on enter, ease-in on exit; animate `opacity` and `transform` only; everything off under
`prefers-reduced-motion: reduce`.

## Step 1 — motion tokens (a `standards:` commit: tokens.css is a rule file)

File: `packages/ui/src/tokens.css`. Add, in the same block style as the existing tokens:
`--motion-fast: 150ms; --motion-panel: 200ms; --ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
--ease-exit: cubic-bezier(0.7, 0, 0.84, 0);` and a rule
`@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }`
with a comment saying why (WCAG 2.3.3; vestibular disorders).
Check: `npm run check`, `npm run format:check`.
Commit: `standards: motion tokens and reduced motion for every part`

## Step 2 — overlays

Files: `packages/ui/src/{dialog/dialog-content.svelte,dialog/dialog-overlay.svelte,sheet/sheet-content.svelte,sheet/sheet-overlay.svelte,popover/popover-content.svelte,dropdown-menu/dropdown-menu-content.svelte,tooltip/tooltip-content.svelte,hover-card/hover-card-content.svelte,alert-dialog/alert-dialog-content.svelte}`.
Make each use the tokens: add `duration-(--motion-fast)` (menus, tooltip, popover, hover card)
or `duration-(--motion-panel)` (dialog, sheet, alert dialog) next to its existing
`animate-in`/`animate-out` classes, `ease-(--ease-enter)` on open and `ease-(--ease-exit)` on
close (`data-[state=open]:` / `data-[state=closed]:` prefixes). Menus/popovers/tooltips: fade +
`zoom-in-95` from their side (`slide-in-from-top-1` etc. as already written by shadcn; keep them).
Do not change anything else in these files.
Check: `npm run check`, `npm run lint`, `npx playwright test tests/e2e/ui-dialogs.test.ts tests/e2e/ui-overlays-panels.test.ts`.
Commit: `feat(ui): overlays enter and leave on the motion tokens`

## Step 3 — controls

Files: `packages/ui/src/{button/button.svelte,checkbox/checkbox.svelte,switch/switch.svelte,toggle/toggle.svelte,collapsible/collapsible-content.svelte,skeleton/skeleton.svelte,alert/alert.svelte}`.

- Button: `transition-[transform,background-color,box-shadow] duration-(--motion-fast) active:scale-[0.97]`
  (not when `disabled`).
- Checkbox / switch / toggle: colour and thumb changes `transition duration-(--motion-fast)`.
- Collapsible content: `data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up`
  if tw-animate-css provides them (check `node_modules/tw-animate-css`); else fade only.
- Alert: `animate-in fade-in slide-in-from-top-1 duration-(--motion-fast)`.
- Skeleton: keep `animate-pulse`.
  Check: `npm run check`, `npm run lint`, `npx playwright test tests/e2e/ui-catalog-states.test.ts`.
  Commit: `feat(ui): controls respond with short transitions`

## Step 4 — lists that change

Files: `packages/ui/src/kanban/KanbanBoard.svelte`, `packages/ui/src/tag-input/TagInput.svelte`,
`packages/ui/src/notification/NotificationItem.svelte`, `src/lib/features/task/components/TaskList.svelte`.

- Kanban cards and tag chips: `animate:flip={{ duration: 200 }}` from `svelte/animate` on the keyed
  `{#each}` items, and `in:fade={{ duration: 150 }}` / `out:fade={{ duration: 100 }}` from
  `svelte/transition`. Read the duration from a constant `MOTION_MS = { fast: 150, panel: 200 }`
  you add to `packages/ui/src/cn/motion.ts` (export it from `packages/ui/src/cn/index.ts`), because
  Svelte transitions take numbers, not CSS variables. Svelte's own transitions do not see the CSS
  reduced-motion rule: in `motion.ts` also export `prefersReducedMotion()` (reads
  `matchMedia('(prefers-reduced-motion: reduce)').matches`, false when `matchMedia` is missing) and
  use `duration: prefersReducedMotion() ? 0 : MOTION_MS.fast`.
- Kanban: the dragged card gets `opacity-50`, the column under the pointer `bg-default/50`.
- TaskList: `animate:flip` on the task `li`s (keyed `{#each}` already).
- NotificationItem: unread dot fades out (`out:fade`).
  Files also: `packages/ui/src/cn/motion.ts`, `packages/ui/src/cn/motion.test.ts`,
  `packages/ui/src/cn/index.ts`. Test `prefersReducedMotion` with `matchMedia` stubbed true / false /
  missing.
  Check: `npm run check`, `npm run lint`, `npx vitest run packages/ui/src/cn`,
  `npx playwright test tests/e2e/spike.test.ts`.
  Commit: `feat(ui): lists move and fade instead of jumping`

## Step 5 — reduced motion is honoured (e2e)

File: `tests/e2e/ui-motion.test.ts` (new). With
`test.use({ reducedMotion: 'reduce' })`: open the dialog on `/dev/ui/overlays/dialog` (read
`tests/e2e/ui-dialogs.test.ts` for how), then in `page.evaluate` read
`getComputedStyle(dialogElement).animationDuration` and assert it is at most `0.01ms` (`"1e-05s"`
or `"0.00001s"`; parse to number of seconds ≤ 0.0001). Second test without reduce: duration is
`0.2s`.
Check: `npx playwright test tests/e2e/ui-motion.test.ts`.
Commit: `test(e2e): motion is off when the user asks for less`

## Step 6 — README

A short "Motion" section in `packages/ui/README.md`: the tokens, the 150/200/300 ms rule, reduced
motion, `MOTION_MS` and `prefersReducedMotion()` for Svelte transitions. Prettier, then
`npm run format:check`. Commit: `docs(ui): motion`

## Rules

Touch only the files named; need another → stop, write it in STATUS.md. No `any`, no lint
disables, no `<style>`. Never raise a test timeout to make a test pass: shorten the motion.
Prettier before each check.

- Stage by name: `git add <the files of this step>`, never `git add -A` or `git add .` (other
  work may sit in the tree). A `docs:` commit holds docs only.
- Run `npx prettier --write docs/plans/ui-batch-4.STATUS.md` after writing it, and commit it.
