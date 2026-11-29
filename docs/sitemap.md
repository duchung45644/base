# Sitemap — EIOL target

This is the **target** URL design of EIOL. It is designed the conventional way (Linear, GitHub,
Jira, Notion, Slack, Google Calendar; REST resource naming). The old React app
(`Eios/frontend/src/router.tsx`, read 27/11/2026) is used **only as a feature inventory**
(section 5): it tells us _what_ must exist, never _how_ the URL looks.

Where EIOL differs from old behaviour, one line says so: _old app: … · EIOL: … · why_.

Route groups (SvelteKit): `(public)` no login · `(guest)` token links, no account needed ·
`(auth)` sign-in screens · `(app)` behind login, workspace-scoped.

**Two meanings of "guest".** The `(guest)` route group means _a token link, no account_; the
workspace `guest` **role** (permission-matrix PM-P2) means _an account with limited access_.
Proposed S-P13 renames the group to `(link)` so the word means one thing only.

Proposal numbers: this file uses **S-P#**, permission-matrix **PM-P#**, user-flows **U#**.

## 1. URL rules

1. **English, lowercase, kebab-case, plural resource nouns** (`/tasks`, `/meetings`, `/settings/members`).
   _old app: `/thanh-toan`, `/vi-credit`, `/so-sanh-ai`, `/meetings/khach/:token` · EIOL: English only · why: one language for identifiers (CLAUDE.md 4.1)._
2. **The workspace is the first path segment** — `/:workspace/...` (the `:workspaceSlug` of ADR 0017; SvelteKit `(app)/[workspaceSlug]`), like Linear (`linear.app/acme/...`), Notion and GitHub (`/:org`).
   (Slack scopes by subdomain or an opaque team id, `app.slack.com/client/T…/C…` — a different mechanism.)
   The URL alone says which workspace a page belongs to: a pasted link opens the right data, two
   tabs can show two workspaces, and the query cache key follows the URL.
   _old app: flat paths (`/chat`) with the workspace held in the session; `/:workspaceSlug/*` only switched and reloaded · EIOL: workspace always in the path · why: shareable, tab-safe, no hidden state._
3. **Entities by readable key, not database id**: `/:workspace/tasks/ENG-123`, `/:workspace/projects/ENG`
   (Jira/Linear keys; the collection is plural like GitHub `/issues/123`, while Linear uses singular
   `/issue/ENG-1`). UUIDs only where no human key exists (meetings, documents); a slug may precede
   the id for readability, Notion-style (`/:workspace/docs/q4-plan-<id>`) — only the id is read.
4. **Views are query parameters, not paths**: `/:workspace/tasks?view=board&assignee=me`.
   Filters, sort, grouping and an open task peek (`?task=ENG-123`) live in the query, so they are
   shareable and Back works (Linear, GitHub issues). The peek is S-P7, _Decided (owner, 27/11/2026)_.
5. **Workspace settings under `/:workspace/settings/...`**, personal settings under **`/account/...`**
   (not workspace-scoped), like GitHub (`/settings` vs `/organizations/x/settings`) and Linear.
6. **API never collides with routes**: the backend lives under `/api/...` (README "Backend contract" 5).
   _old app: `/docs` instead of `/documents` and `/employees` instead of `/ai-employees` because the dev proxy owned those prefixes · EIOL: names chosen for the user · why: contract item 5 removes the collision._
