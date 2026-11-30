<script lang="ts">
	import * as Select from '@eiol/ui/select';
	import { DEFAULT_THEME, formatThemeLabel, HEROUI_THEME, THEMES } from './themeList.ts';

	// A theme is the data-ui-theme attribute on <html> (tokens.css). Not remembered across reloads:
	// this is for comparing themes, and the app's theme is chosen in code (a standards change).
	let current = $state(DEFAULT_THEME);

	function selectTheme(value: string): void {
		current = value;
		if (value === HEROUI_THEME) delete document.documentElement.dataset.uiTheme;
		else document.documentElement.dataset.uiTheme = value;
	}
</script>

<Select.Root type="single" value={current} onValueChange={selectTheme}>
	<Select.Trigger size="sm" class="w-36" aria-label="Colour theme">
		{formatThemeLabel(current)}
	</Select.Trigger>
	<Select.Content>
		{#each THEMES as theme (theme)}
			<Select.Item value={theme} label={formatThemeLabel(theme)} />
		{/each}
	</Select.Content>
</Select.Root>
