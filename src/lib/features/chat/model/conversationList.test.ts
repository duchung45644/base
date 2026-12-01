import { describe, expect, it } from 'vitest';
import {
	describeActivityTime,
	describePreviewIcon,
	describePreviewPrefix,
	describeUnreadBadge
} from './conversationList.ts';

const NOW = new Date('2026-11-30T12:00:00Z');
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

describe('describeActivityTime', () => {
	it('says now under a minute, and for a clock slightly ahead', () => {
		expect(describeActivityTime(minutesAgo(0), NOW)).toEqual({ kind: 'now' });
		expect(describeActivityTime(minutesAgo(-2), NOW)).toEqual({ kind: 'now' });
	});

	it('counts minutes up to an hour', () => {
		expect(describeActivityTime(minutesAgo(1), NOW)).toEqual({ kind: 'minutes', count: 1 });
		expect(describeActivityTime(minutesAgo(59), NOW)).toEqual({ kind: 'minutes', count: 59 });
	});

	it('counts whole hours up to a day', () => {
		expect(describeActivityTime(minutesAgo(60), NOW)).toEqual({ kind: 'hours', count: 1 });
		expect(describeActivityTime(minutesAgo(24 * 60 - 1), NOW)).toEqual({
			kind: 'hours',
			count: 23
		});
	});

	it('falls back to the date after a day', () => {
		const at = minutesAgo(24 * 60);
		expect(describeActivityTime(at, NOW)).toEqual({ kind: 'date', date: at });
	});
});

describe('describePreviewPrefix', () => {
	const sender = (id: string) => ({ id, displayName: `Name ${id}` });
	const preview = (id: string) => ({
		kind: 'text' as const,
		sender: sender(id),
		sentAt: NOW.toISOString()
	});

	it('is You for the caller own message, in a group and in a direct chat', () => {
		expect(describePreviewPrefix({ kind: 'group', lastMessage: preview('me') }, 'me')).toEqual({
			kind: 'you'
		});
		expect(describePreviewPrefix({ kind: 'direct', lastMessage: preview('me') }, 'me')).toEqual({
			kind: 'you'
		});
	});

	it('names the sender of someone else in a group', () => {
		expect(describePreviewPrefix({ kind: 'group', lastMessage: preview('lan') }, 'me')).toEqual({
			kind: 'sender',
			name: 'Name lan'
		});
	});

	it('has no prefix for the other person in a direct chat, or without a message', () => {
		expect(describePreviewPrefix({ kind: 'direct', lastMessage: preview('lan') }, 'me')).toBeNull();
		expect(describePreviewPrefix({ kind: 'group' }, 'me')).toBeNull();
	});

	it('does not claim a message as the caller when nobody is signed in', () => {
		expect(describePreviewPrefix({ kind: 'group', lastMessage: preview('lan') }, null)).toEqual({
			kind: 'sender',
			name: 'Name lan'
		});
	});
});

describe('describePreviewIcon', () => {
	const sender = { id: 'u', displayName: 'U' };
	const at = '2026-01-01T00:00:00Z';

	it('gives media kinds their icon and text none', () => {
		expect(describePreviewIcon({ kind: 'image', sender, sentAt: at }).icon).toBe('image');
		expect(describePreviewIcon({ kind: 'voice', sender, sentAt: at }).icon).toBe('voice');
		expect(describePreviewIcon({ kind: 'text', sender, sentAt: at }).icon).toBeNull();
		expect(describePreviewIcon(undefined).icon).toBeNull();
	});

	it('marks a missed call, by kind of call', () => {
		const call = { kind: 'call', sender, sentAt: at } as const;
		expect(describePreviewIcon({ ...call, call: { kind: 'video', isMissed: true } })).toEqual({
			icon: 'call-video',
			isMissedCall: true
		});
		expect(describePreviewIcon({ ...call, call: { kind: 'audio', isMissed: false } })).toEqual({
			icon: 'call-audio',
			isMissedCall: false
		});
	});
});

describe('describeUnreadBadge', () => {
	it('shows the number up to five and "5+" above', () => {
		expect(describeUnreadBadge(2)).toBe('2');
		expect(describeUnreadBadge(5)).toBe('5');
		expect(describeUnreadBadge(6)).toBe('5+');
	});
});
