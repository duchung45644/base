# User flows — EIOL target

Target flows on the target screens (`sitemap.md`). API resources are **proposed** REST names
for the new backend (`/api/...`, plural nouns, JSON, errors as `{ error: 'CODE', message }` per
README "Backend contract" 2). They become real when each service publishes its OpenAPI spec;
the frontend then uses the generated client (ADR 0003). The old app is not a source here, except
one-line notes where behaviour changes.

Common to every `(app)` flow:

- **Auth:** access token in memory; on 401 the client calls `POST /api/auth/refresh` once (cookie +
  CSRF header); if that fails → `/login?next=<path>`. Concurrent 401s share one refresh.
- **Workspace:** the `:workspace` path segment selects the workspace. The API paths below are
  written path-scoped (`/api/workspaces/:ws/...`), as decided in S-P11
  (owner, 27/11/2026, ADR 0019); the token carries identity only.
  Switching workspace is a client navigation with no reload (sitemap S-P6); not a member → 404
  (PM-P8, Decided).
- **Permission check points:** the server decides. The client hides or disables actions from
  the `can` object returned with each resource and `me.workspace.can` (`permission-matrix.md`
  sections 3-5, 7), never by re-computing roles itself.
- **403 vs 404** (PM-P8, _Decided (owner, 27/11/2026)_): an object the caller cannot view answers 404, rendered as "not found" whether
  missing or hidden. A 403 means the object is visible but the action is not allowed: the client
  shows the translated code and refetches the entity so its `can` is current
  (`permission-matrix.md` section 8).
- **States on every screen:** loading = skeleton (no spinner flashes under 300 ms); empty = a
  sentence + the primary action; error = message from the code + Retry.
- **Accessibility:** dialogs follow WAI-ARIA dialog pattern (focus trap, Esc, return focus);
  async results announced through one `aria-live="polite"` region; lists use `grid`/`treegrid`.

## 1. Sign in and land in a workspace

API: `POST /api/auth/sessions` (password), `GET /api/auth/oauth/google/authorize` →
`/oauth/callback` → `POST /api/auth/oauth/google/callback { code, state }`, `GET /api/me`,
`GET /api/me/workspaces`, `POST /api/auth/refresh`, `DELETE /api/auth/sessions/current` (logout).

```mermaid
flowchart TD
  A["Open an (app) URL"] --> B{"Access token in memory?"}
  B -- "no" --> R["POST /api/auth/refresh"]
  R -- "ok" --> W
  R -- "401" --> L["/login?next=path"]
  L --> P["POST /api/auth/sessions"]
  P -- "INVALID_CREDENTIALS" --> L1["Generic error, field kept, no hint which part was wrong"]
  P -- "EMAIL_NOT_VERIFIED" --> V["Show resend verification"]
  P -- "RATE_LIMITED" --> L2["Wait message with retry-after"]
  P -- "ok" --> W["GET /api/me/workspaces"]
  B -- "yes" --> W
  W --> N{"next or workspace in URL?"}
  N -- "member" --> S["Render screen"]
  N -- "not member" --> X["404 page"]
  N -- "none" --> C{"Count"}
  C -- "0" --> NEW["/new"]
  C -- "last used" --> S
  C -- "several" --> PICK["/workspaces"]
```

Rules: `next` accepted only as a same-origin relative path. Login is rate-limited per account and
IP (OWASP ASVS 2.2). _old app: token in localStorage, flat URL + full reload on switch · EIOL:
memory token + cookie refresh, workspace from the URL · why: XSS cannot steal a memory token
(ADR 0004); URL is the truth._

## 2. Sign up, verify email, forgot password

API: `POST /api/users` (sign up), `POST /api/auth/email-verifications` (resend),
`POST /api/auth/email-verifications/confirm { token }`, `POST /api/auth/password-resets { email }`,
`POST /api/auth/password-resets/confirm { token, password }`.

