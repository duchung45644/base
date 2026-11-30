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
	private tickMs = $state(Date.now());
	/**
	 * "4 min ago" must keep moving, so rows read this, not their own clock. It never runs behind
	 * the moment the data arrived: the clock starts before the fetch, and a message the server
	 * stamped a minute before answering would otherwise read "now" until the next tick.
	 */
	clockMs = $derived(Math.max(this.tickMs, this.conversations.dataUpdatedAt));

	items = $derived(this.conversations.data?.items ?? []);
	error = $derived(
		this.conversations.isError ? formatErrorMessage(this.conversations.error) : null
	);

	/** Starts the clock; returns what stops it (use as an $effect body). */
	startClock(): () => void {
		const timer = setInterval(() => (this.tickMs = Date.now()), REFRESH_TIME_MS);
		return () => clearInterval(timer);
	}

	retry(): void {
		void this.conversations.refetch();
	}
}
