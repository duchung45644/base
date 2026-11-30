// Messages of the fake Chat API. Every text is invented; times walk back from "now" so the list
// crosses day separators the same way a real one does.
import type { Message } from '../../lib/api/generated/chat/model/index.ts';

const MINUTE = 60_000;
const MESSAGE_COUNT = 45;
const STEP_MINUTES = 7;

interface SeedSender {
	id: string;
	displayName: string;
}

const ME: SeedSender = { id: 'user-1', displayName: 'Bạn' };
const LAN: SeedSender = { id: 'u-lan', displayName: 'Thu Lan' };

/** Newest first, because that is the order the messages endpoint pages in. */
export function buildMessages(conversationId: string, now: number): Message[] {
	// This conversation is the empty state: the header and hint are all it should show.
	if (conversationId === 'c-older-1') return [];

	return Array.from({ length: MESSAGE_COUNT }, (_, index): Message => {
		const number = index + 1;
		const kind = number % 9 === 0 ? 'image' : number % 11 === 0 ? 'file' : 'text';
		return {
			id: `${conversationId}-message-${number}`,
			kind,
			...(kind === 'text' ? { text: `Tin nhắn số ${number}` } : {}),
			sender: index % 2 === 0 ? ME : LAN,
			sentAt: new Date(now - index * STEP_MINUTES * MINUTE).toISOString()
		};
	});
}
