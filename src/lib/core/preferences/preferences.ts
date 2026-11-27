// Per-viewer UI preferences (a table's column layout, a collapsed panel…), scoped to the
// signed-in user AND workspace, so one person's layout never shows up for another, nor in
// another workspace. Features call createUserPreference(); where the values live is a
// PreferenceStorage behind it.
//
// Storage today is in memory only: it lasts until the page reloads. The lint bans
// localStorage everywhere, and the conventional home for view settings is the server (Linear
// and Jira keep them per user there), so a durable backend is a "user preferences" endpoint
// plugged in as another PreferenceStorage — no caller changes.
import { session, type SessionClaims } from '../session/session.svelte.ts';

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
	/** undefined when nothing is saved, or nobody is signed in. */
	load: () => Promise<unknown>;
	save: (value: unknown) => Promise<void>;
}

export interface UserPreferenceOptions {
	storage?: PreferenceStorage;
	/** Who the preference belongs to; defaults to the session. null = nobody: nothing is kept. */
	scope?: () => Pick<SessionClaims, 'userId' | 'workspaceId'> | null;
}

export function buildPreferenceKey(
	scope: Pick<SessionClaims, 'userId' | 'workspaceId'>,
	name: string
): string {
	return JSON.stringify([scope.userId, scope.workspaceId, name]);
}

/** A named preference of the current user in the current workspace (read at each call, so a
 *  workspace switch reads that workspace's value). */
export function createUserPreference(
	name: string,
	options: UserPreferenceOptions = {}
): UserPreference {
	const storage = options.storage ?? memoryPreferences;
	const scope = options.scope ?? (() => session.claims);
	return {
		load: async () => {
			const owner = scope();
			return owner ? storage.read(buildPreferenceKey(owner, name)) : undefined;
		},
		save: async (value) => {
			const owner = scope();
			if (owner) await storage.write(buildPreferenceKey(owner, name), value);
		}
	};
}