```mermaid
flowchart TD
  SU["/signup"] --> U["POST /api/users"]
  U -- "VALIDATION_FAILED + field" --> SU2["Field error"]
  U -- "202, whether or not the email is taken" --> M["Check your email screen (same answer)"]
  U -. "email already taken" .-> EX1["Email the owner: you already have an account"]
  M --> VE["/verify-email?token"] --> VC["POST .../email-verifications/confirm"]
  VC -- "TOKEN_EXPIRED" --> RS["Resend button"]
  VC -- "204, not signed in" --> F1["Confirmed: Sign in button, /login keeps next"]
  FP["/forgot-password"] --> PR["POST /api/auth/password-resets"] --> SAME["Same message for any email"]
  SAME --> RP["/reset-password?token"] --> PC["POST .../password-resets/confirm"]
  PC -- "TOKEN_INVALID or TOKEN_EXPIRED" --> FP
  PC -- "ok" --> LO["All sessions revoked, go to /login"]
```

Confirming an address answers 204 and does not sign anyone in: the server does not know their password, so
the page ends on a Sign in button (a later sign-in is the proof of the password).

Sign-up never says an email is taken: the response and screen are the same "check your email",
and the existing owner gets an email "you already have an account" (OWASP Authentication cheat
sheet, no account enumeration — same rule as `/forgot-password`). Sign-up is rate-limited per IP
and per email.

## 3. Create a workspace and invite members

API: `POST /api/workspaces { name, slug }`, `GET /api/workspaces/slug-availability?slug=`,
`POST /api/workspaces/:ws/invitations { emails[], role }`, `GET /api/workspaces/:ws/invitations`,
`DELETE /api/workspaces/:ws/invitations/:id`, `GET /api/invitations/:token` (public preview),
`POST /api/invitations/:token/accept`.

Permission: inviting members = `me.workspace.can.manage_members` (owner, admin); inviting guests =
`can.invite_guest` (members too, Proposed PM-P6 in `permission-matrix.md`).

```mermaid
flowchart TD
  NEW["/new"] --> CW["POST /api/workspaces"]
  CW -- "CONFLICT or VALIDATION_FAILED, field slug" --> NEW
  CW -- "ok" --> INV["/:workspace/settings/invitations"]
  INV --> CI["POST .../invitations"]
  CI -- "403" --> NOPE["Action hidden for non-admins; 403 shows not allowed"]
  CI -- "partial" --> PART["Per-email result: sent, already member, invalid"]
  CI -- "ok" --> MAIL["Email with /invite/token"]
  MAIL --> G["/invite/:token"] --> PV["GET /api/invitations/:token"]
  PV -- "INVITATION_EXPIRED or REVOKED" --> EX["Invalid link page, no login redirect"]
  PV -- "ok" --> SI{"Signed in?"}
  SI -- "no" --> AU["/login or /signup with email prefilled, next=/invite/token"]
  AU --> SI
  SI -- "yes" --> EM{"Email matches invite?"}
  EM -- "no" --> WR["Say which email was invited; offer switch account"]
  EM -- "yes" --> AC["POST .../accept"] --> WS["/:workspace"]
```

_old app: `/accept-invite?token=` · EIOL: `/invite/:token`, email must match · why: an invite link
forwarded to someone else must not grant access (Slack/Notion behaviour)._

## 4. Create a task

API: `POST /api/workspaces/:ws/tasks` (body: `title, description, projectKey, assigneeIds, reviewerId,
dueAt, parentKey, source { type, id }`); `Idempotency-Key` header so a double submit makes one task
(Stripe convention). Response: the task with `key` (`ENG-124`).

Entry points: `c` shortcut / "New task" (dialog), `/:workspace/tasks/new`, chat message menu,
mail thread menu, inline "add row" in a list.

