// Display rules of a conversation's message list, pure so they are tested once: which day
// separators appear and which messages are the caller's. The server sends data; words come from
// messages/.
import type { Message } from '../../../api/generated/chat/model/index.ts';

export type DayLabel = { kind: 'today' } | { kind: 'yesterday' } | { kind: 'date'; date: Date };

/** A message the caller has typed that the server has not confirmed yet (or refused). */
export interface OutgoingMessage {
	localId: string;
	text: string;
	status: 'sending' | 'failed';
}

export type TimelineEntry =
	| { kind: 'day'; key: string; day: DayLabel }
	| { kind: 'message'; key: string; message: Message; isMine: boolean }
	| { kind: 'outgoing'; key: string; outgoing: OutgoingMessage };

const startOfDay = (date: Date): number =>
	new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Calendar days in the viewer's time zone: 23:50 yesterday is "yesterday" at 00:10, not "now". */
export function describeDay(at: Date, now: Date): DayLabel {
	const daysAgo = Math.round((startOfDay(now) - startOfDay(at)) / 86_400_000);
	if (daysAgo <= 0) return { kind: 'today' };
	if (daysAgo === 1) return { kind: 'yesterday' };
	return { kind: 'date', date: at };
}

/**
 * The rows of the message list, oldest first: a day separator before the first message of each
 * calendar day, then the messages. `oldestFirst` must already be in that order.
 */
export function buildTimeline(
	oldestFirst: readonly Message[],
	nowMs: number,
	callerId: string | null
): TimelineEntry[] {
	const now = new Date(nowMs);
	const entries: TimelineEntry[] = [];
	let lastDay: number | null = null;
	for (const message of oldestFirst) {
		const sentAt = new Date(message.sentAt);
		const day = startOfDay(sentAt);
		if (day !== lastDay) {
			entries.push({ kind: 'day', key: `day-${day}`, day: describeDay(sentAt, now) });
			lastDay = day;
		}
		entries.push({
			kind: 'message',
			key: message.id,
			message,
			isMine: callerId !== null && message.sender.id === callerId
		});
	}
	return entries;
}

/** Unconfirmed messages go last, in the order they were typed: they are the newest by definition. */
export function appendOutgoing(
	entries: readonly TimelineEntry[],
	outbox: readonly OutgoingMessage[]
): TimelineEntry[] {
	return [
		...entries,
		...outbox.map((outgoing): TimelineEntry => ({
			kind: 'outgoing',
			key: outgoing.localId,
			outgoing
		}))
	];
}
