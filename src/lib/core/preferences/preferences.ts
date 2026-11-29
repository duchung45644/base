// Per-viewer UI preferences (a table's column layout, a collapsed panel…), scoped to the
// signed-in user AND workspace, so one person's layout never shows up for another, nor in
// another workspace. Features call createUserPreference(); where the values live is a
// PreferenceStorage behind it.
//
// Storage today is in memory only: it lasts until the page reloads. The lint bans
// localStorage everywhere, and the conventional home for view settings is the server (Linear
// and Jira keep them per user there), so a durable backend is a "user preferences" endpoint
// plugged in as another PreferenceStorage — no caller changes.
import { session } from '../session/session.svelte.ts';

export interface PreferenceStorage {
	read: (key: string) => Promise<unknown>;
	write: (key: string, value: unknown) => Promise<void>;
}

export function createMemoryPreferenceStorage(): PreferenceStorage {
	const values = new Map<string, unknown>();
	return {
		// Copies both ways: a caller mutating its object must not change what is stored.
		read: async (key) => (values.has(key) ? structuredClone(values.get(key)) : undefined),
		write: async (key, value) => void values.set(key, structuredClone(value))
	};
}

/** One store per app run, shared by every preference. */
export const memoryPreferences = createMemoryPreferenceStorage();

export interface UserPreference {
	/** The storage key of the current user + workspace; null when nobody is signed in. */
	key: () => string | null;
	/** undefined when nothing is saved under that key. */
	load: (key: string) => Promise<unknown>;
	/** Writes to the key the value was read from, never to whoever is signed in now. */
	save: (key: string, value: unknown) => Promise<void>;
}

export interface PreferenceScope {
	userId: string;
	workspace: string;
}

export interface UserPreferenceOptions {
	storage?: PreferenceStorage;
	/** Who the preference belongs to; defaults to the session. null = nobody: nothing is kept. */
	scope?: () => PreferenceScope | null;
}

export function buildPreferenceKey(scope: PreferenceScope, name: string): string {
	return JSON.stringify([scope.userId, scope.workspace, name]);
}

function sessionScope(): PreferenceScope | null {
	const claims = session.claims;
	const { workspace } = session;
	return claims && workspace ? { userId: claims.userId, workspace } : null;
}

/** A named preference of the current user in the current workspace. The key is taken once per
 *  read and the save goes back to that key, so a workspace switch between the two can never
 *  write one workspace's value into another. */
export function createUserPreference(
	name: string,
	options: UserPreferenceOptions = {}
): UserPreference {
	const storage = options.storage ?? memoryPreferences;
	const scope = options.scope ?? sessionScope;
	return {
		key: () => {
			const owner = scope();
			return owner ? buildPreferenceKey(owner, name) : null;
		},
		load: (key) => storage.read(key),
		save: (key, value) => storage.write(key, value)
	};
}
