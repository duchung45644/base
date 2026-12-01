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

/** What the preview line shows besides text: a small icon for the kind of message. */
export type PreviewIcon = 'image' | 'file' | 'voice' | 'call-audio' | 'call-video' | null;

/** The icon of the last message, and whether it is a call the caller missed (drawn red). */
export function describePreviewIcon(lastMessage: Conversation['lastMessage']): {
	icon: PreviewIcon;
	isMissedCall: boolean;
} {
	if (!lastMessage) return { icon: null, isMissedCall: false };
	switch (lastMessage.kind) {
		case 'image':
			return { icon: 'image', isMissedCall: false };
		case 'file':
			return { icon: 'file', isMissedCall: false };
		case 'voice':
			return { icon: 'voice', isMissedCall: false };
		case 'call':
			return {
				icon: lastMessage.call?.kind === 'video' ? 'call-video' : 'call-audio',
				isMissedCall: lastMessage.call?.isMissed ?? false
			};
		default:
			return { icon: null, isMissedCall: false };
	}
}

/** The "5+" of the old badge: counts above the cap are not worth the digits. */
export const UNREAD_BADGE_CAP = 5;
export function describeUnreadBadge(count: number): string {
	return count > UNREAD_BADGE_CAP ? `${UNREAD_BADGE_CAP}+` : String(count);
}
