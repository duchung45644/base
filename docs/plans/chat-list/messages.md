# Chat conversation screen, slice I — header and message list (read only)

Open `/:workspace/chat/:conversationId`: a header and the messages, as the mockup (desktop: list on
the left, conversation beside it; phone: the conversation fills the screen with a back arrow).
Sending is the next slice. Read CLAUDE.md first; its rules are binding.

Claude already did the contract (`getConversation`, `listMessages`, `Message`, `Conversation.memberCount`,
regenerated), the pure model (`model/messageTimeline.ts`: day separators and `isMine`, tested), the
queries and `state/messageListState.svelte.ts` (`MessageListState`: `conversation`, `timeline`,
`isPending`, `notFound`, `error`, `hasOlder`, `isLoadingOlder`, `loadOlderFailed`, `startClock()`,
`retry()`, `loadOlder()`). Read them.

**Rules:** English code and comments. Svelte 5 runes. Words only through `m.chat_*()`
(`import { m } from '#lib/core/i18n/locale.ts'`); times with `formatTime`, dates with `formatDayMonth`
from `#lib/core/i18n/format.ts`. Tokens only, no literal colour. No `eslint-disable`. `.svelte` at
most 400 lines, at most 12 files in a folder. A component must not import from api/ or generated/
(types via the state file). Change ONLY the files named below. Before each commit: `npm run check`,
`npm run lint`, `npx prettier --write <files>`. Exact commit messages, no attribution, never push.
At the end write `docs/plans/chat-list/messages.STATUS.md`.

**Read:** `src/mocks/chat/chatHandlers.ts`, `src/mocks/chat/chatSeed.ts`,
`src/lib/features/chat/state/messageListState.svelte.ts`, `src/lib/features/chat/model/messageTimeline.ts`,
`src/lib/features/chat/components/ConversationList.svelte`, `src/lib/features/chat/index.ts`,
`src/lib/entities/person/index.ts`, `src/routes/(app)/[workspace]/chat/+layout.svelte`,
`src/routes/(app)/[workspace]/chat/[conversationId]/+page.svelte`, `messages/chat/en.json`,
`packages/ui/src/skeleton/skeleton.svelte`, `packages/ui/src/button/index.ts`,
`packages/ui/src/spinner/index.ts`, `src/lib/api/generated/chat/model/message.ts`.

## Step 1 — the mock

