<script lang="ts">
	import ArchiveIcon from '@lucide/svelte/icons/archive';
	import ArchiveRestoreIcon from '@lucide/svelte/icons/archive-restore';
	import BellIcon from '@lucide/svelte/icons/bell';
	import BellOffIcon from '@lucide/svelte/icons/bell-off';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import MailIcon from '@lucide/svelte/icons/mail';
	import MailOpenIcon from '@lucide/svelte/icons/mail-open';
	import PinIcon from '@lucide/svelte/icons/pin';
	import PinOffIcon from '@lucide/svelte/icons/pin-off';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import { MENU_POPUP, MENU_POPUP_ITEM } from '@eiol/ui/cn';
	import { confirm } from '@eiol/ui/confirm';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuSeparator,
		DropdownMenuTrigger
	} from '@eiol/ui/dropdown-menu';
	import type { ConversationChange } from '../../state/conversationListState.svelte.ts';

	interface Props {
		conversation: Conversation;
		onChange: (change: ConversationChange) => void;
		onDelete: () => void;
	}

	let { conversation, onChange, onDelete }: Props = $props();

	async function askDelete(): Promise<void> {
		const isConfirmed = await confirm({
			title: m.chat_delete_title(),
			description: m.chat_delete_description(),
			confirmLabel: m.chat_delete_confirm(),
			cancelLabel: m.common_cancel(),
			tone: 'danger'
		});
		if (isConfirmed) onDelete();
	}

	const pinLabel = $derived(conversation.isPinned ? m.chat_action_unpin() : m.chat_action_pin());
	const readLabel = $derived(
		conversation.unreadCount > 0 ? m.chat_action_mark_read() : m.chat_action_mark_unread()
	);
	const archiveLabel = $derived(
		conversation.isArchived ? m.chat_action_unarchive() : m.chat_action_archive()
	);
</script>

<DropdownMenu>
	<DropdownMenuTrigger>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="ghost"
				size="icon-sm"
				class="h-5 w-6 rounded text-subtle"
				aria-label={m.chat_row_menu()}
			>
				<Ellipsis class="size-4" aria-hidden="true" />
			</Button>
		{/snippet}
	</DropdownMenuTrigger>
	<DropdownMenuContent align="end" class={MENU_POPUP}>
		<DropdownMenuItem
			class={MENU_POPUP_ITEM}
			onSelect={() => onChange({ isPinned: !conversation.isPinned })}
		>
			{#if conversation.isPinned}<PinOffIcon aria-hidden="true" />{:else}<PinIcon
					aria-hidden="true"
				/>{/if}
			{pinLabel}
		</DropdownMenuItem>
		<DropdownMenuItem
			class={MENU_POPUP_ITEM}
			onSelect={() => onChange({ isUnread: conversation.unreadCount === 0 })}
		>
			{#if conversation.unreadCount > 0}<MailOpenIcon aria-hidden="true" />{:else}<MailIcon
					aria-hidden="true"
				/>{/if}
			{readLabel}
		</DropdownMenuItem>
		<DropdownMenuItem
			class={MENU_POPUP_ITEM}
			onSelect={() => onChange({ isArchived: !conversation.isArchived })}
		>
			{#if conversation.isArchived}<ArchiveRestoreIcon aria-hidden="true" />{:else}<ArchiveIcon
					aria-hidden="true"
				/>{/if}
			{archiveLabel}
		</DropdownMenuItem>
		<DropdownMenuItem
			class={MENU_POPUP_ITEM}
			onSelect={() => onChange({ isMuted: !conversation.isMuted })}
		>
			{#if conversation.isMuted}<BellIcon aria-hidden="true" />{:else}<BellOffIcon
					aria-hidden="true"
				/>{/if}
			{conversation.isMuted ? m.chat_action_unmute() : m.chat_action_mute()}
		</DropdownMenuItem>
		<DropdownMenuSeparator class="mx-2 my-1.5" />
		<DropdownMenuItem class={MENU_POPUP_ITEM} variant="destructive" onSelect={askDelete}>
			<Trash2Icon aria-hidden="true" />
			{m.chat_action_delete()}
		</DropdownMenuItem>
	</DropdownMenuContent>
</DropdownMenu>
