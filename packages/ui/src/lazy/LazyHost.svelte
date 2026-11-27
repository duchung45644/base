<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Imports the real host; kept out of the first load by being a dynamic import. */
		load: () => Promise<{ default: Component }>;
		/** Times the host was asked for (toasts raised, confirms asked); each change is a reason
		 *  to fetch it, so a fetch that failed is tried again on the next use. */
		demand: number;
	}

	let { load, demand }: Props = $props();

	/** Longest wait for an idle moment before the host is fetched anyway. */
	const IDLE_TIMEOUT_MS = 3000;

	let host = $state<Component | null>(null);
	let loading = false;

	function fetchHost(): void {
		if (loading) return;
		loading = true;
		load().then(
			(module) => (host = module.default),
			// A failed fetch (offline, a deploy replaced the chunk) is tried again on the next need,
			// instead of leaving every later toast or confirm silently unshown.
			() => (loading = false)
		);
	}

	// Fetched on first need, or once the browser is idle so the first need is instant.
	$effect(() => {
		if (demand > 0) fetchHost();
	});
	$effect(() => {
		if (!('requestIdleCallback' in window)) {
			const timer = setTimeout(fetchHost, IDLE_TIMEOUT_MS);
			return () => clearTimeout(timer);
		}
		const handle = window.requestIdleCallback(fetchHost, { timeout: IDLE_TIMEOUT_MS });
		return () => window.cancelIdleCallback(handle);
	});
</script>

<!-- Mounts a heavy, always-present host (toaster, confirm dialog) only when it is first needed.
     The state it renders lives outside it, so nothing raised before it arrives is lost. -->
{#if host}
	{@const Host = host}
	<Host />
{/if}
