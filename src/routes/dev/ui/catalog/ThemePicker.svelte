<script lang="ts">
	import { Button } from '@eiol/ui/button';
	// Loaded by the catalog only: the app ships the default theme alone.
	import '@eiol/ui/themes/hero.css';
	import '@eiol/ui/themes/modern-minimal.css';

	// A theme is the data-theme attribute on <html> (tokens.css). Not remembered across reloads:
	// this is for comparing themes, and the app's theme is chosen in code (a standards change).
	const THEMES = [
		{ value: '', label: 'Default' },
		{ value: 'hero', label: 'Hero' },
		{ value: 'modern-minimal', label: 'Minimal' }
	] as const;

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
