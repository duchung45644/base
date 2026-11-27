# 0015. Old URLs are kept exactly

- Status: Superseded by 0017 (2026-11-27)
- Date: 2026-11-26

## Decision

Routes under `src/routes/(app)/` keep the old app's URLs exactly (`README.md:84`:
"behind login; old URLs are kept exactly"; also memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11), "old URLs kept").

## Consequences

- Bookmarks and links in emails and chat keep working after a module moves.
- The route list is taken from the old router, `Eios/frontend/src/router.tsx`.

## Open questions

- The memory note states it in the "How to apply" line, which also carries the dropped nginx
  switch (0005). Whether it still holds for the standalone app is not re-confirmed; README says it does.

## Sources

`README.md` (Layers); memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
