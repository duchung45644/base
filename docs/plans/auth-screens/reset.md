# Task reset — /forgot-password, /reset-password, /verify-email

Read first: `_rules.md` (same folder), `src/lib/core/auth/authApi.ts`, `landing.ts`,
`docs/user-flows.md` section 2, `src/routes/(auth)/+layout.svelte`.
Token pages read `page.url.searchParams.get('token')` (`page` from `$app/state`); no token →
show `auth_link_invalid` at once, no request.

## Step 1 — /forgot-password

File: `src/routes/(auth)/forgot-password/+page.svelte` (new).
Card title `auth_forgot_title`, description `auth_forgot_hint`. Form: email, submit
`auth_forgot_submit` → `createPasswordReset`. Success → the text `auth_forgot_sent` (same for
any email) replacing the form. RATE_LIMITED → `auth_rate_limited({seconds})`. Footer link
`auth_back_to_login` → /login.
Commit: `feat(auth): forgot-password screen`

## Step 2 — /reset-password?token=

File: `src/routes/(auth)/reset-password/+page.svelte` (new).
Card title `auth_reset_title`. Form: new password (PasswordInput, `autocomplete="new-password"`,
description `auth_password_rule`, minlength 8), submit `auth_reset_submit` →
`confirmPasswordReset(token, password)`. Success → text `auth_reset_done` and link
`auth_back_to_login`. TOKEN_INVALID → `auth_link_invalid` with a link `auth_forgot_title` →
/forgot-password. WEAK_PASSWORD → field error `auth_password_rule`.
Commit: `feat(auth): reset-password screen`

## Step 3 — /verify-email?token=

File: `src/routes/(auth)/verify-email/+page.svelte` (new).
On mount: show spinner + `auth_verify_pending`, call `confirmEmailVerification(token)`, then
`buildLandingPath(parseNextPath(page.url.searchParams.get('next')), await listMyWorkspaces())`
and goto it (same eslint-disable comment and reason as in login.md step 2). TOKEN_EXPIRED →
`auth_link_invalid` plus an email field and button `auth_verify_resend` →
`createEmailVerification(email)`, then `auth_check_email`. TOKEN_INVALID / other →
`auth_link_invalid` and link `auth_back_to_login`. Title `auth_verify_title`.
Guard against running twice (one request per page load).
Commit: `feat(auth): verify-email screen`
