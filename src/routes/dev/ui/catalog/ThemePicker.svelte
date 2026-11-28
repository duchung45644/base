<script lang="ts">
	import { Button } from '@eiol/ui/button';

	// Every theme file is loaded by the catalog only (the app ships the default theme alone), so
	// a theme added with `npm run theme:add` shows here with no edit.
	const THEME_FILES = import.meta.glob('../../../../../packages/ui/src/themes/*.css', {
		eager: true
	});

	// A theme is the data-theme attribute on <html> (tokens.css). Not remembered across reloads:
	// this is for comparing themes, and the app's theme is chosen in code (a standards change).
	const THEMES = [
		{ value: '', label: 'Default' },
		...Object.keys(THEME_FILES).map((path) => {
			const value = path.split('/').pop()?.replace('.css', '') ?? '';
			return {
				value,
				label: value.replace(/(^|-)(\w)/g, (_, dash, c) => (dash ? ' ' : '') + c.toUpperCase())
			};
		})
	];

	let current = $state('');

	function selectTheme(value: string): void {
		current = value;
		if (value) document.documentElement.dataset.theme = value;
		else delete document.documentElement.dataset.theme;
	}
</script>

<div class="flex items-center gap-1" role="group" aria-label="Colour theme">
	{#each THEMES as { value, label } (value)}
		<Button
			size="sm"
			variant={current === value ? 'secondary' : 'ghost'}
			aria-pressed={current === value}
			onclick={() => selectTheme(value)}
		>
			{label}
		</Button>
	{/each}
</div>
