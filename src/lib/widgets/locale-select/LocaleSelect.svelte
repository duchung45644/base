<script lang="ts">
	import {
		getLocale,
		LOCALE_NAMES,
		locales,
		m,
		setLocale,
		type Locale
	} from '#lib/core/i18n/locale.ts';
	import * as Select from '@eiol/ui/select';

	// The language switch of the sign-in screens.
	interface Props {
		class?: string;
	}
	let { class: className = 'w-36' }: Props = $props();

	const locale = $derived(getLocale());
</script>

<Select.Root type="single" value={locale} onValueChange={(next) => setLocale(next as Locale)}>
	<Select.Trigger aria-label={m.shell_language()} class={className}>
		{LOCALE_NAMES[locale]}
	</Select.Trigger>
	<Select.Content>
		{#each locales as id (id)}
			<Select.Item value={id} label={LOCALE_NAMES[id]} />
		{/each}
	</Select.Content>
</Select.Root>
