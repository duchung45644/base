<script lang="ts">
	import { QueryClientProvider } from '@tanstack/svelte-query';
	import { onMount } from 'svelte';
	import { ModeWatcher } from 'mode-watcher';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { queryClient } from '#lib/core/query/queryClient.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import { registerCalendarEvents } from '#lib/features/calendar/index.ts';
	import { registerTaskEvents } from '#lib/features/task/index.ts';
	import { Toaster } from '#lib/ui/sonner/index.ts';
	import { AppHeader } from '#lib/widgets/app-header/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let status = $state<'booting' | 'ready' | 'signed-out'>('booting');

	onMount(() => {
		const unregister = [registerTaskEvents(), registerCalendarEvents()];
		void (async () => {
			if (import.meta.env.DEV) {
				const { startMockBackend } = await import('../../mocks/browser.ts');
				await startMockBackend();
			}
			status = (await bootAuth(() => (status = 'signed-out'))) ? 'ready' : 'signed-out';
		})();
		return () => unregister.forEach((stop) => stop());
	});
</script>

<ModeWatcher />
<Toaster />
<QueryClientProvider client={queryClient}>
	{#if status === 'booting'}
		<p class="p-4 text-muted-foreground">{m.app_starting()}</p>
	{:else if status === 'signed-out'}
		<p class="p-4">{m.app_signed_out()}</p>
	{:else}
		<AppHeader />
		<main class="mx-auto grid max-w-3xl gap-4 p-4 md:grid-cols-2">
			{#key session.claims?.workspaceId}
				{@render children()}
			{/key}
		</main>
	{/if}
</QueryClientProvider>
