# Chat list, slice F — archive

Trash (deleting a conversation) is NOT in this slice: it is destructive and its rules (who can
restore, for how long) are not decided. Only archive: a conversation leaves the default list and
shows under a new "Archived" tab.

Claude already did the contract: `Conversation.isArchived`, `UpdateConversationRequest.isArchived`,
filter value `archived`, regenerated; the mock seed has one archived conversation (`c-archived`,
"Dự án đã xong"). Read CLAUDE.md first; its rules are binding.

**Rules:** as in `docs/plans/chat-list/actions.md` (English code, `m.chat_*()` words, tokens only, no
`eslint-disable`, components never import api/ or generated/, change only the files named, check +
lint + prettier before each commit, exact commit messages, no attribution, never push). At the end
write `docs/plans/chat-list/archive.STATUS.md`.

**Read:** `src/mocks/chat/chatHandlers.ts`, `src/lib/features/chat/components/ConversationFilterTabs.svelte`,
`src/lib/features/chat/components/ConversationRowMenu.svelte`, `messages/chat/en.json`,
`src/lib/api/generated/chat/model/listConversationsFilter.ts`.

## Step 1 — the mock

File `src/mocks/chat/chatHandlers.ts`. The overrides map also remembers `isArchived`; apply it like
`isPinned` (`isArchived` replaces the seed's). The PATCH handler merges `isArchived` from the body.
In the list handler, before the search and `matchesFilter`: when `filter` is `archived` keep only
archived conversations, for every other value drop the archived ones. `matchesFilter` gets no
`archived` case (the pre-step did it). Commit: `feat(mocks): chat archive`

## Step 2 — the words

Files `messages/chat/vi.json`, `messages/chat/en.json`. Add exactly:

| key                     | vi         | en        |
| ----------------------- | ---------- | --------- |
| `chat_filter_archived`  | Đã lưu trữ | Archived  |
| `chat_action_archive`   | Lưu trữ    | Archive   |
| `chat_action_unarchive` | Bỏ lưu trữ | Unarchive |

Check: `npm run check:messages`. Commit: `feat(chat): archive wording`

## Step 3 — tab and menu

`ConversationFilterTabs.svelte`: add `{ value: 'archived', label: () => m.chat_filter_archived() }` as
the last entry of `FILTERS`. `ConversationRowMenu.svelte`: a third item after the read mark:
`conversation.isArchived ? m.chat_action_unarchive() : m.chat_action_archive()`, selecting calls
`onChange({ isArchived: !conversation.isArchived })`.
Commit: `feat(chat): archived tab and archive action`
