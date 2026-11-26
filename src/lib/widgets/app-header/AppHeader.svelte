<script lang="ts">
	import { switchWorkspace } from '#lib/core/auth/auth.ts';
	import { getLocale, locales, m, setLocale, type Locale } from '#lib/core/i18n/locale.ts';
	import { CLASSIC_UI_PATH } from '#lib/core/routing/crossApp.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import { Button } from '#lib/ui/button/index.ts';
	import * as Select from '#lib/ui/select/index.ts';

	// Spike only: the list of workspaces would come from the backend.
	const WORKSPACES = ['acme', 'globex'];
	const LOCALE_NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

	const workspaceId = $derived(session.claims?.workspaceId ?? '');
	const locale = getLocale();
</script>

<header class="flex items-center justify-end gap-3 border-b border-border px-4 py-2">
	<!-- A full load: nginx clears the opt-in cookie and the old app answers from then on. -->
	<Button
		variant="ghost"
		size="sm"
		class="mr-auto"
		onclick={() => location.assign(CLASSIC_UI_PATH)}
	>
		{m.shell_back_to_classic()}
	</Button>
	<Select.Root
		type="single"
		value={workspaceId}
		onValueChange={(id) => id && id !== workspaceId && void switchWorkspace(id)}
	>
		<Select.Trigger aria-label={m.shell_workspace()} class="w-36">{workspaceId}</Select.Trigger>
		<Select.Content>
			{#each WORKSPACES as id (id)}
				<Select.Item value={id} label={id} />
			{/each}
		</Select.Content>
	</Select.Root>

	<Select.Root
		type="single"
		value={locale}
		onValueChange={(next) => next !== locale && void setLocale(next as Locale)}
	>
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
