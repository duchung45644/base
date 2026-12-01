<script lang="ts">
	import { onMount } from 'svelte';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { AuthFooter, AuthHeader, AuthHero } from '#lib/widgets/auth-shell/index.ts';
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

<div data-auth-surface class="dark relative flex min-h-dvh flex-col bg-background text-foreground">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 bg-(image:--auth-backdrop) bg-cover bg-center"
	></div>
	<AuthHeader />
	<main
		class="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 p-4 md:grid-cols-2 md:px-10"
	>
		<AuthHero />
		<div class="flex justify-center md:justify-end">
			{#if ready}
				{@render children()}
			{:else}
				<p class="text-center text-muted">{m.app_starting()}</p>
			{/if}
		</div>
	</main>
	<AuthFooter />
</div>
