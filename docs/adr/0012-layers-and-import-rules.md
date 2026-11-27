# 0012. Layered folders with one-way imports; no feature imports another feature

- Status: Accepted
- Date: 2026-11-26

## Context

One-way dependencies between layers is the standard way to keep a large frontend changeable
(layered architecture; Feature-Sliced Design uses the same app/widgets/features/entities/shared
split). Without the rule, features import each other and shared logic gets copied instead of
moved down. Inventory fact: the old app duplicated helpers across feature folders
(`Eios/CLAUDE.md` 9.3). The owner set the
layers on 26/11, adding `entities/` and `core/events` (memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)).

## Decision

`src/lib` holds `api`, `core`, `entities`, `features`, `shared`, `widgets`; routes sit on top.
Imports go one way: routes -> widgets -> features -> entities -> core/shared (UI from `@eiol/ui`,
see 0006). A feature never imports another feature; an entity never imports features or another
entity. Cross-feature invalidation goes through `core/events`. Enforced by `eslint/architecture.js`.

## Consequences

- Shared logic must move down a layer before two features can use it.
- README Layers/Import rules still name a `ui` layer (see 0006); fix separately.

## Alternatives rejected

Not recorded.

## Sources

`README.md` (Layers, Import rules); `eslint/architecture.js`; memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
