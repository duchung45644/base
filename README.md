# Eios Web

The Eios single-page app, rebuilt in Svelte 5 + SvelteKit (SPA mode). A separate repo from
`Eios`: it talks to the backend only through the API contract below and knows nothing of how
the backend is built.

```bash
npm install
git config core.hooksPath .githooks   # once per clone: pre-push runs the same gate as CI
npm run dev                           # dev server with HMR and the fake backend (src/mocks)
```

| Script                            | What it does                                                         |
| --------------------------------- | -------------------------------------------------------------------- |
| `npm run check`                   | svelte-check (types)                                                 |
| `npm run lint`                    | ESLint: architecture boundaries, banned APIs, colours, size limits   |
| `npm run lint:rules`              | Proves each lint rule still catches its violation (probe files)      |
| `npm run format` / `format:check` | Prettier (with Svelte and Tailwind class sorting)                    |
| `npm test`                        | Vitest unit tests                                                    |
| `npm run test:e2e`                | Playwright against the dev server and the fake backend               |
| `npm run gen:api`                 | Regenerate `src/lib/api/generated` from `openapi/`                   |
| `npm run check:generated`         | Fails when generated code does not match `openapi/`                  |
| `npm run check:budget`            | First-load JS budget, and no dev-only mock code in `build/`          |
| `npm run i18n`                    | Compile `messages/` into `src/lib/core/i18n/paraglide` (git-ignored) |
| `npm run check:messages`          | Every locale file has exactly the keys of `vi`                       |
| `npm run verify`                  | All of the above except e2e — the CI gate                            |

## Rules are code

Lint rules, Prettier config, `tokens.css`, the `scripts/check-*` files, CI and hooks change
only in commits whose subject starts with `standards:` (checked in CI). `eslint-disable`
comments are refused (`noInlineConfig`): a rule is followed, or changed in the open.

## Styling

Tailwind v4 with the default palette switched off. The only colours are the semantic tokens in
`src/lib/ui/tokens.css`, named as shadcn names them (`bg-background`, `text-foreground`,
`text-muted-foreground`, `bg-primary`, `text-destructive`, `border-border`…), each with a
dark-mode value. A class like `bg-red-500` produces nothing, and a raw value (`#fff`, `rgb(…)`,
`bg-[#fff]`) is a lint error. No `<style>` blocks. Dark mode: `.dark` on `<html>`, set by
`mode-watcher` from the system preference.

## UI components

`src/lib/ui/<name>/` holds shadcn-svelte components (style "vega", Lucide icons), built on
bits-ui. Look there first; add a missing one with
`npx shadcn-svelte@1.8.2 add <name> -y --no-deps-install`, then pin any dependency it adds to an
exact version. They are our code once added — edit them freely, but they never call the API or
know about features.

## Text and languages

Every word the user reads is a message in `messages/vi.json` (base) and `messages/en.json`,
compiled by Paraglide. Keys are English and say where the text lives: `task_list_hide_done`,
`error_task_not_found`. Components read `m` from `#lib/core/i18n/locale.ts` — the only part of
`core/` a component may import. The old app's keys (`UI_TEXT_1128`) are not copied: when a
module moves here, its texts get named keys and the wording is copied over.

Backend errors arrive as a machine code; `core/errors` maps each code of the spec's error enum to
a message, typed so a new code without a message fails `tsc`. The chosen language is stored
under the same key as the old app (`eios_locale`), so it follows the user across both apps.

## Error reporting (Sentry)

Off unless `VITE_SENTRY_DSN` is set at build time (`VITE_APP_ENV` = staging | production tags
the events). Sent: uncaught errors, SvelteKit's `unknown` errors, failed queries and mutations.
Not sent: an `ApiError` below 500 — the backend answering as designed. Collected: nothing by
default (no cookies, headers, bodies or query strings — the realtime URL carries a token); the
user is identified by id and workspace id only. The e2e suite points the DSN at the fake backend
and checks all of this. Source-map upload is not set up yet (needs a Sentry auth token in CI).

## Running next to the old app

Both apps share one domain and one URL space. nginx answers an HTML request with the new app
only when the browser opted in (cookie `eios_ui=next`) **and** the path is listed in
`deploy/next-prefixes.txt`; API requests are never affected.

