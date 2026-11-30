<script lang="ts">
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '@eiol/ui/dropdown-menu';
	import type { ConversationChange } from '../state/conversationListState.svelte.ts';

	interface Props {
		conversation: Conversation;
		onChange: (change: ConversationChange) => void;
	}

	let { conversation, onChange }: Props = $props();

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
			<Button {...props} variant="ghost" size="icon-sm" aria-label={m.chat_row_menu()}>
				<Ellipsis class="size-4" aria-hidden="true" />
			</Button>
		{/snippet}
	</DropdownMenuTrigger>
	<DropdownMenuContent align="end">
		<DropdownMenuItem onSelect={() => onChange({ isPinned: !conversation.isPinned })}>
			{pinLabel}
		</DropdownMenuItem>
		<DropdownMenuItem onSelect={() => onChange({ isUnread: conversation.unreadCount === 0 })}>
			{readLabel}
		</DropdownMenuItem>
		<DropdownMenuItem onSelect={() => onChange({ isArchived: !conversation.isArchived })}>
			{archiveLabel}
		</DropdownMenuItem>
	</DropdownMenuContent>
</DropdownMenu>
