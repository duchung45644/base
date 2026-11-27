# 0010. Sentry error reporting with no personal data

- Status: Accepted
- Date: 2026-11-26

## Decision

Sentry is off unless `VITE_SENTRY_DSN` is set at build time; `VITE_APP_ENV` tags the events.
Sent: uncaught errors, SvelteKit `unknown` errors, failed queries and mutations. Not sent:
`ApiError` below 500. Collected: no cookies, headers, bodies or query strings (the realtime URL
carries a token); the user is identified by id and workspace id only. The e2e suite checks this.

## Consequences

- Source-map upload is not set up (needs a Sentry auth token in CI) — open.

## Alternatives rejected

Not recorded.

## Sources

`README.md` (Error reporting); `src/lib/core/monitoring/monitoring.ts` and `monitoring.test.ts`;
`tests/e2e/spike.test.ts` (reads `/__mock/sentry-events`, line 71); commit `e09a7e6` (it also added
the nginx switch, later removed). Commit `d881bd3` removed the switch and touched no monitoring
file (`git show --stat d881bd3`).
