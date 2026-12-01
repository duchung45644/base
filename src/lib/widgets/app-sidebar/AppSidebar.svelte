<script lang="ts">
	import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import logo from '#lib/assets/auth/logo-wing.png';
	import { m } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';
	import { isNavItemActive, NAV_ITEMS } from './navItems.ts';
	import { sidebarMode } from './sidebarMode.svelte.ts';
	import SidebarWorkspaceMenu from './SidebarWorkspaceMenu.svelte';

	const workspace = $derived(session.workspace ?? '');
	const collapseLabel = $derived(
		sidebarMode.isExpanded ? m.shell_sidebar_collapse() : m.shell_sidebar_expand()
	);
</script>

<!-- Always dark, as in the old app: the picture behind it is dark in both modes. -->
<Sidebar.Root
	collapsible="icon"
	class="dark text-surface-foreground **:data-[slot=sidebar-inner]:bg-(image:--sidebar-bg) **:data-[slot=sidebar-inner]:bg-cover **:data-[slot=sidebar-inner]:bg-center **:data-[slot=sidebar-inner]:bg-blend-multiply"
>
	<Sidebar.Header>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton size="lg" tooltipContent="EIOL">
					{#snippet child({ props })}
						<a {...props} href={resolve('/(app)/[workspace]', { workspace })}>
							<img src={logo} alt="" class="size-8 shrink-0 rounded-md" />
							<span class="text-base font-bold tracking-wide">EIOL</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Header>

	<Sidebar.Content>
		<Sidebar.Group>
			<Sidebar.GroupContent>
				<nav aria-label={m.shell_nav_label()}>
					<Sidebar.Menu>
						{#each NAV_ITEMS as item (item.key)}
							<Sidebar.MenuItem>
								{@const route = item.route}
								{#if route}
									<Sidebar.MenuButton
										isActive={isNavItemActive(item, workspace, page.url.pathname)}
										tooltipContent={item.label()}
									>
										{#snippet child({ props })}
											<a
												{...props}
												href={resolve(route, { workspace })}
												aria-current={props['data-active'] ? 'page' : undefined}
											>
												<item.icon aria-hidden="true" />
												<span>{item.label()}</span>
											</a>
										{/snippet}
									</Sidebar.MenuButton>
								{:else}
									<Sidebar.MenuButton aria-disabled="true" title={m.shell_nav_soon()}>
										<item.icon aria-hidden="true" />
										<span>{item.label()}</span>
									</Sidebar.MenuButton>
								{/if}
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</nav>
			</Sidebar.GroupContent>
		</Sidebar.Group>
	</Sidebar.Content>

	<Sidebar.Footer>
		<SidebarWorkspaceMenu />
		<Sidebar.Separator />
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton tooltipContent={collapseLabel} onclick={() => sidebarMode.toggle()}>
					{#if sidebarMode.isExpanded}
						<ChevronsLeftIcon aria-hidden="true" />
					{:else}
						<ChevronsRightIcon aria-hidden="true" />
					{/if}
					<span>{collapseLabel}</span>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Footer>
</Sidebar.Root>
