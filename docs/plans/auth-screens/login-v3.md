# Task login-v3 — the old sign-in page's layout

Owner, 30/11/2026: make the sign-in screens look like the old app's: a dark full-page backdrop,
a header (logo, menu, language, Sign in), the brand block on the left, the card on the right, a
footer. Colours only through tokens (the look is a temporary theme). Read
`docs/plans/auth-screens/_rules.md` and CLAUDE.md first; their rules are binding.

**Read (exact paths):** `src/routes/(auth)/+layout.svelte`, `src/routes/(auth)/login/+page.svelte`,
`src/routes/(auth)/signup/+page.svelte`, `src/lib/widgets/auth-card/SocialButtons.svelte`,
`src/lib/widgets/auth-card/BrandIcon.svelte`, `src/lib/widgets/auth-card/AuthTabs.svelte`,
`src/lib/widgets/auth-card/index.ts`, `src/lib/widgets/locale-select/index.ts`,
`src/lib/widgets/app-header/AppHeader.svelte` (a widget using LocaleSelect), `messages/auth/vi.json`,
`packages/ui/src/button/index.ts`, `packages/ui/src/button/button.svelte`, `src/app.css`.
Assets: `src/lib/assets/auth/logo-wing.png` (the logo, 256 px), `login-background.webp`.

Links to pages of the public site (not built yet) are written `href="{base}/product"` with
`import { base } from '$app/paths'` — the form the navigation lint accepts for paths that are not
typed routes. Links to our own routes keep `resolve(...)`. No `eslint-disable`.
Before each commit: `npm run check`, `npm run lint`, `npx prettier --write <files>`.

## Step 1 — header, hero, footer

Files (new): `src/lib/widgets/auth-shell/AuthHeader.svelte`, `AuthHero.svelte`, `AuthFooter.svelte`,
`index.ts` (exports the three).

- `AuthHeader`: `relative flex items-center justify-between gap-4 px-4 py-4 md:px-10`. Left: a link
  to `resolve('/(app)')` with the logo `<img src={logo} alt="" class="size-9">` and the text `EIOL`
  (brand name, literal, `font-bold tracking-wide`); the link's accessible name is "EIOL".
  Centre, `hidden md:flex gap-8 text-sm`: links `{base}/product`, `{base}/resources`,
  `{base}/pricing`, `{base}/about` with `m.auth_nav_product()` / `_resources` / `_pricing` /
  `_about`, `text-muted hover:text-foreground`. Right: link `{base}/contact` `m.auth_nav_contact()`
  (hidden below `md`), `<LocaleSelect class="w-32" />`, and `Button` (variant `outline`, size `sm`,
  `href={resolve('/(auth)/login')}`) `m.auth_login_submit()`.
- `AuthHero`: `hidden md:block`: logo `size-16`, `h2` `EIOL` (`text-5xl font-bold`), `p`
  `m.auth_hero_tagline()` (`text-muted`), then a `ul` (`mt-8 space-y-1 text-lg`) of the three
  lines `m.auth_hero_line_1()`, `_2`, `_3`.
- `AuthFooter`: `relative flex flex-wrap items-center justify-between gap-4 border-t border-border
px-4 py-4 text-sm text-muted md:px-10`. Left: `m.auth_footer_copyright({ year: new Date().getFullYear() })`.
  Right: a `nav` of links `{base}/privacy`, `{base}/terms`, `{base}/cookies`, `{base}/security`,
  `{base}/status` with `m.auth_footer_privacy()` / `_terms` / `_cookies` / `_security` / `_status`,
  `hover:text-foreground`. (Social icons are left out: their URLs are not decided.)
  Commit: `feat(auth): header, brand block and footer of the sign-in shell`

## Step 2 — the shell

File: `src/routes/(auth)/+layout.svelte`. Keep the boot logic and the `app_starting` text.

- Root: `<div class="dark relative flex min-h-dvh flex-col bg-background text-foreground">` — the
  `dark` class scopes the dark tokens to this subtree, whatever the user's mode; no colour is
  written here.
- The backdrop layer as it is now. Then `<AuthHeader />`.
- `<main class="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 p-4 md:grid-cols-2 md:px-10">`:
  `<AuthHero />` in the first column; the second column
  `<div class="flex justify-center md:justify-end">` holds `{@render children()}` (or the booting text).
- Then `<AuthFooter />`. Remove the old logo import and the inline header.
  Commit: `feat(auth): the sign-in shell in the old app's layout`

## Step 3 — Google first

File: `src/lib/widgets/auth-card/SocialButtons.svelte`. Keep loading, error and the divider.

- Google, when the CMS turned it on, is its own centred button: `mx-auto` `Button` (outline) with
  `BrandIcon` and the text `m.auth_login_google()` (icon only with `aria-label={m.auth_login_google()}`
  when `buttonStyle` is `icon_only`).
- Every other provider stays in the wrapping row below it, as today (icon + brand name).
- `PROVIDER_NAMES` no longer needs `google`; keep the rest.
  Commit: `feat(auth): Google sign-in as the main social button`

## Step 4 — the links under the card

Files: `src/routes/(auth)/login/+page.svelte`, `src/routes/(auth)/signup/+page.svelte`.

- Login: below `<SocialButtons {next} />`, `<p class="mt-6 text-center text-sm">` with a link
  `m.auth_login_no_account()` to the sign-up tab (same `next` handling `AuthTabs` uses), `text-link`.
- Sign-up: the same with `m.auth_signup_has_account()` to the sign-in tab.
  Change nothing else in those pages.
  Commit: `feat(auth): link to the other tab under the card`

At the end write `docs/plans/auth-screens/login-v3.STATUS.md` (commits, check/lint results,
anything skipped and why).

## Correction (Claude) — public-site links

This SvelteKit has no `base` export in `$app/paths`: do NOT use `{base}`. The paths of the public
site are in `src/lib/core/site/publicSite.ts` (`PUBLIC_SITE_PATHS`): write
`href={PUBLIC_SITE_PATHS.product}` and so on, with `import { PUBLIC_SITE_PATHS } from '#lib/core/site/publicSite.ts'`.
Keys: product, resources, pricing, about, contact, privacy, terms, cookies, security, status.
The step-1 files already exist uncommitted: edit them, then continue from step 1's commit.

## Correction 2 (Claude) — lint

The public-site links carry `rel="external"` (they leave the SPA for another site; the lint rule
`svelte/no-navigation-without-resolve` accepts that and nothing else for untyped paths). The file lives in a
core module folder, `src/lib/core/site/publicSite.ts`, so the boundaries rule knows it. Step 1 is already
committed: start at step 2. Do not touch eslint files.
