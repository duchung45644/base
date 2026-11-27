# 0005. EIOL stands alone: no shared session, no route switch with the old app

- Status: Accepted
- Date: 2026-11-26

## Context

The first plan ran both apps side by side: nginx switched by a cookie (`eios_ui=next`) and
both shared one session (commit `e09a7e6`, tested in `c3245bf`).

## Decision

The owner reversed it: EIOL runs alone, with its own session and no nginx switch. The switch
code was removed (commit `d881bd3`) and lives only in git history.

## Consequences

- No coupling to the old app's auth or URLs; no nginx patch on the servers.
- Users move to EIOL as a whole, not per module. How and when is open.

## Alternatives rejected

Cookie-switched coexistence (`e09a7e6`): dropped by the owner; reason not recorded.

## Open questions

- The memory note's "How to apply" line still describes the dropped design ("nginx switches by
  cookie `eios_ui=next`… shared auth contract with the old app"); its later "26/11 later"
  paragraph supersedes it. The note should be corrected so readers do not follow the old line.

## Sources

Commits `e09a7e6`, `c3245bf`, `d881bd3`; `README.md` intro; memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
