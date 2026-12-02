// The colour themes a person can choose (packages/ui/src/themes/*.css). A theme is the
// data-ui-theme attribute on <html>. The default is bundled in app.css; every other file is
// loaded on demand (a dynamic import, so its CSS is a separate chunk) — a person who never
// opens the picker downloads none of them, which keeps the first-load budget.
const THEME_LOADERS = import.meta.glob('../../../../packages/ui/src/themes/*.css');

/** The app's own theme (app.html, app.css). */
export const DEFAULT_UI_THEME = 'eiol';
/** HeroUI's own values (tokens.css): what shows when no theme is set. */
export const HEROUI_THEME = 'heroui';

/** The default first, HeroUI's, then the theme files by name, so a file added with theme:add shows up. */
export const UI_THEMES: readonly string[] = [
	DEFAULT_UI_THEME,
	HEROUI_THEME,
	...Object.keys(THEME_LOADERS)
		.map((path) => path.split('/').pop()?.replace('.css', '') ?? '')
		.filter((name) => name !== DEFAULT_UI_THEME)
		.sort()
];

/** "modern-minimal" → "Modern Minimal"; "heroui" → "HeroUI"; "eiol" → "EIOL". */
export function formatThemeName(name: string): string {
	if (name === HEROUI_THEME) return 'HeroUI';
	if (name === DEFAULT_UI_THEME) return 'EIOL';
	return name
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}

/** A stored value back to a known theme; anything else is the default. */
export function parseUiTheme(value: unknown): string {
	return typeof value === 'string' && UI_THEMES.includes(value) ? value : DEFAULT_UI_THEME;
}

/** Loads the theme's CSS (when it has its own file), then switches <html> to it. */
export async function applyUiTheme(name: string): Promise<void> {
	const theme = parseUiTheme(name);
	const load = Object.entries(THEME_LOADERS).find(([path]) => path.endsWith(`/${theme}.css`))?.[1];
	// Load first: setting the attribute before the CSS is there would flash the default tokens.
	if (load && theme !== DEFAULT_UI_THEME) await load();
	if (theme === HEROUI_THEME) delete document.documentElement.dataset.uiTheme;
	else document.documentElement.dataset.uiTheme = theme;
}