New file `src/mocks/chat/messageSeed.ts`: `buildMessages(conversationId, now): Message[]` (type from
`../../lib/api/generated/chat/model/index.ts`), newest first. Every text is invented. Rules:
conversation `c-older-1` has none (the empty state); every other has 45: alternate the sender between
`{ id: 'user-1', displayName: 'Bạn' }` (the caller; same id as chatSeed's ME) and
`{ id: 'u-lan', displayName: 'Thu Lan' }`, one every 7 minutes back from `now`, texts
`Tin nhắn số ${n}` plus, for every 9th, a kind `image` and for every 11th a kind `file` (no text).
File `src/mocks/chat/chatHandlers.ts`: two handlers after the same `guard` call as the others:
`GET */api/workspaces/:workspace/conversations/:conversationId` → the conversation as the list shows it
(reuse `listConversationsFor(workspace)` in the same file; unknown id → 404 `{ error: 'NOT_FOUND', message: 'No such conversation' }`)
and `GET …/conversations/:conversationId/messages` → unknown id 404; conversation `c-hr` fails with
500 `{ error: 'INTERNAL', message: 'Chat is down' }` for its first 4 calls (a module counter, like the
offline workspace), then works; otherwise page `buildMessages` by `cursor` (offset, same
encode/decode as the list) and `limit` (default 30) with `nextCursor`. File `src/mocks/chat/chatSeed.ts`:
`memberCount: 8` on groups (`seed.kind === 'group'`), in `buildConversations`.
Commit: `feat(mocks): chat messages`

## Step 2 — the words

Files `messages/chat/vi.json`, `messages/chat/en.json`. Add exactly:

| key                          | vi                                                            | en                                                     |
| ---------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| `chat_members_count`         | {count} thành viên                                            | {count} members                                        |
| `chat_day_today`             | Hôm nay                                                       | Today                                                  |
| `chat_day_yesterday`         | Hôm qua                                                       | Yesterday                                              |
| `chat_messages_label`        | Tin nhắn                                                      | Messages                                               |
| `chat_messages_empty_title`  | Chưa có tin nhắn nào                                          | No messages yet                                        |
| `chat_messages_empty_hint`   | Hãy gửi lời chào đầu tiên cho {name}.                         | Say hello to {name} first.                             |
| `chat_not_found_title`       | Không tìm thấy cuộc trò chuyện                                | Conversation not found                                 |
| `chat_not_found_hint`        | Cuộc trò chuyện này không tồn tại hoặc bạn không có trong đó. | This conversation doesn't exist, or you are not in it. |
| `chat_back_to_list`          | Về danh sách trò chuyện                                       | Back to conversations                                  |
| `chat_messages_failed_title` | Không tải được tin nhắn                                       | Couldn't load the messages                             |
| `chat_messages_failed_hint`  | Kiểm tra kết nối rồi thử lại.                                 | Check your connection and try again.                   |

Check: `npm run check:messages`. Commit: `feat(chat): conversation screen wording`

## Step 3 — header and bubble

New `src/lib/features/chat/components/ConversationHeader.svelte`. Props
`{ name: string; memberCount?: number; isAi: boolean }`. A `flex h-15 items-center gap-2 border-b
border-border px-2` bar: a back link (`<a>`, `md:hidden`, `size-11 inline-flex items-center
justify-center`, icon `@lucide/svelte/icons/chevron-left`, `aria-label={m.chat_back_to_list()}`,
`href={resolve('/(app)/[workspace]/chat', { workspace: getWorkspace() })}` with `resolve` from
`$app/paths` and `getWorkspace` from `#lib/core/session/session.svelte.ts`), `PersonAvatar` (size
`default`, person `{ id: name, displayName: name }`), and `<h1 class="truncate font-semibold">` with the
name; under it, only when `memberCount` is set, `text-xs text-muted` `m.chat_members_count({ count })`.

New `MessageBubble.svelte`. Props `{ message: Message; isMine: boolean }` (`Message` from
`#lib/api/generated/chat/model/index.ts`). Body text: kind text → `message.text`; image →
`m.chat_preview_image()`; file → `m.chat_preview_file()`. Time: `formatTime(new Date(message.sentAt))`.
Others' message: `flex max-w-[86%] gap-2`, a small `PersonAvatar` (`size="sm"`, person from the sender),
a column with caption `text-xs text-muted` `{sender name} · {time}` and the bubble
`rounded-2xl rounded-tl-sm bg-default px-3 py-2 text-foreground`. The caller's: `ml-auto flex
max-w-[86%] flex-col items-end gap-0.5`, the bubble `rounded-2xl rounded-br-sm bg-accent px-3 py-2
text-accent-foreground`, and the time under it `text-xs text-muted`. Long words break: `break-words
whitespace-pre-wrap`. Commit: `feat(chat): conversation header and message bubble`

## Step 4 — the list

New `MessageList.svelte`. Prop `{ list: MessageListState }` (type from `../state/messageListState.svelte.ts`).
Root `<div bind:this={scroller} role="log" aria-label={m.chat_messages_label()} aria-busy={list.isPending || list.isLoadingOlder} class="flex-1 overflow-y-auto p-4">`
with, in order: when `list.isPending` six skeleton bubbles (alternate left and right); else
when `list.notFound` a centred card (icon `@lucide/svelte/icons/message-square-off` if it exists, else
`message-square`; `<h2>` `chat_not_found_title`, `<p>` `chat_not_found_hint`, a link `chat_back_to_list`
to the chat list route as in the header); else when `list.error` a centred block with
`chat_messages_failed_title`, `chat_messages_failed_hint` and a `Button` (variant `outline`)
`m.chat_list_retry()` calling `list.retry()`; else when `list.timeline.length === 0` a centred
`chat_messages_empty_title` and `chat_messages_empty_hint({ name })` (the `name` is a prop `conversationName`);
else the timeline: at the top a sentinel div `bind:this={older}` showing a `Spinner` while
`list.isLoadingOlder`, or, when `list.loadOlderFailed`, the failed text `m.chat_messages_failed_title()`
and a small Retry button calling `list.loadOlder()`; then `<ul class="flex flex-col gap-3">` with one
`<li>` per `list.timeline` entry (key `entry.key`): a `day` entry is a centred `rounded-full bg-default
px-3 py-1 text-xs text-muted` chip (today → `chat_day_today`, yesterday → `chat_day_yesterday`, date →
`formatDayMonth(day.date)`); a `message` entry is a `MessageBubble`.
The scroll behaviour, exactly:

```ts
let scroller = $state<HTMLElement | null>(null);
let older = $state<HTMLElement | null>(null);
let jumped = false; // the first page has been scrolled to the newest message
let heightBefore = 0; // scrollHeight when an older page was asked for, 0 when none is pending

$effect(() => list.startClock());

// First page: show the newest message.
$effect(() => {
	if (!scroller || jumped || list.timeline.length === 0) return;
	scroller.scrollTop = scroller.scrollHeight;
	jumped = true;
});

// Ask for older messages when the top scrolls near; re-observes after every page.
$effect(() => {
	if (
		!scroller ||
		!older ||
		!jumped ||
		!list.hasOlder ||
		list.loadOlderFailed ||
		list.isLoadingOlder
	)
		return;
	const observer = new IntersectionObserver(
		(entries) => {
			if (!entries.some((entry) => entry.isIntersecting) || !scroller) return;
			heightBefore = scroller.scrollHeight;
			list.loadOlder();
		},
		{ root: scroller, rootMargin: '200px' }
	);
	observer.observe(older);
	return () => observer.disconnect();
});

// An older page landed above: keep the message the reader was looking at where it was.
$effect(() => {
	void list.timeline.length;
	if (!scroller || heightBefore === 0 || list.isLoadingOlder) return;
	const box = scroller;
	void tick().then(() => {
		box.scrollTop += box.scrollHeight - heightBefore;
		heightBefore = 0;
	});
});
```

(`import { tick } from 'svelte'`.) Commit: `feat(chat): message list with day separators and older pages`

## Step 5 — the screen and the routes

New `ConversationScreen.svelte`. Prop `{ conversationId: string }`. `const list = new MessageListState(() => conversationId);`
Root `<section class="flex h-full flex-col">`: when `list.notFound` only `MessageList` (it shows the
card; no header); else `ConversationHeader` (from `list.conversation.data`; while pending render the
header with an empty `name` skeleton: a `Skeleton class="h-5 w-32"` in place of the name is enough —
use `{#if list.conversation.data}…{:else}<div class="h-15 border-b border-border"></div>{/if}`),
then `MessageList` with `{list}` and `conversationName={list.conversation.data?.name ?? ''}`.
File `src/lib/features/chat/index.ts`: also `export { default as ConversationScreen } from './components/ConversationScreen.svelte';`.
File `src/routes/(app)/[workspace]/chat/[conversationId]/+page.svelte` (replace the placeholder):
`{#key page.params.conversationId}<ConversationScreen conversationId={page.params.conversationId} />{/key}`
with `page` from `$app/state` (the screen is a new component per conversation, so scroll and queries start clean).
File `src/routes/(app)/[workspace]/chat/+layout.svelte`: on a phone the open conversation replaces the
list. Import `page` from `$app/state`; `const open = $derived(Boolean(page.params.conversationId));`
the `<aside>` class becomes `... {open ? 'hidden md:flex' : 'flex'} w-full flex-col border-r border-border md:w-80 md:shrink-0`
(keep the existing classes, replace the `flex` that is there) and the right pane
`class="min-w-0 flex-1 {open ? 'block' : 'hidden md:block'}"`. Update the comments in those two route
files that say the conversation is a later slice.
Commit: `feat(chat): the conversation screen`
