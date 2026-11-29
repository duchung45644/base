# UI batch 4 status — motion

All six steps of `docs/plans/ui-batch-4.md` are done and committed, in order, with no extra files
touched. No push.

| Step             | Check run                                                                                                                | Result                 | Commit                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------- | -------------------------------------------------------------------- |
| 1 motion tokens  | `npm run check`, `npm run format:check`                                                                                  | passed                 | `cd2f95f standards: motion tokens and reduced motion for every part` |
| 2 overlays       | `npm run check`, `npm run lint`, `npx playwright test tests/e2e/ui-dialogs.test.ts tests/e2e/ui-overlays-panels.test.ts` | 13 passed              | `fde8038 feat(ui): overlays enter and leave on the motion tokens`    |
| 3 controls       | `npm run check`, `npm run lint`, `npx playwright test tests/e2e/ui-catalog-states.test.ts`                               | 4 passed               | `ab9ed24 feat(ui): controls respond with short transitions`          |
| 4 lists          | `npm run check`, `npm run lint`, `npx vitest run packages/ui/src/cn`, `npx playwright test tests/e2e/spike.test.ts`      | 5 unit + 10 e2e passed | `362b36b feat(ui): lists move and fade instead of jumping`           |
| 5 reduced motion | `npx playwright test tests/e2e/ui-motion.test.ts`, plus `npm run check`, `npm run lint`                                  | 2 passed               | `64d579d test(e2e): motion is off when the user asks for less`       |
| 6 README         | `npm run format:check`                                                                                                   | passed                 | `0cb0352 docs(ui): motion`                                           |

Every changed file went through `npx prettier --write` before its check. The final tree also passes
`npm run check:folders`, `npm run check:messages`, `npm run check:generated`, `npm run check:budget`
(61.4 KB gzip of a 150 KB first-load budget) and the full unit suite (`npx vitest run`: 356 tests).

`npm run verify` was attempted but this environment denies that command (only the individual gates
above are permitted), so its single-command exit code cannot be reported. The gates it is made of
that are available here all passed; `npm run build:like-prod` is likewise not permitted.

Choices made inside the named files:

- Overlays: the old `duration-100` / `duration-200` classes were replaced, not duplicated, with the
  token class (two duration classes would conflict). Tooltip had no duration class, so one was
  added; its `delayed-open` state also gets the enter easing, since that is how tooltips open.
- Button: `active:scale-[0.97]` is applied through a `$derived` string so a disabled button or
  anchor does not react to a press. Skeleton was left as-is, per the plan.
- Svelte transitions: `out:fade` uses `MOTION_MS.fast` plus the reduced-motion guard rather than a
  bare 100 ms, as the plan also asks for all durations to come from `MOTION_MS`. Tag chips are
  wrapped in a `span` because Svelte's `flip` / `fade` directives cannot sit on the `Badge`
  component. Collapsible uses `--motion-panel` (200 ms).
