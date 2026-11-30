import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import { createConversationListQuery } from '../api/queries.ts';

const REFRESH_TIME_MS = 60_000;

/**
 * What the conversation list needs: server data (through api/) and a clock for the relative
 * times. Components read this and never touch api/ themselves.
 * Construct it during component initialisation — queries need the component context.
 */
export class ConversationListState {
	readonly conversations = createConversationListQuery();
	/** "4 min ago" must keep moving, so rows read this, not their own clock. */
	nowMs = $state(Date.now());

	items = $derived(this.conversations.data?.items ?? []);
	error = $derived(
		this.conversations.isError ? formatErrorMessage(this.conversations.error) : null
	);

	/** Starts the clock; returns what stops it (use as an $effect body). */
	startClock(): () => void {
		const timer = setInterval(() => (this.nowMs = Date.now()), REFRESH_TIME_MS);
		return () => clearInterval(timer);
	}

	retry(): void {
		void this.conversations.refetch();
	}
}
