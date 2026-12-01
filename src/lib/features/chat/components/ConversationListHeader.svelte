<script lang="ts">
	import ArchiveIcon from '@lucide/svelte/icons/archive';
	import ListFilterIcon from '@lucide/svelte/icons/list-filter';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import UserPlusIcon from '@lucide/svelte/icons/user-plus';
	import UsersIcon from '@lucide/svelte/icons/users';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import { SearchField } from '@eiol/ui/input-group';
	import * as Tabs from '@eiol/ui/tabs';
	import type { ConversationFilter } from '../state/conversationListState.svelte.ts';

	interface Props {
		query: string;
		filter: ConversationFilter;
		onFilterChange: (value: ConversationFilter) => void;
	}

	let { query = $bindable(), filter, onFilterChange }: Props = $props();

	// Label functions keep the text tied to the locale, which can change while the list is open.
	// "Archived" is not here: it has its own button, as in the old app.
	const FILTERS = [
		{ value: 'all', label: () => m.chat_filter_all() },
		{ value: 'unread', label: () => m.chat_filter_unread() },
		{ value: 'starred', label: () => m.chat_filter_starred() },
		{ value: 'people', label: () => m.chat_filter_people() },
		{ value: 'ai', label: () => m.chat_filter_ai() }
	] as const satisfies ReadonlyArray<{ value: ConversationFilter; label: () => string }>;

	const isArchivedView = $derived(filter === 'archived');
	const filterLabel = $derived(
		isArchivedView
			? m.chat_filter_archived()
			: (FILTERS.find((item) => item.value === filter)?.label() ?? m.chat_filter_all())
	);
</script>

<div class="flex flex-col gap-1 px-4 pt-3">
	<div class="flex items-center gap-1">
		<SearchField
			class="min-w-0 flex-1"
			bind:value={query}
			placeholder={m.chat_search_placeholder()}
			aria-label={m.chat_search_label()}
			type="search"
		/>
		<!-- No contacts or group screens yet: the buttons are drawn, not wired. -->
		<Button
			variant="ghost"
			size="icon-sm"
			disabled
			aria-label={m.chat_add_contact()}
			title={m.shell_nav_soon()}
		>
			<UserPlusIcon aria-hidden="true" />
		</Button>
		<Button
			variant="ghost"
			size="icon-sm"
			disabled
			aria-label={m.chat_new_group()}
			title={m.shell_nav_soon()}
		>
			<UsersIcon aria-hidden="true" />
		</Button>
	</div>

	<div class="flex items-center gap-1">
		<Tabs.Root value="chat">
			<Tabs.List variant="line" aria-label={m.chat_sections_label()} class="p-0">
				<Tabs.Trigger
					value="chat"
					class="px-2 text-subtle after:bg-accent data-[state=active]:font-bold data-[state=active]:text-accent"
				>
					{m.chat_tab_chat()}
				</Tabs.Trigger>
				<Tabs.Trigger value="contacts" class="px-2 text-subtle" disabled title={m.shell_nav_soon()}>
					{m.chat_tab_contacts()}
				</Tabs.Trigger>
			</Tabs.List>
		</Tabs.Root>

		<div class="ms-auto flex shrink-0 items-center">
			<Button
				variant="ghost"
				size="icon-sm"
				disabled
				aria-label={m.chat_trash()}
				title={m.shell_nav_soon()}
			>
				<Trash2Icon aria-hidden="true" />
			</Button>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={m.chat_filter_archived()}
				aria-pressed={isArchivedView}
				onclick={() => onFilterChange(isArchivedView ? 'all' : 'archived')}
			>
				<ArchiveIcon aria-hidden="true" />
			</Button>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="sm"
							class="px-2"
							aria-label={m.chat_filter_label()}
						>
							<ListFilterIcon aria-hidden="true" />
							{filterLabel}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="min-w-48">
					<DropdownMenu.RadioGroup
						value={isArchivedView ? '' : filter}
						onValueChange={(next) => onFilterChange(next as ConversationFilter)}
					>
						{#each FILTERS as item (item.value)}
							<DropdownMenu.RadioItem value={item.value}>{item.label()}</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</div>
</div>
