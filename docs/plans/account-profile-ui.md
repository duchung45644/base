# Plan: account profile screen (UI only)

Goal: `/account` shows the profile screen: photo, personal information, language. UI only — local
`$state`, no API, no save (the Save button is a visual no-op for now; do not add a fake API).

Rules: follow CLAUDE.md; run `npm run check` before each commit; commit with the step's exact
message (no AI attribution); never push; at the end write `docs/plans/account-profile-ui.STATUS.md`
(commits, commands + results, what was skipped). Messages already exist in `messages/account/`
(vi + en) — use them with `m.<key>()` from `#lib/core/i18n/locale.ts`; add none.
Colours only from tokens (`bg-default`, `text-muted`, `border-border`…), no `<style>`, runes only.

Reuse (do not recreate): `FormField` from `@eiol/ui/form-field` (its child snippet receives
`control` props: `{#snippet children(control)}<Input {...control} />{/snippet}`), `Input` from
`@eiol/ui/input`, `Button` from `@eiol/ui/button`, `PersonAvatar` + `Person` from
`#lib/entities/person/index.ts`, `LocaleSelect` from `#lib/widgets/locale-select/index.ts`.
Read for reference: `src/lib/entities/person/ui/PersonPicker.svelte` (FormField usage),
`src/lib/widgets/locale-select/LocaleSelect.svelte`, `src/routes/(app)/[workspace]/tasks/+layout.svelte`.

## Step 1 — the form (commit: `feat(account): profile form UI`)

Files: create `src/lib/features/account/components/ProfileForm.svelte`,
`src/lib/features/account/index.ts` (exports `ProfileForm`).
Layout (single column, `max-w-2xl`, sections separated by `border-b border-border pb-6`):

1. Header row: `PersonAvatar` with `class="size-20"`, name (`displayName`, text-lg font-semibold),
   email below (text-sm text-muted), then two `Button variant="outline" size="sm"`: change photo,
   remove photo (disabled when there is no `avatarUrl`), hint text under (text-xs text-muted).
2. Section `account_profile_personal` (h2): grid `sm:grid-cols-2` with FormField+Input for family
   name and given name; full-width display name (description = hint); email (`disabled`, description
   = hint, `type="email"`).
3. Section `account_profile_preferences`: FormField `account_profile_language` containing `LocaleSelect`
   (class `w-48`). Use `group` prop on FormField if the select cannot take `control.id`.
4. Footer: right-aligned `Cancel` (variant outline) and `Save changes` (default). Both `type="button"`.
   State: `let person = $state<Person>({ id: 'me', displayName: 'Demo User', givenName: 'Demo',
familyName: 'User', email: 'demo@eiol.dev' })` — a placeholder like SidebarAccountMenu's. The
   inputs `bind:value` to local `$state` strings; displayName in the header uses `$derived`.
   Required fields (family, given, display): show `account_profile_required` as `error` when the input is
   empty and was touched (`touched` `$state` set on blur).
   Verify: `npm run check`.

## Step 2 — the route and nav (commit: `feat(account): /account page and sub-navigation`)

Files: create `src/routes/(app)/account/+layout.svelte`, `src/routes/(app)/account/+page.svelte`.
Layout: `<main class="mx-auto grid max-w-4xl gap-6 p-6 md:grid-cols-[12rem_1fr]">`; left
`<nav aria-label={m.account_nav_label()}>` with a list of links: profile (`/account`, active),
security, notifications, connections — the three others are rendered as `<span aria-disabled="true"
class="… text-muted">` (their pages do not exist yet; no `href`). Active link: `aria-current="page"`,
`bg-default font-medium`. On small screens the nav becomes a horizontal row (`flex md:flex-col`,
`overflow-x-auto`). Use `resolve` from `$app/paths` for hrefs, e.g. `resolve('/(app)/account')`.
Page: `<h1 class="sr-only">` not needed; render `<ProfileForm />` from `#lib/features/account/index.ts`.
Verify: `npm run check`.

## Step 3 — link from the sidebar (commit: `feat(shell): account menu opens the profile screen`)

Files: edit `src/lib/widgets/app-sidebar/SidebarAccountMenu.svelte` (lines ~92-94): replace the
disabled `DropdownMenu.Item … {m.shell_profile()}` by an item that navigates:
`<DropdownMenu.Item onSelect={() => goto(resolve('/(app)/account'))}>{m.shell_profile()}</DropdownMenu.Item>`
(`goto` and `resolve` are already imported). Remove `disabled` and `title`.
Verify: `npm run check`.

Done when: `npm run check` exits 0 after every step, three commits, STATUS.md written.