7. **Reserved first segments** (never a workspace slug): `login signup logout forgot-password reset-password verify-email oauth invite join meet account new workspaces settings api dev pricing privacy terms about product resources payment help assets static _app health favicon.ico robots.txt`.
   (`_app` is SvelteKit's build folder.) If an old redirect path (section 4) is ever served by EIOL
   itself, it is added here too (`task`, `meetings`, `chat`).
   The backend validates slugs against the same list (S-P3, Decided).

## 2. Screens

### (public)

| URL                                | Screen                                                                   | Notes                                                                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                | Landing when signed out; signed in → redirect to last-used `/:workspace` | Slack/Linear                                                                                                                                                                                       |
| `/pricing`                         | Plans and seat price                                                     |                                                                                                                                                                                                    |
| `/product`, `/resources`, `/about` | Marketing                                                                | Proposed S-P9                                                                                                                                                                                      |
| `/privacy`, `/terms`               | Legal                                                                    | Must stay public: Google's OAuth app verification requires a publicly reachable homepage and privacy policy (Google Cloud help, "OAuth App Verification", support.google.com/cloud/answer/9110914) |

### (auth)

| URL                      | Screen                                                                                               | Notes                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `/login`                 | Email + password, Google sign-in; `?next=` accepted only as a same-origin path (OWASP open redirect) |                                                                                          |
| `/signup`                | Create account                                                                                       | _old app: `/register` · EIOL: `/signup` · why: the common term (Slack, Linear, GitHub)._ |
| `/forgot-password`       | Request reset email; same answer whether or not the address exists (no account enumeration, OWASP)   | _old app: a mode inside `LoginPage` · EIOL: own URL · why: linkable, Back works._        |
| `/reset-password?token=` | New password; token single-use and short-lived; all sessions revoked on success                      |                                                                                          |
| `/verify-email?token=`   | Confirms email, then continues to `next` or `/`                                                      |                                                                                          |
| `/oauth/callback`        | Return from Google (authorization code + PKCE, `state` checked)                                      | _old app: `/oauth-callback`._                                                            |
| `/new`                   | Create a workspace (first sign-in with no workspace lands here)                                      |                                                                                          |
| `/workspaces`            | Workspace picker when several exist and none was last used                                           | Slack "choose a workspace"                                                               |

Logout is not a route: an SPA built with SvelteKit static mode has no server form actions. It is a
button that calls `DELETE /api/auth/sessions/current` (user-flows flow 1), then navigates to
`/login`. `logout` stays reserved (rule 7).

### (guest) — the URL says what the token grants

| URL                 | Token grants                                                                                       | Account needed                                             | Notes                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `/invite/:token`    | Membership of one workspace, with a role, for one invitee email                                    | Yes — sign in or sign up inside the flow; email must match | Token in the path (Slack/Notion). _old app: `/accept-invite?token=`._                                                             |
| `/join/:code`       | Joining one chat group through a shareable link                                                    | Yes, and workspace membership (S-P5, Decided)              | _old app: `/chat/join/:code` behind login · EIOL: top-level entry that goes through `/login?next=`._                              |
| `/meet/:token`      | One external person's RSVP to one meeting (see title/time, accept/decline)                         | No                                                         | _old app: `/meetings/khach/:token`._ Joining the call as a guest is not in the old app; if added later, the same token grants it. |
| `/payment/callback` | Return from the payment gateway; the result is read from the backend, never trusted from the query | No (session if present)                                    | _old app: `/payment/result`._                                                                                                     |

Guest pages never bounce to `/login` on a bad token: they show "This link is invalid or has
expired" and who to ask for a new one.

### (app) — workspace

| URL                                                  | Screen                                                                                                                                                             | Notes                                                                                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `/:workspace`                                        | Home: my work today                                                                                                                                                | _old app: `/` system dashboard._                                                                                                         |
| `/:workspace/inbox`                                  | Notifications and activity (Linear Inbox, GitHub notifications)                                                                                                    | _old app: `/activity` · EIOL: merged into inbox · why: one place for "what happened"._                                                   |
| `/:workspace/search?q=`                              | Search results; the Cmd+K palette works on every page                                                                                                              | New                                                                                                                                      |
| **Tasks**                                            |                                                                                                                                                                    |                                                                                                                                          |
| `/:workspace/tasks`                                  | Tasks; `?view=list\|board\|plan`, filters in query                                                                                                                 | _old app: `/tasks`, `/tasks/mine`, `/tasks/staff` · EIOL: one URL + filters / saved views._                                              |
| `/:workspace/tasks/:key`                             | Task full page (`ENG-123`); from a list it opens as a peek over the list, `?task=ENG-123` (S-P7, Decided)                                                          | _old app: `/task/:ma`, `/task/:tienTo/:ma`._                                                                                             |
| `/:workspace/tasks/new`                              | Create task page (also a dialog anywhere, shortcut `c`)                                                                                                            |                                                                                                                                          |
| `/:workspace/views/:viewId`                          | Saved view (filters + layout)                                                                                                                                      | _old app: saved forms/shortcuts inside the task page._                                                                                   |
| `/:workspace/projects`                               | Projects with progress                                                                                                                                             | _old app: `/tasks/projects`._                                                                                                            |
| `/:workspace/projects/:key`                          | Project tasks (same view switcher)                                                                                                                                 |                                                                                                                                          |
| `/:workspace/projects/:key/settings`                 | Project members, statuses, key prefix                                                                                                                              |                                                                                                                                          |
| **Communication**                                    |                                                                                                                                                                    |                                                                                                                                          |
| `/:workspace/chat`                                   | Chat, opens last conversation                                                                                                                                      |                                                                                                                                          |
| `/:workspace/chat/:conversationId`                   | Conversation; `?message=:id` scrolls to a message                                                                                                                  | _old app: `/chat?conv=&msg=` · EIOL: conversation in the path · why: it is the resource._                                                |
| `/:workspace/mail`                                   | Mail, opens the default connected account                                                                                                                          | _old app: `/email`._                                                                                                                     |
| `/:workspace/mail/:accountId/:folder/:threadId`      | One thread in one connected account                                                                                                                                | Proposed S-P12: account in the path, like Gmail `/mail/u/0/` (several Google accounts can be connected, `/account/connections`)          |
| `/:workspace/calendar`                               | Calendar; `?view=day\|week\|month&date=2026-11-27`                                                                                                                 | Google Calendar                                                                                                                          |
| `/:workspace/meetings`                               | Meetings                                                                                                                                                           |                                                                                                                                          |
| `/:workspace/meetings/new`                           | Schedule a meeting                                                                                                                                                 |                                                                                                                                          |
| `/:workspace/meetings/:id`                           | Meeting: agenda, attendees, guests, minutes                                                                                                                        |                                                                                                                                          |
| `/:workspace/meetings/:id/notes`                     | Quick notes during the meeting                                                                                                                                     | _old app: `/quicknote`._                                                                                                                 |
| `/:workspace/meetings/:id/companion`                 | Compact sidecar next to Meet/Teams/Zoom                                                                                                                            |                                                                                                                                          |
| **Knowledge**                                        |                                                                                                                                                                    |                                                                                                                                          |
| `/:workspace/docs`                                   | Documents                                                                                                                                                          |                                                                                                                                          |
| `/:workspace/docs/:slug-:id`                         | One document (Onepaper editor, ADR 0016)                                                                                                                           |                                                                                                                                          |
| `/:workspace/topics`, `/:workspace/topics/:id`       | Topics; group is `?group=`; Synapse is a view, `?view=synapse`                                                                                                     | ADR 0016: topic and synapse are one `topic` feature. _old app: `/topic/group/:groupId` as a page and a separate `/synapse` page._        |
| **People and AI**                                    |                                                                                                                                                                    |                                                                                                                                          |
| `/:workspace/people`, `/:workspace/people/:username` | Directory, profile                                                                                                                                                 |                                                                                                                                          |
| `/:workspace/ai-employees` (`/new`, `/:id`)          | AI employees                                                                                                                                                       | _old app: `/employees`._                                                                                                                 |
| `/:workspace/help`, `/:workspace/help/:topic`        | In-app guide                                                                                                                                                       | _old app: `/guide`._                                                                                                                     |
| **Workspace settings**                               |                                                                                                                                                                    |                                                                                                                                          |
| `/:workspace/settings`                               | General: name, slug, logo                                                                                                                                          | _old app: `/workspace`._                                                                                                                 |
| `/:workspace/settings/members`                       | Members, roles, enable/disable, department; an admin signs out a member's sessions here (`manage_sessions`, permission-matrix 3; GitHub org / Slack admin pattern) | _old app: `/manage/users`._                                                                                                              |
| `/:workspace/settings/invitations`                   | Pending invitations                                                                                                                                                |                                                                                                                                          |
| `/:workspace/settings/requests`                      | Join requests                                                                                                                                                      | _old app: `/manage/registrations`._                                                                                                      |
| `/:workspace/settings/departments`                   | Org structure                                                                                                                                                      |                                                                                                                                          |
| `/:workspace/settings/holidays`                      | Holidays, work calendar                                                                                                                                            |                                                                                                                                          |
| `/:workspace/settings/notifications`                 | Workspace default notification levels                                                                                                                              |                                                                                                                                          |
| `/:workspace/settings/features`                      | Feature toggles for this workspace                                                                                                                                 | _old app: `/manage/feature-flags`._                                                                                                      |
| `/:workspace/settings/ai`                            | AI configuration                                                                                                                                                   | Proposed S-P8                                                                                                                            |
| `/:workspace/settings/billing`                       | Plan, seats, payment method, invoices, checkout                                                                                                                    | _old app: `/thanh-toan`, `/upgrade`, `/payment/select-method`, `/manage/billing` · EIOL: one page · why: Stripe/Linear billing pattern._ |
| `/:workspace/settings/billing/credits`               | Credit wallet                                                                                                                                                      | _old app: `/vi-credit`._                                                                                                                 |
| `/:workspace/settings/usage`                         | Usage                                                                                                                                                              |                                                                                                                                          |
| `/:workspace/settings/audit`                         | Audit log (role changes, grants, deletions)                                                                                                                        | New; GitHub/Slack audit log. Capability `view_audit_log`                                                                                 |

Each settings page is gated by a workspace capability (`permission-matrix.md` section 3); the
gate is UX only, the API answers 403.

### (app) — account (not workspace-scoped)

| URL                      | Screen                                      | Notes                                                                                  |
| ------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| `/account`               | Profile: name, avatar, language             | _old app: `/profile`._                                                                 |
| `/account/security`      | Password, sessions and devices (revoke)     | _old app: `/manage/sessions` · why: sessions belong to the person, not the workspace._ |
| `/account/notifications` | My notification preferences                 | _old app: `/manage/notifications`._                                                    |
| `/account/connections`   | Connected Google mail and calendar accounts |                                                                                        |

### Dev only

`/dev/ui` (ADR 0011); not built for production.

### Errors

| Case                                                                  | Behaviour                                                                                 |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Unknown path                                                          | 404 page, link to `/:workspace`                                                           |
| `/:workspace` the user is a member of, other than the last one opened | Render it; the server takes the workspace from the API path (S-P11, ADR 0019)             |
| `/:workspace` the user is not a member of                             | 404, identical to a non-existent one (GitHub private-repo pattern; PM-P8, Decided)        |
| Object visible but action forbidden                                   | 403 code, translated; the page stays (`permission-matrix.md` principle 7, PM-P8, Decided) |
| Entity missing or not visible                                         | 404 inside the app shell                                                                  |
| Signed out on an `(app)` URL                                          | `/login?next=<path>`                                                                      |

_old app: unknown paths fell into the slug route and showed a "link closed" dialog · EIOL: a real 404._

## 3. Navigation

```mermaid
flowchart LR
  v(("Visitor")) --> login["/login"]
  v --> signup["/signup"]
  login -->|"Google"| cb["/oauth/callback"]
  login --> fp["/forgot-password"] --> rp["/reset-password"]
  signup --> ve["/verify-email"]
  cb --> pick{"How many workspaces?"}
  login --> pick
  ve --> pick
  pick -->|"0"| new["/new"]
  pick -->|"last used"| ws["/:workspace"]
  pick -->|"several, none last"| list["/workspaces"]
  new --> ws
  list --> ws
  inv["/invite/:token"] -->|"accepted"| ws
  join["/join/:code"] -->|"joined"| conv["/:workspace/chat/:conversationId"]
  meet["/meet/:token"] --> done["RSVP confirmation"]
```

```mermaid
flowchart LR
  ws["/:workspace"] --> tasks["/:workspace/tasks"]
  ws --> chat["/:workspace/chat"]
  ws --> mail["/:workspace/mail"]
  ws --> cal["/:workspace/calendar"]
  ws --> mtg["/:workspace/meetings"]
  ws --> docs["/:workspace/docs"]
  ws --> people["/:workspace/people"]
  ws --> ai["/:workspace/ai-employees"]
  ws --> set["/:workspace/settings"]
  tasks --> task["/:workspace/tasks/:key"]
  tasks --> proj["/:workspace/projects/:key"]
  chat -->|"task card"| task
  mail -->|"create task"| task
  mtg --> mdet["/:workspace/meetings/:id"]
  set --> bill["/:workspace/settings/billing"]
```

Sidebar (Proposed S-P10, **provisional** until the sidebar inventory in section 5 is done): Home, Inbox, Tasks, Projects, Chat, Mail, Calendar, Meetings, Docs,
People, AI employees; Settings, Account and workspace switch in the workspace menu (top-left), like Linear/Slack.

## 4. Old URLs

EIOL is standalone with its own session (ADR 0005) and serves no old URL itself (ADR 0017).
The SPA carries **no redirect table**; an old path in EIOL is its normal 404.

**Proposed S-P1 (same text as ADR 0017 Consequences):** links already sent outside the app
(task links in chat and email, invitations, guest RSVP, meeting links, chat join links) are
redirected at the edge (nginx or the old host) with a 301 to a backend resolver, for 12 months.
The resolver supplies the workspace slug, which a static map cannot know, and answers 404 when
the caller is not a member. Everything else (`/thanh-toan`, `/manage/*`, `/tasks/mine`, ...) gets
no redirect.

## 5. Feature inventory — old app → EIOL

"Old file" (relative to `Eios/frontend/src/`) only records that the feature exists.

| Feature (old app)                 | Old file                                                                                                | EIOL target                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Login, Google login               | `pages/LoginPage.tsx`                                                                                   | `/login`, `/oauth/callback`                                     |
| Forgot / reset password           | `pages/LoginPage.tsx`, `api/auth.ts`                                                                    | `/forgot-password`, `/reset-password`                           |
| Register                          | `pages/RegisterPage.tsx`                                                                                | `/signup`                                                       |
| Email verification                | `pages/VerifyEmailPage.tsx`                                                                             | `/verify-email`                                                 |
| Accept invitation                 | `pages/AcceptInvitePage.tsx`                                                                            | `/invite/:token`                                                |
| Workspace switch by slug          | `components/layout/WorkspaceSlugLauncher.tsx`                                                           | Merged: workspace in every path; switcher in workspace menu     |
| Home dashboard                    | `pages/dashboard/SystemDashboardPage.tsx`                                                               | `/:workspace`                                                   |
| Activity feed                     | `pages/ActivityPage.tsx`                                                                                | Merged into `/:workspace/inbox`                                 |
| Workspace settings                | `pages/ProfilePage.tsx` (workspace mode)                                                                | `/:workspace/settings`                                          |
| User profile                      | `pages/ProfilePage.tsx`                                                                                 | `/account`                                                      |
| User guide                        | `pages/guide/GuidePage.tsx`                                                                             | `/:workspace/help`                                              |
| Task list / board / plan          | `features/eios-task`                                                                                    | `/:workspace/tasks?view=`                                       |
| My tasks / staff tasks            | `router.tsx` (redirects)                                                                                | Dropped as URLs: filters `?assignee=me`, `?assignee=reports`    |
| Projects, project settings        | `features/eios-task`                                                                                    | `/:workspace/projects/...`                                      |
| Task share link                   | `features/eios-task`                                                                                    | `/:workspace/tasks/:key`                                        |
| Saved task forms / shortcuts      | `api/taskViews.ts`                                                                                      | `/:workspace/views/:viewId`                                     |
| Chat                              | `features/chat-app`, `lib/napTrangChat.ts`                                                              | `/:workspace/chat/:conversationId`                              |
| Join group by link                | `features/chat-app/JoinGroupByLinkPage.tsx`                                                             | `/join/:code`                                                   |
| Email client                      | `features/email/index.tsx`                                                                              | `/:workspace/mail`                                              |
| Calendar                          | `features/calendar`                                                                                     | `/:workspace/calendar`                                          |
| Meetings list / create / detail   | `features/meetings/*Page.tsx`                                                                           | `/:workspace/meetings...`                                       |
| Meeting quick note                | `features/meetings/MeetingQuickNotePage.tsx`                                                            | `/:workspace/meetings/:id/notes`                                |
| Meeting companion                 | `features/meetings/companion/CompanionPage.tsx`                                                         | `/:workspace/meetings/:id/companion`                            |
| External guest RSVP               | `features/meetings/GuestInvitePage.tsx`                                                                 | `/meet/:token`                                                  |
| Documents                         | `features/documents/DocumentsPage.tsx`                                                                  | `/:workspace/docs`                                              |
| Topics, topic groups              | `pages/topic/*`                                                                                         | `/:workspace/topics`                                            |
| Synapse                           | `features/synapse`                                                                                      | `/:workspace/topics?view=synapse` (ADR 0016)                    |
| People directory                  | `features/people`                                                                                       | `/:workspace/people`                                            |
| AI employees                      | `features/ai-employee/*`                                                                                | `/:workspace/ai-employees`                                      |
| EIOS platform page                | `features/eios-platform`                                                                                | Merged into `/:workspace/settings/ai` (S-P8)                    |
| AI comparison                     | `pages/so-sanh/SoSanhAIPage.tsx`                                                                        | Dropped from the app; marketing content (S-P8)                  |
| Org structure                     | `features/org/OrgPage.tsx`                                                                              | `/:workspace/settings/departments`                              |
| Users admin                       | `pages/manage/UsersPage.tsx`                                                                            | `/:workspace/settings/members`                                  |
| Invitations admin                 | `pages/manage/InvitationsPage.tsx`                                                                      | `/:workspace/settings/invitations`                              |
| Registration requests             | `pages/RegistrationRequestsPage.tsx`                                                                    | `/:workspace/settings/requests`                                 |
| Feature flags                     | `pages/manage/FeatureFlagsPage.tsx`                                                                     | `/:workspace/settings/features`                                 |
| Holidays                          | `pages/manage/HolidaysPage.tsx`                                                                         | `/:workspace/settings/holidays`                                 |
| Usage                             | `pages/manage/UsagePage.tsx`                                                                            | `/:workspace/settings/usage`                                    |
| Billing, checkout, payment method | `pages/manage/BillingPage.tsx`, `pages/bang-gia/ThanhToanPage.tsx`, `pages/PaymentMethodSelectPage.tsx` | `/:workspace/settings/billing`                                  |
| Payment result                    | `pages/PaymentResultPage.tsx`                                                                           | `/payment/callback`                                             |
| Credit wallet                     | `pages/vi-credit/ViCreditPage.tsx`                                                                      | `/:workspace/settings/billing/credits`                          |
| Sessions / devices                | `pages/manage/SessionsPage.tsx`                                                                         | `/account/security`                                             |
| Notification levels               | `pages/manage/NotificationSettingsPage.tsx`                                                             | `/account/notifications` + `/:workspace/settings/notifications` |
| Pricing                           | `pages/bang-gia/BangGiaPage.tsx`                                                                        | `/pricing`                                                      |
| Marketing, legal                  | `pages/product`, `pages/resources`, `pages/about`, `pages/legal/*`                                      | same English URLs                                               |
| Dev test pages                    | `pages/__Dev*`                                                                                          | Dropped; `/dev/ui` replaces them                                |
| Shared top header (switched off)  | `components/layout/SidebarLayout.tsx`                                                                   | Dropped                                                         |

Not inventoried yet (do it per module when it moves): screens driven by query strings inside a
page (task views, mail), sidebar contents. Until then S-P10 is provisional.

## 6. Migration order (by dependency)

Each step still waits for its backend to meet the README contract.

| #   | Area                                                                                                                | Depends on                               |
| --- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | Auth: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/oauth/callback`, logout button | backend auth (contract 6, 7)             |
| 2   | Shell: `/new`, `/workspaces`, `/:workspace`, workspace menu, `/account`, `/account/security`, 404                   | 1                                        |
| 3   | Members: `/invite/:token`, `settings/members`, `invitations`, `requests`, `departments`, `/people`                  | 2 — every picker and avatar needs people |
| 4   | Tasks, projects, views                                                                                              | 3                                        |
| 5   | Inbox + realtime transport                                                                                          | 4 (events need entities)                 |
| 6   | Chat, `/join/:code`                                                                                                 | 3, 5                                     |
| 7   | Calendar, meetings, `/meet/:token`, `/account/connections`                                                          | 3, 6                                     |
| 8   | Mail                                                                                                                | 4 (task from mail), 7 (connections)      |
| 9   | Docs, topics, AI employees, `settings/ai`, help                                                                     | AI-service contract                      |
| 10  | Billing, credits, usage, features, holidays                                                                         | 2                                        |
| 11  | Public pages                                                                                                        | none — any time                          |

## 7. Decision S-P11 — where the workspace scope lives

_Decided (owner, 27/11/2026): option A — ADR 0019._

This is the only place the question is described; README contract item 3, ADR 0013, ADR 0017,
`permission-matrix.md` principle 8 and `user-flows.md` point here. Both alternatives keep the
URL rule (workspace is the first path segment, rule 2) and 404 for non-members (PM-P8).

|                                    | A. Path-scoped API, identity-only token (**recommended**)                                                                                                     | B. Workspace in the token (README contract item 3 as written, ADR 0013)                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How                                | Every API path carries the workspace (`/api/workspaces/:ws/...`); the access token says only who the caller is; the server checks membership on every request | The token carries one workspace; the path selects it; on a mismatch the client calls a switch endpoint that re-issues the token; a request whose path workspace differs from the token's answers 404 |
| Several workspaces in several tabs | Yes, naturally: one token, each tab's paths name their own workspace                                                                                          | Only if each tab holds its own access token and refresh takes `{ workspace }`; one shared token would let tab 2's switch break tab 1                                                                 |
| Switching workspace                | Plain navigation, no token call                                                                                                                               | Navigation plus a token re-issue                                                                                                                                                                     |
| Server cost                        | A membership lookup per request (cacheable, short TTL)                                                                                                        | Membership checked once at issue; a removed member keeps access until the token expires                                                                                                              |
| Revoking membership                | Effective on the next request                                                                                                                                 | Effective at the next token refresh                                                                                                                                                                  |
| Who does it this way               | GitHub (`/orgs/:org`, `/repos/:owner/:repo`), Linear (workspace in the URL, one session for several workspaces), Slack Web API (`team_id`)                    | Single-tenant-per-session apps; Slack's old per-workspace tokens                                                                                                                                     |
| Change needed                      | A new ADR amending README contract item 3 (README is outside `docs/`) and ADR 0013                                                                            | None to the contract; the tab rule above must be built                                                                                                                                               |

**Recommendation: A.** It matches how GitHub and Linear let one person keep several
workspaces open in several tabs, removes the switch endpoint and token mismatch, and makes
removal from a workspace take effect at once. Until the owner decides, README contract item 3
stands as written and ADR 0017 describes both paths.

## 8. Decisions

**Decided (owner, 27/11/2026)**

| #    | Decision                                                                                                                 |
| ---- | ------------------------------------------------------------------------------------------------------------------------ |
| S-P2 | Supersede ADR 0015 "old URLs kept exactly" by ADR 0017                                                                   |
| S-P7 | Task detail opens as a peek over the list (`?task=KEY`) and also has its own full page `/:workspace/tasks/:key` (Linear) |

**Proposed (owner to confirm)**

All open decisions are also collected in `decisions-pending.md`.

| #     | Decision                                                                                                    | Recommendation                                                                                                                                                                                                                                                                                                 |
| ----- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S-P1  | Old-link redirects (section 4)                                                                              | None in the SPA; edge 301 to a backend resolver for links already sent, 12 months                                                                                                                                                                                                                              |
| S-P3  | Workspace slug rules                                                                                        | lowercase `a-z0-9-`, 3–40 chars, reserved list (rule 7); a renamed slug keeps the old one as redirect — _Decided (owner, 29/11/2026)_                                                                                                                                                                          |
| S-P4  | Task key                                                                                                    | `<PROJECT_PREFIX>-<number>`, unique per workspace, never reused. A moved task keeps answering under its old key: `GET .../tasks/:oldKey` returns **200** with the canonical `key`, and the client calls `history.replaceState` to show the canonical URL — not a 301 (Jira serves the issue under its new key) |
| S-P5  | `/join/:code` needs an account and workspace membership                                                     | Yes; non-members see "ask an admin to invite you" — _Decided (owner, 29/11/2026)_                                                                                                                                                                                                                              |
| S-P6  | Workspace switch is client navigation, no full reload                                                       | Yes — query keys scoped by user + workspace (ADR 0002) — _Decided (owner, 29/11/2026)_                                                                                                                                                                                                                         |
| S-P8  | EIOS platform → `settings/ai`; AI comparison → marketing (Synapse is settled by ADR 0016: a view of topics) | Confirm with product owner                                                                                                                                                                                                                                                                                     |
| S-P9  | Marketing pages move to a separate site                                                                     | Later, after migration                                                                                                                                                                                                                                                                                         |
| S-P10 | Sidebar order (section 3)                                                                                   | Provisional until the sidebar inventory; then confirm                                                                                                                                                                                                                                                          |
| S-P12 | Mail URL carries the connected account: `/:workspace/mail/:accountId/:folder/:threadId`                     | Yes (Gmail `/mail/u/0/`); `?account=` is the alternative                                                                                                                                                                                                                                                       |
| S-P13 | Rename route group `(guest)` to `(link)`                                                                    | Yes — "guest" stays the workspace role only                                                                                                                                                                                                                                                                    |
