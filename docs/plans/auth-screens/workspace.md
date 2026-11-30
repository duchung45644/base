# Task workspace — /oauth/callback, /new, /workspaces

Read first: `_rules.md` (same folder), `src/lib/core/auth/authApi.ts`, `landing.ts`,
`nextPath.ts`, `docs/user-flows.md` sections 1 and 3, `docs/sitemap.md` (rule 7: reserved slugs).

## Step 1 — /oauth/callback

File: `src/routes/(auth)/oauth/callback/+page.svelte` (new).
On mount (once): read `code`, `state` from the URL; missing → failed state. Show spinner +
`auth_oauth_pending`; `const next = await completeGoogleSignIn(code, state)`; then
`buildLandingPath(parseNextPath(next), await listMyWorkspaces())` and goto with replaceState
(eslint-disable comment as login.md step 2 explains: path already same-origin). Failure →
`auth_oauth_failed` and a link `auth_back_to_login`.
Commit: `feat(auth): Google sign-in return screen`

## Step 2 — /new (create a workspace)

Files: `src/routes/(auth)/new/+page.svelte` (new), `src/lib/core/auth/slug.ts` (new),
`src/lib/core/auth/slug.test.ts` (new).
`slug.ts`: `buildSlug(name)` — lower-case, strip Vietnamese diacritics (`normalize('NFD')`,
drop combining marks, `đ`→`d`), non `[a-z0-9]` runs → `-`, trim `-`, max 40 chars;
`RESERVED_SLUGS` = the list in docs/sitemap.md rule 7; `isReservedSlug(slug)`. Unit tests for
"Công ty Đại Phát" → `cong-ty-dai-phat`, reserved, empty, length.
Page: card title `auth_new_title`; name field (`auth_new_name`); address field (`auth_new_slug`)
filled from the name with buildSlug until the user edits it, shown with a leading `eiol.ai/`
text (InputGroup addon); after 300 ms idle check `isSlugAvailable` (ignore stale answers);
reserved or unavailable → field error `auth_new_slug_taken`. Submit `auth_new_submit` →
`createWorkspace` → goto `/${slug}` (eslint-disable with reason). SLUG_TAKEN → same field error.
Unit check: `npx vitest run src/lib/core/auth/slug.test.ts`.
Commit: `feat(auth): create-workspace screen`

## Step 3 — /workspaces (picker)

File: `src/routes/(auth)/workspaces/+page.svelte` (new).
Load `listMyWorkspaces()`; list each as a link to `/${slug}` (name, and the address as muted
text) in a card titled `auth_workspaces_title`; a link `auth_workspaces_create` → /new; a
button `auth_sign_out` → `deleteCurrentSession()` then goto /login. Empty list → goto /new.
Loading: spinner; error: formatErrorMessage in an Alert.
Commit: `feat(auth): workspace picker`
