# Chat list, slice D — filter tabs status

Executed `docs/plans/chat-list/filter.md` on branch `feature/chat-filter`.

## Step 1 — the mock honours `filter` — done

Reviewed the existing uncommitted change in `src/mocks/chat/chatHandlers.ts`: it imports the
generated `Conversation`, exports `matchesFilter(conversation, filter)` next to `matchesSearch`,
maps `unread`/`starred`/`people`/`ai` as specified and keeps all rows for an unknown filter. The
filter is applied after search narrowing and before paging, and paging/cursor length now comes from
`filtered` rather than `matches`. No correction needed.

- Checks: `npx prettier --write src/mocks/chat/chatHandlers.ts` (unchanged), `npm run check`,
  `npm run lint` — all exited 0.
- Commit: `1a1066d feat(mocks): chat list filter`

## Step 2 — the words — done

Added exactly the seven specified keys to `messages/chat/vi.json` and `messages/chat/en.json`.

- Checks: `npx prettier --write messages/chat/vi.json messages/chat/en.json` (unchanged),
  `npm run check:messages` ("vi, en have the same 151 keys"), `npm run check`, `npm run lint` —
  all exited 0.
- Commit: `af14304 feat(chat): filter wording`

## Step 3 — the tabs — done

Created `src/lib/features/chat/components/ConversationFilterTabs.svelte`: controlled `Tabs.Root`
(`value`, `onValueChange`), `Tabs.List` with `aria-label={m.chat_filter_label()}` and
`class="w-full overflow-x-auto"`, five triggers built from a const array in the specified order,
no `Tabs.Content`. Wired it into `ConversationList.svelte` between the search box and the list in
`px-4 pb-2`, and made an unfiltered-by-search empty result use `m.chat_filter_empty()`.

Reused `@eiol/ui/tabs` (catalogued at `/dev/ui/navigation/tabs`) and the existing
`ConversationFilter` type exported by `conversationListState.svelte.ts`; a new component was needed
because no chat filter tab component existed in `src/lib/features`. No new colours, no lint
exceptions, no words outside messages.

- Checks: `npx prettier --write` on both files (formatted `ConversationList.svelte`),
  `npm run check`, `npm run lint` — all exited 0. `ConversationFilterTabs.svelte` is 27 lines.
- Commit: `598e606 feat(chat): filter tabs on the conversation list`

## Not run / caveats

- `npm run verify` and `npm run test:e2e` were not run: this session's command permissions allow
  only `npm run check`, `npm run check:messages`, `npm run lint`, prettier and git commands. The
  plan's per-step checks all passed; the CLAUDE.md gate of `npm run verify` therefore remains
  unverified here.
- The e2e file `tests/e2e/chat-filter.test.ts` already exists (tab names, tab + search, mock
  filtering) and was not changed, but could not be executed under those permissions.
- No further files were changed and nothing was pushed.
