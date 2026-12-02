# 0024. Sign-in is served by the `identification` service; the web app and the mobile app share one contract

- Status: Accepted
- Date: 2026-12-02

## Context

The sign-in screens (`src/routes/(auth)`, `src/lib/core/auth/authApi.ts`) were built against the contract in
`docs/backend-api-needs.md`, with a fake backend. The real backend is the Rust service
`EIOL-Co-TLD/identification` (clone: `Work_space/identification`), which fronts Keycloak. Its first API
differed from this contract: refresh token in the body, `snake_case`, login by email only, no `/api` prefix,
no email verification or password reset by token. Mobile will use the same backend right after the web app.

## Decision

The owner decided (2026-12-02) to change the backend, not to put a layer in the web app (ADR 0013: fix at
the source). The backend work is planned and tracked in
`identification/docs/decisions/2026-12-02-web-and-mobile-contract.md`. What it means for this app:

- **One API for web and mobile**, told apart by the `X-Client-Type` header. The web app sends nothing or
  `web`: it gets the refresh token only as an `HttpOnly` cookie (ADR 0004) and `POST /api/auth/refresh`
  takes no body. Mobile sends `mobile` and keeps the refresh token itself.
- **`camelCase`** in all requests and responses, **`/api` prefix** on every path, errors `{error, message, field}`.
- Sign-in by `identifier` (email, username or phone); sign-up takes `username` and `phone`.
- Email verification and password reset by token are implemented by the backend (step 8 of its plan).

The app connects its auth screens only after the matching backend step is done: write `openapi/auth.json`
from the backend's finished `openapi.yaml`, run `npm run gen:api`, replace `authApi.ts` and the auth part of
`src/mocks/auth.ts`.

## Connected (2026-12-02)

The backend steps are done (identification `dev`). `openapi/auth.json` is the app's view of that contract;
`npm run gen:api` makes `src/lib/api/generated/auth/`, and `authApi.ts` and the refresh in `auth.ts` call it.
What changed on the way, so the next reader does not rediscover it:

- **Error codes are SCREAMING_SNAKE** (the backend moved; it had lower case). Conditions that belong to a
  field arrive as a generic code plus `field`: `VALIDATION_FAILED` + `password`, `CONFLICT` + `username` /
  `phone` / `slug`. `ApiError` carries `field`; screens read both. There is no `WEAK_PASSWORD`,
  `USERNAME_TAKEN` or `SLUG_TAKEN` any more.
- **Confirming an email address does not sign the person in** (204): the page ends on a Sign in button.
- **"Send a link" calls answer 202 with no body**; the transport accepts a success without a body.
- **The app calls `PUT /api/me/workspaces/last-used`** each time a workspace is opened (layout `(app)`).
- **Phone numbers are E.164** (`+84912345678`) and usernames are slugs (`alex-smith`): the placeholders and
  field errors say so. Local numbers (`09...`) are refused by the backend.
- `POST /api/workspaces` takes `{ name, slug }` (`type` optional); the backend reserves the same addresses as
  `slug.ts` (keep the two lists equal).
- Not covered by the spec: `GET /api/auth/oauth/...` redirect URIs are chosen by the server from its own
  configuration, so the app sends none.

## Consequences

- No client-side adapter for casing, paths or token placement. If the backend lacks something, ask for it.
- `docs/backend-api-needs.md` (section "Sign-in") stays the app's statement of what it needs; the backend
  plan says which parts are done.
- A mobile app can reuse this contract unchanged apart from the header.
