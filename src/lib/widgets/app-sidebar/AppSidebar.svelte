<script lang="ts">
	import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';
	import { isNavItemActive, NAV_ITEMS, type NavItem } from './navItems.ts';
	import { FOOTER_BUTTON_CLASS, NAV_BUTTON_CLASS, NAV_LABEL_CLASS } from './sidebarClasses.ts';
	import { sidebarMode } from './sidebarMode.svelte.ts';
	import SidebarBrand from './SidebarBrand.svelte';
	import SidebarAccountMenu from './SidebarAccountMenu.svelte';
	import SidebarWorkspaceMenu from './SidebarWorkspaceMenu.svelte';

	const workspace = $derived(session.navWorkspace ?? '');
	const collapseLabel = $derived(
		sidebarMode.isExpanded ? m.shell_sidebar_collapse() : m.shell_sidebar_expand()
	);
</script>

{#snippet rowContent(item: NavItem)}
	<item.icon aria-hidden="true" />
	<span class={NAV_LABEL_CLASS}>{item.label()}</span>
{/snippet}

<!-- Always dark, as in the old app: the picture behind it is dark in both modes. -->
<Sidebar.Root
	collapsible="icon"
	class="dark text-surface-foreground **:data-[slot=sidebar-inner]:bg-(image:--sidebar-bg) **:data-[slot=sidebar-inner]:bg-cover **:data-[slot=sidebar-inner]:bg-center"
>
	<Sidebar.Header class="overflow-hidden">
		<SidebarBrand />
	</Sidebar.Header>

	<Sidebar.Content>
		<Sidebar.Group>
			<Sidebar.GroupContent>
				<nav aria-label={m.shell_nav_label()}>
					<Sidebar.Menu class="gap-1">
						{#each NAV_ITEMS as item (item.key)}
							<Sidebar.MenuItem>
								{@const route = item.route}
								{#if route}
									<Sidebar.MenuButton
										class={NAV_BUTTON_CLASS}
										isActive={isNavItemActive(item, workspace, page.url.pathname)}
										tooltipContent={item.label()}
									>
										{#snippet child({ props })}
											<a
												{...props}
												href={resolve(route, { workspace })}
												aria-current={props['data-active'] ? 'page' : undefined}
											>
												{@render rowContent(item)}
											</a>
										{/snippet}
									</Sidebar.MenuButton>
								{:else}
									<Sidebar.MenuButton
										class={NAV_BUTTON_CLASS}
										aria-disabled="true"
										title={m.shell_nav_soon()}
									>
										{@render rowContent(item)}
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
		<SidebarAccountMenu />
		<Sidebar.Separator />
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton
					tooltipContent={collapseLabel}
					class="{FOOTER_BUTTON_CLASS} h-10 group-data-[collapsible=icon]:size-10!"
					onclick={() => sidebarMode.toggle()}
				>
					{#if sidebarMode.isExpanded}
						<ChevronsLeftIcon aria-hidden="true" />
					{:else}
						<ChevronsRightIcon aria-hidden="true" />
					{/if}
					<span class="group-data-[collapsible=icon]:sr-only">{collapseLabel}</span>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Footer>
</Sidebar.Root>
