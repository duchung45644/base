# Permission model

The **target** authorization model for EIOL and its new backend. It follows the shape
GitHub, Linear and Jira use: a small set of roles at each scope, relations on the
individual item, and **capabilities computed by the server** and sent with every entity.

The old app is used only as a feature inventory (appendix A, ADR 0018). No rule below is
copied from it because "the old app did it"; where the target differs, the difference is
stated in one line. Rules that have no convention behind them are marked
**EIOL-specific** with the product reason, and are Proposed.

## 1. Principles

1. **The server is the only source of truth.** Every API call is authorized on the server
   (OWASP: deny by default, check on every request, check the object not just the route —
   BOLA/IDOR). The SPA never computes a permission from ids or role names.
2. **Capabilities travel with the data.** Every entity response carries
   `can: { <action>: boolean }` for the caller, computed by the same policy function that
   guards the write endpoint. Modelled on GitHub's `permissions { admin, push, pull }` on
   repositories and Jira's `operations` / `editmeta` on issues.
3. **`/me` carries workspace capabilities.** Route guards and menus read
   `me.workspace.can.*`, never `role === 'admin'`.
4. **SPA guards are UX only.** A hidden button or a redirected route is a convenience; the
   403 from the API is the protection.
5. **State is folded in.** A closed or archived item returns `false` for edit actions; the
   client never combines `can` with status.
6. **Errors are machine codes.** 403 → `{ error: 'TASK_EDIT_FORBIDDEN', message: '<English, for logs>' }`,
   codes listed in the OpenAPI spec; the SPA translates the code (README "Backend contract" 2).
7. **404 when the caller cannot see the object; 403 only when they can see it but not do
   this.** _Decided (owner, 27/11/2026), PM-P8._ Anything the caller cannot `view` — a resource in another workspace, a private
   project in the same workspace, a task in a project they are not in — answers **404**, so
   its existence does not leak (GitHub answers 404 for every private repository the caller
   cannot read, not only for other organisations). 403 is returned only for a readable object
   whose action is forbidden.
8. **Workspace scope.** The workspace slug in the URL (`/:workspaceSlug/...`, ADR 0017)
   selects the workspace. The server takes the scope from the API path; the access token
   carries identity only (_Decided (owner, 27/11/2026), S-P11 option A, ADR 0019_). A caller who is not a member of the workspace gets 404 (principle 7).
9. **Least privilege, explicit grants.** No hidden bypass roles; anything wider than a role
   is a named, audited grant (section 6).

## 2. Scopes and roles

```mermaid
flowchart TD
  W["Workspace role: owner / admin / member / guest"] --> P["Project role: admin / member / viewer"]
  P --> T["Task relations: reporter / assignee / reviewer / watcher"]
  W --> T
  T --> C["Server policy computes can.* per entity"]
  P --> C
  W --> C
```

| Scope          | Roles                                                                                                                                                                          | Modelled on                                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Workspace      | `owner` (exactly one, transferable), `admin`, `member`, `guest`                                                                                                                | Owner: Slack Primary Owner (one, transferable; GitHub orgs allow several owners, Linear has no owner role). Admin / member / guest: Linear and Notion. |
| Project (team) | `admin`, `member`, `viewer`                                                                                                                                                    | Jira project roles, GitHub repo `admin`/`write`/`read`                                                                                                 |
| Task           | relations, not roles: `reporter` (creator), `assignee` (exactly one main assignee, Jira/Linear; _Decided (owner, 27/11/2026), PM-P3_), `reviewer` (optional), `watcher` (many) | Jira reporter/assignee/watchers, GitHub reviewers                                                                                                      |

### 2.1 Project visibility

Every project has `visibility: workspace | private` (default `workspace`), modelled on Linear
private teams and GitHub internal/private repositories.

- `workspace`: every workspace `member` can view it, with effective project role `member`.
- `private`: only explicit project members and workspace owner/admin can view it; everyone
  else gets 404 (principle 7).
- Changing visibility needs `project.can.edit_settings`.

### 2.2 Effective project role

Explicit membership, else the workspace default:

