# 0011. A `/dev/ui` workbench instead of Storybook, for now

- Status: Proposed (owner's acceptance not recorded)
- Date: 2026-11-27 (proposal); `/dev/ui` itself came from commit `664f7ff`, 26/11

## Context

The component library needs a place to see and test its parts (commit `664f7ff` added `/dev/ui`).

## Decision

Keep the dev-only `/dev/ui` page as the component catalog. E2E tests run directly on it, so it
is both documentation and a gate. Revisit when there are enough components to need search.

## Consequences

- No second build configuration to maintain.
- No per-prop docs or isolated stories.

## Alternatives rejected

Storybook (Svelte 5 works, but needs a second build config to maintain).

## Sources

Commit `664f7ff`; proposal in the 27/11 session (owner's acceptance not recorded in the repo).
