# 0019. Workspace scope comes from the API path; the access token carries identity only

- Status: Accepted (owner, 2026-11-27, decision S-P11 option A)
- Amends: README "Backend contract" item 3, ADR 0013

## Context

A user belongs to several workspaces and EIOL puts the workspace in the URL (ADR 0017). The
server has to know which workspace a request acts on. Two options were compared in
`docs/sitemap.md` section 7: the workspace in the API path with an identity-only token (A), or
the workspace inside the access token (B, README item 3 as first written).

## Decision

Option A, as GitHub (`/repos/:owner/...`) and Linear do:

- Workspace-scoped endpoints live under `/api/workspaces/:workspace/...`.
- The access token identifies the user (and session) only; it carries no workspace.
- On every request the server checks membership of the path's workspace and computes `can`
  from the member's role there. Not a member, or no such workspace → 404 (PM-P8).
- The SPA's query keys stay scoped by user + workspace (ADR 0002).

## Consequences

- Several workspaces can be open in several tabs at once; switching is a navigation, with no
  token re-issue (S-P6).
- Removing a member takes effect on their next request, not when a token expires.
- The server does one membership lookup per request (cacheable per request/session).
- README contract item 3 is rewritten accordingly.

## Alternatives rejected

- B, workspace in the token: one workspace per browser session (all tabs share it), a token
  swap on every switch, and a removed member keeps access until the token expires.