- Opt in: open `/__ui/next`. Back: `/__ui/classic`, or the button in the header.
- Move a module: add its prefix to `deploy/next-prefixes.txt`, run `npm run gen:routes`, deploy
  this app, install `deploy/nginx/eios-next-prefixes.map`, reload nginx.
- Roll everyone back: empty the list, regenerate, reload nginx — no app deploy needed.
- The Eios server block is patched by `deploy/nginx/apply-to-eios-conf.sh` (HTML branches only)
  and includes `eios-next-server.conf`; `eios-next-http.conf` goes in the http context.
- `npm run test:nginx` runs a real nginx on the real Eios conf (`EIOS_CONF`, default
  `../Eios/infra/nginx/eios.conf.production`; `NGINX_BIN` if nginx is not on PATH) and checks 17
  cases: who answers which path, cookies, caching.
- `npm run test:two-apps` serves the old app's dist and this build behind a real nginx with the
  staging conf patched (`deploy/local/two-apps.sh`; without `--check` it keeps serving on
  http://127.0.0.1:18090 to click through) and runs `tests/two-apps` in a browser: who answers,
  no missing bundle, caching, opting back out. Backends are a 401 stub.
- Inside the app, a link to a path that is not listed is a full page load, so nginx can hand it
  to the old app (`core/routing/crossApp.ts`).

## Principle

The frontend does the frontend's job. When the backend is missing a field, a type or an error
code, that is fixed in the backend — never worked around here. Only `src/lib/api/` knows the
shape of the backend.

## Layers

```
src/
  routes/            thin: composes widgets, features and entities; no logic
    (public)/        no login
    (guest)/         guest links: meeting guest, chat join, invite, email verify
    (auth)/          login, register, oauth callback
    (app)/           behind login; old URLs are kept exactly
  lib/
    api/
      transport/     http.ts (the only fetch), realtime.ts, sse.ts; configured by core at boot
      generated/     orval output from openapi/ — committed, never edited by hand
    core/            app infrastructure, no business knowledge:
                     auth, session, query (scopedKey), events (domain bus), errors, monitoring, i18n
    ui/              design system; no API, no business knowledge; vendor/ wraps imperative libs
    shared/          pure functions, no I/O
    entities/<name>/ shared entities (person, member, workspace, project): api, model, components
    features/<name>/ api (keys, queries, mutations, events), state, model, components, index.ts
    widgets/<name>/  blocks composed from several features
```

## Import rules

```
routes    -> widgets, features/*/index.ts, entities/*/index.ts, core, ui, shared
widgets   -> features/*/index.ts, entities/*/index.ts, core, ui, shared
features  -> entities/*/index.ts, core, ui, shared       (never another feature)
entities  -> core, ui, shared                            (never features or another entity)
core      -> api/transport, shared
ui        -> shared
shared    -> nothing
api       -> shared                                      (never core)

inside a feature or entity:
  components -> state, model, ui
  state      -> api, model
  api        -> lib/api/*, core/query, core/events, model
```

- Only `features/*/api` and `entities/*/api` import `lib/api/generated` or create queries.
- Cross-feature cache invalidation goes through `core/events`: a feature emits a domain event,
  other features listen in their own `api/events.ts` and invalidate their own keys.
- Every query key is built with `scopedKey()`, which prefixes `[userId, workspaceId]`.

These rules are enforced by ESLint and CI (to be added in step 0), not by review.

## Backend contract

A module moves to this app only when its backend meets all of these:

1. A typed OpenAPI spec (request and response) per service.
2. Errors carry a machine code (`{ error: 'CODE' }`) listed in the spec.
3. Workspace scope lives in the access token.
4. Realtime events have a schema: `{ type, entity, id, workspaceId }`.
5. The API lives under its own prefix (`/api/...`), never colliding with app routes.
6. Refresh token in an `HttpOnly; Secure; SameSite` cookie with CSRF protection; short-lived
   access token (kept in memory here, never in localStorage).
7. Every endpoint requires authentication unless documented as public.
8. Routing between old and new backend versions is the backend's job; the client never tries
   one endpoint and falls back to another.
