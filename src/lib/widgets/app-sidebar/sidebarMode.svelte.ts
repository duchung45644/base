import { createUserPreference } from '#lib/core/preferences/preferences.ts';

// The left sidebar is either wide (labels) or mini (icons only). A person who never chose gets
// mini, because the three-column chat needs the width. The choice is a per-user preference
// (ADR 0020): it lasts for the page's life until the server endpoint exists, then it follows
// the person.
export type SidebarMode = 'expanded' | 'mini';

export const DEFAULT_SIDEBAR_MODE: SidebarMode = 'mini';

export function parseSidebarMode(value: unknown): SidebarMode {
	return value === 'expanded' || value === 'mini' ? value : DEFAULT_SIDEBAR_MODE;
}

class SidebarModeState {
	mode = $state<SidebarMode>(DEFAULT_SIDEBAR_MODE);
	isExpanded = $derived(this.mode === 'expanded');

	readonly #preference = createUserPreference('sidebar-mode');
	/** The key the saved value was read from; a save goes back to it. */
	#key: string | null = null;

	/** Reads the saved choice; call once the session and workspace are known. */
	async restore(): Promise<void> {
		this.#key = this.#preference.key();
		if (!this.#key) return;
		this.mode = parseSidebarMode(await this.#preference.load(this.#key));
	}

	set(mode: SidebarMode): void {
		this.mode = mode;
		if (this.#key) void this.#preference.save(this.#key, mode);
	}

	toggle(): void {
		this.set(this.mode === 'expanded' ? 'mini' : 'expanded');
	}
}

export const sidebarMode = new SidebarModeState();
