# 0003. API client generated from OpenAPI by orval; MSW as the fake backend

- Status: Accepted
- Date: 2026-11-26

## Context

The frontend must not work around backend gaps; only `src/lib/api/` may know the backend's
shape (`README.md`, Principle).

## Decision

Each backend service publishes a typed OpenAPI spec in `openapi/`. orval 8 generates
`src/lib/api/generated` (committed, never edited by hand). `npm run check:generated` fails CI
when generated code and spec differ. MSW 3 serves a fake backend for dev and e2e
(`src/mocks`); `check:budget` checks no mock code reaches `build/`.

## Consequences

- A module moves only when its service has a spec (backend contract item 1).
- No hand-written client for a missing spec.

## Alternatives rejected

Hand-written clients to work around a missing spec: refused by the owner ("no hand-written clients
for missing specs", memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)). Hand-written clients in general: not recorded. Other generators: not
recorded.

## Sources

`README.md` (scripts, Backend contract); commits `f800f4e`, `25051b8`; memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
