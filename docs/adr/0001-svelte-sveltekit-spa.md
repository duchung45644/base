# 0001. Rebuild the frontend in Svelte 5 + SvelteKit, SPA mode

- Status: Accepted
- Date: 2026-11-26

## Context

Inventory fact: the React app (`Eios/frontend`) is disorganised: oversized files and duplicated helpers
(see `Eios/CLAUDE.md` sections 7 and 9.3). The backend is being rebuilt in parallel, so the
frontend is rebuilt too. The owner wanted better technology regardless of ecosystem size.

## Decision

A new app, EIOL, in Svelte 5 + SvelteKit with `adapter-static` (SPA mode, no server
rendering), in its own repo (`Work_space/Web`), with the layer structure in the README.

## Consequences

- Smaller ecosystem than React; some libraries need Svelte wrappers
  (`packages/ui/src/vendor/`; moved out of `src/lib/ui` by commit `98c9daf`).
- Nothing is ported file by file; each module is rewritten when its backend meets the contract.
- Structure is held by lint, not by the framework (see 0007).

## Alternatives rejected

- **Angular:** more code; Svelte chosen for less code and performance (memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)).
- **Solid, staying on React:** reasons not recorded. Open question.

## Sources

memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11); commit `620dc12` (scaffold); `README.md`.
