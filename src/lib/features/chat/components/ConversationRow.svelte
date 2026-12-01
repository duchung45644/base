<script lang="ts">
	import Pin from '@lucide/svelte/icons/pin';
	import { resolve } from '$app/paths';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { formatDayMonth } from '#lib/core/i18n/format.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace, session } from '#lib/core/session/session.svelte.ts';
	import { PersonAvatar } from '#lib/entities/person/index.ts';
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

	// Above this many unread messages the badge reads "5+", as in the old app.
	const UNREAD_CAP = 5;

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
	const rowClass = $derived(isSelected ? 'bg-accent-soft' : 'hover:bg-default/60');
</script>

<div class="group relative mx-2 min-h-[70px] rounded-md transition-colors duration-150 {rowClass}">
	<a {href} aria-current={isSelected ? 'page' : undefined} class="flex min-h-[70px] gap-3 p-3">
		<span class="relative shrink-0 self-center">
			<PersonAvatar
				person={{
					id: conversation.id,
					displayName: conversation.name,
					avatarUrl: conversation.avatarUrl
				}}
				class="size-[38px]"
			/>
			<!-- The kind tag sits on the avatar's corner, so the title row keeps its width. -->
			{#if conversation.isAi}
				<span
					class="pointer-events-none absolute -top-1 -right-1.5 rounded-md bg-accent-soft px-1.5 py-px text-[10.5px] leading-tight font-bold text-accent ring-2 ring-surface"
				>
					{m.chat_ai_badge()}
				</span>
			{/if}
		</span>
		<span class="min-w-0 flex-1">
			<span class="flex h-5 items-center gap-2">
				<span class="truncate text-base leading-5 {isUnread ? 'font-semibold' : 'font-normal'}">
					{conversation.name}
				</span>
				<span
					class="ml-auto shrink-0 text-[11px] whitespace-nowrap text-subtle transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0"
				>
					{timeLabel}
				</span>
			</span>
			{#if conversation.roleLabel}
				<span class="block truncate text-[11px] text-subtle">{conversation.roleLabel}</span>
			{/if}
			{#if conversation.lastMessage}
				<span class="mt-0.5 flex items-center gap-1.5">
					<span
						class="min-w-0 flex-1 truncate text-sm {isUnread
							? 'font-medium text-foreground'
							: 'text-muted'}"
					>
						{preview}
					</span>
					{#if conversation.isPinned}
						<Pin class="size-3.5 shrink-0 text-accent" role="img" aria-label={m.chat_pinned()} />
					{/if}
					{#if isUnread}
						<span
							class="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-subtle px-1 text-center text-sm leading-none font-bold text-accent-foreground"
							aria-label={m.chat_unread_count({ count: conversation.unreadCount })}
						>
							{conversation.unreadCount > UNREAD_CAP ? `${UNREAD_CAP}+` : conversation.unreadCount}
						</span>
					{/if}
				</span>
			{/if}
		</span>
	</a>
	<!-- Over the time label: on hover the time fades and the "..." button takes its place. -->
	<span
		class="absolute top-3 right-3 h-5 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100"
	>
		<ConversationRowMenu {conversation} {onChange} />
	</span>
</div>
