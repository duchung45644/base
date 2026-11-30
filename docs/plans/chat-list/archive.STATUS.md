# Chat list, slice F — archive status

Executed on `feature/chat-archive`. Each step changed only the files named in `archive.md`; no other
file was needed and no push was made.

## Step 1 — the mock

`src/mocks/chat/chatHandlers.ts`: the overrides map now stores `isArchived` and `withOverrides`
applies it as it applies `isPinned`; the PATCH body merges it into the override and its response
goes through the same helper as the list. The list handler reads `filter` before searching, keeps
only archived rows for `archived` and drops them for every other value; `matchesFilter` has no
`archived` case.

Checks: `npx prettier --write src/mocks/chat/chatHandlers.ts`, `npm run check` (0 errors, 0
warnings), `npm run lint` (clean).
Commit: `e32e9e8 feat(mocks): chat archive`

## Step 2 — the words

`messages/chat/vi.json`, `messages/chat/en.json`: added exactly `chat_filter_archived`,
`chat_action_archive` and `chat_action_unarchive` with the values from the plan.

Checks: `npx prettier --write messages/chat/vi.json messages/chat/en.json`,
`npm run check:messages` (7 areas, vi and en have the same 218 keys), `npm run check` (0 errors,
0 warnings), `npm run lint` (clean).
Commit: `d7a45f0 feat(chat): archive wording`

## Step 3 — tab and menu

`ConversationFilterTabs.svelte`: `archived` is the last `FILTERS` entry, with a label function so it
follows a locale change. `ConversationRowMenu.svelte`: a third item after the read mark, with an
`$derived` label that switches between `chat_action_archive` and `chat_action_unarchive`, calling
`onChange({ isArchived: !conversation.isArchived })`.

Checks: `npx prettier --write src/lib/features/chat/components/ConversationFilterTabs.svelte
src/lib/features/chat/components/ConversationRowMenu.svelte` (unchanged), `npm run check` (0
errors, 0 warnings), `npm run lint` (clean).
Commit: `a617361 feat(chat): archived tab and archive action`

## Reuse and limits

No extra file was needed: `Conversation.isArchived`, `UpdateConversationRequest.isArchived` and
`ListConversationsFilter.archived` were already in the generated contract, which `ConversationChange`
and `ConversationFilter` re-export. The existing tabs and dropdown menu were extended, not replaced;
no new component, no new `any`, no lint exception, no attribution in commit messages.

## Not run

`npm run verify` and `npm run test:e2e` were not run: this session only permits the checks named in
the plan (`npm run check`, `npm run check:messages`, `npm run lint`, `npx prettier --write`) and the
git commands needed to stage and commit. `tests/e2e/chat-archive.test.ts` exists but could not be
executed here, so the end-to-end behaviour is unverified in this session.
