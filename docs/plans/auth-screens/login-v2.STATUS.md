# login-v2 execution status

All four steps were executed on `feature/auth-screens-v2`. Each step was formatted with
`npx prettier --write` on its files, then checked with `npm run check` and `npm run lint`; the
final run of both commands had exit code 0. `npx vitest run src/lib/widgets/auth-card/capsLock.test.ts`
passed (2 tests).

## Commits

- `9789bf4` — `feat(auth): sign-in shell with the old app's backdrop and logo`
- `72afbc2` — `feat(auth): tabs, social buttons and Caps Lock check for the sign-in card`
- `76fd0d1` — `feat(auth): sign-in screen in the old app's layout`
- `d923cba` — `feat(auth): sign-up screen in the old app's layout`

## Deviations and why

- Step 1 uses `resolve('/(app)')` for the logo link instead of `resolve('/')`. The typed
  `resolve()` rejected `'/'`: the root page lives in the `(app)` route group, so its route id is
  `/(app)`.
- Step 2 created `src/routes/(auth)/signup/+page.svelte` as a route stub. `AuthTabs` must link to
  `/signup` through typed `resolve()`, which requires the route to exist before the sign-up step.
  Step 4 replaced the stub with the real screen. No file outside the plan was touched.
- Step 2 draws Google, Microsoft and Facebook as inline SVG marks with `currentColor` and a token
  text colour, not raw brand hex values. The binding lint rule `no-restricted-syntax` rejects raw
  colour literals in Svelte files; changing that rule would require a `standards:` commit and
  inline disables are forbidden. LinkedIn and Apple remain their existing image assets.
- Step 2's `capsLock.test.ts` sets `// @vitest-environment jsdom`: the default test environment has
  no `KeyboardEvent`, so the requested `new KeyboardEvent(..., { modifierCapsLock: true })` test
  could not run there.
- Step 3 initially used `InputGroup.Root/Addon/Input`; the UI package exports the root as
  `InputGroup` and the parts as `InputGroupAddon` / `InputGroupInput`. The screen uses those exports.

## Not run

- `npm run verify`: not available in this session's bash permission allowlist (only `npm run check`,
  `npm run lint`, `npx prettier --write`, `npx vitest run`, and the git commands used above were
  permitted).
- `npm run test:e2e`: same permission restriction. No e2e test file was added because the plan names
  none and the task forbids touching unnamed files.
- No messages files were changed: every user-facing string used here already exists in
  `messages/auth/{vi,en}.json`.
