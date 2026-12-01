<script lang="ts">
	import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';
	import { isNavItemActive, NAV_ITEMS } from './navItems.ts';
	import { sidebarMode } from './sidebarMode.svelte.ts';
	import SidebarBrand from './SidebarBrand.svelte';
	import SidebarAccountMenu from './SidebarAccountMenu.svelte';
	import SidebarWorkspaceMenu from './SidebarWorkspaceMenu.svelte';

	// The old app's rows: 22 px icons, a wide pill that is a blue gradient when current (a 40 px
	// circle in mini), and the same row height whether or not the label shows.
	const NAV_BUTTON_CLASS =
		'transition-[width,height,margin,padding,gap,border-radius,box-shadow,background-color] duration-300 ease-in-out h-11 gap-3 rounded-[18px] px-3 text-[15px] font-normal [&_svg]:size-[22px] group-data-[collapsible=icon]:ms-[3.5px] group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-[9px]! group-data-[collapsible=icon]:rounded-full data-active:bg-linear-to-r data-active:from-accent data-active:to-[color-mix(in_oklab,var(--accent),black_35%)] data-active:text-accent-foreground data-active:shadow-lg data-active:shadow-accent/30';

	// The label folds away (width and opacity) instead of switching off, and stays in the page for
	// screen readers: a link keeps its name while the sidebar is mini.
	const NAV_LABEL_CLASS =
		'max-w-40 overflow-hidden whitespace-nowrap opacity-100 transition-[max-width,opacity] duration-300 ease-in-out group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0';

	const workspace = $derived(session.workspace ?? '');
	const collapseLabel = $derived(
		sidebarMode.isExpanded ? m.shell_sidebar_collapse() : m.shell_sidebar_expand()
	);
</script>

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
												<item.icon aria-hidden="true" />
												<span class={NAV_LABEL_CLASS}>{item.label()}</span>
											</a>
										{/snippet}
									</Sidebar.MenuButton>
								{:else}
									<Sidebar.MenuButton
										class={NAV_BUTTON_CLASS}
										aria-disabled="true"
										title={m.shell_nav_soon()}
									>
										<item.icon aria-hidden="true" />
										<span class={NAV_LABEL_CLASS}>{item.label()}</span>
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
					class="h-10 transition-none group-data-[collapsible=icon]:ms-[3.5px] group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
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
