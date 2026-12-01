<script lang="ts">
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getLocale, locales, m, setLocale, type Locale } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import * as Sidebar from '@eiol/ui/sidebar';

	// Spike only: the list of workspaces would come from the backend.
	const WORKSPACES = ['acme', 'globex'];
	// A language is named in its own words, whatever the current language is.
	const LOCALE_NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

	const workspace = $derived(session.workspace ?? '');
	const locale = $derived(getLocale());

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
					<Sidebar.MenuButton {...props} size="lg" tooltipContent={workspace}>
						<span
							aria-hidden="true"
							class="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-sm font-semibold text-accent-foreground uppercase"
						>
							{workspace.slice(0, 1)}
						</span>
						<span class="min-w-0 flex-1 truncate text-start font-medium">{workspace}</span>
						<ChevronsUpDownIcon aria-hidden="true" class="ms-auto" />
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content side="right" align="end" class="min-w-48">
				<DropdownMenu.Label>{m.shell_workspace()}</DropdownMenu.Label>
				<DropdownMenu.RadioGroup value={workspace} onValueChange={switchWorkspace}>
					{#each WORKSPACES as id (id)}
						<DropdownMenu.RadioItem value={id}>{id}</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
				<DropdownMenu.Separator />
				<DropdownMenu.Label>{m.shell_language()}</DropdownMenu.Label>
				<DropdownMenu.RadioGroup value={locale} onValueChange={(next) => setLocale(next as Locale)}>
					{#each locales as id (id)}
						<DropdownMenu.RadioItem value={id}>{LOCALE_NAMES[id]}</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>
