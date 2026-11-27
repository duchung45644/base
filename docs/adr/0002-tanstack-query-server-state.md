# 0002. TanStack Query holds all server state

- Status: Accepted
- Date: 2026-11-26

## Context

A multi-tenant SPA needs one owner for server state: caching, deduplication, background
refetch and invalidation. TanStack Query is built for exactly this: its docs separate server state
(remote, shared, can go stale) from client state, and give caching, deduplication, refetch and
invalidation for the former. Any shared cache in a
multi-user, multi-workspace app must be partitioned by identity, otherwise switching account or
workspace can show the previous scope's data. Partitioning the cache by identity prevents that
on the client; the server-side check stays the real control (permission-matrix principle 1).
Fact from the inventory: the old app had exactly this leak once (`Eios/.claude/skills/eios-frontend/SKILL.md`, line 26: "A real leak happened (19/10/2026)").

## Decision

`@tanstack/svelte-query` v6. Only `features/*/api` and `entities/*/api` create queries.
Every key is built with `scopedKey()`, prefixed `[userId, workspaceId]`. Cross-feature
invalidation goes through `core/events`.

## Consequences

- Switching user or workspace cannot show another scope's cached data.
- A feature never invalidates another feature's keys directly.

## Alternatives rejected

- Plain Svelte stores: no deduplication, background refetch or invalidation; each feature would
  rebuild them.
- SvelteKit `load`: in SPA mode it runs only on navigation, not on its own (no refetch on focus
  or after a mutation), and it has no shared cache across routes.

## Sources

`README.md` (Layers, Import rules); commit `f800f4e` (spike); memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
