# Chat list, slice E — pin and read marks

Claude already did the contract (`PATCH …/conversations/{conversationId}`, `updateConversation`, body
`UpdateConversationRequest { isPinned?, isUnread? }`, regenerated), `api/mutations.ts` and
`ConversationListState.change(id, change): Promise<boolean>` (true = done, false = refused; the
lists refetch themselves). Read them. Your part is the mock, the words and the row menu. Read
CLAUDE.md first; its rules are binding.

**Rules:** English code and comments. Svelte 5 runes. Words only through `m.chat_*()`
(`import { m } from '#lib/core/i18n/locale.ts'`). Tokens only, no literal colour. No
`eslint-disable`. `.svelte` at most 400 lines. A component must not import from api/ or
generated/ (types go through `../state/conversationListState.svelte.ts`, which exports
`ConversationChange`). Change ONLY the files named below. Before each commit: `npm run check`,
`npm run lint`, `npx prettier --write <files>`. Exact commit messages, no attribution, never push.
At the end write `docs/plans/chat-list/actions.STATUS.md`.

**Read:** `src/mocks/chat/chatHandlers.ts`, `src/mocks/chat/chatSeed.ts`,
`src/lib/features/chat/components/ConversationRow.svelte`,
`src/lib/features/chat/components/ConversationList.svelte`,
`src/lib/features/chat/state/conversationListState.svelte.ts`, `messages/chat/en.json`,
`packages/ui/src/dropdown-menu/index.ts`, `packages/ui/src/dropdown-menu/dropdown-menu-item.svelte`,
`packages/ui/src/dropdown-menu/dropdown-menu-trigger.svelte`, `packages/ui/src/button/index.ts`,
`packages/ui/src/sonner/index.ts`, `src/lib/api/generated/chat/model/updateConversationRequest.ts`.

## Step 1 — the mock remembers pins and read marks

File: `src/mocks/chat/chatHandlers.ts`. Keep a module-level
`const overrides = new Map<string, { isPinned?: boolean; isUnread?: boolean }>()` keyed
`${workspace}:${conversationId}`. After `buildConversations(Date.now())`, apply the overrides to each
item: `isPinned` replaces `isPinned`; `isUnread: true` sets `unreadCount` to `Math.max(unreadCount, 1)`,
`isUnread: false` sets it to 0. Add `http.patch('*/api/workspaces/:workspace/conversations/:conversationId', …)`
after the same `guard` call as the list: unknown conversation id → 404
`{ error: 'NOT_FOUND', message: 'No such conversation' }`; otherwise merge the body's fields into the
override and answer 200 with the conversation as the list would now show it (build it with the same
function the list uses, so the two cannot disagree: extract a small `listConversationsFor(workspace)`
helper from the list handler if you need to). The list sort already puts pinned first.
Commit: `feat(mocks): chat pin and read marks`

## Step 2 — the words

Files: `messages/chat/vi.json`, `messages/chat/en.json`. Add exactly:

| key                       | vi                                 | en                           |
| ------------------------- | ---------------------------------- | ---------------------------- |
| `chat_row_menu`           | Tuỳ chọn hội thoại                 | Conversation options         |
| `chat_action_pin`         | Ghim hội thoại                     | Pin conversation             |
| `chat_action_unpin`       | Bỏ ghim                            | Unpin                        |
| `chat_action_mark_read`   | Đánh dấu đã đọc                    | Mark as read                 |
| `chat_action_mark_unread` | Đánh dấu chưa đọc                  | Mark as unread               |
| `chat_action_failed`      | Không thực hiện được. Thử lại nhé. | Couldn't do that. Try again. |

Check: `npm run check:messages`. Commit: `feat(chat): pin and read mark wording`

## Step 3 — the menu

New file `src/lib/features/chat/components/ConversationRowMenu.svelte`. Props
`{ conversation: Conversation; onChange: (change: ConversationChange) => void }` (`Conversation` from
`#lib/api/generated/chat/model/index.ts` as ConversationRow does). A `DropdownMenu` (`@eiol/ui/dropdown-menu`)
whose trigger is an icon `Button` (variant `ghost`, size `icon-sm` or the smallest icon size that part
has; icon `@lucide/svelte/icons/ellipsis`) with `aria-label={m.chat_row_menu()}`. Two items:
pin/unpin (`conversation.isPinned ? chat_action_unpin : chat_action_pin`; calls
`onChange({ isPinned: !conversation.isPinned })`) and read/unread (`conversation.unreadCount > 0 ?
chat_action_mark_read : chat_action_mark_unread`; calls `onChange({ isUnread: conversation.unreadCount === 0 })`).

File `ConversationRow.svelte`: add prop `onChange: (change: ConversationChange) => void`. The row is
a link, and a button cannot sit inside a link, so wrap: a root `<div class="group relative">` that
holds the existing `<a>` (unchanged) and, as its sibling, an `absolute top-2 right-2` span with
`ConversationRowMenu`, shown with `opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
focus-within:opacity-100` and always shown on touch (`[@media(hover:none)]:opacity-100`). Move the
`bg-accent/10 | hover:bg-default` classes so the whole row keeps its look.

File `ConversationList.svelte`: pass `onChange={(change) => void applyChange(conversation.id, change)}`
where `applyChange` is `async` and does `if (!(await list.change(id, change))) toast.error(m.chat_action_failed())`
(`import { toast } from '@eiol/ui/sonner'`).
Commit: `feat(chat): pin and read mark menu on the conversation row`
