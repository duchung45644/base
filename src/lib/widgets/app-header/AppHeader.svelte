<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getLocale, locales, m, setLocale, type Locale } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Select from '@eiol/ui/select';

	// Spike only: the list of workspaces would come from the backend.
	const WORKSPACES = ['acme', 'globex'];
	const LOCALE_NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

	const workspace = $derived(session.workspace ?? '');
	const locale = $derived(getLocale());
</script>

<header class="flex items-center justify-end gap-3 border-b border-border px-4 py-2">
	<Select.Root
		type="single"
		value={workspace}
		onValueChange={(id) =>
			id && id !== workspace && void goto(resolve('/(app)/[workspace]/tasks', { workspace: id }))}
	>
		<Select.Trigger aria-label={m.shell_workspace()} class="w-36">{workspace}</Select.Trigger>
		<Select.Content>
			{#each WORKSPACES as id (id)}
				<Select.Item value={id} label={id} />
			{/each}
		</Select.Content>
	</Select.Root>

	<Select.Root type="single" value={locale} onValueChange={(next) => setLocale(next as Locale)}>
		<Select.Trigger aria-label={m.shell_language()} class="w-36">
			{LOCALE_NAMES[locale]}
		</Select.Trigger>
		<Select.Content>
			{#each locales as id (id)}
				<Select.Item value={id} label={LOCALE_NAMES[id]} />
			{/each}
		</Select.Content>
	</Select.Root>
</header>
