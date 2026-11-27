# 0020. Per-user UI preferences are stored on the server

- Status: Accepted (owner, 2026-11-27)

## Context

Tables keep a column layout per person (order, widths, hidden and pinned columns, sort), and
more preferences will follow (saved views, sidebar state). Lint forbids `localStorage` in the
app (tokens must never go there), and browser storage is per device anyway.

## Decision

Preferences are stored by the backend through a user-preferences API, as Linear and Jira store
view settings:

- `GET /api/workspaces/:workspace/me/preferences/:key` → `{ value, version, updatedAt }`
  (404 when never saved).
- `PUT /api/workspaces/:workspace/me/preferences/:key` with `{ value, version }`; the server
  rejects a stale `version` with 409 (`PREFERENCE_VERSION_CONFLICT`) so two tabs do not
  silently overwrite each other.
- Keys are namespaced by the client (`table:<tableId>`); the value is opaque JSON, size-capped
  by the server (e.g. 16 KB, `PREFERENCE_TOO_LARGE`).
- Scope: user + workspace (ADR 0019). Workspace-independent preferences (language, theme) use
  `/api/me/preferences/:key`.

In the SPA, `@eiol/ui` only exposes the layout object and a load/save adapter interface;
`src/lib/core/preferences` implements it over this API (debounced saves, query key scoped by
user + workspace). Until the endpoint exists, the in-memory implementation is used.

## Consequences

- Layout follows the user across devices and browsers.
- One more endpoint in the backend contract; the feature degrades to defaults when it fails.

## Alternatives rejected

- `localStorage`: per device, and would need a lint exception next to the token rule.
