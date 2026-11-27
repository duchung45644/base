import { describe, expect, it } from 'vitest';
import { EarlyErrorQueue, type EarlyError } from './earlyErrorQueue.ts';

describe('EarlyErrorQueue', () => {
	it('hands queued errors over oldest first and empties itself', () => {
		const queue = new EarlyErrorQueue(5);
		queue.push({ error: 'first' });
		queue.push({ error: 'second', context: { route: '/tasks' } });
		const sent: EarlyError[] = [];
		queue.drain((item) => sent.push(item));
		expect(sent).toEqual([{ error: 'first' }, { error: 'second', context: { route: '/tasks' } }]);
		expect(queue.size).toBe(0);
	});

	it('keeps the first errors and drops the rest once full', () => {
		const queue = new EarlyErrorQueue(2);
		expect(queue.push({ error: 1 })).toBe(true);
		expect(queue.push({ error: 2 })).toBe(true);
		expect(queue.push({ error: 3 })).toBe(false);
		const sent: unknown[] = [];
		queue.drain((item) => sent.push(item.error));
		expect(sent).toEqual([1, 2]);
	});
});
