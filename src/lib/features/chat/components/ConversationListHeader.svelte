<script lang="ts">
	import ArchiveIcon from '@lucide/svelte/icons/archive';
	import BotIcon from '@lucide/svelte/icons/bot';
	import ListFilterIcon from '@lucide/svelte/icons/list-filter';
	import MailIcon from '@lucide/svelte/icons/mail';
	import MessagesSquareIcon from '@lucide/svelte/icons/messages-square';
	import StarIcon from '@lucide/svelte/icons/star';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import UserPlusIcon from '@lucide/svelte/icons/user-plus';
	import UsersIcon from '@lucide/svelte/icons/users';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import { MENU_POPUP, MENU_POPUP_CHECKED, MENU_POPUP_ITEM } from '@eiol/ui/cn';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import { SearchField } from '@eiol/ui/input-group';
	import * as Tabs from '@eiol/ui/tabs';
	import AddContactDialog from './dialogs/AddContactDialog.svelte';
	import NewGroupDialog from './dialogs/NewGroupDialog.svelte';
	import type { ConversationFilter } from '../state/conversationListState.svelte.ts';

	interface Props {
		query: string;
		filter: ConversationFilter;
		onFilterChange: (value: ConversationFilter) => void;
	}

	let { query = $bindable(), filter, onFilterChange }: Props = $props();

	let isAddingContact = $state(false);
	let isCreatingGroup = $state(false);

	// Label functions keep the text tied to the locale, which can change while the list is open.
	// "Archived" is not here: it has its own button, as in the old app.
	const FILTERS = [
		{ value: 'all', label: () => m.chat_filter_all(), icon: MessagesSquareIcon },
		{ value: 'unread', label: () => m.chat_filter_unread(), icon: MailIcon },
		{ value: 'starred', label: () => m.chat_filter_starred(), icon: StarIcon },
		{ value: 'people', label: () => m.chat_filter_people(), icon: UsersIcon },
		{ value: 'ai', label: () => m.chat_filter_ai(), icon: BotIcon }
	] as const satisfies ReadonlyArray<{
		value: ConversationFilter;
		label: () => string;
		icon: typeof UsersIcon;
	}>;

	// The old list's measures: 32 px buttons, radius 6 beside the search and 9 in the tab bar.
	const SEARCH_BUTTON_CLASS =
		'size-8 rounded-md text-foreground/75 hover:bg-default hover:text-foreground';
	const TOOL_BUTTON_CLASS =
		'size-8 rounded-[9px] text-muted hover:bg-default aria-pressed:bg-accent aria-pressed:text-accent-foreground';

	// A tab: 14.5 px, grey; the current one is bold, blue and underlined by a 2 px border that sits
	// on the bar's own line (margin-bottom -1 px), not by the library's pseudo-element.
	const TAB_CLASS =
		'h-auto flex-none rounded-none border-0 border-b-2 border-transparent px-0 pt-0 pb-1.5 -mb-px text-[14.5px] font-normal text-subtle after:hidden data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-accent';

	const isArchivedView = $derived(filter === 'archived');
	// The old button turns blue once a filter (other than All) is chosen.
	const isFiltered = $derived(filter !== 'all' && filter !== 'archived');
	const filterLabel = $derived(
		isArchivedView
			? m.chat_filter_archived()
			: (FILTERS.find((item) => item.value === filter)?.label() ?? m.chat_filter_all())
	);
</script>

<div class="flex flex-col">
	<div class="grid grid-cols-[1fr_32px_32px] items-center gap-2 px-[18px] pt-4 pb-2.5">
		<SearchField
			class="min-w-0 [&_.search-field\_\_group]:h-8! [&_.search-field\_\_group]:gap-2 [&_.search-field\_\_group]:rounded-md [&_.search-field\_\_group]:bg-default [&_.search-field\_\_group]:px-0 [&_.search-field\_\_input]:ps-0! [&_.search-field\_\_input]:text-[13px] [&_.search-field\_\_search-icon]:size-3.5"
			bind:value={query}
			placeholder={m.chat_search_placeholder()}
			aria-label={m.chat_search_label()}
			type="search"
		/>
		<Button
			variant="ghost"
			size="icon-sm"
			class={SEARCH_BUTTON_CLASS}
			aria-label={m.chat_add_contact()}
			onclick={() => (isAddingContact = true)}
		>
			<UserPlusIcon aria-hidden="true" />
		</Button>
		<Button
			variant="ghost"
			size="icon-sm"
			class={SEARCH_BUTTON_CLASS}
			aria-label={m.chat_new_group()}
			onclick={() => (isCreatingGroup = true)}
		>
			<UsersIcon aria-hidden="true" />
		</Button>
	</div>

	<div class="flex items-center gap-4 border-b border-foreground/5 px-[22px] pt-0.5">
		<Tabs.Root value="chat" class="shrink-0 self-stretch">
			<Tabs.List variant="line" aria-label={m.chat_sections_label()} class="h-full! gap-6 p-0">
				<Tabs.Trigger value="chat" class={TAB_CLASS}>{m.chat_tab_chat()}</Tabs.Trigger>
				<Tabs.Trigger value="contacts" class={TAB_CLASS} disabled title={m.shell_nav_soon()}>
					{m.chat_tab_contacts()}
				</Tabs.Trigger>
			</Tabs.List>
		</Tabs.Root>

		<!-- min-w-0 lets the filter label shrink instead of pushing the button past the panel edge. -->
		<div class="ms-auto flex min-w-0 items-center gap-1.5 pb-1">
			<Button
				variant="ghost"
				size="icon-sm"
				class="{TOOL_BUTTON_CLASS} shrink-0"
				disabled
				aria-label={m.chat_trash()}
				title={m.shell_nav_soon()}
			>
				<Trash2Icon aria-hidden="true" />
			</Button>
			<Button
				variant="ghost"
				size="icon-sm"
				class="{TOOL_BUTTON_CLASS} shrink-0"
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
							class="h-8 min-w-0 shrink gap-1.5 rounded-[9px] px-2.5 [&_svg]:size-3.5 {isFiltered
								? 'bg-accent text-accent-foreground hover:bg-accent'
								: 'bg-surface-secondary text-foreground/80 hover:bg-default'}"
							aria-label={m.chat_filter_label()}
							title={filterLabel}
						>
							<ListFilterIcon aria-hidden="true" />
							<span class="min-w-0 truncate text-xs font-normal">{filterLabel}</span>
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="{MENU_POPUP} min-w-52">
					<DropdownMenu.RadioGroup
						value={isArchivedView ? '' : filter}
						onValueChange={(next) => onFilterChange(next as ConversationFilter)}
					>
						{#each FILTERS as item (item.value)}
							<DropdownMenu.RadioItem
								value={item.value}
								class="{MENU_POPUP_ITEM} {MENU_POPUP_CHECKED}"
							>
								<item.icon aria-hidden="true" />
								{item.label()}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</div>
</div>

<AddContactDialog bind:open={isAddingContact} />
<NewGroupDialog bind:open={isCreatingGroup} />
