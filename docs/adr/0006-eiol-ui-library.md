# 0006. `@eiol/ui` is a workspace library that never imports the app

- Status: Accepted
- Date: 2026-11-26

## Context

A design system kept as its own package with no dependency on the app is the usual shape
(GitHub Primer, Atlassian Design System, shadcn-style libraries): one component per concept,
reusable and testable on its own, and unable to reach into app state.
Inventory fact: the old app grew several copies of the same UI piece (`Avatar` x4, `initials()` x6;
`Eios/CLAUDE.md` 9.3).

## Decision

The design system is an npm workspace package, `packages/ui` = `@eiol/ui`. It never imports
`#lib/...` or `$app/...` (lint), never calls an API, has no words of its own (`setUiText()`),
and uses only colours from `tokens.css`. Source-only for now.

## Consequences

- Components know rows and columns, not tasks; features map their data onto them.
- Publishing to a registry needs a `svelte-package` build step first.
- **Stale README lines** (fix in a separate `standards:`/docs change): `README.md:91` still lists
  `ui/` under `src/lib`, and the Import rules (`README.md:101-104`) still list `ui` as a layer
  (`ui -> shared`, "core, ui"). `src/lib/ui` no longer exists (`ls src/lib`: api, assets, core,
  entities, features, shared, widgets).

## Alternatives rejected

Design system inside `src/lib/ui` of the app (previous layout, commit `98c9daf` moved it).

## Sources

`packages/ui/README.md`; `eslint/architecture.js`; commits `98c9daf`, `71c1eeb`.
