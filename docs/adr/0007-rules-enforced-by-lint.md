# 0007. Rules are enforced by lint and CI, and change only in `standards:` commits

- Status: Accepted
- Date: 2026-11-26

## Context

In the old repo most rules are review rules with no enforcement (`Eios/CLAUDE.md` 7.1).

## Decision

Layering is enforced by ESLint (`eslint/architecture.js`); `npm run lint:rules` proves each
rule still catches its probe. `eslint-disable` comments are refused (`noInlineConfig`). Lint
config, Prettier, `tokens.css`, `scripts/check-*`, CI and hooks change only in commits whose
subject starts with `standards:`, checked in CI. `npm run verify` is the CI gate; the
pre-push hook runs it locally.

## Consequences

- A rule is followed or changed in the open; no silent exceptions.
- CI does not run today: the workflow exists but its self-hosted runner is not built
  (memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)). Until it is, the only enforcement is the pre-push hook, and only in a clone
  where `core.hooksPath` is set.
- **Stale README line:** `README.md:121` says the rules are "enforced by ESLint and CI (to be added
  in step 0)"; ESLint enforcement exists now, CI does not run. Fix in a `standards:`/docs change.

## Alternatives rejected

Review-only rules (the old repo's state).

## Sources

`README.md` (Rules are code); `eslint/architecture.js`; commit `a86ef42`.
