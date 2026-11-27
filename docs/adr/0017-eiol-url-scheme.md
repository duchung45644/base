# 0017. EIOL designs its own URL scheme

- Status: Accepted (owner, 27/11/2026); scheme details below are Proposed
- Date: 2026-11-27
- Supersedes: 0015

## Context

0015 kept the old app's URLs exactly. The owner reversed the basis on 27/11/2026: the old app
is only a feature inventory (0018), and EIOL is standalone with its own session and no route
switch (0005), so no old link is served by EIOL anyway. The old URLs mix Vietnamese segments
(e.g. `/thanh-toan`) and English ones, and are not workspace-scoped.

## Decision

EIOL's URLs are designed from conventions, not copied. The full route list, and the slug and
key rules, are in `docs/sitemap.md`; this ADR records the principles and points there.

- English, lowercase, kebab-case segments; plural nouns for collections (REST naming, as in
  GitHub `/:owner/:repo/issues/:number`). Linear uses singular (`/issue/ENG-123`); EIOL picks
  plural `/tasks/` to follow REST and GitHub.
- **Proposed (recommended):** workspace in the path, `/:workspace/...`, as Linear
  (`linear.app/<workspace>/...`), Notion and GitHub (`/:org`) do. (Slack's web client scopes by
  an opaque team id, `app.slack.com/client/<TEAM_ID>/...`, a different mechanism.) A link then
  opens in the right workspace, and switching workspace is a navigation that also partitions the
  query cache (0002). Slug rules: sitemap S-P3; cache and switch: sitemap S-P6; not-a-member
  gives 404: sitemap Errors and permission-matrix PM-P8 (Decided, owner 27/11/2026).
- **Proposed (recommended):** human-readable stable keys for shareable records
  (`/acme/tasks/ENG-42`) like Jira/Linear keys; opaque UUIDs only where no key exists. Key rules:
  sitemap S-P4.
- A task opened over a list is a peek at `?task=KEY` on that list, and the same task has a full
  page at `/:workspace/tasks/:key` (sitemap rule 4, S-P7, _Decided (owner, 27/11/2026)_). This is Linear's peek pattern; Jira's
  equivalent is `?selectedIssue=KEY`. Back closes the peek.
- Filters, sort and tab live in the query string, not in component state.
- Public and guest pages sit outside the workspace prefix in route groups `(public)`/`(guest)`;
  guest links carry a token that is single-purpose, expiring and revocable (OWASP), never a session.

### Workspace in the path and in the token

Decided (owner, 27/11/2026), S-P11 option A, ADR 0019: the API is path-scoped and the token
carries identity only (comparison in `docs/sitemap.md` section 7). A slug the user is not a member of,
or one that does not exist, answers 404 (PM-P8, Decided; GitHub private-repo behaviour), and
the backend never trusts the slug alone.

## Consequences

- Old bookmarks do not resolve in EIOL by themselves. Old app: its own URLs; EIOL: new scheme;
  why: standalone app with its own session (0005).
- **Proposed (recommended), same text as sitemap section 4 / S-P1:** links already sent
  (tasks, invitations, guest RSVP, meetings, chat join) are redirected at the edge (nginx or the
  old host) with a 301 to a backend resolver, for 12 months. The resolver supplies the
  workspace, which a static map cannot know. The SPA holds no redirect table.
- **Proposed:** whether EIOL gets its own domain. 0005 decides only its own session; the domain
  is the owner's call and decides where the edge redirect runs.
- `docs/sitemap.md` lists target routes; the old router (`Eios/frontend/src/router.tsx`) is used
  only to check that no feature is missing.

## Alternatives rejected

- Keep old URLs (0015): mixed languages, no workspace scope, ties EIOL's design to the old app.
- Workspace only in session/header (no path segment): links do not carry the workspace; a shared
  link opens in whichever workspace is current.

## Sources

Owner directive 27/11/2026; ADR 0005, 0015, 0018; `docs/sitemap.md` (full scheme).
