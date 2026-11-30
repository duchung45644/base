// Catalog only: a tweakcn theme names a web font (Montserrat, Inter…) that the app does not
// ship, so the comparison would show the system font instead. Loads the theme's first sans
// family from Google Fonts once; system stacks (ui-sans-serif, system-ui…) are left alone.
const SYSTEM_FAMILIES = new Set([
	'ui-sans-serif',
	'system-ui',
	'sans-serif',
	'-apple-system',
	'BlinkMacSystemFont',
	'Segoe UI',
	'Roboto',
	'Arial',
	'Helvetica',
	// Bundled with the app (@fontsource-variable/inter), so nothing to fetch.
	'Inter Variable'
]);
const loaded = new Set<string>();

export function loadThemeFont(fontStack: string): void {
	const family = fontStack
		.split(',')[0]
		?.trim()
		.replace(/^['"]|['"]$/g, '');
	if (!family || SYSTEM_FAMILIES.has(family) || loaded.has(family)) return;
	loaded.add(family);
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;500;600;700&display=swap`;
	document.head.append(link);
}
