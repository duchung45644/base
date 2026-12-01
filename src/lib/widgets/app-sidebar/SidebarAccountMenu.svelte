<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { deleteCurrentSession } from '#lib/core/auth/authApi.ts';
	import { getLocale, locales, m, setLocale, type Locale } from '#lib/core/i18n/locale.ts';
	import * as Avatar from '@eiol/ui/avatar';
	import { Button } from '@eiol/ui/button';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import * as Sidebar from '@eiol/ui/sidebar';

	// Placeholder until the backend has a "who am I" endpoint (name, email, picture).
	const ACCOUNT = { name: 'Demo User', email: 'demo@eiol.dev' };
	// A language is named in its own words, whatever the current language is.
	const LOCALE_NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

	const locale = $derived(getLocale());
	const initials = ACCOUNT.name
		.split(' ')
		.map((word) => word.charAt(0))
		.join('')
		.slice(0, 2)
		.toUpperCase();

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
						aria-label={m.shell_account_menu({ name: ACCOUNT.name })}
						tooltipContent={ACCOUNT.name}
						class="gap-3 rounded-[14px] px-1.5 transition-none group-data-[collapsible=icon]:ms-[3.5px] group-data-[collapsible=icon]:h-12! group-data-[collapsible=icon]:w-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
					>
						<Avatar.Root class="size-9 min-w-9 shrink-0">
							<Avatar.Fallback class="text-[13px] font-semibold">{initials}</Avatar.Fallback>
						</Avatar.Root>
						<span class="min-w-0 flex-1 text-start group-data-[collapsible=icon]:hidden">
							<span class="block truncate text-[13px] font-semibold">{ACCOUNT.name}</span>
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
						<Avatar.Root class="size-9 shrink-0">
							<Avatar.Fallback class="text-[13px] font-semibold">{initials}</Avatar.Fallback>
						</Avatar.Root>
						<span class="min-w-0">
							<span class="block truncate text-sm font-bold">{ACCOUNT.name}</span>
							<span class="block truncate text-xs text-muted">{ACCOUNT.email}</span>
						</span>
					</div>
					<DropdownMenu.Separator />
					<DropdownMenu.Item disabled title={m.shell_nav_soon()}>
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
