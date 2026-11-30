**Rules (binding):** follow CLAUDE.md. Code and comments in English. Svelte 5 runes
(`$state`, `$props`, `$derived`), TypeScript. Every word a user reads comes from
`m.auth_*()` (`import { m } from '#lib/core/i18n/locale.ts'`); the keys already exist in
`messages/auth/vi.json` — read it, do NOT add or rename keys, do not edit messages/. No colour,
radius, shadow or duration written literally: only token classes (`text-muted`, `text-danger`,
`bg-surface`, `gap-4`…), the look is a temporary theme. Use the UI library, never raw styled
inputs: `@eiol/ui/card` (Card.Root/Header/Title/Description/Content/Footer),
`@eiol/ui/form-field` (FormField — read `packages/ui/src/form-field/FormField.svelte` for its
props and the control snippet), `@eiol/ui/input` (Input), `@eiol/ui/input-group`
(PasswordInput), `@eiol/ui/button` (Button), `@eiol/ui/alert` (Alert.Root/Title/Description,
for a form-level error, `role="alert"`), `@eiol/ui/spinner`. Card width `w-full max-w-sm`.
Links between screens with `resolve()` from `$app/paths` (`href={resolve('/(auth)/login')}`);
navigation with `goto(resolve(...))` — the lint rejects goto/href without resolve.
API calls only through `#lib/core/auth/authApi.ts`; errors are `ApiError`
(`#lib/api/transport/http.ts`) with `.code` and `.retryAfterSeconds`; any code not handled →
`formatErrorMessage(error)` from `#lib/core/errors/errorMessage.ts`.
A form: `<form onsubmit>` with `event.preventDefault()`, `novalidate` off (use native
`required`, `type="email"`, `minlength={8}`, `autocomplete` = `email` / `current-password` /
`new-password` / `name`), the submit button disabled and showing the spinner while pending,
fields keep their values after an error, focus moves to the error alert after a failed submit.
Files at most 400 lines (.svelte) / 300 (.ts). Change ONLY the files listed. After each step:
`npx prettier --write <its files>`, then commit with its exact message (no attribution line).
Never push. At the end write `docs/plans/auth-screens/<task>.STATUS.md` (commits, anything
skipped and why).
