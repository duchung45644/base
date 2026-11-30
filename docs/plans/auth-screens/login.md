# Task login — /login, /signup, auth mock

Read first: `_rules.md` (same folder), `src/lib/core/auth/authApi.ts`, `landing.ts`,
`src/lib/core/auth/nextPath.ts`, `src/mocks/backend.ts`, `docs/user-flows.md` sections 1–2.

## Step 1 — mock backend for auth

Files: `src/mocks/auth.ts` (new), `src/mocks/backend.ts`.
`auth.ts` exports `buildAuthHandlers(tokenFor: () => string)` returning msw `http` handlers that
play the contract (bodies `{ error: CODE, message }`, English messages):

- `POST */api/auth/sessions` `{email,password}`: `demo@eiol.dev`/`password123` → 200
  `{accessToken: tokenFor()}`; `unverified@eiol.dev` (any password) → 403 EMAIL_NOT_VERIFIED;
  `limited@eiol.dev` → 429 RATE_LIMITED with header `Retry-After: 30`; else 401 INVALID_CREDENTIALS.
- `DELETE */api/auth/sessions/current` → 204.
- `POST */api/users` → password shorter than 8 → 422 WEAK_PASSWORD, else 204 (same for any email).
- `POST */api/auth/password-resets` → 204 always.
- `POST */api/auth/password-resets/confirm` `{token,password}`: token `valid` → 204; short
  password → 422 WEAK_PASSWORD; else 400 TOKEN_INVALID.
- `POST */api/auth/email-verifications/confirm` `{token}`: `valid` → 200 `{accessToken}`;
  `expired` → 400 TOKEN_EXPIRED; else 400 TOKEN_INVALID.
- `POST */api/auth/email-verifications` → 204.
- `GET */api/auth/oauth/google/authorize?next=` → `{url: '/oauth/callback?code=mock&state=s1'}`.
- `POST */api/auth/oauth/google/callback` `{code,state}`: code `mock` → 200
  `{accessToken, next: '/'}`; else 400 OAUTH_FAILED.
- `GET */api/me/workspaces` → `{items: [{slug:'acme',name:'Acme'},{slug:'globex',name:'Globex'}], lastUsed: null}`.
- `GET */api/workspaces/slug-availability?slug=` → `{available: !['acme','globex'].includes(slug)}`.
- `POST */api/workspaces` `{name,slug}` → slug taken → 409 SLUG_TAKEN; else 201 `{slug,name}`.
  In `backend.ts`: spread `...buildAuthHandlers(tokenFor)` right after the refresh handler.
  Check: `npx tsc --noEmit -p tsconfig.json` is not available to you; just keep types explicit.
  Commit: `feat(mocks): auth endpoints in the dev backend`

## Step 2 — /login

File: `src/routes/(auth)/login/+page.svelte` (replace the placeholder).
Card: title `auth_login_title`. Button `auth_login_google` (variant outline, full width) →
`location.assign(await getGoogleAuthorizeUrl(next))`. A separator line with `auth_or`.
Form: email (`auth_email`), password (PasswordInput, `auth_password`), link
`auth_login_forgot` → /forgot-password, submit `auth_login_submit`.
`next = parseNextPath(page.url.searchParams.get('next'))` (`page` from `$app/state`).
On submit: `createSession` → `buildLandingPath(next, await listMyWorkspaces())` → `goto` it
(build the href string, then `goto(resolve(path as '/'))` is NOT allowed — use
`await goto(path)` with an `// eslint-disable-next-line svelte/no-navigation-without-resolve`
comment and the reason: the path comes from parseNextPath / landing, already same-origin).
Errors: INVALID_CREDENTIALS → `auth_login_failed`; EMAIL_NOT_VERIFIED → `auth_email_not_verified`
plus a button `auth_verify_resend` calling `createEmailVerification(email)`; RATE_LIMITED →
`auth_rate_limited({ seconds })` (`error.retryAfterSeconds ?? 60`); else formatErrorMessage.
Footer: link `auth_login_no_account` → /signup (keep `?next=` on it).
Commit: `feat(auth): sign-in screen`

## Step 3 — /signup

File: `src/routes/(auth)/signup/+page.svelte` (new).
Card title `auth_signup_title`. Form: name (`auth_signup_name`), email, password (PasswordInput,
description `auth_password_rule`, `minlength={8}`), submit `auth_signup_submit` →
`createUser`. Success → replace the form with the text `auth_check_email` and a link
`auth_back_to_login`. WEAK_PASSWORD → error on the password field (`auth_password_rule`);
RATE_LIMITED as in login. Footer link `auth_signup_has_account` → /login.
Commit: `feat(auth): sign-up screen`
