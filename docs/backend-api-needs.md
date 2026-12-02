# What the app needs from the backend

For the backend team. The rules every endpoint follows are in `README.md` → "Backend contract"
(items 1–10). This page lists the endpoints the app already calls through its fake backend
(`openapi/spike.json`, served by MSW), so building them is enough to switch the fake off.
The spec file is the source of truth; this page explains why each field is there.

**Paths:** as ADR 0019 decided (`/api/workspaces/{workspace}/...`); the spike spec and the app
already call them. The token carries identity only; `/api/auth/switch-workspace` is gone.

## Members: `GET /api/workspaces/{workspace}/members`

Feeds the person picker (assign, mention, filter by person).

| Query   | Type                     | Notes                                                                  |
| ------- | ------------------------ | ---------------------------------------------------------------------- |
| `q`     | string, optional         | Matches name or email, case- and accent-insensitive ("an" finds "Ân"). |
| `limit` | integer 1–50, default 20 | The picker shows the first page only; typing narrows it.               |

Response: `Member[]`, ordered by best match, then by `displayName`.

| Field         | Required | Why                                                            |
| ------------- | -------- | -------------------------------------------------------------- |
| `id`          | yes      |                                                                |
| `displayName` | yes      | The name as the server wants it shown (order, spacing).        |
| `givenName`   | no       | Given name with any middle name: "Văn An", "John".             |
| `familyName`  | no       | "Nguyễn", "Smith".                                             |
| `email`       | no       | Second line in the picker; also searchable.                    |
| `avatarUrl`   | no       | Any https host; the page's CSP allows https images (ADR 0022). |

**Why the name comes in parts:** initials. A Vietnamese name shows the last two words ("Nguyễn
Văn An" → "VA"), a Western one shows given + family ("John Smith" → "JS"). Only the parts tell
these apart. Guessing from `displayName` is what made the old app show different initials for
the same person on different screens. When the parts are missing, the app falls back to the last
two words of `displayName`.

`q` is a plain substring, never a pattern: escape `%`, `_` and `\` before it reaches `LIKE`/
`ILIKE`. A bound parameter stops SQL injection but not wildcards — `q=%` would list everyone.

Only members of `{workspace}` are returned. If the caller is not a member, the response is 404
(item 3).

## Tasks and calendar (spike)

| Endpoint                                           | Body / response                                |
| -------------------------------------------------- | ---------------------------------------------- |
| `GET /api/workspaces/{workspace}/tasks`            | `Task[]`                                       |
| `PATCH /api/workspaces/{workspace}/tasks/{taskId}` | `UpdateTaskRequest` → `Task`; `TASK_NOT_FOUND` |
| `GET /api/workspaces/{workspace}/calendar/events`  | `CalendarEvent[]`                              |

These are the spike's shapes, kept small on purpose. The real Task module will add its own spec,
including the `can` object (`docs/permission-matrix.md`).

## Sign-in: identifier, providers, one OAuth callback

**Who builds it:** the `identification` service (ADR 0024); its plan and status are in
`identification/docs/decisions/2026-12-02-web-and-mobile-contract.md`. Everything below is under `/api`,
in `camelCase`. The web app sends no `X-Client-Type` header (or `web`): the refresh token travels only in the
`HttpOnly` cookie. Mobile sends `X-Client-Type: mobile` and gets the refresh token in the body.

- `POST /api/auth/sessions { identifier, password }` — `identifier` is an email, a username or a
  phone number (as the old app accepts); the server resolves which. Same `INVALID_CREDENTIALS`
  for every miss, so it does not tell which identifiers exist.
- `GET /api/auth/providers` (public) → `{ providers: ("google"|"microsoft"|"facebook"|"linkedin"|"apple")[], buttonStyle: "labelled"|"icon_only" }`
  — what the CMS turned on, in display order. Client ids stay on the server.
- `GET /api/auth/oauth/{provider}/authorize?next=` → `{ url }`; the server keeps `state`, the
  PKCE verifier, the provider and `next` in an httpOnly cookie.
- `POST /api/auth/oauth/callback { code, state }` → `{ accessToken, next }`; one callback for all
  providers (the provider is known from `state`). Replaces the Google-only paths in user-flows.
- `GET /api/me/workspaces` → `{ items: { slug, name }[], lastUsed }` — the server keeps the
  last used workspace (the app keeps nothing in browser storage).

## Errors

`{ error: CODE, message, field? }`; `field` names the form field a `VALIDATION_FAILED` or `CONFLICT` is about. `error` is a code listed in the spec and is what the app translates.
`message` is English, for logs only (item 2).

## Security every endpoint needs

Learned from a public white-box audit of a similar app (phimheo-secure, 2026-11); each line is a
bug that app shipped before its fix.

- **Caching:** every response with user data carries `Cache-Control: private, no-store`, so a
  shared proxy or the browser's back button never shows one user's data to another.
- **Search:** every free-text filter escapes `LIKE` wildcards, as for `q` above.
- **Refresh tokens:** stored as an HMAC (or SHA-256) of the token, never the token itself, so a
  database leak is not a session leak. Signing in again revokes the cookie's old token;
  changing the password or removing a member revokes all of that user's tokens.
- **Passwords:** Argon2id at OWASP's minimum (m = 19 MiB, t = 2, p = 1). Reject passwords longer
  than 128 characters _before_ hashing (a long input is a CPU attack). An unknown email still
  runs one hash against a dummy, so the response time does not tell which emails exist.
- **Rate limits** (login, sign-up, invite, password reset; `RATE_LIMITED` + `Retry-After`):
  counted per IP _and_ per account, in a store shared by all instances (Redis), not in process
  memory, which resets on deploy and splits across instances.
- **Payment webhooks:** HMAC-SHA256 over `timestamp.body`, compared in constant time; refuse a
  timestamp older than 5 minutes (replay) and apply each event id once (idempotent). Only the
  webhook grants a plan; the browser's return page only reads status (`docs/user-flows.md`).
- **Files behind a permission** (attachments, recordings): served through an endpoint that checks
  the permission first, honours `Range`, and resolves the stored name against its folder
  (`realpath`) so `../` or a symlink cannot leave it. Never a public bucket URL.
- **Audit log:** security events (`auth.login_failed`, `workspace.grant.created`…) written with
  passwords, tokens and cookies redacted by the logger, not by each caller.

The app's side: `?next=` after sign-in goes through `parseNextPath()`
(`src/lib/core/auth/nextPath.ts`), which keeps only a same-origin path.
