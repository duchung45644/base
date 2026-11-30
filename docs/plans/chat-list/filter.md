# Chat list, slice D — filter tabs

Claude already did the contract (`filter` in `openapi/chat.json`, regenerated), the query key, the
query and `ConversationListState` (`filter`, `isFiltered`). Read
`src/lib/features/chat/state/conversationListState.svelte.ts`. Your part is the mock, the words and
the tabs. Read CLAUDE.md first; its rules are binding.

**Rules:** English code and comments. Svelte 5 runes. Words only through `m.chat_*()`
(`import { m } from '#lib/core/i18n/locale.ts'`). Tokens only, no literal colour. No
`eslint-disable`. `.svelte` at most 400 lines. Change ONLY the files named below. Before each
commit: `npm run check`, `npm run lint`, `npx prettier --write <files>`. Exact commit messages, no
attribution, never push. At the end write `docs/plans/chat-list/filter.STATUS.md`.

**Read:** `src/mocks/chat/chatHandlers.ts`, `src/lib/features/chat/components/ConversationList.svelte`,
`src/lib/features/chat/state/conversationListState.svelte.ts`, `messages/chat/vi.json`,
`messages/chat/en.json`, `packages/ui/src/tabs/index.ts`, `packages/ui/src/tabs/tabs.svelte`,
`packages/ui/src/tabs/tabs-list.svelte`, `packages/ui/src/tabs/tabs-trigger.svelte`,
`src/lib/api/generated/chat/model/listConversationsFilter.ts`.

## Step 1 — the mock honours `filter`

File: `src/mocks/chat/chatHandlers.ts`. After the search narrowing and before paging, apply
`url.searchParams.get('filter')`: `unread` keeps `unreadCount > 0`; `starred` keeps `isPinned`;
`people` keeps `!isAi`; `ai` keeps `isAi`; anything else keeps all. Put it in an exported
`matchesFilter(conversation, filter)` next to `matchesSearch`. Commit: `feat(mocks): chat list filter`

## Step 2 — the words

Files: `messages/chat/vi.json`, `messages/chat/en.json`. Add exactly these keys:

| key                   | vi                                   | en                   |
| --------------------- | ------------------------------------ | -------------------- |
| `chat_filter_label`   | Lọc hội thoại                        | Filter conversations |
| `chat_filter_all`     | Tất cả                               | All                  |
| `chat_filter_unread`  | Chưa đọc                             | Unread               |
| `chat_filter_starred` | Gắn sao                              | Starred              |
| `chat_filter_people`  | Người & nhóm                         | People & groups      |
| `chat_filter_ai`      | AI                                   | AI                   |
| `chat_filter_empty`   | Không có hội thoại nào trong mục này | Nothing in this tab  |

Check: `npm run check:messages`. Commit: `feat(chat): filter wording`

## Step 3 — the tabs

New file: `src/lib/features/chat/components/ConversationFilterTabs.svelte`. Props
`{ value: ConversationFilter; onChange: (value: ConversationFilter) => void }` (`ConversationFilter`, a type import from
`../state/conversationListState.svelte.ts`; a component must not import from api/ or generated/). It renders
`Tabs.Root` (controlled: `value`, `onValueChange`), `Tabs.List` with `aria-label={m.chat_filter_label()}`
(the list should scroll sideways on a narrow screen: `overflow-x-auto`), and one `Tabs.Trigger` per
filter in this order: all, unread, starred, people, ai, with the `chat_filter_*` words. No
`Tabs.Content`. Keep the trigger values as the filter strings; build the list from a const array.

File: `src/lib/features/chat/components/ConversationList.svelte`: put the tabs between the search box
and the list (`px-4 pb-2`), `value={list.filter}`, `onChange={(value) => (list.filter = value)}`.
Where the empty message is chosen: searching → `chat_search_empty`; else `list.isFiltered` →
`m.chat_filter_empty()`; else `chat_list_empty`. Commit: `feat(chat): filter tabs on the conversation list`
