// Every theme file in packages/ui/src/themes, loaded by the catalog only (the app ships the
// default theme alone), so a theme added with `npm run theme:add` shows up with no edit.
const THEME_FILES = import.meta.glob('../../../../../../packages/ui/src/themes/*.css', {
	eager: true
});

export const DEFAULT_THEME = 'default';

/** Theme names: the default first, then each file's name. */
export const THEMES: readonly string[] = [
	DEFAULT_THEME,
	...Object.keys(THEME_FILES)
		.map((path) => path.split('/').pop()?.replace('.css', '') ?? '')
		.sort()
];

/** "modern-minimal" → "Modern Minimal". */
export function formatThemeLabel(name: string): string {
	return name
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}
