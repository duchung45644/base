<script lang="ts">
	import { onMount } from 'svelte';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let ready = $state(false);

	// Sign-in screens call the API too (sign-in, workspace list), so the transport is wired here
	// as in (app). A failed refresh is the normal state on these screens: nowhere to send them.
	onMount(() => {
		void (async () => {
			if (import.meta.env.DEV) {
				const { startMockBackend } = await import('../../mocks/browser.ts');
				await startMockBackend();
			}
			await bootAuth(() => {});
			ready = true;
		})();
	});
</script>

<main class="grid min-h-dvh place-items-center p-4">
	{#if ready}
		{@render children()}
	{/if}
</main>
