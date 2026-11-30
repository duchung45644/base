# Workspace status — auth screens: /oauth/callback, /new, /workspaces

Branch: `feature/auth-screens-workspace`. No push was made.

## Commits

1. `446cf14 feat(auth): Google sign-in return screen`
2. `0799844 feat(auth): create-workspace screen`
3. `559e73b feat(auth): workspace picker`

Each commit contains only the files named by its step, after `npx prettier --write` on those files.

## Verification

- `npm run lint` exited 0 after each of the three steps.
- `npx vitest run src/lib/core/auth/slug.test.ts` exited 0: 7 tests passed.
- `npx prettier --write` exited 0 for every touched source file.

## Skipped or changed from the written step

- `npm run verify` and `npm run test:e2e` were not run: the shell permission rules allow only
  `npm run lint`, `npx vitest run ...`, `npx prettier --write ...`, and the git commands used here.
  Therefore the CI gate and the e2e gate have not been observed to pass.
- No e2e test file was added: the workspace names only the three screen files, `slug.ts`, and
  `slug.test.ts`, and the instruction was to touch only named files.
- Step 1 and Step 2 call `goto()` through `resolve(...)` instead of the documented inline
  `eslint-disable-next-line svelte/no-navigation-without-resolve`. ESLint reports that inline
  config has no effect (`noInlineConfig` is set); a bare `goto(landing)` fails the rule. The paths
  are still same-origin: Step 1 uses `parseNextPath`/`buildLandingPath`, Step 2 uses the generated
  workspace route with the server-checked slug.
- TypeScript type-checking was not available through the allowed commands, so `resolve(landing)`
  in Step 1 could not be confirmed with `tsc`.

## Reuse before creating

- Reused `@eiol/ui` Card, FormField, Input, InputGroup, Button, Alert and Spinner; no new component
  was created.
- Reused `completeGoogleSignIn`, `listMyWorkspaces`, `createWorkspace`, `isSlugAvailable`,
  `buildLandingPath`, `parseNextPath`, `formatErrorMessage` and `ApiError`.
- Created `slug.ts` because the existing `src/lib/core/auth` directory had no slug helper and no
  reserved-slug list. No message key was added or changed; all user-facing auth text comes from
  the existing `m.auth_*()` keys.
