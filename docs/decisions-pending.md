# Decisions pending

Every decision still **Proposed** in `docs/`, in one table, so the owner can answer in one
place. Each id is defined once, in the linked doc; answer by id ("S-P11: A", "PM-P5: yes").
When a row is decided, mark it in its doc as _Decided (owner, date)_ and move it to the list below.

| Id       | Question                                                        | Recommendation                                                                                                  | Doc                                                             |
| -------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| S-P1     | Redirect old links already sent?                                | None in the SPA; edge 301 to a backend resolver, 12 months                                                      | [sitemap §4](sitemap.md#4-old-urls)                             |
| S-P4     | Task key and moved tasks                                        | `<PREFIX>-<n>`, never reused; old key answers 200 with canonical `key`, client `history.replaceState` (not 301) | [sitemap §8](sitemap.md#8-decisions)                            |
| S-P8     | EIOS platform → `settings/ai`; AI comparison → marketing        | Confirm with product owner                                                                                      | [sitemap §8](sitemap.md#8-decisions)                            |
| S-P9     | Marketing pages to a separate site                              | Later, after migration                                                                                          | [sitemap §8](sitemap.md#8-decisions)                            |
| S-P10    | Sidebar order                                                   | Provisional until the sidebar inventory                                                                         | [sitemap §3](sitemap.md#3-navigation)                           |
| S-P12    | Mail URL carries the connected account                          | Yes (Gmail `/mail/u/0/`)                                                                                        | [sitemap §8](sitemap.md#8-decisions)                            |
| S-P13    | Rename route group `(guest)` to `(link)`                        | Yes                                                                                                             | [sitemap §8](sitemap.md#8-decisions)                            |
| PM-P2    | Workspace `guest` role                                          | Add it; project role capped at `member`                                                                         | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P4    | Separate "change due date" right                                | No; part of `edit` (Jira/Linear)                                                                                | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P5    | Project members can assign / change status                      | Yes, restrictable per project                                                                                   | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P6    | Members may invite guests                                       | Yes, owner can turn it off                                                                                      | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P7    | Port org-position deny cells?                                   | No; use project roles                                                                                           | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P9    | Request-to-delete workflow?                                     | No; reporter and project admin delete (Jira)                                                                    | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P10   | Project visibility `workspace` / `private`                      | Yes, default `workspace`                                                                                        | [permission-matrix §9](permission-matrix.md#9-decisions)        |
| PM-P11   | Managers see reports' tasks via an org-chart "reports" relation | Yes, read only                                                                                                  | [permission-matrix §6](permission-matrix.md#6-elevated-access)  |
| U3       | Guest RSVP adds "maybe"                                         | Yes                                                                                                             | [user-flows](user-flows.md#proposed-decisions-owner-to-confirm) |
| U5       | One WebSocket per tab, contract-4 events                        | Yes; SSE only if a proxy blocks WS                                                                              | [user-flows](user-flows.md#proposed-decisions-owner-to-confirm) |
| ADR 0011 | `/dev/ui` workbench instead of Storybook                        | Yes, for now                                                                                                    | [ADR 0011](adr/0011-dev-ui-workbench.md)                        |
| ADR 0017 | Does EIOL get its own domain?                                   | Owner's call; decides where the edge redirect (S-P1) runs                                                       | [ADR 0017](adr/0017-eiol-url-scheme.md)                         |

## Decided

- **Look and themes** (owner, 28–30/11/2026): HeroUI's look is the starting theme, drawn with
  HeroUI's component CSS on our tokens; the tweakcn themes stay selectable (`theme:add` maps
  them onto the same tokens). Fields may go borderless (a WCAG 1.4.11 exception, fields only);
  toggle controls keep a 3:1 off state. The HeroUI look is not the final design: a designer's
  theme replaces it later and HeroUI stays selectable, so every value is a token.
- **S-P3, S-P5, S-P6** (owner, 29/11/2026): slug `a-z0-9-`, 3–40 chars, reserved list, old slug
  redirects after a rename; `/join/:code` needs an account and membership; switching workspace
  is a client navigation (built: ADR 0019 branch).
- **U1, U2, U4, U6** (owner, 29/11/2026): workspace-nested REST with tasks by key as the starting
  OpenAPI shape; `Idempotency-Key` on create/send and `If-Match` on task edits; invite accept
  needs the invited email; the client reads `can` on each resource and the backend sends it.
- **PM-P1** (owner, 27/11/2026): the old "ceo/leader sees everything" bypass is dropped; a
  read-only `view_all_tasks` grant replaces it, given only by the owner, audit-logged.
- **PM-P3** (owner, 27/11/2026): one main assignee plus many watchers (Jira/Linear).
- **PM-P8** (owner, 27/11/2026): 404 when the caller cannot view; 403 only when the object is
  visible but the action is not allowed (GitHub).
- **S-P7** (owner, 27/11/2026): task detail opens as a peek over the list and has its own full
  page (Linear).
- **S-P11** (owner, 27/11/2026): option A — workspace from the API path, identity-only
  token (ADR 0019).
- **S-P2** (owner, 27/11/2026): ADR 0015 superseded by ADR 0017.
