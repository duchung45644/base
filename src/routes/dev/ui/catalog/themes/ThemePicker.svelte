<script lang="ts">
	import * as Select from '@eiol/ui/select';

	// Every theme file is loaded by the catalog only (the app ships the default theme alone), so
	// a theme added with `npm run theme:add` shows here with no edit.
	const THEME_FILES = import.meta.glob('../../../../../packages/ui/src/themes/*.css', {
		eager: true
	});
	const DEFAULT = 'default';

	const formatLabel = (name: string): string =>
		name.replace(
			/(^|-)(\w)/g,
			(_, dash: string, letter: string) => (dash ? ' ' : '') + letter.toUpperCase()
		);

	const THEMES = [
		DEFAULT,
		...Object.keys(THEME_FILES).map((path) => path.split('/').pop()?.replace('.css', '') ?? '')
	];

	// A theme is the data-theme attribute on <html> (tokens.css). Not remembered across reloads:
	// this is for comparing themes, and the app's theme is chosen in code (a standards change).
	let current = $state(DEFAULT);

	function selectTheme(value: string): void {
		current = value;
		if (value === DEFAULT) delete document.documentElement.dataset.theme;
		else document.documentElement.dataset.theme = value;
	}
</script>

<Select.Root type="single" value={current} onValueChange={selectTheme}>
	<Select.Trigger size="sm" class="w-36" aria-label="Colour theme">
		{formatLabel(current)}
	</Select.Trigger>
	<Select.Content>
		{#each THEMES as theme (theme)}
			<Select.Item value={theme} label={formatLabel(theme)} />
		{/each}
	</Select.Content>
</Select.Root>
