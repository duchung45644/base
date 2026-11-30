// Every theme file in packages/ui/src/themes, loaded by the catalog only (the app ships the
// default theme alone), so a theme added with `npm run theme:add` shows up with no edit.
const THEME_FILES = import.meta.glob('../../../../../../packages/ui/src/themes/*.css', {
	eager: true
});

/** The app's theme (app.html). */
export const DEFAULT_THEME = 'eiol';
/** HeroUI's own values, which tokens.css holds: what shows when no theme is selected. */
export const HEROUI_THEME = 'heroui';

/** Theme names: the default first, HeroUI's, then the other files by name. */
export const THEMES: readonly string[] = [
	DEFAULT_THEME,
	HEROUI_THEME,
	...Object.keys(THEME_FILES)
		.map((path) => path.split('/').pop()?.replace('.css', '') ?? '')
		.filter((name) => name !== DEFAULT_THEME)
		.sort()
];

/** "modern-minimal" → "Modern Minimal". */
export function formatThemeLabel(name: string): string {
	if (name === HEROUI_THEME) return 'HeroUI';
	if (name === DEFAULT_THEME) return 'EIOL (default)';
	return name
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}
