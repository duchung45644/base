# EIOL Web

The EIOL single-page app, rebuilt in Svelte 5 + SvelteKit (SPA mode) as a standalone app — it
does not run beside the old React app or share its session. It talks to the new backend only
through the API contract below and knows nothing of how the backend is built.

```bash
npm install
git config core.hooksPath .githooks   # once per clone: pre-push runs the same gate as CI
npm run dev                           # dev server with HMR and the fake backend (src/mocks)
                                      # VITE_API_PROXY=<url> in .env.local sends the sign-in API to a
                                      # running identification service (see "Real sign-in backend")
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

## Real sign-in backend (dev)

The sign-in API (`/api/auth/*`, `/api/users`, `/api/me/workspaces`, `/api/workspaces`) can come from a
running `identification` service instead of `src/mocks/auth.ts`. Put its address in `.env.local` (not
committed):

```
VITE_API_PROXY=http://<host>:<port>
```

Vite then proxies `/api` there and the fake sign-in handlers switch off; chat and tasks stay fake. The
service must allow this app's origin and use it in its links: `WEB_ALLOWED_ORIGINS=http://localhost:5173`,
`WEB_BASE_URL=http://localhost:5173`, `LOGIN_WEB_REDIRECT_URI=http://localhost:5173/oauth/callback`
(identification README, "Configuration"). 
**The shared dev instance** (office LAN, on the staging machine; set up 2026-12-02): `http://192.168.1.125:18990`.
It is the `identification` service built from its `dev` branch (`identification:web-dev` on that machine) with
a Postgres of its own, mail into the preview stack's Mailpit, and its own Keycloak client
(`identification-admin-web-dev`) and signing key in `D:\Backend version 1\idn-web-dev\idn-web.env`: nothing is
shared with the preview stack's service except the Keycloak realm `eiol`. It allows the origins
`http://localhost:5173` and `:5199`, so run `npm run dev` on 5173; another port gets `ORIGIN_NOT_ALLOWED` until
the service's `WEB_ALLOWED_ORIGINS` lists it. Its cookie is not `Secure` (plain http), and phone OTPs are written
to its log (`docker logs idn-web`). Providers are empty until the CMS is configured. Rebuild it after the
backend changes: build the image from `identification`'s `dev`, then recreate `idn-web` with that env file.

A workspace made on the real service does not exist in the fake
chat and task backend, so those screens answer "workspace not found" until they are real too.

## Rules are code

Lint rules, Prettier config, `tokens.css`, the `scripts/check-*` files, CI and hooks change
only in commits whose subject starts with `standards:` or `standards(<scope>):` (checked by
pre-push and CI). `eslint-disable`
comments are refused (`noInlineConfig`): a rule is followed, or changed in the open.

## Styling

Tailwind v4 with the default palette switched off. The only colours are the semantic tokens in
`packages/ui/src/tokens.css`, named as HeroUI names them (`bg-background`, `text-foreground`,
`text-muted`, `bg-accent`, `text-link`, `text-danger`, `bg-surface`, `border-border`…), each
with a dark-mode value. Every colour, radius, shadow and duration is a token, so a theme
(`packages/ui/src/themes/*.css`, applied with `data-ui-theme`) replaces the look without touching
a component. The current HeroUI look is a starting theme, not the product's final design
(owner, 30/11/2026); a designer's theme will replace it, and the HeroUI look stays selectable. A class like `bg-red-500` produces nothing, and a raw value (`#fff`, `rgb(…)`,
`bg-[#fff]`) is a lint error. No `<style>` blocks. Dark mode: `.dark` on `<html>`, set by
`mode-watcher` from the system preference.

## UI components

The design system is a library in this repo, `packages/ui` (`@eiol/ui`) — see its README. It
holds shadcn-svelte components built on bits-ui (Lucide icons), drawn with HeroUI's component
CSS (`@heroui/styles`) on our tokens, plus confirm(), FormDialog and DataTable. Look there first; add a missing shadcn part
with `npm run ui:add -- <name>`. The library never imports the app (lint-enforced).

## Text and languages

Every word the user reads is a message in `messages/<area>/vi.json` (base) and
`messages/<area>/en.json`, one folder per key prefix (`task_` → `messages/task/`; `common_`,
`app_`, `shell_` → `messages/common/`). A new area is a new folder listed in
`project.inlang/settings.json`; `npm run check:messages` enforces all of it.
compiled by Paraglide. Keys are English and say where the text lives: `task_list_hide_done`,
`error_task_not_found`. Components read `m` from `#lib/core/i18n/locale.ts` — the only part of
`core/` a component may import. The old app's keys (`UI_TEXT_1128`) are not copied: when a
module moves here, its texts get named keys and the wording is copied over.

Backend errors arrive as a machine code; `core/errors` maps each code of the spec's error enum to
a message, typed so a new code without a message fails `tsc`.

## Error reporting (Sentry)

Off unless `VITE_SENTRY_DSN` is set at build time (`VITE_APP_ENV` = staging | production tags
the events). Sent: uncaught errors, SvelteKit's `unknown` errors, failed queries and mutations.
Not sent: an `ApiError` below 500 — the backend answering as designed. Collected: nothing by
default (no cookies, headers, bodies or query strings — the realtime URL carries a token); the
user is identified by id and workspace id only. The e2e suite points the DSN at the fake backend
and checks all of this. The SDK is not in the first load: `initMonitoring()` imports it when the
browser is first idle after start-up. Until then `reportError()` calls and uncaught errors /
rejections wait in a queue (the first 20 kept) and are sent through the same `beforeSend` once it
arrives. Source-map upload is not set up yet (needs a Sentry auth token in CI).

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
    (app)/[workspace]/ behind login; the workspace is in the URL (ADR 0017, ADR 0019)
  lib/
    api/
      transport/     http.ts (the only fetch), realtime.ts, sse.ts; configured by core at boot
      generated/     orval output from openapi/ — committed, never edited by hand
    core/            app infrastructure, no business knowledge:
                     auth, session, query (scopedKey), events (domain bus), errors, monitoring, i18n
    (design system: packages/ui, imported as @eiol/ui; no API, no business knowledge)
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
- Every query key is built with `scopedKey()`, which prefixes `[userId, workspace]` (the
  workspace from the URL).

These rules are enforced by ESLint, pre-push and CI (`.github/workflows/ci.yml`), not by review.

## Backend contract

A module moves to this app only when its backend meets all of these:

1. A typed OpenAPI spec (request and response) per service.
2. Errors carry a machine code (`{ error: 'CODE' }`) listed in the spec.
3. Workspace-scoped endpoints live under `/api/workspaces/:workspace/...`; the access token
   carries identity only, and the server checks membership per request (ADR 0019).
4. Realtime events have a schema: `{ type, entity, id, workspaceId }`.
5. The API lives under its own prefix (`/api/...`), never colliding with app routes.
6. Refresh token in an `HttpOnly; Secure; SameSite` cookie with CSRF protection; short-lived
   access token (kept in memory here, never in localStorage).
7. Every endpoint requires authentication unless documented as public.
8. Routing between old and new backend versions is the backend's job; the client never tries
   one endpoint and falls back to another.
9. State-changing requests check `Origin` against the app's origin (or carry a CSRF token);
   every permission is decided by the server, and the SPA hiding a button is not a guard (ADR 0022).
10. Error responses carry the code and an English message only: no stack trace, no SQL, no
    other user's data.

What the app already calls, endpoint by endpoint: `docs/backend-api-needs.md`.
