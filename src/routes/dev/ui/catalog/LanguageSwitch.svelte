<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import { getLocale, locales, setLocale } from '#lib/core/i18n/locale.ts';

	// A language change reloads the app, as it does in the real header.
	const current = getLocale();
</script>

<div class="flex items-center gap-1" role="group" aria-label="Language">
	{#each locales as locale (locale)}
		<Button
			size="sm"
			variant={current === locale ? 'secondary' : 'ghost'}
			aria-pressed={current === locale}
			onclick={() => locale !== current && void setLocale(locale)}
		>
			{locale.toUpperCase()}
		</Button>
	{/each}
</div>