Permission: the project picker lists only projects with `project.can.create_task`; the assignee
and reviewer fields are shown only when the chosen project allows them (`can.assign`,
`can.set_reviewer` from the project's `can`, computed for a new task by the server).

```mermaid
flowchart TD
  E["Entry: dialog, page, chat, mail, inline row"] --> PJ{"Project with can.create_task?"}
  PJ -- "none" --> NP["No entry point shown"]
  PJ -- "yes" --> F["Form: title required, rest optional; assignee only if can.assign"]
  F --> V{"Client validation"}
  V -- "fail" --> F
  V -- "ok" --> P["POST /api/workspaces/:ws/tasks"]
  P -- "VALIDATION_FAILED" --> FE["Field errors from response, form kept"]
  P -- "FORBIDDEN_ASSIGNEE" --> FA["Say who cannot be assigned"]
  P -- "network error" --> NR["Keep form, Retry with same Idempotency-Key"]
  P -- "201" --> OK["Toast with key ENG-124 and Open link; list updated by cache insert"]
  OK --> RT["Realtime event task.created to other viewers"]
```

## 5. Task list, board, plan

API: `GET /api/workspaces/:ws/tasks?view=&filter[assignee]=me&sort=&cursor=&limit=50`
(cursor pagination), `PATCH /api/workspaces/:ws/tasks/:key { status | rank | parentKey }`,
`GET/POST /api/workspaces/:ws/views`. Ordering uses a rank string (LexoRank, Jira) so a move
updates one row.

```mermaid
flowchart TD
  A["/:workspace/tasks?view=board"] --> Q["GET .../tasks with query from URL"]
  Q -- "loading" --> SK["Skeleton rows"]
  Q -- "empty, no filters" --> EM["No tasks yet + New task"]
  Q -- "empty, filters" --> EF["No match + Clear filters"]
  Q -- "ok" --> R["Render; scroll loads next cursor"]
  R --> D["Drag or Alt+Arrow move"] --> O["Optimistic move"] --> PA["PATCH .../tasks/:key"]
  PA -- "409 or 403" --> RB["Roll back, toast with reason"]
  R --> C["Change filter or view"] --> U["URL query updated, Back restores"]
  R --> SV["Save view"] --> PV["POST .../views"] --> VU["/:workspace/views/:id"]
```

Drag is off while the list is sorted by a column (Linear/Jira). _old app: separate URLs for mine/staff ·
EIOL: filters + saved views._

## 6. Task detail

Opens as a peek over the list (`?task=KEY`) and as its own full page (S-P7, _Decided (owner,
27/11/2026)_). A moved task's old key answers 200 with the canonical key; the client calls
`history.replaceState`, no 301 (S-P4).

API: `GET /api/workspaces/:ws/tasks/:key`, `PATCH .../tasks/:key` (fields; `If-Match: <version>`
for conflict detection), sub-resources `.../tasks/:key/comments`, `/checklist-items`,
`/attachments`, `/subtasks`, `/activity`.

```mermaid
flowchart TD
  A["/:workspace/tasks/ENG-123 or ?task=ENG-123"] --> G["GET .../tasks/ENG-123"]
  G -- "404" --> NF["Not found (also when hidden)"]
  G -- "200, key differs" --> MV["history.replaceState to canonical key"]
  G -- "ok" --> D["Peek or full page; actions from task.can"]
  D --> E["Edit field"] --> P["PATCH with If-Match"]
  P -- "412 version changed" --> CF["Reload field, show what changed"]
  P -- "403" --> FB["Revert, show translated code, refetch task.can"]
  D --> CM["Comment"] --> PC["POST .../comments"]
  D --> AT["Attach file"] --> PU["POST .../attachments multipart"]
  PU -- "FILE_TOO_LARGE" --> FL["Size limit message"]
```

## 7. Chat and join by link

API: `GET /api/workspaces/:ws/conversations?cursor=`, `POST .../conversations`,
`GET .../conversations/:id/messages?before=`, `POST .../conversations/:id/messages`
(client-generated `clientId` for dedupe), `GET /api/join-links/:code` (preview),
`POST /api/join-links/:code/members`. Realtime: one WebSocket per tab, events
`{ type, entity, id, workspaceId }` (contract 4).

```mermaid
flowchart TD
  A["/:workspace/chat/:conversationId"] --> L["GET conversations + messages"]
  L -- "404" --> NF["Conversation not found"]
  L --> S["Send"] --> O["Show pending bubble"] --> P["POST .../messages with clientId"]
  P -- "fail" --> RT["Failed marker + Retry"]
  P -- "ok" --> OK["Bubble confirmed; WS echo deduped by clientId"]
  J["/join/:code"] --> SI{"Signed in?"}
  SI -- "no" --> LG["/login?next=/join/code"] --> J
  SI -- "yes" --> PV["GET /api/join-links/:code"]
  PV -- "JOIN_LINK_INVALID" --> X["Invalid link page"]
  PV -- "NOT_WORKSPACE_MEMBER" --> NM["Ask an admin to invite you"]
  PV -- "ok" --> JC["Preview: group name, member count, Join"] --> JM["POST .../members"] --> A
```

## 8. Meetings and external guest RSVP

API: `POST /api/workspaces/:ws/meetings`, `GET/PATCH .../meetings/:id`,
`POST .../meetings/:id/guests { emails[] }`, public `GET /api/meeting-invitations/:token`,
`PUT /api/meeting-invitations/:token/response { status: accepted|declined|tentative }`.
Guest calls carry no session; a 401 never redirects (token is the credential).
Token: random, ≥128 bits, stored hashed, scoped to one guest and one meeting, expires after the meeting.

```mermaid
flowchart TD
  H["/:workspace/meetings/:id"] --> AG["Add guests"] --> PG["POST .../guests"]
  PG -- "403" --> NA["Only organizer or editors"]
  PG -- "ok" --> EM["Email with /meet/token and .ics"]
  EM --> G["/meet/:token"] --> V["GET /api/meeting-invitations/:token"]
  V -- "expired or cancelled" --> X["Meeting ended or cancelled page"]
  V -- "ok" --> R{"Accept, maybe, decline"}
  R --> PUT["PUT .../response"] --> C["Confirmation; can change answer later"]
  PUT -- "fail" --> RE["Error + Retry, choice kept"]
```

_old app: `/meetings/khach/:token`, accept/decline · EIOL: `/meet/:token`, adds "maybe" ·
why: the three RSVP states of iCalendar / Google Calendar (Proposed U3)._

## 9. Mail

API: `GET /api/me/connections` (Google accounts), `POST /api/me/connections/google` (OAuth start),
`GET /api/workspaces/:ws/mail/threads?folder=&cursor=`, `GET .../mail/threads/:id`,
`POST .../mail/messages` (send/reply), `POST .../mail/drafts`.

```mermaid
flowchart TD
  A["/:workspace/mail"] --> C["GET /api/me/connections"]
  C -- "none" --> CO["Empty state: Connect Google"] --> OA["OAuth consent, return to /account/connections"]
  C -- "token revoked" --> RC["Reconnect banner"]
  C -- "ok" --> T["GET threads"] --> O["Open thread"]
  O --> RP["Reply"] --> DR["Autosave draft"] --> SE["POST .../mail/messages"]
  SE -- "fail" --> KD["Draft kept, error shown"]
  O --> TK["Create task from mail"] --> F4["Flow 4 with source mail thread"]
```

## 10. Billing

API: `GET /api/workspaces/:ws/subscription`, `POST .../checkout-sessions { seats, plan }` → gateway →
`/payment/callback?session=` → `GET .../checkout-sessions/:id`. The backend confirms payment from
the gateway webhook; the callback page only reads status (never trusts query params).
Permission: `me.workspace.can.manage_billing` (owner, `permission-matrix.md` section 3).

```mermaid
flowchart TD
  B["/:workspace/settings/billing"] --> CS["POST checkout-sessions"] --> GW["Payment gateway"]
  GW --> CB["/payment/callback"] --> ST["GET checkout-sessions/:id"]
  ST -- "pending" --> PO["Poll with backoff, max 60s"]
  PO -- "still pending after 60s" --> SP["Say: still processing, we will email you"]
  ST -- "paid" --> OK["Back to billing, seats updated"]
  ST -- "failed" --> FX["Reason + try again"]
```

## Proposed decisions (owner to confirm)

All open decisions are also collected in `decisions-pending.md`.

| #   | Decision                                                                          | Recommendation                                                                       |
| --- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| U1  | REST naming above (workspace-nested resources, tasks addressed by key)            | Adopt as the starting OpenAPI shape for each service — _Decided (owner, 29/11/2026)_ |
| U2  | `Idempotency-Key` on create/send, `If-Match` on task edits                        | Yes — _Decided (owner, 29/11/2026)_                                                  |
| U3  | Guest RSVP adds "maybe"                                                           | Yes                                                                                  |
| U4  | Invite accept requires matching email                                             | Yes — _Decided (owner, 29/11/2026)_                                                  |
| U5  | One WebSocket per tab with contract-4 event shape                                 | Yes; SSE only if a proxy blocks WS                                                   |
| U6  | Client reads the `can` object on each resource (`permission-matrix.md` section 7) | Yes; backend must send it (fix at source) — _Decided (owner, 29/11/2026)_            |
