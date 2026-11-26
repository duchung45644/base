# Eios Web

The Eios single-page app, rebuilt in Svelte 5 + SvelteKit (SPA mode). A separate repo from
`Eios`: it talks to the backend only through the API contract below and knows nothing of how
the backend is built.

```bash
npm install
git config core.hooksPath .githooks   # once per clone: pre-push runs the same gate as CI
npm run dev                           # dev server with HMR and the fake backend (src/mocks)
```

| Script                            | What it does                                                       |
| --------------------------------- | ------------------------------------------------------------------ |
| `npm run check`                   | svelte-check (types)                                               |
| `npm run lint`                    | ESLint: architecture boundaries, banned APIs, colours, size limits |
| `npm run lint:rules`              | Proves each lint rule still catches its violation (probe files)    |
| `npm run format` / `format:check` | Prettier (with Svelte and Tailwind class sorting)                  |
| `npm test`                        | Vitest unit tests                                                  |
| `npm run test:e2e`                | Playwright against the dev server and the fake backend             |
| `npm run gen:api`                 | Regenerate `src/lib/api/generated` from `openapi/`                 |
| `npm run check:generated`         | Fails when generated code does not match `openapi/`                |
| `npm run check:budget`            | First-load JS budget, and no dev-only mock code in `build/`        |
| `npm run verify`                  | All of the above except e2e — the CI gate                          |

## Rules are code

Lint rules, Prettier config, `tokens.css`, the `scripts/check-*` files, CI and hooks change
only in commits whose subject starts with `standards:` (checked in CI). `eslint-disable`
comments are refused (`noInlineConfig`): a rule is followed, or changed in the open.

## Styling

Tailwind v4 with the default palette switched off. The only colours are the semantic tokens in
`src/lib/ui/tokens.css` (`bg-surface`, `text-fg`, `text-fg-muted`, `border-border`, `bg-accent`,
`text-danger`…), each with a dark-mode value. A class like `bg-red-500` produces nothing, and a
raw value (`#fff`, `rgb(…)`, `bg-[#fff]`) is a lint error. No `<style>` blocks.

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
