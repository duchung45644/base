<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { deleteCurrentSession } from '#lib/core/auth/authApi.ts';
	import {
		getLocale,
		LOCALE_NAMES,
		locales,
		m,
		setLocale,
		type Locale
	} from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import * as Sidebar from '@eiol/ui/sidebar';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import { FOOTER_BUTTON_CLASS } from './sidebarClasses.ts';

	// Placeholder until the backend has a "who am I" endpoint (name, email, picture).
	const ACCOUNT: Person = { id: 'me', displayName: 'Demo User', email: 'demo@eiol.dev' };

	const locale = $derived(getLocale());

	let isConfirmingSignOut = $state(false);
	let isSigningOut = $state(false);

	async function signOut(): Promise<void> {
		if (isSigningOut) return;
		isSigningOut = true;
		try {
			await deleteCurrentSession();
		} finally {
			await goto(resolve('/(auth)/login'));
		}
	}
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<DropdownMenu.Root onOpenChange={(open) => open && (isConfirmingSignOut = false)}>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Sidebar.MenuButton
						{...props}
						size="lg"
						aria-label={m.shell_account_menu({ name: ACCOUNT.displayName })}
						tooltipContent={ACCOUNT.displayName}
						class="{FOOTER_BUTTON_CLASS} gap-3 rounded-[14px] px-1.5 group-data-[collapsible=icon]:h-12! group-data-[collapsible=icon]:w-10!"
					>
						<PersonAvatar person={ACCOUNT} class="size-9 min-w-9" />
						<span class="min-w-0 flex-1 text-start group-data-[collapsible=icon]:hidden">
							<span class="block truncate text-[13px] font-semibold">{ACCOUNT.displayName}</span>
							<span class="block truncate text-[11px] opacity-60">{ACCOUNT.email}</span>
						</span>
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content side="top" align="start" class="min-w-64">
				{#if isConfirmingSignOut}
					<div class="px-3 py-3.5">
						<p class="mb-3 text-center text-sm font-semibold">{m.shell_logout_confirm()}</p>
						<div class="flex gap-2">
							<Button
								variant="outline"
								class="flex-1"
								onclick={(event) => {
									event.preventDefault();
									isConfirmingSignOut = false;
								}}
							>
								{m.common_cancel()}
							</Button>
							<Button
								variant="destructive"
								class="flex-1"
								disabled={isSigningOut}
								onclick={signOut}
							>
								{m.shell_logout()}
							</Button>
						</div>
					</div>
				{:else}
					<div class="flex items-center gap-3 px-2.5 pt-2 pb-2">
						<PersonAvatar person={ACCOUNT} class="size-9 min-w-9" />
						<span class="min-w-0">
							<span class="block truncate text-sm font-bold">{ACCOUNT.displayName}</span>
							<span class="block truncate text-xs text-muted">{ACCOUNT.email}</span>
						</span>
					</div>
					<DropdownMenu.Separator />
					<DropdownMenu.Item onSelect={() => goto(resolve('/(app)/account'))}>
						{m.shell_profile()}
					</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Label>{m.shell_language()}</DropdownMenu.Label>
					<DropdownMenu.RadioGroup
						value={locale}
						onValueChange={(next) => setLocale(next as Locale)}
					>
						{#each locales as id (id)}
							<DropdownMenu.RadioItem value={id}>{LOCALE_NAMES[id]}</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
					<DropdownMenu.Separator />
					<DropdownMenu.Item
						variant="destructive"
						onSelect={(event) => {
							event.preventDefault();
							isConfirmingSignOut = true;
						}}
					>
						{m.shell_logout()}
					</DropdownMenu.Item>
				{/if}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>
