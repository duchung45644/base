# login-v3 execution status

Steps 2, 3 and 4 were executed on `feature/auth-screens-v3`; step 1 was already committed. Each
step was formatted with `npx prettier --write` on its files, then checked with `npm run check` and
`npm run lint`. Both commands exited 0 after every step (check: 0 errors, 0 warnings).

## Commits

- `cfa85d8` — `feat(auth): the sign-in shell in the old app's layout`
- `07ca030` — `feat(auth): Google sign-in as the main social button`
- `3ed1003` — `feat(auth): link to the other tab under the card`

## Notes

- No step needed a file outside the ones the plan names, so nothing was stopped for that reason.
- Step 2 imports the three step-1 widgets from `#lib/widgets/auth-shell/index.ts` and drops the old
  logo import and inline header (and their now-unused `resolve` import). The boot logic and the
  `app_starting` text are unchanged.
- Step 3 keeps the divider, pending state and error alert. Google gets its own centred outline
  button using `m.auth_login_google()` (also its icon-only `aria-label`); the other providers stay
  in the wrapping row with their proper-noun names. No `PROVIDER_NAMES.google` remains.
- Step 4 repeats `AuthTabs`' `next` handling with `$derived` values inside each named page instead
  of extracting a helper, because the plan names only those two pages. No other part of either
  page changed.
- No messages files were changed: every user-facing string used here already exists in
  `messages/auth/{vi,en}.json`. No eslint file was touched.

## Not run

- `npm run verify`: an attempt was rejected by this session's bash permission allowlist, which
  permits only `npm run check`, `npm run lint`, `npx prettier --write`, `git status`, `git diff`,
  `git add` and `git commit`. The CLAUDE.md gate for `verify` is therefore unmet in this session.
- `npm run test:e2e`: same permission restriction. No new test file was added because the plan
  names none and the task forbids touching unnamed files; `npm run check` and `npm run lint` are
  the only gates run here.
- This STATUS file is written after the three step commits and is left uncommitted; no commit
  message other than the three exact step messages was created.
