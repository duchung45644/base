import { describe, expect, it } from 'vitest';
import {
	createMemoryPreferenceStorage,
	createUserPreference,
	type UserPreference
} from './preferences.ts';

/** The key of a preference whose scope is set in the test; fails the test if there is none. */
function keyOf(pref: UserPreference): string {
	const key = pref.key();
	if (key === null) throw new Error('expected a signed-in scope');
	return key;
}

describe('createUserPreference', () => {
	it('keys a value per user and workspace', async () => {
		const storage = createMemoryPreferenceStorage();
		let owner = { userId: 'u1', workspaceId: 'w1' };
		const layout = createUserPreference('table-layout:tasks', { storage, scope: () => owner });
		const first = keyOf(layout);
		await layout.save(first, { order: ['a'] });
		expect(await layout.load(first)).toEqual({ order: ['a'] });

		owner = { userId: 'u1', workspaceId: 'w2' };
		expect(layout.key()).not.toBe(first);
		expect(await layout.load(keyOf(layout))).toBeUndefined();
		owner = { userId: 'u2', workspaceId: 'w1' };
		expect(await layout.load(keyOf(layout))).toBeUndefined();
	});

	it('has no key without a signed-in user', () => {
		const layout = createUserPreference('x', { scope: () => null });
		expect(layout.key()).toBeNull();
	});

	it('saves to the key it is given, not to whoever is signed in now', async () => {
		const storage = createMemoryPreferenceStorage();
		let owner = { userId: 'u', workspaceId: 'a' };
		const pref = createUserPreference('x', { storage, scope: () => owner });
		const keyOfA = keyOf(pref);
		owner = { userId: 'u', workspaceId: 'b' };
		await pref.save(keyOfA, { from: 'a' });
		expect(await pref.load(keyOf(pref))).toBeUndefined();
		expect(await pref.load(keyOfA)).toEqual({ from: 'a' });
	});

	it('stores a copy, not the caller object', async () => {
		const storage = createMemoryPreferenceStorage();
		const pref = createUserPreference('x', {
			storage,
			scope: () => ({ userId: 'u', workspaceId: 'w' })
		});
		const value = { list: [1] };
		await pref.save(keyOf(pref), value);
		value.list.push(2);
		expect(await pref.load(keyOf(pref))).toEqual({ list: [1] });
	});
});
