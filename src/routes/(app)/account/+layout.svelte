<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/core/i18n/locale.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Security, notifications and connections have no page yet: shown, but not links.
	const SOON = $derived([
		m.account_nav_security(),
		m.account_nav_notifications(),
		m.account_nav_connections()
	]);
</script>

<main class="mx-auto grid max-w-4xl gap-x-8 gap-y-4 p-6 md:grid-cols-[13rem_1fr]">
	<h1 class="text-2xl font-semibold md:col-span-2">{m.account_nav_label()}</h1>
	<nav aria-label={m.account_nav_label()}>
		<ul class="flex gap-1 overflow-x-auto md:flex-col">
			<li>
				<a
					href={resolve('/(app)/account')}
					aria-current="page"
					class="block rounded-xl bg-surface px-3 py-2 text-sm font-semibold whitespace-nowrap shadow-sm"
				>
					{m.account_nav_profile()}
				</a>
			</li>
			{#each SOON as label (label)}
				<li>
					<span
						aria-disabled="true"
						class="block cursor-not-allowed rounded-xl px-3 py-2 text-sm whitespace-nowrap text-muted"
					>
						{label}
					</span>
				</li>
			{/each}
		</ul>
	</nav>
	<div>{@render children()}</div>
</main>
