# STATUS — chat list, slice A (conversation rows)

Execution stopped at Step 2; only Step 1 was committed.

## Steps completed

### Step 1 — ConversationRow

- File: `src/lib/features/chat/components/ConversationRow.svelte` (new).
- `npm run check`: exited 0, 0 errors / 0 warnings (3058 files), before and after formatting.
- `npm run lint`: first run reported one error in the new file —
  `33:7 no-useless-assignment: The value assigned to 'body' is not used in subsequent statements`.
  Fixed by declaring `let body: string;` instead of initialising it to `''`; rerun exited 0 with no
  output.
- `npx prettier --write src/lib/features/chat/components/ConversationRow.svelte`: applied.
- Commit: `3d2273e feat(chat): conversation row` (exact message, no attribution, not pushed).

### Step 2 — ConversationList

- NOT COMMITTED. The in-progress edit was reverted; `ConversationList.svelte` is back to its
  committed placeholder so no lint-failing change is left in the tree.
- `npm run check`: exited 0, 0 errors / 0 warnings.
- `npm run lint`: exited 1 with one error:
  `src/lib/features/chat/components/ConversationList.svelte:7:46 error There is no policy allowing
  dependencies from elements of type "feature-components" and captured values: name="chat" to
  elements of type "feature-api" and captured values: name="chat"  boundaries/dependencies`.
- `npx prettier` was not run for this step because lint had not passed.

## Blocker — Step 2 needs a file the plan does not name

Required additional file: `src/lib/features/chat/state/chatListState.svelte.ts`
(alternative, less preferred: `src/lib/features/chat/index.ts`, to re-export the query factory).

Reason: Step 2 requires `const query = createConversationListQuery();` inside
`ConversationList.svelte`. The factory lives in `src/lib/features/chat/api/queries.ts`, and the
enforced architecture rule `boundaries/dependencies` (probe named "component reaches api/ past
state/" in `scripts/check-lint-rules.mjs`) forbids a `feature-components` file from importing a
`feature-api` file. Components may import only from `*-components`, `*-state`, `*-model`, `ui`,
`shared`, `entity-index`, and the i18n part of `core`.

The compliant pattern already used by tasks is a state class:
`TaskList.svelte` imports `TaskListState` from `../state/taskListState.svelte.ts`, and that state
class calls `createTaskListQuery()`. Note that calling `createQuery` directly outside `api/` is
also prohibited, so the existing `createConversationListQuery()` factory must stay in
`api/queries.ts` and be called from the new state module.

Adding `src/lib/features/chat/state/chatListState.svelte.ts` (or editing `index.ts`) would touch a
file the plan does not name, so execution stopped here as instructed instead of committing a
change that fails `npm run lint`.

## Other notes

- `tests/e2e/chat-list.test.ts` was untracked when work began and was not touched. It is no longer
  listed as untracked in the final status; the commit made here
  (`git diff HEAD~1 HEAD --stat`) contains only `ConversationRow.svelte`.
- No message keys were added or edited; all words come from existing `m.chat_*()` / `m.common_*()`.
- No push was performed.
