import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import { session } from '../../../core/session/session.svelte.ts';
import {
	createConversationQuery,
	createMessageListQuery,
	isNotFoundError
} from '../api/queries.ts';
import { createSendMessageMutation } from '../api/mutations.ts';
import {
	appendOutgoing,
	buildTimeline,
	type OutgoingMessage,
	type TimelineEntry
} from '../model/messageTimeline.ts';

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
	/** Typed by the caller and not yet confirmed by the server, oldest first. */
	private outbox = $state<OutgoingMessage[]>([]);
	private readonly sender: ReturnType<typeof createSendMessageMutation>;
	/** Sends go one after another, so the server stores them in the order they were typed. */
	private queue: Promise<void> = Promise.resolve();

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
		this.sender = createSendMessageMutation(getConversationId);
		this.notFound = $derived(isNotFoundError(this.conversation.error));
		this.error = $derived(this.describeError());
		this.isPending = $derived(this.conversation.isPending || this.messages.isPending);
		this.timeline = $derived(
			appendOutgoing(
				buildTimeline(
					(this.messages.data?.pages.flatMap((page) => page.items) ?? []).toReversed(),
					Math.max(this.tickMs, this.messages.dataUpdatedAt),
					session.claims?.userId ?? null
				),
				this.outbox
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

	/** Shows the text at once as "sending" and delivers it; a refusal leaves it as "failed". */
	send(text: string): void {
		const trimmed = text.trim();
		if (trimmed === '') return;
		const localId = crypto.randomUUID();
		this.outbox.push({ localId, text: trimmed, status: 'sending' });
		this.enqueue(localId);
	}

	/** Tries a failed message again. */
	retrySend(localId: string): void {
		const item = this.outbox.find((entry) => entry.localId === localId);
		if (!item || item.status !== 'failed') return;
		item.status = 'sending';
		this.enqueue(localId);
	}

	private enqueue(localId: string): void {
		this.queue = this.queue.then(() => this.deliver(localId));
	}

	private async deliver(localId: string): Promise<void> {
		const item = this.outbox.find((entry) => entry.localId === localId);
		if (!item) return;
		try {
			await this.sender.mutateAsync(item.text);
		} catch {
			item.status = 'failed';
			return;
		}
		// Sent. Take the real message in before the placeholder goes, so the text never blinks out
		// and never shows twice; a failed refresh must not turn a delivered message into a failed one.
		try {
			await this.messages.refetch();
		} catch {
			// The next refresh brings it in.
		}
		this.outbox = this.outbox.filter((entry) => entry.localId !== localId);
	}
}
