import { describe, expect, it } from 'vitest';
import type { Message } from '../../../api/generated/chat/model/index.ts';
import { appendOutgoing, buildTimeline, describeDay } from './messageTimeline.ts';

const message = (id: string, sentAt: string, senderId = 'u-2'): Message => ({
	id,
	kind: 'text',
	text: id,
	sender: { id: senderId, displayName: senderId },
	sentAt
});
const NOW = new Date(2026, 10, 30, 12, 0);

describe('describeDay', () => {
	it('calls the same calendar day today, even late at night', () => {
		expect(describeDay(new Date(2026, 10, 30, 0, 5), NOW)).toEqual({ kind: 'today' });
	});

	it('calls the day before yesterday, even minutes after midnight', () => {
		const lateYesterday = new Date(2026, 10, 29, 23, 59);
		expect(describeDay(lateYesterday, new Date(2026, 10, 30, 0, 10))).toEqual({
			kind: 'yesterday'
		});
	});

	it('gives the date for anything older', () => {
		const old = new Date(2026, 10, 20, 9, 0);
		expect(describeDay(old, NOW)).toEqual({ kind: 'date', date: old });
	});

	it('counts a clock slightly ahead of the server as today', () => {
		expect(describeDay(new Date(2026, 10, 30, 12, 5), NOW)).toEqual({ kind: 'today' });
	});
});

describe('buildTimeline', () => {
	it('puts one separator before the first message of each day', () => {
		const entries = buildTimeline(
			[
				message('a', new Date(2026, 10, 29, 9, 0).toISOString()),
				message('b', new Date(2026, 10, 29, 9, 5).toISOString()),
				message('c', new Date(2026, 10, 30, 8, 0).toISOString())
			],
			NOW.getTime(),
			null
		);
		expect(entries.map((e) => e.kind)).toEqual(['day', 'message', 'message', 'day', 'message']);
	});

	it('marks the caller’s own messages', () => {
		const entries = buildTimeline(
			[message('a', NOW.toISOString(), 'me'), message('b', NOW.toISOString(), 'u-2')],
			NOW.getTime(),
			'me'
		);
		const mine = entries.filter((e) => e.kind === 'message').map((e) => e.isMine);
		expect(mine).toEqual([true, false]);
	});

	it('marks nothing as the caller’s when there is no signed-in user', () => {
		const entries = buildTimeline([message('a', NOW.toISOString(), 'me')], NOW.getTime(), null);
		expect(entries.some((e) => e.kind === 'message' && e.isMine)).toBe(false);
	});

	it('returns nothing for no messages', () => {
		expect(buildTimeline([], NOW.getTime(), 'me')).toEqual([]);
	});
});

describe('appendOutgoing', () => {
	it('puts unconfirmed messages after the confirmed ones, in typing order', () => {
		const confirmed = buildTimeline([message('a', NOW.toISOString())], NOW.getTime(), null);
		const entries = appendOutgoing(confirmed, [
			{ localId: 'x', text: 'first', status: 'sending' },
			{ localId: 'y', text: 'second', status: 'failed' }
		]);
		expect(entries.map((e) => e.key)).toEqual([confirmed[0].key, 'a', 'x', 'y']);
		expect(entries.at(-1)).toMatchObject({ kind: 'outgoing', outgoing: { status: 'failed' } });
	});

	it('leaves the confirmed entries alone when nothing is waiting', () => {
		const confirmed = buildTimeline([message('a', NOW.toISOString())], NOW.getTime(), null);
		expect(appendOutgoing(confirmed, [])).toEqual(confirmed);
	});
});
