// Display rules of a conversation row, kept pure so they are tested once and the row component
// only words them. The server sends data (a preview kind, a timestamp); words come from messages.
import type { Conversation } from '../../../api/generated/chat/model/index.ts';

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

export type ActivityTime =
	| { kind: 'now' }
	| { kind: 'minutes'; count: number }
	| { kind: 'hours'; count: number }
	| { kind: 'date'; date: Date };

/** How long ago the last activity was: minutes, then hours, then the calendar date (as the old list). */
export function describeActivityTime(at: Date, now: Date): ActivityTime {
	const minutes = Math.floor((now.getTime() - at.getTime()) / MS_PER_MINUTE);
	if (minutes < 1) return { kind: 'now' }; // a clock a little ahead of the server counts as now
	if (minutes < MINUTES_PER_HOUR) return { kind: 'minutes', count: minutes };
	const hours = Math.floor(minutes / MINUTES_PER_HOUR);
	if (hours < HOURS_PER_DAY) return { kind: 'hours', count: hours };
	return { kind: 'date', date: at };
}

export type PreviewPrefix = { kind: 'you' } | { kind: 'sender'; name: string } | null;

/**
 * Who the preview line is attributed to: "You:" for the caller's message; the sender's name in a
 * group; nothing in a direct chat, where the other person is the whole conversation.
 */
export function describePreviewPrefix(
	conversation: Pick<Conversation, 'kind' | 'lastMessage'>,
	currentUserId: string | null
): PreviewPrefix {
	const sender = conversation.lastMessage?.sender;
	if (!sender) return null;
	if (sender.id === currentUserId) return { kind: 'you' };
	return conversation.kind === 'group' ? { kind: 'sender', name: sender.displayName } : null;
}