- workspace `owner`/`admin` → project `admin` (like GitHub org owners on every repo);
- workspace `member` → project `member` on `workspace` projects, none on `private` ones;
- workspace `guest` → none unless added.

### 2.3 Guests

- A guest is added to a project with project role `member` or `viewer`, never `admin`
  (capped at `member`; Linear guests are members of the teams they are added to).
- A guest sees only the projects they were added to and cannot browse the member directory
  (Linear / Notion guests).
- Inside a project a guest follows the column of their project role in sections 4 and 5; the
  `reporter` relation then applies to the tasks the guest created.

### 2.4 General rules

- **Task relations add rights, never remove them.** A project admin can do everything a
  task assignee can.
- Old app: five independent layers (system `ceo/leader`, workspace, project, 8 task roles,
  org-position deny cells). EIOL: three scopes. Why: Jira, Linear and GitHub need no more, and
  every extra layer was a place where client and server disagreed (appendix B).

## 3. Workspace capabilities (`/me`)

`GET /api/me` returns `workspace.role` (display only) and `workspace.can`. Routes are those of
`sitemap.md` (`/:ws` = `/:workspaceSlug`).

| Capability                                                                       | owner | admin | member      | guest | Gates (SPA route, UX only)                                           |
| -------------------------------------------------------------------------------- | ----- | ----- | ----------- | ----- | -------------------------------------------------------------------- |
| `manage_members` (invite, deactivate, change role up to admin)                   | Y     | Y     | -           | -     | `/:ws/settings/members`, `/:ws/settings/invitations`                 |
| `manage_roles_admin` (promote/demote admins)                                     | Y     | -     | -           | -     | same page, control only                                              |
| `transfer_ownership`, `delete_workspace`                                         | Y     | -     | -           | -     | `/:ws/settings` danger zone                                          |
| `manage_billing`                                                                 | Y     | -     | -           | -     | `/:ws/settings/billing`                                              |
| `manage_settings` (name, slug, holidays, feature toggles, notification defaults) | Y     | Y     | -           | -     | `/:ws/settings`, `.../holidays`, `.../features`, `.../notifications` |
| `manage_org` (departments, positions)                                            | Y     | Y     | -           | -     | `/:ws/settings/departments`                                          |
| `manage_registrations` (approve join requests)                                   | Y     | Y     | -           | -     | `/:ws/settings/requests`                                             |
| `view_usage`, `view_audit_log`                                                   | Y     | Y     | -           | -     | `/:ws/settings/usage`, `/:ws/settings/audit`                         |
| `manage_sessions` (sign out another member's sessions)                           | Y     | Y     | -           | -     | control on `/:ws/settings/members`                                   |
| `manage_grants` (give/revoke `view_all_tasks`, section 6)                        | Y     | -     | -           | -     | `/:ws/settings/members`                                              |
| `create_project`                                                                 | Y     | Y     | Y           | -     | "New project"                                                        |
| `invite_guest`                                                                   | Y     | Y     | Proposed: Y | -     | invite dialog                                                        |
| `view_directory`                                                                 | Y     | Y     | Y           | -     | `/:ws/people`                                                        |

`manage_roles_admin` is owner-only, as in Notion and Slack (Linear lets admins promote other
admins; EIOL follows Notion/Slack so the single owner controls who holds admin).

Everyone manages **their own** profile, notification settings and sessions
(`/account`, `/account/notifications`, `/account/security`); those need no capability
(GitHub personal settings vs org settings).

## 4. Project actions

| Action (`project.can.*`)                                                            | ws owner/admin | project admin | project member (incl. guest as member) | project viewer (incl. guest as viewer) |
| ----------------------------------------------------------------------------------- | -------------- | ------------- | -------------------------------------- | -------------------------------------- |
| `view`                                                                              | Y              | Y             | Y                                      | Y                                      |
| `edit_settings` (name, visibility, statuses, custom fields, review default, triage) | Y              | Y             | -                                      | -                                      |
| `manage_members` (add, remove, change role)                                         | Y              | Y             | -                                      | -                                      |
| `archive`, `delete`                                                                 | Y              | Y             | -                                      | -                                      |
| `create_task`                                                                       | Y              | Y             | Y                                      | -                                      |
| `leave`                                                                             | Y              | Y¹            | Y                                      | Y                                      |

1. Not the last project admin (GitHub: an org must keep an owner).

Old app: workspace admin could edit settings but not add members. EIOL: one rule,
`manage_members` follows `edit_settings`. Why: Jira and GitHub give both to the project admin.

## 5. Task actions

`task.can.*`, computed per task. "Proj member" means effective project role `member` with no
relation to the task. A guest uses the column of their project role (section 2.3).

| Action                                                                    | proj admin | reporter | assignee | reviewer | watcher | proj member | proj viewer |
| ------------------------------------------------------------------------- | ---------- | -------- | -------- | -------- | ------- | ----------- | ----------- |
| `view`                                                                    | Y          | Y        | Y        | Y        | Y       | Y           | Y           |
| `edit` (title, description, priority, labels, start and due dates, links) | Y          | Y        | Y        | -        | -       | Y           | -           |
| `assign` (set/change assignee)                                            | Y          | Y        | Y        | -        | -       | Y²          | -           |
| `set_reviewer` (reviewer and `reviewRequired`)                            | Y          | Y        | -        | -        | -       | -           | -           |
| `change_status`                                                           | Y          | Y        | Y        | -        | -       | Y²          | -           |
| `review` (approve / request changes)                                      | Y          | -        | -        | Y        | -       | -           | -           |
| `add_subtask`                                                             | Y          | Y        | Y        | -        | -       | Y           | -           |
| `comment`                                                                 | Y          | Y        | Y        | Y        | Y       | Y           | Y           |
| `add_file`                                                                | Y          | Y        | Y        | Y        | -       | Y           | -           |
| `delete_file`                                                             | all        | own      | own      | own      | -       | own         | -           |
| `track_time`                                                              | Y          | Y        | Y        | Y        | -       | Y           | -           |
| `watch` (self)                                                            | Y          | Y        | Y        | Y        | Y       | Y           | Y           |
| `move_project` (needs `create_task` in target)                            | Y          | Y        | Y        | -        | -       | -           | -           |
| `set_recurrence`                                                          | Y          | Y        | -        | -        | -       | -           | -           |
| `archive` / `delete`                                                      | Y          | Y        | -        | -        | -       | -           | -           |

2. Proposed (PM-P5): open in Linear/Jira style (any project member can triage); a project can
   restrict it to admins + reporter + assignee (`project.settings.triage = members | admins`).

Conventions behind the rows:

- **Due date is part of `edit`.** Jira and Linear have no separate "change due date" right;
  it is a field under Edit issues. _old app: separate due and reassign guards with project
  toggles (`role-rules.ts:18-19`) · EIOL: folded into `edit` / `assign` · why: no convention
  for it._ A separate right would be **EIOL-specific** and needs a product reason from the
  owner (PM-P4).
- **Reviewer = GitHub reviewer.** A reviewer reads, comments, attaches evidence, logs time
  and reviews; they do not edit the task, and they have no separate `change_status`. The review
  moves the status: on approve the server moves the task to the done category, on "changes
  requested" back to in progress.
- **Review required.** `task.reviewRequired` (boolean, default from
  `project.settings.reviewRequiredDefault`) is set together with the reviewer
  (`set_reviewer`). While it is true and the task is not approved, `allowedTransitions`
  excludes done-category statuses. This is the Jira workflow-condition pattern; GitHub
  required reviews are the analogue.
- **Attachments.** `delete_file` = Jira "Delete own attachments" (the uploader, `own`) plus
  "Delete all attachments" (project admin, `all`). `can.delete` is sent per attachment.
- **Work log.** `track_time` = Jira "Work on issues", held by any project member who works on
  the task; viewers and watchers do not log time.
- **Delete.** Jira-style ("Delete issues" / "Delete own issues"): reporter and project admin
  delete; others ask them in a comment. _old app: assignee/reviewer could file a delete request
  (`task-deletion.service.ts:38`) · EIOL: no request-to-delete workflow · why: neither Jira
  nor Linear has one (PM-P9)._

Old app: 8 task roles (`assigner, doer, checker, supporter, follower, manager, member,
guest`, `role-rules.ts:44`) and a per-project override table running only in shadow mode.
EIOL: 4 relations + one triage setting. Why: Jira/Linear need no more.

## 6. Elevated access

- **No silent bypass roles.** _Decided (owner, 27/11/2026), PM-P1._ Old app: `ceo`/`leader`
  bypassed task rules. EIOL: that bypass is dropped and replaced by a workspace-level grant `view_all_tasks` (read only), given and revoked only by the owner
  (`manage_grants`) to named people. Each grant and revoke writes an audit-log entry
  (`workspace.grant.created` / `workspace.grant.revoked`, readable under `view_audit_log`).
  Proposed (PM-P11): managers see their reports' tasks through an explicit "reports" relation
  from the org chart.
- **Support/superadmin** access is a separate, logged impersonation flow on the backend, never
  a flag the SPA reads.

## 7. API shape

Field names are camelCase, as in every spec (`openapi/task.json` is the real one).

```json
{
	"id": "tsk_123",
	"key": "ENG-42",
	"title": "…",
	"status": { "id": "st_2", "category": "in_progress" },
	"reviewRequired": true,
	"myRelations": ["reporter", "watcher"],
	"can": { "view": true, "edit": true, "assign": true, "review": false, "delete": true },
	"allowedTransitions": ["st_3"]
}
```

- `can` is an OpenAPI **object schema with required boolean properties**, one schema per
  entity (`TaskCan`, `ProjectCan`, `WorkspaceCan`); orval generates typed fields, so a renamed
  action breaks the build (ADR 0003).
- `myRelations` is for badges only, never for decisions.
- Lists compute `can` in a fixed number of queries per page (no N+1).
- Every write endpoint calls the same policy function as the serializer; a test per action
  asserts "`can.x === false` ⇒ the endpoint returns 403 with code `<ENTITY>_<X>_FORBIDDEN`",
  and "`can.view === false` ⇒ 404".

## 8. SPA usage

- The `(app)/[workspaceSlug]` layout `load` fetches `/me` once (TanStack Query, after the
  workspace check of ADR 0017); settings layouts check `me.workspace.can.*` and render a
  "no access" page (not a redirect loop) when false.
- Components read `entity.can.*` only. No `isAdmin`, no id comparisons.
- After a 403 the SPA refetches the entity (its `can` was stale) and shows the translated code.
  A 404 renders "not found", the same for missing and hidden objects.
- Hidden vs disabled: hide actions the user can never take; disable with a tooltip when it
  depends on state (e.g. "Task is closed"), per WAI-ARIA `aria-disabled` so it stays focusable.

## 9. Decisions

All open decisions are also collected in `decisions-pending.md`.

**Decided (owner, 27/11/2026)**

| #     | Decision                                                                                                                                                                         |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PM-P1 | Drop the old `ceo`/`leader` "sees everything" bypass; replace it with a `view_all_tasks` grant (read only) that only the owner gives (`manage_grants`), audit-logged (section 6) |
| PM-P3 | One main assignee plus many watchers; no "supporter" role — supporters become watchers, or sub-tasks for real work (Jira/Linear)                                                 |
| PM-P8 | 404 for anything the caller cannot view; 403 only for a visible object whose action is not allowed (GitHub)                                                                      |

**Proposed (owner to confirm)**

| #      | Decision                                                                  | Recommendation                                                                                 |
| ------ | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| PM-P2  | Workspace `guest` role                                                    | Add it (Linear/Notion model); project role capped at `member`                                  |
| PM-P4  | Separate "change due date" right (EIOL-specific)                          | No — due date is part of `edit` (Jira/Linear). Add it only if the owner names the product need |
| PM-P5  | Project members can assign/change status (triage)                         | Yes, restrictable per project (footnote 2, section 5)                                          |
| PM-P6  | Members may invite guests                                                 | Yes, owner can turn it off in settings                                                         |
| PM-P7  | Org-position deny cells                                                   | Do not port; if needed, express as project roles                                               |
| PM-P9  | No request-to-delete workflow                                             | Yes; reporter and project admin delete (Jira)                                                  |
| PM-P10 | Project visibility `workspace` / `private`, default `workspace`           | Yes (Linear private teams, GitHub private repos)                                               |
| PM-P11 | Managers see their reports' tasks through an org-chart "reports" relation | Yes, read only; it is a relation, not a role                                                   |

Chat, meeting, calendar, email and connector permissions get their own sections when those
modules are designed; they follow the same `can` pattern.

## Appendix A. Old app inventory (features to cover, not design)

Permission-gated features that exist in the old code. Paths under `~/Work_space/`; the line is
the main declaration; every row re-checked 27/11/2026.

| Feature                                                                                                                                       | Old file                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Workspace roles owner/admin/member                                                                                                            | `Eios/backend/src/common/services/workspace-role.resolver.ts:7`                                                                                        |
| User management (create, deactivate, remove)                                                                                                  | `Eios/backend/src/modules/users/services/user-write-policy.service.ts:21`                                                                              |
| Org units/positions with per-unit levels                                                                                                      | `Eios/backend/src/modules/departments/services/org-permission.service.ts:67`                                                                           |
| Per-position feature deny cells                                                                                                               | `Realtime/Task/src/modules/task/access/feature-permissions.ts:22`, `Eios/frontend/src/features/org/components/OrgFeaturePermissions.tsx:35`            |
| Project members and roles                                                                                                                     | `Realtime/Task/src/modules/project/project-member.service.ts:16`, `Realtime/Task/src/modules/project/project-permission.ts:9`                          |
| Task role matrix, 8 roles (shadow mode)                                                                                                       | `Realtime/Task/src/modules/task/access/role-rules.ts:43-44`, `Realtime/Task/src/modules/task/access/role-rules-shadow.ts:5`                            |
| Task visibility                                                                                                                               | `Realtime/Task/src/modules/task/access/task-access.ts:11`, `Realtime/Task/src/modules/task/access/task-visibility.ts:14`                               |
| Reassign / due / status guards                                                                                                                | `Realtime/Task/src/modules/task/access/task-assigner-rules.ts:17`; summary comment `role-rules.ts:17-26`                                               |
| Review / confirmation                                                                                                                         | `Realtime/Task/src/modules/task/review/completion-confirmation.ts:16`, `Realtime/Task/src/modules/task/review/task-review-decision.ts:20`              |
| Delete and delete request                                                                                                                     | `Realtime/Task/src/modules/task/task.service.ts:327` (`deleteTask`), `Realtime/Task/src/modules/task/deletion/task-deletion.service.ts:38` (`request`) |
| Task files, time tracking                                                                                                                     | `Realtime/Task/src/modules/task/collaboration/file.service.ts:19`, `Realtime/Task/src/modules/task/time-tracking/time-entry.service.ts:14`             |
| 10 admin pages `/manage/*` (departments, users, invitations, feature-flags, holidays, usage, billing, sessions, notifications, registrations) | `Eios/frontend/src/router.tsx:225-241`                                                                                                                 |
| Client permission object                                                                                                                      | `Eios/frontend/src/features/eios-task/data/roles.ts:6`, `Eios/frontend/src/features/eios-task/data/permissions/serverPermissions.ts:8`                 |

## Appendix B. Lessons from the old model

- **Two permission sources in the browser.** Task role flags are derived client-side
  (`features/eios-task/data/roles.ts:6`) next to a server permission map
  (`serverPermissions.ts:8`, `Record<string, boolean>`, untyped keys).
- **Matrix not enforced.** The role matrix ran in shadow mode after the real check
  (`role-rules-shadow.ts:5`).
- **Admin routes unguarded.** The `/manage/*` routes (`router.tsx:225-241`) are plain
  `element` entries with no guard wrapper.
- **No machine codes.** `Realtime/Task/src/modules/project/project.service.ts:54`
  (`assertOwnerOrAdmin`) throws `httpError(403, …)` with Vietnamese text and no code.
- **Two sources for workspace owner.** `workspace-role.resolver.ts:12` reads
  `workspaces.owner_id` before `workspace_memberships.role`.
- **Role names in the browser.** `isPrivilegedUser` (`Eios/frontend/src/hooks/useCurrentUser.ts:21`)
  checks `ceo`/`leader` client-side.
