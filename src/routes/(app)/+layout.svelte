<script lang="ts">
	import { QueryClientProvider } from '@tanstack/svelte-query';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import { listMyWorkspaces, setLastUsedWorkspace } from '#lib/core/auth/authApi.ts';
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { queryClient } from '#lib/core/query/queryClient.ts';
	import { setShellWorkspace } from '#lib/core/session/scope.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import { uiTheme } from '#lib/core/theme/uiTheme.svelte.ts';
	import { registerCalendarEvents } from '#lib/features/calendar/index.ts';
	import { registerTaskEvents } from '#lib/features/task/index.ts';
	import sidebarBackground from '#lib/assets/app/sidebar-bg.webp';
	import { AppSidebar, sidebarMode } from '#lib/widgets/app-sidebar/index.ts';
	import * as Sidebar from '@eiol/ui/sidebar';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let status = $state<'booting' | 'ready'>('booting');

	// No session: the sign-in page, coming back here after it (user-flows flow 1).
	function goToLogin(): void {
		const next = new URLSearchParams({ next: `${location.pathname}${location.search}` });
		void goto(resolve(`/(auth)/login?${next}`), { replaceState: true });
	}

	// A route outside any workspace (/account) still shows the sidebar, whose links need one: the
	// server's last-used workspace, else the first. No workspace at all → create one; the list
	// failing → the workspace chooser, which shows the error. Returns false when it navigated away.
	async function chooseShellWorkspace(): Promise<boolean> {
		if (page.params.workspace) return true;
		try {
			const { items, lastUsed } = await listMyWorkspaces();
			const slug = items.find((item) => item.slug === lastUsed)?.slug ?? items[0]?.slug;
			if (!slug) {
				await goto(resolve('/(auth)/new'), { replaceState: true });
				return false;
			}
			setShellWorkspace(slug);
			return true;
		} catch {
			await goto(resolve('/(auth)/workspaces'), { replaceState: true });
			return false;
		}
	}

	// The server keeps the last used workspace (ADR 0020), so it has to be told each time one is
	// opened. A failure is not shown: the screens of that workspace show their own, and the worst
	// case is that the next sign-in lands somewhere else.
	let lastRecordedWorkspace: string | null = null;
	$effect(() => {
		const workspace = session.workspace;
		if (status !== 'ready' || !workspace || workspace === lastRecordedWorkspace) return;
		lastRecordedWorkspace = workspace;
		void setLastUsedWorkspace(workspace).catch(() => {});
	});

	onMount(() => {
		const unregister = [registerTaskEvents(), registerCalendarEvents()];
		void (async () => {
			if (import.meta.env.DEV) {
				const { startMockBackend } = await import('../../mocks/browser.ts');
				await startMockBackend();
			}
			if (await bootAuth(goToLogin)) {
				if (!(await chooseShellWorkspace())) return;
				status = 'ready';
				void sidebarMode.restore();
				void uiTheme.restore();
			} else goToLogin();
		})();
		return () => unregister.forEach((stop) => stop());
	});
</script>

<QueryClientProvider client={queryClient}>
	{#if status === 'booting'}
		<p class="p-4 text-muted">{m.app_starting()}</p>
	{:else}
		<Sidebar.Provider
			open={sidebarMode.isExpanded}
			onOpenChange={(open) => sidebarMode.set(open ? 'expanded' : 'mini')}
			style="--sidebar-width: 250px; --sidebar-width-icon: 64px; --sidebar-bg: url({sidebarBackground});"
		>
			<AppSidebar />
			<main class="min-w-0 flex-1">
				{#key session.workspace}
					{@render children()}
				{/key}
			</main>
		</Sidebar.Provider>
	{/if}
</QueryClientProvider>
