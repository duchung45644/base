# Chat conversation screen, slice J — sending

Claude already did the contract (`createMessage`), the model (`OutgoingMessage`, `appendOutgoing`,
a timeline entry `kind: 'outgoing'`), the mutation and the state: `MessageListState.send(text)`,
`retrySend(localId)`; unconfirmed messages are `timeline` entries of kind `outgoing` with
`entry.outgoing: { localId, text, status: 'sending' | 'failed' }`. Read
`src/lib/features/chat/state/messageListState.svelte.ts` and `model/messageTimeline.ts`. Your part is
the mock, the words and the composer. Read CLAUDE.md first; its rules are binding.

**Rules:** as in `docs/plans/chat-list/messages.md` (English code, `m.chat_*()` words, tokens only, no
`eslint-disable`, components never import api/ or generated/, at most 400 lines per .svelte and 12
files per folder, change only the files named, check + lint + prettier before each commit, exact
commit messages, no attribution, never push). At the end write `docs/plans/chat-list/send.STATUS.md`.

**Read:** `src/mocks/chat/chatHandlers.ts`, `src/mocks/chat/messageSeed.ts`,
`src/lib/features/chat/components/MessageList.svelte`, `MessageBubble.svelte`, `ConversationScreen.svelte`,
`src/lib/features/chat/state/messageListState.svelte.ts`, `messages/chat/en.json`,
`packages/ui/src/textarea/index.ts`, `packages/ui/src/button/index.ts`.

## Step 1 — the mock

File `src/mocks/chat/chatHandlers.ts` (and, if you prefer the logic there, `messageSeed.ts`).
Keep `const sent = new Map<string, Message[]>()` keyed `${workspace}:${conversationId}` (newest
first). `GET …/messages`: the full list is `[...sent, ...buildMessages(id, now)]`, then paged as before.
`POST */api/workspaces/:workspace/conversations/:conversationId/messages` after the same `guard`:
unknown conversation → 404 as the GET does; a text that contains `#fail` is refused with 500
`{ error: 'INTERNAL', message: 'Chat is down' }` the FIRST time that exact text is posted (remember
it in a `Set`) and accepted the second time; otherwise store and answer 201 with
`{ id: 'm-sent-<counter>', kind: 'text', text, sender: { id: 'user-1', displayName: 'Bạn' }, sentAt: new Date().toISOString() }`.
Commit: `feat(mocks): chat send message`

## Step 2 — the words

Files `messages/chat/vi.json`, `messages/chat/en.json`. Add exactly:

| key                         | vi            | en              |
| --------------------------- | ------------- | --------------- |
| `chat_composer_label`       | Soạn tin nhắn | Write a message |
| `chat_composer_placeholder` | Nhập tin nhắn | Type a message  |
| `chat_send`                 | Gửi           | Send            |
| `chat_outgoing_sending`     | Đang gửi…     | Sending…        |
| `chat_outgoing_failed`      | Chưa gửi được | Not sent        |

Check: `npm run check:messages`. Commit: `feat(chat): composer wording`

## Step 3 — composer and outgoing bubble

New `src/lib/features/chat/components/MessageComposer.svelte`. Props `{ onSend: (text: string) => void }`.
A `<form class="flex items-end gap-2 border-t border-border p-3">` with `onsubmit` (preventDefault,
send, clear). A `Textarea` from `@eiol/ui/textarea` bound to a `$state('')`, `rows={1}`,
`maxlength={4000}`, `aria-label={m.chat_composer_label()}`, `placeholder={m.chat_composer_placeholder()}`,
class `field-sizing-content max-h-32 min-h-11 flex-1 resize-none`. Keyboard: Enter sends, Shift+Enter
is a new line, and Enter must do nothing while an input method is composing (Vietnamese Telex/VNI):

```ts
function onKeydown(event: KeyboardEvent) {
	if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
	event.preventDefault();
	submit();
}
function submit() {
	const text = value.trim();
	if (text === '') return;
	onSend(text);
	value = '';
}
```

A send `Button` (`type="submit"`, size `icon`, icon `@lucide/svelte/icons/send`, `size-4`,
`aria-label={m.chat_send()}`, `disabled={value.trim() === ''}`), `shrink-0`.

New `OutgoingBubble.svelte`. Props `{ outgoing: OutgoingMessage; onRetry: () => void }` (type from
`../model/messageTimeline.ts`: the model file is not api/ or generated/). Right-aligned like the
caller's bubble in `MessageBubble.svelte` (`ml-auto flex max-w-[86%] flex-col items-end gap-0.5`),
text with `break-words whitespace-pre-wrap`. Sending: bubble `rounded-2xl rounded-br-sm bg-accent px-3 py-2
text-accent-foreground opacity-70`, caption `text-xs text-muted` `m.chat_outgoing_sending()`. Failed:
bubble `rounded-2xl rounded-br-sm border border-danger bg-surface px-3 py-2 text-foreground`, and a row
`flex items-center gap-2 text-xs text-danger` with `m.chat_outgoing_failed()` and a `Button` (variant
`outline`, size `sm`) `m.chat_list_retry()` calling `onRetry`. Wrap the caption row in an element with
`role="status"` so a screen reader hears the state.

`MessageList.svelte`: new prop `onRetry: (localId: string) => void`; in the timeline `{#each}` add
`{:else}` (the entry is `outgoing`) rendering `<OutgoingBubble outgoing={entry.outgoing} onRetry={() => onRetry(entry.outgoing.localId)} />`
(keep `{:else if entry.kind === 'message'}` for the bubble). Scroll to the newest message when the
caller sends: count the `outgoing` entries and, when the count grows, scroll down after the DOM updates:

```ts
const waiting = $derived(list.timeline.filter((entry) => entry.kind === 'outgoing').length);
let lastWaiting = 0;
$effect(() => {
	const count = waiting;
	if (count > lastWaiting && scroller) {
		const box = scroller;
		void tick().then(() => (box.scrollTop = box.scrollHeight));
	}
	lastWaiting = count;
});
```

`ConversationScreen.svelte`: pass `onRetry={(id) => list.retrySend(id)}` to `MessageList`, and under it, when
not `list.notFound`, `<MessageComposer onSend={(text) => list.send(text)} />`.
Commit: `feat(chat): message composer and outgoing bubble`
