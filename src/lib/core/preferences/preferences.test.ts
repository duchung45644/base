import { describe, expect, it } from 'vitest';
import { createMemoryPreferenceStorage, createUserPreference } from './preferences.ts';

describe('createUserPreference', () => {
	it('keeps a value per user and workspace', async () => {
		const storage = createMemoryPreferenceStorage();
		let owner = { userId: 'u1', workspaceId: 'w1' };
		const layout = createUserPreference('table-layout:tasks', { storage, scope: () => owner });
		await layout.save({ order: ['a'] });
		expect(await layout.load()).toEqual({ order: ['a'] });

		owner = { userId: 'u1', workspaceId: 'w2' };
		expect(await layout.load()).toBeUndefined();
		owner = { userId: 'u2', workspaceId: 'w1' };
		expect(await layout.load()).toBeUndefined();
	});

	it('keeps nothing without a signed-in user', async () => {
		const storage = createMemoryPreferenceStorage();
		const layout = createUserPreference('x', { storage, scope: () => null });
		await layout.save({ a: 1 });
		expect(await layout.load()).toBeUndefined();
	});

	it('stores a copy, not the caller object', async () => {
		const storage = createMemoryPreferenceStorage();
		const pref = createUserPreference('x', {
			storage,
			scope: () => ({ userId: 'u', workspaceId: 'w' })
		});
		const value = { list: [1] };
		await pref.save(value);
		value.list.push(2);
		expect(await pref.load()).toEqual({ list: [1] });
	});
});
