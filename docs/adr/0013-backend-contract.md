# 0013. A module moves only when its backend meets the contract; the client never works around it

- Status: Accepted
- Date: 2026-11-26

## Context

Owner, 26/11: "backend cần làm đúng trách nhiệm của backend" — the frontend does not work around
backend gaps (memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11); `Eios/CLAUDE.md` 9b).

## Decision

The backend contract in `README.md` (items 1-8): typed OpenAPI per service; machine error codes;
workspace scope in the access token; typed realtime events; API under its own prefix; refresh
token in an httpOnly cookie (0004); authentication by default; routing between old and new
backend versions is the backend's job, so the client never falls back from one endpoint to another
(item 8). Only `src/lib/api/` knows the backend's shape.

## Consequences

- Item 3 is amended by ADR 0019 (S-P11 option A, owner 27/11/2026): workspace scope comes
  from the API path; the access token carries identity only.
- Authorization follows `docs/permission-matrix.md`: every entity carries a server-computed
  `can` object; 404 when not viewable, 403 when viewable but forbidden (PM-P8, Decided, owner 27/11/2026).
- No hand-written client for a missing spec, no derived fields in the browser (0003).
- Migration order is set by backend readiness.

## Alternatives rejected

Client-side workarounds for missing fields or endpoints: refused by the owner (memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)).

## Open questions

- Which services meet the contract first; no schedule recorded.

## Sources

`README.md` (Principle, Backend contract); memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
