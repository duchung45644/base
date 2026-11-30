<script lang="ts">
	import { page } from '$app/state';
	import ThemeSample from '../../ui/catalog/themes/ThemeSample.svelte';
	import { loadThemeFont } from '../../ui/catalog/themes/themeFont.ts';
	import { DEFAULT_THEME, HEROUI_THEME } from '../../ui/catalog/themes/themeList.ts';

	// One theme as a whole page, for the catalog's side-by-side view (one iframe per theme).
	// A page of its own, not a themed block: overlays open in a portal on <body>, and only a
	// theme on <html> reaches them. Light/dark follows the catalog (mode-watcher's shared setting).
	const theme = $derived(page.params.theme ?? DEFAULT_THEME);

	$effect(() => {
		const root = document.documentElement;
		if (theme === HEROUI_THEME) delete root.dataset.uiTheme;
		else root.dataset.uiTheme = theme;
		loadThemeFont(getComputedStyle(root).getPropertyValue('--font-sans'));
	});
</script>

<main class="min-h-dvh bg-background text-foreground">
	<ThemeSample {theme} />
</main>
