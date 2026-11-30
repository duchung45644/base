<script lang="ts">
	import { getLocale, locales, m, setLocale, type Locale } from '#lib/core/i18n/locale.ts';
	import * as Select from '@eiol/ui/select';

	// The language switch, shared by the app header and the sign-in screens: a language is named
	// in its own words, whatever the current language is.
	const LOCALE_NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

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
