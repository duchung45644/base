import { createUserPreference } from '../preferences/preferences.ts';
import { applyUiTheme, DEFAULT_UI_THEME, parseUiTheme } from './uiThemes.ts';

// The person's colour theme, a per-user preference (ADR 0020): kept for the page's life until
// the server endpoint exists, then it follows the person. Light/dark is separate (mode-watcher).
class UiThemeState {
	theme = $state(DEFAULT_UI_THEME);

	readonly #preference = createUserPreference('ui-theme');
	/** The key the saved value was read from; a save goes back to it. */
	#key: string | null = null;

	/** Reads the saved choice and applies it; call once the session and workspace are known. */
	async restore(): Promise<void> {
		this.#key = this.#preference.key();
		if (!this.#key) return;
		this.theme = parseUiTheme(await this.#preference.load(this.#key));
		await applyUiTheme(this.theme);
	}

	async set(theme: string): Promise<void> {
		this.theme = parseUiTheme(theme);
		await applyUiTheme(this.theme);
		if (this.#key) void this.#preference.save(this.#key, this.theme);
	}
}

export const uiTheme = new UiThemeState();
