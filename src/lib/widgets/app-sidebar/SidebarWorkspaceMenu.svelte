<script lang="ts">
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { m } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import * as Sidebar from '@eiol/ui/sidebar';
	import {
		FOOTER_BUTTON_CLASS,
		POPUP_CONTENT_CLASS,
		POPUP_HEADER_CLASS,
		POPUP_ITEM_CLASS,
		POPUP_LABEL_CLASS
	} from './sidebarClasses.ts';

	// Spike only: the list of workspaces and their member counts would come from the backend.
	const WORKSPACES = [
		{ id: 'acme', members: 12 },
		{ id: 'globex', members: 5 }
	];

	const workspace = $derived(session.workspace ?? '');
	const current = $derived(WORKSPACES.find((item) => item.id === workspace));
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
						aria-label={m.shell_workspace_menu({ name: workspace })}
						tooltipContent={workspace}
						class="{FOOTER_BUTTON_CLASS} h-10 gap-2 rounded-xl border border-solid border-border bg-background/55 px-2.5 backdrop-blur-sm group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:rounded-full hover:border-foreground/30 hover:bg-background/75"
					>
						<span
							class="min-w-0 flex-1 truncate text-start text-[12.5px] font-semibold group-data-[collapsible=icon]:hidden"
						>
							{workspace}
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
			<DropdownMenu.Content side="top" align="start" class={POPUP_CONTENT_CLASS}>
				<div class={POPUP_HEADER_CLASS}>
					<span
						aria-hidden="true"
						class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-foreground"
					>
						{initials}
					</span>
					<span class="min-w-0">
						<span class="block truncate text-sm font-bold">{workspace}</span>
						{#if current}
							<span class="block truncate text-xs text-muted">
								{m.shell_workspace_members({ count: current.members })}
							</span>
						{/if}
					</span>
				</div>
				<DropdownMenu.Label class={POPUP_LABEL_CLASS}>{m.shell_workspace()}</DropdownMenu.Label>
				<DropdownMenu.RadioGroup value={workspace} onValueChange={switchWorkspace}>
					{#each WORKSPACES as item (item.id)}
						<DropdownMenu.RadioItem
							value={item.id}
							class="{POPUP_ITEM_CLASS} data-[state=checked]:bg-accent/10 data-[state=checked]:text-accent"
						>
							{item.id}
						</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>
