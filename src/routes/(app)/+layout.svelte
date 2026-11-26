<script lang="ts">
	import { QueryClientProvider } from '@tanstack/svelte-query';
	import { onMount } from 'svelte';
	import { bootAuth, switchWorkspace } from '#lib/core/auth/auth.ts';
	import { queryClient } from '#lib/core/query/queryClient.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import { registerCalendarEvents } from '#lib/features/calendar/index.ts';
	import { registerTaskEvents } from '#lib/features/task/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let status = $state<'booting' | 'ready' | 'signed-out'>('booting');

	// Spike only: the list of workspaces would come from the backend.
	const WORKSPACES = ['acme', 'globex'];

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

<QueryClientProvider client={queryClient}>
	{#if status === 'booting'}
		<p>Starting…</p>
	{:else if status === 'signed-out'}
		<p>Signed out.</p>
	{:else}
		<header>
			<label>
				Workspace
				<select
					value={session.claims?.workspaceId}
					onchange={(e) => switchWorkspace(e.currentTarget.value)}
				>
					{#each WORKSPACES as id (id)}<option value={id}>{id}</option>{/each}
				</select>
			</label>
		</header>
		{#key session.claims?.workspaceId}
			{@render children()}
		{/key}
	{/if}
</QueryClientProvider>
