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
	import LanguagesIcon from '@lucide/svelte/icons/languages';
	import LogOutIcon from '@lucide/svelte/icons/log-out';
	import UserIcon from '@lucide/svelte/icons/user';
	import { confirm } from '@eiol/ui/confirm';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import * as Sidebar from '@eiol/ui/sidebar';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import {
		FOOTER_BUTTON_CLASS,
		POPUP_CONTENT_CLASS,
		POPUP_HEADER_CLASS,
		POPUP_ITEM_CLASS,
		POPUP_LABEL_CLASS
	} from './sidebarClasses.ts';

	// Placeholder until the backend has a "who am I" endpoint (name, email, picture).
	const ACCOUNT: Person = { id: 'me', displayName: 'Demo User', email: 'demo@eiol.dev' };

	const locale = $derived(getLocale());

	let isSigningOut = $state(false);

	async function signOut(): Promise<void> {
		if (isSigningOut) return;
		const isConfirmed = await confirm({
			title: m.shell_logout_confirm(),
			description: m.shell_logout_confirm_description(),
			confirmLabel: m.shell_logout(),
			cancelLabel: m.common_cancel(),
			tone: 'danger'
		});
		if (!isConfirmed) return;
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
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Sidebar.MenuButton
						{...props}
						size="lg"
						aria-label={m.shell_account_menu({ name: ACCOUNT.displayName })}
						tooltipContent={ACCOUNT.displayName}
						class="{FOOTER_BUTTON_CLASS} h-10 gap-3 rounded-[14px] px-1.5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:rounded-full"
					>
						<PersonAvatar person={ACCOUNT} class="size-9 min-w-9" />
						<span class="min-w-0 flex-1 text-start group-data-[collapsible=icon]:hidden">
							<span class="block truncate text-[13px] font-semibold">{ACCOUNT.displayName}</span>
							<span class="block truncate text-[11px] opacity-60">{ACCOUNT.email}</span>
						</span>
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content side="top" align="start" class={POPUP_CONTENT_CLASS}>
				<div class={POPUP_HEADER_CLASS}>
					<PersonAvatar person={ACCOUNT} class="size-11 min-w-11" />
					<span class="min-w-0">
						<span class="block truncate text-sm font-bold">{ACCOUNT.displayName}</span>
						<span class="block truncate text-xs text-muted">{ACCOUNT.email}</span>
					</span>
				</div>
				<DropdownMenu.Item
					class={POPUP_ITEM_CLASS}
					onSelect={() => goto(resolve('/(app)/account'))}
				>
					<UserIcon aria-hidden="true" />
					{m.shell_profile()}
				</DropdownMenu.Item>
				<DropdownMenu.Separator class="mx-2 my-1.5" />
				<DropdownMenu.Label class={POPUP_LABEL_CLASS}>
					<LanguagesIcon aria-hidden="true" class="me-1.5 inline size-3.5 align-[-2px]" />
					{m.shell_language()}
				</DropdownMenu.Label>
				<DropdownMenu.RadioGroup value={locale} onValueChange={(next) => setLocale(next as Locale)}>
					{#each locales as id (id)}
						<DropdownMenu.RadioItem
							value={id}
							class="{POPUP_ITEM_CLASS} data-[state=checked]:bg-accent/10 data-[state=checked]:text-accent"
						>
							{LOCALE_NAMES[id]}
						</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
				<DropdownMenu.Separator class="mx-2 my-1.5" />
				<DropdownMenu.Item variant="destructive" class={POPUP_ITEM_CLASS} onSelect={signOut}>
					<LogOutIcon aria-hidden="true" />
					{m.shell_logout()}
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>
