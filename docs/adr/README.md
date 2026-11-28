# Architecture Decision Records

One file per decision, numbered, never renumbered. A decision is changed by a new ADR that
supersedes the old one (the old one's Status becomes `Superseded by NNNN`), not by editing it.

| #                                               | Decision                                                                                         | Status                             | Date       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------- | ---------- |
| [0001](0001-svelte-sveltekit-spa.md)            | Svelte 5 + SvelteKit in SPA mode                                                                 | Accepted                           | 2026-11-26 |
| [0002](0002-tanstack-query-server-state.md)     | TanStack Query for server state                                                                  | Accepted                           | 2026-11-26 |
| [0003](0003-openapi-orval-msw.md)               | OpenAPI + orval generated client, MSW mocks                                                      | Accepted                           | 2026-11-26 |
| [0004](0004-token-storage.md)                   | Access token in memory, refresh token in httpOnly cookie                                         | Accepted                           | 2026-11-26 |
| [0005](0005-standalone-app.md)                  | Standalone app, no shared session or route switch with the old app                               | Accepted                           | 2026-11-26 |
| [0006](0006-eiol-ui-library.md)                 | `@eiol/ui` is a workspace library that never imports the app                                     | Accepted                           | 2026-11-26 |
| [0007](0007-rules-enforced-by-lint.md)          | Rules enforced by lint/CI, changed only in `standards:` commits                                  | Accepted                           | 2026-11-26 |
| [0008](0008-tailwind-tokens-shadcn.md)          | Tailwind v4 with tokens only + shadcn-svelte                                                     | Accepted                           | 2026-11-26 |
| [0009](0009-paraglide-named-keys.md)            | Paraglide i18n with named keys                                                                   | Accepted                           | 2026-11-26 |
| [0010](0010-sentry-no-pii.md)                   | Sentry with no PII                                                                               | Accepted                           | 2026-11-26 |
| [0011](0011-dev-ui-workbench.md)                | `/dev/ui` workbench instead of Storybook, for now                                                | Proposed                           | 2026-11-27 |
| [0012](0012-layers-and-import-rules.md)         | Layered folders, one-way imports, no feature-to-feature                                          | Accepted                           | 2026-11-26 |
| [0013](0013-backend-contract.md)                | Backend contract; no client-side workarounds or endpoint fallback                                | Accepted                           | 2026-11-26 |
| [0014](0014-name-eiol.md)                       | The app is named EIOL                                                                            | Accepted                           | 2026-11-26 |
| [0015](0015-old-urls-kept.md)                   | Old URLs are kept exactly                                                                        | Superseded by 0017                 | 2026-11-26 |
| [0016](0016-onepaper-and-topic.md)              | Documents via Onepaper iframe; topic + synapse merged                                            | Accepted                           | 2026-11-26 |
| [0017](0017-eiol-url-scheme.md)                 | EIOL designs its own URL scheme                                                                  | Accepted (scheme details Proposed) | 2026-11-27 |
| [0018](0018-old-app-is-inventory.md)            | The old app is a feature inventory, not a specification                                          | Accepted                           | 2026-11-27 |
| [0019](0019-workspace-scope-in-api-path.md)     | Workspace scope comes from the API path; the token carries identity only                         | Accepted                           | 2026-11-27 |
| [0020](0020-user-preferences-on-server.md)      | Per-user UI preferences are stored on the server                                                 | Accepted                           | 2026-11-27 |
| [0021](0021-public-site-sveltekit-prerender.md) | Public pages are built with SvelteKit prerendering, not a second framework                       | Accepted                           | 2026-11-27 |
| [0022](0022-browser-security-headers.md)        | Browser security: CSP in the page, other headers on the web server, sessions in HttpOnly cookies | Proposed                           | 2026-11-28 |

## Template

```markdown
# NNNN. Title (the decision, as a short sentence)

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context

What forced a decision. Facts, each with its source.

## Decision

What we do, in one or two paragraphs.

## Consequences

What becomes easier, what becomes harder, what we must now keep doing.

## Alternatives rejected

Each option and the reason it lost. "Not recorded" when the reason was not written down.

## Open questions

What is not known yet. Omit the section when there is none.

## Sources

Files, commits, notes this ADR is based on.
```
