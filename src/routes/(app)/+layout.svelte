<script lang="ts">
	import { QueryClientProvider } from '@tanstack/svelte-query';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { queryClient } from '#lib/core/query/queryClient.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import { registerCalendarEvents } from '#lib/features/calendar/index.ts';
	import { registerTaskEvents } from '#lib/features/task/index.ts';
	import { AppHeader } from '#lib/widgets/app-header/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let status = $state<'booting' | 'ready'>('booting');

	// No session: the sign-in page, coming back here after it (user-flows flow 1).
	function goToLogin(): void {
		const next = new URLSearchParams({ next: `${location.pathname}${location.search}` });
		void goto(resolve(`/(auth)/login?${next}`), { replaceState: true });
	}

	onMount(() => {
		const unregister = [registerTaskEvents(), registerCalendarEvents()];
		void (async () => {
			if (import.meta.env.DEV) {
				const { startMockBackend } = await import('../../mocks/browser.ts');
				await startMockBackend();
			}
			if (await bootAuth(goToLogin)) status = 'ready';
			else goToLogin();
		})();
		return () => unregister.forEach((stop) => stop());
	});
</script>

<QueryClientProvider client={queryClient}>
	{#if status === 'booting'}
		<p class="p-4 text-muted">{m.app_starting()}</p>
	{:else}
		<AppHeader />
		<main class="mx-auto grid max-w-3xl gap-4 p-4 md:grid-cols-2">
			{#key session.workspace}
				{@render children()}
			{/key}
		</main>
	{/if}
</QueryClientProvider>
