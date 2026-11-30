<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/auth/logo.svg';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import { m } from '#lib/core/i18n/locale.ts';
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

<div class="relative min-h-dvh bg-background">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 bg-(image:--auth-backdrop) bg-cover bg-center"
	></div>
	<header class="relative px-4 py-5 md:px-10">
		<!-- The root page lives in (app), so its typed route id is /(app) rather than /. -->
		<a href={resolve('/(app)')}>
			<img src={logo} alt="EIOL" class="h-7 w-auto" />
		</a>
	</header>
	<main class="relative grid place-items-center p-4">
		{#if ready}
			{@render children()}
		{:else}
			<p class="text-center text-muted">{m.app_starting()}</p>
		{/if}
	</main>
</div>
