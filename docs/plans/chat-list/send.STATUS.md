# Chat sending slice — status

Completed on `feature/chat-send`, one commit per plan step:

1. `debe3dd` `feat(mocks): chat send message` — `src/mocks/chat/chatHandlers.ts` now accepts POSTs, keeps sent messages per workspace/conversation for GET, refuses a `#fail` text once, then accepts the retry (201 + `m-sent-<counter>`), and keeps the 404 for unknown conversations.
2. `d042e53` `feat(chat): composer wording` — the five composer/outgoing keys added to `messages/chat/vi.json` and `messages/chat/en.json`.
3. `b41239c` `feat(chat): message composer and outgoing bubble` — new `MessageComposer.svelte` (Enter sends, Shift+Enter newlines, no send while an IME is composing) and `OutgoingBubble.svelte` (sending/failed states, retry, `role="status"`), wired through `MessageList.svelte` (new `onRetry` prop, outgoing entries, scroll to newest) and `ConversationScreen.svelte`.

Checks before each commit: `npx prettier --write <files>`, `npm run check`, `npm run lint` — all exited 0. Step 2 also ran `npm run check:messages` (7 areas, vi/en with 234 matching keys).

No step needed a file outside the plan: the mock logic stayed in `chatHandlers.ts` and `OutgoingMessage` came from the existing `model/messageTimeline.ts`. No test files were changed because the plan names none; `npm run test:e2e` and `npm run verify` were not run under the current command permissions. Nothing was pushed.
