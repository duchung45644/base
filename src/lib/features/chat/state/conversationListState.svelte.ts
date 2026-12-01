import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import {
	type ConversationChange,
	createDeleteConversationMutation,
	createUpdateConversationMutation
} from '../api/mutations.ts';
import {
	type ConversationFilter,
	createConversationListQuery,
	prefetchMessages
} from '../api/queries.ts';

export type { ConversationChange, ConversationFilter };

const REFRESH_TIME_MS = 60_000;
const SEARCH_DEBOUNCE_MS = 300;

/**
 * What the conversation list needs: server data (through api/) and a clock for the relative
 * times. Components read this and never touch api/ themselves.
 * Construct it during component initialisation — queries need the component context.
 */
export class ConversationListState {
	/** What the search box holds, bound by the component. */
	query = $state('');
	/** The text the list is actually filtered by: `query`, trimmed, once typing has paused. */
	private term = $state('');
	/** The tab chosen above the list; applies at once, unlike the search text. */
	filter = $state<ConversationFilter>('all');
	readonly conversations = createConversationListQuery(
		() => this.term,
		() => this.filter
	);
	private tickMs = $state(Date.now());
	/**
	 * "4 min ago" must keep moving, so rows read this, not their own clock. It never runs behind
	 * the moment the data arrived: the clock starts before the fetch, and a message the server
	 * stamped a minute before answering would otherwise read "now" until the next tick.
	 */
	clockMs = $derived(Math.max(this.tickMs, this.conversations.dataUpdatedAt));

	items = $derived(this.conversations.data?.pages.flatMap((page) => page.items) ?? []);
	/** The first page failed: nothing to show. A failed later page keeps the rows and says so below. */
	error = $derived(
		this.conversations.isLoadingError ? formatErrorMessage(this.conversations.error) : null
	);
	hasMore = $derived(this.conversations.hasNextPage);
	isLoadingMore = $derived(this.conversations.isFetchingNextPage);
	loadMoreFailed = $derived(this.conversations.isFetchNextPageError);

	isSearching = $derived(this.term !== '');
	isFiltered = $derived(this.filter !== 'all');
	/** The rows on screen belong to the previous term while the new one loads. */
	isRefreshing = $derived(this.conversations.isPlaceholderData);

	/** Starts the clock; returns what stops it (use as an $effect body). */
	startClock(): () => void {
		const timer = setInterval(() => (this.tickMs = Date.now()), REFRESH_TIME_MS);
		return () => clearInterval(timer);
	}

	/**
	 * Follows `query` into `term` (use as an $effect body). Clearing the box applies at once: the
	 * list should not stay filtered for 300 ms after the text is gone.
	 */
	startSearch(): () => void {
		const text = this.query.trim();
		if (text === '') {
			this.term = '';
			return () => {};
		}
		const timer = setTimeout(() => (this.term = text), SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}

	private readonly update = createUpdateConversationMutation();

	/** Pins or unpins, marks read or unread. Resolves false when the server refused. */
	async change(id: string, change: ConversationChange): Promise<boolean> {
		try {
			await this.update.mutateAsync({ id, change });
			return true;
		} catch {
			return false;
		}
	}

	private readonly remove = createDeleteConversationMutation();

	/** Removes the conversation from the caller's list. Resolves false when the server refused. */
	async delete(id: string): Promise<boolean> {
		try {
			await this.remove.mutateAsync(id);
			return true;
		} catch {
			return false;
		}
	}

	/** The pointer is on a row: warm that conversation's messages. */
	prefetch(id: string): void {
		prefetchMessages(id);
	}

	retry(): void {
		void this.conversations.refetch();
	}

	/** Asks for the next page; a no-op while one is on its way or none is left. */
	loadMore(): void {
		if (!this.conversations.hasNextPage || this.conversations.isFetchingNextPage) return;
		void this.conversations.fetchNextPage();
	}
}
