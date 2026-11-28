<script lang="ts">
	import { formatThemeLabel, THEMES } from '../../catalog/themes/themeList.ts';

	// Every theme side by side, each in its own frame so its menus, dialogs, tooltips and font
	// are the theme's too. The light/dark switch in the header applies to all of them.
</script>

<div class="grid gap-4 lg:grid-cols-2" data-testid="theme-grid">
	{#each THEMES as theme (theme)}
		<iframe
			src="/dev/theme-frame/{theme}"
			title={formatThemeLabel(theme)}
			class="h-[40rem] w-full rounded-xl ring-1 ring-border"
		></iframe>
	{/each}
</div>
