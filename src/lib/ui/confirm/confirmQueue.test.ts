import { describe, expect, it } from 'vitest';
import { confirm, confirmQueue } from './confirmQueue.svelte.ts';

describe('confirm', () => {
	it('resolves with the answer and shows waiting requests one at a time', async () => {
		const first = confirm({ title: 'Delete A?' });
		const second = confirm({ title: 'Delete B?' });
		expect(confirmQueue.current?.title).toBe('Delete A?');

		confirmQueue.settle(true);
		expect(await first).toBe(true);
		expect(confirmQueue.current?.title).toBe('Delete B?');

		confirmQueue.settle(false);
		expect(await second).toBe(false);
		expect(confirmQueue.current).toBeNull();
	});

	it('ignores a settle with nothing shown', () => {
		expect(() => confirmQueue.settle(true)).not.toThrow();
	});
});
