<script lang="ts">
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { m } from '#lib/core/i18n/locale.ts';
	import { createMyWorkspacesQuery } from '#lib/entities/workspace/index.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import {
		MENU_POPUP,
		MENU_POPUP_CHECKED,
		MENU_POPUP_HEADER,
		MENU_POPUP_ITEM,
		MENU_POPUP_LABEL
	} from '@eiol/ui/cn';
	import * as Sidebar from '@eiol/ui/sidebar';
	import { FOOTER_BUTTON_CLASS } from './sidebarClasses.ts';

	const myWorkspaces = createMyWorkspacesQuery();
	const workspaces = $derived(myWorkspaces.data?.items ?? []);

	const workspace = $derived(session.navWorkspace ?? '');
	const current = $derived(workspaces.find((item) => item.slug === workspace));
	// The name is not unique, only the address is, so the menu shows both.
	const label = $derived(current?.name ?? workspace);
	const initials = $derived(workspace.slice(0, 2).toUpperCase());

	function switchWorkspace(id: string): void {
		if (id && id !== workspace) {
			void goto(resolve('/(app)/[workspace]/tasks', { workspace: id }));
		}
	}
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Sidebar.MenuButton
						{...props}
						aria-label={m.shell_workspace_menu({ name: label })}
						tooltipContent={label}
						class="{FOOTER_BUTTON_CLASS} h-10 gap-2 rounded-xl border border-solid border-border bg-background/55 px-2.5 backdrop-blur-sm group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:rounded-full hover:border-foreground/30 hover:bg-background/75"
					>
						<span
							class="min-w-0 flex-1 truncate text-start text-[12.5px] font-semibold group-data-[collapsible=icon]:hidden"
						>
							{label}
						</span>
						<span
							aria-hidden="true"
							class="hidden text-[11px] font-bold tracking-wide group-data-[collapsible=icon]:block"
						>
							{initials}
						</span>
						<ChevronsUpDownIcon
							aria-hidden="true"
							class="size-3.5! shrink-0 opacity-70 group-data-[collapsible=icon]:hidden"
						/>
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content side="top" align="start" class="{MENU_POPUP} w-72">
				<div class={MENU_POPUP_HEADER}>
					<span
						aria-hidden="true"
						class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-foreground"
					>
						{initials}
					</span>
					<span class="min-w-0">
						<span class="block truncate text-sm font-bold">{label}</span>
						<span class="block truncate text-xs text-muted">{workspace}</span>
					</span>
				</div>
				<DropdownMenu.Label class={MENU_POPUP_LABEL}>{m.shell_workspace()}</DropdownMenu.Label>
				<DropdownMenu.RadioGroup value={workspace} onValueChange={switchWorkspace}>
					{#each workspaces as item (item.slug)}
						<DropdownMenu.RadioItem
							value={item.slug}
							class="{MENU_POPUP_ITEM} {MENU_POPUP_CHECKED}"
						>
							<span class="min-w-0">
								<span class="block truncate">{item.name}</span>
								<span class="block truncate text-xs text-muted">{item.slug}</span>
							</span>
						</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>
