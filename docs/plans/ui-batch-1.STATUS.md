# Status: ui-batch-1

## Done

- Step 1 — token names in the seven parts. Checked with `npm run check` (0) and the plan's grep (no output). Staged `packages/ui/src/hooks` in this commit as requested.
  Commit: `32439f9 refactor(ui): new shadcn parts on HeroUI's token names`
- Steps 2 and 3 — feedback group and entries, seven catalog pages, four navigation entries. Checked with `npx vitest run src/routes/dev/ui/catalog.test.ts` (1 file, 105 tests passed), `npm run check` (0) and `npm run lint` (0).
  Commit: `2b80d8b feat(ui): sidebar, toggle, toggle-group, collapsible, alert, spinner and kbd in the catalog`

## Stopped at step 4

The first table in `packages/ui/README.md` was edited and formatted, but `npm run format:check` exits 1 on four files the plan does not name:

- `.opencode/package.json`
- `docs/plans/ui-batch-2.md`
- `docs/plans/ui-batch-3.md`
- `docs/plans/ui-batch-4.md`

Reason: these files already fail Prettier independently of this plan's changes (the first two were already failing before step 1; the last two appeared during the work). Making step 4's check exit 0 requires formatting them, which the "touch only the files named" rule forbids. They were not touched, and the step 4 commit (`docs(ui): list the new parts`) was not made. The README edit remains uncommitted in the worktree.

## Other gate not runnable here

`npm run verify` is blocked by this session's tool permissions (only `npm run check`, `npm run lint`, `npm run format:check` and the commands in the plan are allowed for bash). The allowed portions of the CI gate were run and reported above; the build, folder/message checkers and e2e were not run. The two commits above were made with their plan checks passing; the binding `verify` gate could not be invoked.
