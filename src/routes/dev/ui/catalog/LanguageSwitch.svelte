<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import { getLocale, locales, setLocale } from '#lib/core/i18n/locale.ts';

	// The language changes in place, as in the real header.
	const current = $derived(getLocale());
</script>

<div class="flex items-center gap-1" role="group" aria-label="Language">
	{#each locales as locale (locale)}
		<Button
			size="sm"
			variant={current === locale ? 'secondary' : 'ghost'}
			aria-pressed={current === locale}
			onclick={() => setLocale(locale)}
		>
			{locale.toUpperCase()}
		</Button>
	{/each}
</div>
