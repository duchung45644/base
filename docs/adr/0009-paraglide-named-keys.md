# 0009. Paraglide i18n with named keys; old `UI_TEXT_n` keys are not copied

- Status: Accepted
- Date: 2026-11-26

## Decision

Every user-facing word is a message in `messages/<area>/vi.json` (base) and `messages/<area>/en.json`
(one folder per key prefix since 30/11/2026, read through `pathPattern` as an array),
compiled by Paraglide. Keys are English and say where the text lives (`task_list_hide_done`).
Old keys like `UI_TEXT_1128` are not copied; a moving module gets named keys and keeps its
wording. Backend error codes map to messages in `core/errors`, typed so a missing one fails tsc.
`check:messages` checks every locale has exactly the keys of `vi`.

## Consequences

- Migration of a module includes renaming its texts.

## Alternatives rejected

Copying the old numbered keys: rejected (README "Text and languages"; memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)); reason not recorded.

## Sources

`README.md` (Text and languages); commits `4556acb`, `1db0f8d`; memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
