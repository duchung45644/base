# Task login-v2 — sign-in and sign-up in the old app's layout

Owner, 30/11/2026: rebuild the sign-in screen after the old app (`Eios/frontend/src/pages/LoginPage.tsx`):
backdrop image, logo, one card with two tabs (Login / Register), fields with icons, a Caps Lock
warning, social buttons the CMS turns on. Colours through tokens only (the look is a temporary
theme). Read `_rules.md` (same folder) and CLAUDE.md first; their rules are binding.

Read: `src/lib/core/auth/authApi.ts` (createSession(identifier, password), createUser,
createEmailVerification, getAuthProviders, getOAuthAuthorizeUrl, OAUTH_PROVIDERS),
`src/lib/core/auth/landing.ts`, `src/lib/core/auth/nextPath.ts`, `messages/auth/vi.json`,
`src/app.css` (token `--auth-backdrop`), `src/routes/(auth)/+layout.svelte`,
`src/routes/(auth)/forgot-password/+page.svelte` (an existing screen: copy its form/error
pattern), `src/lib/widgets/app-header/AppHeader.svelte` + `index.ts` (widget folder shape),
`packages/ui/src/form-field/FormField.svelte`, `packages/ui/src/input-group/index.ts`
(InputGroup.Root/Addon/Input, PasswordInput), `packages/ui/src/button/index.ts`,
`packages/ui/src/alert/index.ts`, `packages/ui/src/spinner/index.ts`, `packages/ui/src/card/index.ts`.
Assets: `src/lib/assets/auth/{logo.svg,apple.png,linkedin.png}`.

Before each commit: `npm run check` (fix every error in your files), `npm run lint`,
`npx prettier --write <files>`. Navigation: `goto(resolve(path))`; links `href={resolve('/(auth)/login')}`.
Never `eslint-disable` (the config forbids inline disables).

## Step 1 — the (auth) shell

File: `src/routes/(auth)/+layout.svelte`.

- Keep its boot logic. While booting show `m.app_starting()` (muted text, centred) instead of
  nothing.
- Page: `relative min-h-dvh bg-background` with the backdrop as a layer:
  `<div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-(image:--auth-backdrop) bg-cover bg-center"></div>`.
- Header (relative, `px-4 py-5 md:px-10`): the logo `<img src={logo} alt="EIOL" class="h-7 w-auto">`
  (import from `#lib/assets/auth/logo.svg`) inside `<a href={resolve('/')}>`. No nav menu.
- `<main class="relative grid place-items-center p-4">` around `{@render children()}`.
  Commit: `feat(auth): sign-in shell with the old app's backdrop and logo`

## Step 2 — widget auth-card

Files (new): `src/lib/widgets/auth-card/AuthTabs.svelte`, `SocialButtons.svelte`,
`BrandIcon.svelte`, `capsLock.ts`, `capsLock.test.ts`, `index.ts` (exports the three components
and `isCapsLockOn`).

- `AuthTabs.svelte` props `{ active: 'login' | 'signup'; next: string }`. A `<nav>` with two links
  of equal width: `m.auth_tab_login()` → `/login`, `m.auth_tab_signup()` → `/signup`, both
  keeping `?next=` when next !== '/' (`resolve(\`/(auth)/signup?${new URLSearchParams({ next })}\`)`).
The active one has `aria-current="page"`, `text-foreground`and a 2px bottom border`border-accent`; the other `text-muted hover:text-foreground`. Under both, a 1px `border-border` line.
- `BrandIcon.svelte` prop `provider: OAuthProvider`, renders a 16px icon, `aria-hidden="true"`:
  google, microsoft, facebook as inline SVG (official marks; brand colours are the one allowed
  literal colour — say so in a comment); linkedin and apple as `<img>` of the asset files.
- `SocialButtons.svelte` props `{ next: string }`. On mount `getAuthProviders()`; on error or an
  empty list render nothing. Otherwise: a divider row (line, `m.auth_or()` small uppercase muted,
  line), then a wrapping row of `Button variant="outline"` (flex-1, min-w-28), one per provider in
  the order given: BrandIcon + the provider's name (Google, Microsoft, Facebook, LinkedIn, Apple —
  brand names, not messages). `buttonStyle === 'icon_only'` → icon only, with
  `aria-label` = the name. Click → disable all, `location.assign(await getOAuthAuthorizeUrl(provider, next))`;
  on error re-enable and show `formatErrorMessage(error)` in an Alert under the row.
- `capsLock.ts`: `export function isCapsLockOn(event: KeyboardEvent): boolean` →
  `event.getModifierState('CapsLock')`. Test with `new KeyboardEvent('keydown', { modifierCapsLock: true })`
  and without. Check: `npx vitest run src/lib/widgets/auth-card/capsLock.test.ts`.
  Commit: `feat(auth): tabs, social buttons and Caps Lock check for the sign-in card`

## Step 3 — /login

File: `src/routes/(auth)/login/+page.svelte` (replace the placeholder).
Card `w-full max-w-md`, centred text header:
title `m.auth_login_title()` (large, bold), description `m.auth_login_subtitle()`.
Then `<AuthTabs active="login" {next} />`. Form (`mt-6 flex flex-col gap-4`):

- identifier: FormField label `m.auth_login_identifier()`, InputGroup with an Addon holding
  `@lucide/svelte/icons/mail`, input `autocomplete="username"`, required.
- password: FormField label `m.auth_password()`, PasswordInput (`autocomplete="current-password"`),
  `onkeydown`/`onkeyup` set `capsLock = isCapsLockOn(event)`, `onblur` sets it false.
- a row: left `m.auth_caps_lock()` in `text-status-warning text-xs` (keep its space with `invisible`
  when off, so the layout does not jump; `aria-live="polite"`), right a link
  `m.auth_login_forgot()` → /forgot-password.
- Alert for the error (focus it after a failed submit, see forgot-password for the pattern).
- submit `m.auth_login_submit()` full width, spinner while pending.
  Then `<SocialButtons {next} />`.
  `next = parseNextPath(page.url.searchParams.get('next'))`. Submit: `createSession(identifier, password)`
  → `goto(resolve(buildLandingPath(next, await listMyWorkspaces())))`.
  Errors: INVALID_CREDENTIALS → `auth_login_failed`; EMAIL_NOT_VERIFIED → `auth_email_not_verified`
  and a link-style button `auth_verify_resend` → `createEmailVerification(identifier)` then the text
  `auth_check_email`; RATE_LIMITED → `auth_rate_limited({ seconds: error.retryAfterSeconds ?? 60 })`;
  else `formatErrorMessage(error)`. Keep the field values after an error.
  Commit: `feat(auth): sign-in screen in the old app's layout`

## Step 4 — /signup

File: `src/routes/(auth)/signup/+page.svelte` (new). Same card and header shape: title
`m.auth_signup_title()`, `<AuthTabs active="signup" {next} />`. Fields: name
(`auth_signup_name`, icon `user`, `autocomplete="name"`), email (`auth_email`, icon `mail`,
`type="email"`), password (PasswordInput, description `auth_password_rule`, `minlength={8}`,
`autocomplete="new-password"`, same Caps Lock row without the forgot link). Submit
`auth_signup_submit` → `createUser(name, email, password)`; success → replace the form with
`auth_check_email` and a link `auth_back_to_login`. WEAK_PASSWORD → error on the password field;
RATE_LIMITED as login; else formatErrorMessage. Then `<SocialButtons {next} />`.
Commit: `feat(auth): sign-up screen in the old app's layout`

At the end write `docs/plans/auth-screens/login-v2.STATUS.md` (commits, check/lint results,
anything skipped and why).
