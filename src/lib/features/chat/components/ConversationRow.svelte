<script lang="ts">
	import Pin from '@lucide/svelte/icons/pin';
	import { resolve } from '$app/paths';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { formatDayMonth } from '#lib/core/i18n/format.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace, session } from '#lib/core/session/session.svelte.ts';
	import { PersonAvatar } from '#lib/entities/person/index.ts';
	import { Badge } from '@eiol/ui/badge';
	import { describeActivityTime, describePreviewPrefix } from '../model/conversationList.ts';
	import type { ConversationChange } from '../state/conversationListState.svelte.ts';
	import ConversationRowMenu from './ConversationRowMenu.svelte';

	interface Props {
		conversation: Conversation;
		isSelected: boolean;
		now: Date;
		onChange: (change: ConversationChange) => void;
	}

	let { conversation, isSelected, now, onChange }: Props = $props();

	const isUnread = $derived(conversation.unreadCount > 0);
	const activity = $derived(
		describeActivityTime(new Date(conversation.lastMessage?.sentAt ?? conversation.updatedAt), now)
	);
	const preview = $derived.by(() => {
		const message = conversation.lastMessage;
		if (!message) return '';

		let attribution = '';
		const prefix = describePreviewPrefix(conversation, session.claims?.userId ?? null);
		if (prefix?.kind === 'you') attribution = `${m.chat_you_prefix()} `;
		else if (prefix?.kind === 'sender') attribution = `${prefix.name}: `;

		let body: string;
		if (message.kind === 'text') body = message.text ?? '';
		else if (message.kind === 'image') body = m.chat_preview_image();
		else body = m.chat_preview_file();

		return `${attribution}${body}`;
	});
	const timeLabel = $derived.by(() => {
		switch (activity.kind) {
			case 'now':
				return m.chat_time_now();
			case 'minutes':
				return m.chat_time_minutes({ count: activity.count });
			case 'hours':
				return m.chat_time_hours({ count: activity.count });
			case 'date':
				return formatDayMonth(activity.date);
		}
	});
	const href = $derived(
		resolve('/(app)/[workspace]/chat/[conversationId]', {
			workspace: getWorkspace(),
			conversationId: conversation.id
		})
	);
	// The background sits on the wrapper so it covers the area under the menu as well.
	const rowClass = $derived(isSelected ? 'bg-accent/10' : 'hover:bg-default/60');
</script>

<div class="group relative mx-2 rounded-2xl {rowClass}">
	<a {href} aria-current={isSelected ? 'page' : undefined} class="flex gap-3 px-2 py-3">
		<span class="relative">
			<PersonAvatar
				person={{
					id: conversation.id,
					displayName: conversation.name,
					avatarUrl: conversation.avatarUrl
				}}
				size="lg"
			/>
			{#if conversation.isAi}
				<Badge variant="secondary" class="absolute -top-1 -right-1 text-[0.625rem]">
					{m.chat_ai_badge()}
				</Badge>
			{/if}
		</span>
		<span class="min-w-0 flex-1">
			<span class="flex items-baseline gap-2">
				<span class="truncate {isUnread ? 'font-semibold' : 'font-medium'}">
					{conversation.name}
				</span>
				<span class="ml-auto shrink-0 text-xs text-muted">{timeLabel}</span>
			</span>
			{#if conversation.roleLabel}
				<span class="block truncate text-xs text-muted">{conversation.roleLabel}</span>
			{/if}
			{#if conversation.lastMessage}
				<span class="flex items-center gap-2">
					<span
						class="min-w-0 flex-1 truncate text-sm {isUnread
							? 'font-medium text-foreground'
							: 'text-muted'}"
					>
						{preview}
					</span>
					{#if isUnread}
						<Badge
							variant="default"
							class="shrink-0 rounded-full"
							aria-label={m.chat_unread_count({ count: conversation.unreadCount })}
						>
							{conversation.unreadCount}
						</Badge>
					{:else if conversation.isPinned}
						<Pin class="size-4 shrink-0 text-muted" role="img" aria-label={m.chat_pinned()} />
					{/if}
				</span>
			{/if}
		</span>
	</a>
	<span
		class="absolute top-2 right-2 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100"
	>
		<ConversationRowMenu {conversation} {onChange} />
	</span>
</div>
