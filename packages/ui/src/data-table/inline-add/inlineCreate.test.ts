import { describe, expect, it } from 'vitest';
import type { FlatItem } from '../body/flattenRows.ts';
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

describe('InlineCreate.openInGroup', () => {
	it('places the input after the last row of the group, above the next group', () => {
		const group = (key: string): FlatItem<string> => ({
			kind: 'group',
			id: `group:${key}`,
			key,
			label: key,
			tone: 'neutral',
			count: 1,
			total: undefined,
			collapsed: false,
			rowIds: [],
			position: 1,
			siblingCount: 2
		});
		const row = (id: string, groupKey: string): FlatItem<string> => ({
			kind: 'row',
			id,
			row: id,
			depth: 0,
			parentId: undefined,
			groupKey,
			expandable: false,
			expanded: false,
			position: 1,
			siblingCount: 2
		});
		const items = [group('a'), row('a1', 'a'), row('a2', 'a'), group('b'), row('b1', 'b')];
		const create = new InlineCreate(() => undefined);
		create.openInGroup(items, 'a');
		expect(create.place).toMatchObject({ beforeItemId: 'group:b', target: { groupKey: 'a' } });
		create.openInGroup(items, 'b');
		expect(create.place?.beforeItemId).toBeUndefined();
	});
});
