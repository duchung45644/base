# Chat list, slice C — search

Claude already did the contract (`q` in `openapi/chat.json`, regenerated), the query key, the query
and `ConversationListState` (`query`, `isSearching`, `isRefreshing`, `startSearch()`): read
`src/lib/features/chat/state/conversationListState.svelte.ts`. Your part is the mock, the words
and the box. Read CLAUDE.md first; its rules are binding.

**Rules:** English code and comments. Svelte 5 runes. Words only through `m.chat_*()`
(`import { m } from '#lib/core/i18n/locale.ts'`). Tokens only, no literal colour. No
`eslint-disable`. `.svelte` at most 400 lines. Change ONLY the files named below. Before each
commit: `npm run check`, `npm run lint`, `npx prettier --write <files>`. Exact commit messages, no
attribution, never push. At the end write `docs/plans/chat-list/search.STATUS.md`.

**Read:** `src/mocks/chat/chatHandlers.ts`, `src/mocks/chat/chatSeed.ts`,
`src/lib/features/chat/components/ConversationList.svelte`,
`src/lib/features/chat/state/conversationListState.svelte.ts`, `messages/chat/vi.json`,
`messages/chat/en.json`, `packages/ui/src/input-group/SearchField.svelte`.

## Step 1 — the mock honours `q`

File: `src/mocks/chat/chatHandlers.ts`. After building `all` (and before paging), when
`url.searchParams.get('q')` is non-empty, keep only conversations whose `name` contains it,
ignoring case and accents (`normalize('NFD')` and strip `̀-ͯ`; also map `đ` to `d`), and
for a search sort by `updatedAt` only (the contract: pinning does not lift a match). Put the
matching in a small exported function `matchesSearch(name, term)` in the same file. Check:
`npm run check`. Commit: `feat(mocks): chat list search`

## Step 2 — the words

Files: `messages/chat/vi.json`, `messages/chat/en.json`. Add exactly these keys (same order in both):

| key                       | vi                                    | en                               |
| ------------------------- | ------------------------------------- | -------------------------------- |
| `chat_search_label`       | Tìm hội thoại                         | Search conversations             |
| `chat_search_placeholder` | Tìm kiếm người, nhóm…                 | Search people, groups…           |
| `chat_search_empty`       | Không có hội thoại nào khớp “{query}” | No conversations match “{query}” |

Check: `npm run check:messages`. Commit: `feat(chat): search wording`

## Step 3 — the box

File: `src/lib/features/chat/components/ConversationList.svelte`.

- Add `$effect(() => list.startSearch());` next to the clock effect.
- Above the scrolling list put the `SearchField` from `@eiol/ui/input-group` (see how
  `packages/ui/src/input-group/index.ts` exports it) with `bind:value={list.query}`,
  `placeholder={m.chat_search_placeholder()}`, `aria-label={m.chat_search_label()}`,
  `type="search"`. Wrap the box in a `px-4 py-3` div. The list keeps `flex-1 overflow-y-auto`, so
  the root becomes a `flex h-full flex-col` wrapper around the box and the existing scroller
  (move the root classes accordingly; the scroller must still be the `root` of the
  IntersectionObserver).
- Empty result: where `list.items.length === 0` is shown, if `list.isSearching` show
  `m.chat_search_empty({ query: list.query.trim() })` instead of `chat_list_empty`.
- `aria-busy` of the scroller also true while `list.isRefreshing`.
  Check: `npm run check`. Commit: `feat(chat): search box on the conversation list`
