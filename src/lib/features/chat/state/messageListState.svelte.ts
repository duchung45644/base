import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import { session } from '../../../core/session/session.svelte.ts';
import {
	createConversationQuery,
	createMessageListQuery,
	isNotFoundError
} from '../api/queries.ts';
import { buildTimeline, type TimelineEntry } from '../model/messageTimeline.ts';

const REFRESH_TIME_MS = 60_000;

/**
 * What a conversation screen needs: the conversation (header), its messages oldest first with day
 * separators, and a clock so "Today" turns into "Yesterday" while the screen stays open.
 * Construct it during component initialisation — queries need the component context.
 */
export class MessageListState {
	readonly conversation: ReturnType<typeof createConversationQuery>;
	readonly messages: ReturnType<typeof createMessageListQuery>;
	private tickMs = $state(Date.now());

	/** The conversation does not exist, or the caller is not in it: the server says 404 either way. */
	readonly notFound: boolean;
	/** The conversation or its first page of messages failed (not a 404): nothing to show. */
	readonly error: string | null;
	readonly isPending: boolean;
	/** Pages arrive newest first; the screen reads oldest first. */
	readonly timeline: TimelineEntry[];
	readonly hasOlder: boolean;
	readonly isLoadingOlder: boolean;
	readonly loadOlderFailed: boolean;

	// The derived values read the two queries, so they are assigned here, after the queries exist
	// (a field initialiser would run before the constructor has made them).
	constructor(getConversationId: () => string) {
		this.conversation = createConversationQuery(getConversationId);
		this.messages = createMessageListQuery(getConversationId);
		this.notFound = $derived(isNotFoundError(this.conversation.error));
		this.error = $derived(this.describeError());
		this.isPending = $derived(this.conversation.isPending || this.messages.isPending);
		this.timeline = $derived(
			buildTimeline(
				(this.messages.data?.pages.flatMap((page) => page.items) ?? []).toReversed(),
				Math.max(this.tickMs, this.messages.dataUpdatedAt),
				session.claims?.userId ?? null
			)
		);
		this.hasOlder = $derived(this.messages.hasNextPage);
		this.isLoadingOlder = $derived(this.messages.isFetchingNextPage);
		this.loadOlderFailed = $derived(this.messages.isFetchNextPageError);
	}

	private describeError(): string | null {
		if (this.notFound) return null;
		if (this.conversation.isLoadingError) return formatErrorMessage(this.conversation.error);
		if (this.messages.isLoadingError) return formatErrorMessage(this.messages.error);
		return null;
	}

	/** Starts the clock; returns what stops it (use as an $effect body). */
	startClock(): () => void {
		const timer = setInterval(() => (this.tickMs = Date.now()), REFRESH_TIME_MS);
		return () => clearInterval(timer);
	}

	retry(): void {
		void this.conversation.refetch();
		void this.messages.refetch();
	}

	/** Asks for the older page; a no-op while one is on its way or none is left. */
	loadOlder(): void {
		if (!this.messages.hasNextPage || this.messages.isFetchingNextPage) return;
		void this.messages.fetchNextPage();
	}
}
