# Auth screens — split for opencode

Base (Claude, `bd12cce` on `feature/auth-screens`): `src/lib/core/auth/authApi.ts` (every call),
`landing.ts` (`buildLandingPath`), `(auth)/+layout.svelte` (boots the mock backend and auth; it
already renders `<main>` centred), wording in `messages/auth/{vi,en}.json`.

| Task      | Branch                         | Files                                                             | Merge order |
| --------- | ------------------------------ | ----------------------------------------------------------------- | ----------- |
| login     | feature/auth-screens-login     | login + signup pages, `src/mocks/auth.ts`, `src/mocks/backend.ts` | 1           |
| reset     | feature/auth-screens-reset     | forgot-password, reset-password, verify-email pages               | 2           |
| workspace | feature/auth-screens-workspace | oauth/callback, new, workspaces pages                             | 3           |

e2e for every flow: Claude, after the merges.
