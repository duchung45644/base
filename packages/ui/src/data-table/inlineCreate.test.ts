import { describe, expect, it } from 'vitest';
import { InlineCreate } from './inlineCreate.svelte.ts';

describe('InlineCreate.submit', () => {
	it('keeps text typed while a save is running', async () => {
		let resolve: (id: string) => void = () => {};
		const create = new InlineCreate(() => () => new Promise<string>((done) => (resolve = done)));
		create.open({ target: { parentId: null }, beforeItemId: undefined, depth: 0 });
		create.text = 'A';
		const saving = create.submit();
		create.text = 'B';
		resolve('new-a');
		await saving;
		expect(create.text).toBe('B');
		expect(create.place?.target).toMatchObject({ afterId: 'new-a' });
	});

	it('clears the saved text and reports the create', async () => {
		let created = 0;
		const create = new InlineCreate(
			() => async () => 'new-a',
			() => created++
		);
		create.open({ target: { parentId: null }, beforeItemId: undefined, depth: 0 });
		create.text = ' A ';
		await create.submit();
		expect(create.text).toBe('');
		expect(created).toBe(1);
	});
});
