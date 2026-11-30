# Chat list, slice A — the conversation rows

Owner, 30/11/2026: the old app's list (search + tabs + rows), rebuilt one small part at a time.
This slice is only the rows and their loading / empty / error states. No search, filter, tabs,
pin action or paging (later slices). Read CLAUDE.md first; its rules are binding.

**Rules:** English code and comments. Svelte 5 runes, TypeScript. Every word comes from
`m.chat_*()` / `m.common_*()` (`import { m } from '#lib/core/i18n/locale.ts'`); keys exist in
`messages/chat/vi.json` — read it, do NOT add keys or edit messages/. No colour, radius, shadow or
duration written literally: token classes only (`text-muted`, `bg-default`, `border-border`,
`text-foreground`…); the look is a temporary theme. Use `@eiol/ui` parts, no raw styled controls.
No `eslint-disable` (the config forbids inline disables). Navigation links:
`href={resolve('/(app)/[workspace]/chat/[conversationId]', { workspace, conversationId })}`.
Files at most 400 lines (.svelte). Before each commit: `npm run check` (fix every error in your
files), `npm run lint`, `npx prettier --write <files>`. Commit with the exact message, no
attribution line, never push. Change ONLY the files named below. At the end write
`docs/plans/chat-list/conversation-list.STATUS.md` (commits, check/lint results, anything skipped).

**Read (exact paths):** `src/lib/features/chat/model/conversationList.ts` (describeActivityTime,
describePreviewPrefix), `src/lib/features/chat/api/queries.ts` (createConversationListQuery),
`src/lib/api/generated/chat/model/conversation.ts`, `conversationPreview.ts`,
`messages/chat/vi.json`, `src/lib/entities/person/index.ts` (PersonAvatar),
`src/lib/entities/person/ui/PersonAvatar.svelte`, `packages/ui/src/avatar/index.ts`,
`packages/ui/src/badge/badge.svelte`, `packages/ui/src/skeleton/skeleton.svelte`,
`packages/ui/src/button/index.ts`, `src/lib/core/i18n/format.ts`,
`src/lib/core/session/session.svelte.ts`, `src/lib/features/task/components/TaskList.svelte`
(how a feature component uses its query and states), `src/routes/(app)/[workspace]/chat/+layout.svelte`.

## Step 1 — ConversationRow

File (new): `src/lib/features/chat/components/ConversationRow.svelte`.
Props: `{ conversation: Conversation; isSelected: boolean; now: Date }` (type from
`#lib/api/generated/chat/model/index.ts`).
One link (`<a>`) for the whole row, `aria-current="page"` when selected, `flex gap-3 px-4 py-3`,
selected `bg-accent/10`, otherwise `hover:bg-default`. Inside:

- Avatar: `PersonAvatar` (`person={{ id: conversation.id, displayName: conversation.name, avatarUrl: conversation.avatarUrl }}`,
  size `lg`) inside a `relative` span; when `conversation.isAi`, an `absolute -top-1 -right-1`
  `Badge` (variant `secondary`, `text-[0.625rem]`) with `m.chat_ai_badge()`.
- Right column (`min-w-0 flex-1`), three lines:
  1. name (`truncate`, `font-semibold` when `unreadCount > 0`, else `font-medium`) and, aligned
     right and not shrinking, the time (`text-xs text-muted`): from
     `describeActivityTime(new Date(conversation.lastMessage?.sentAt ?? conversation.updatedAt), now)`:
     now → `m.chat_time_now()`, minutes → `m.chat_time_minutes({ count })`, hours →
     `m.chat_time_hours({ count })`, date → `formatDate(date, { day: '2-digit', month: '2-digit' })`.
  2. only when `conversation.roleLabel`: that text, `text-xs text-muted truncate`.
  3. the preview line, and at its end the status:
     - preview text, `truncate text-sm text-muted` (`text-foreground font-medium` when unread):
       prefix from `describePreviewPrefix(conversation, session.claims?.userId ?? null)`:
       you → `m.chat_you_prefix()` + space; sender → `${name}: `; null → none. Body by
       `lastMessage.kind`: text → `lastMessage.text`; image → `m.chat_preview_image()`;
       file → `m.chat_preview_file()`. No lastMessage → render nothing for the line.
     - status (`shrink-0`): when `unreadCount > 0` a `Badge` (variant `default`, `rounded-full`)
       with the number and `aria-label={m.chat_unread_count({ count: unreadCount })}`; else when
       `isPinned` the `@lucide/svelte/icons/pin` icon (`size-4 text-muted`,
       `role="img" aria-label={m.chat_pinned()}`).
       Commit: `feat(chat): conversation row`

## Step 2 — ConversationList

File (replace the placeholder): `src/lib/features/chat/components/ConversationList.svelte`.

- `const query = createConversationListQuery();` selected id =
  `page.params.conversationId` (`import { page } from '$app/state'`).
- `now`: `$state(new Date())`, refreshed every 60 s with `setInterval` in `onMount`, cleared in the
  returned cleanup, so "4 min" keeps moving.
- Scroll container `flex-1 overflow-y-auto`, `aria-busy={query.isPending}`.
- pending: 6 rows of `Skeleton` shaped like a row (a `size-10 rounded-full` circle and two bars),
  no words.
- error: `m.common_load_failed()` (`text-muted`, centered, `p-6`) and a `Button`
  (variant `outline`) `m.chat_list_retry()` calling `query.refetch()`.
- success with no items: `m.chat_list_empty()` (`text-muted`, centered, `p-6`).
- success: `<ul>` of `<li>` each holding a `ConversationRow` (`isSelected={conversation.id === selectedId}`).
  Commit: `feat(chat): conversation list with loading, empty and error states`
