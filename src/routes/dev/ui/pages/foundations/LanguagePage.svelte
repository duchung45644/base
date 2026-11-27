<script lang="ts">
	import { getLocale, m } from '#lib/core/i18n/locale.ts';
	import Example from '../../catalog/Example.svelte';
	import LanguageSwitch from '../../catalog/LanguageSwitch.svelte';

	// A few of the words the app gives the design system through setUiText().
	const SAMPLES = $derived([
		['close', m.common_close()],
		['cancel', m.common_cancel()],
		['save', m.common_save()],
		['discardChangesTitle', m.common_discard_changes_title()],
		['selectedCount(3)', m.common_selected_count({ count: 3 })],
		['noRows', m.common_no_rows()]
	]);
</script>

<Example title="Choose (changes in place, no reload)">
	<LanguageSwitch />
	<span class="text-sm text-muted-foreground">current: {getLocale()}</span>
</Example>

<Example title="The design system's own words, in this language">
	<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
		{#each SAMPLES as [key, text] (key)}
			<dt><code class="text-xs text-muted-foreground">{key}</code></dt>
			<dd>{text}</dd>
		{/each}
	</dl>
</Example>
