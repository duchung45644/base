<script lang="ts">
	import AtSignIcon from '@lucide/svelte/icons/at-sign';
	import BellOffIcon from '@lucide/svelte/icons/bell-off';
	import Pin from '@lucide/svelte/icons/pin';
	import PhoneIcon from '@lucide/svelte/icons/phone';
	import VideoIcon from '@lucide/svelte/icons/video';
	import { resolve } from '$app/paths';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { formatDayMonth } from '#lib/core/i18n/format.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace } from '#lib/core/session/session.svelte.ts';
	import { describeActivityTime, describeUnreadBadge } from '../../model/conversationList.ts';
	import { drafts } from '../../state/drafts.svelte.ts';
	import type { ConversationChange } from '../../state/conversationListState.svelte.ts';
	import ConversationRowMenu from './ConversationRowMenu.svelte';
	import RowAvatar from './RowAvatar.svelte';
	import RowPreview from './RowPreview.svelte';

	interface Props {
		conversation: Conversation;
		isSelected: boolean;
		now: Date;
		onChange: (change: ConversationChange) => void;
		onDelete: () => void;
		onPrefetch: () => void;
	}

	let { conversation, isSelected, now, onChange, onDelete, onPrefetch }: Props = $props();

	const isUnread = $derived(conversation.unreadCount > 0);
	const activity = $derived(
		describeActivityTime(new Date(conversation.lastMessage?.sentAt ?? conversation.updatedAt), now)
	);
	const draft = $derived(drafts.get(conversation.id));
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

<div
	class="group relative mx-2 h-[70px] rounded-md transition-colors duration-150 {rowClass}"
	onpointerenter={onPrefetch}
	role="presentation"
>
	<a
		{href}
		aria-current={isSelected ? 'page' : undefined}
		class="flex h-full items-center gap-3 px-3 py-1.5"
	>
		<RowAvatar {conversation} />
		<span class="min-w-0 flex-1">
			<span class="flex h-5 items-center gap-2">
				<span class="truncate text-base leading-5 {isUnread ? 'font-semibold' : 'font-normal'}">
					{conversation.name}
				</span>
				{#if conversation.isMuted}
					<BellOffIcon
						class="size-3.5 shrink-0 text-subtle"
						role="img"
						aria-label={m.chat_muted()}
					/>
				{/if}
				{#if conversation.activeCall}
					<!-- A call is going on: next to the name, where the eye already is while scanning. -->
					<span
						class="flex shrink-0 items-center gap-1 rounded-full bg-success/15 px-1.5 py-px text-success"
						role="img"
						aria-label={m.chat_call_in_progress({
							count: conversation.activeCall.participantCount
						})}
					>
						<span
							aria-hidden="true"
							class="size-1.5 animate-pulse rounded-full bg-success motion-reduce:animate-none"
						></span>
						{#if conversation.activeCall.kind === 'video'}
							<VideoIcon class="size-3" aria-hidden="true" />
						{:else}
							<PhoneIcon class="size-3" aria-hidden="true" />
						{/if}
					</span>
				{/if}
				{#if draft}
					<span
						class="ml-auto shrink-0 text-xs whitespace-nowrap text-danger transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0"
					>
						{m.chat_draft()}
					</span>
				{:else}
					<span
						class="ml-auto shrink-0 text-[11px] whitespace-nowrap text-subtle transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0"
					>
						{timeLabel}
					</span>
				{/if}
			</span>
			{#if conversation.roleLabel}
				<span class="block truncate text-[11px] text-subtle">{conversation.roleLabel}</span>
			{/if}
			{#if conversation.lastMessage || draft}
				<span class="mt-0.5 flex items-center gap-1.5">
					<RowPreview {conversation} {draft} {isUnread} />
					{#if conversation.isPinned}
						<Pin class="size-3.5 shrink-0 text-accent" role="img" aria-label={m.chat_pinned()} />
					{/if}
					<!-- "Someone named you here": a different question from "how many unread". -->
					{#if (conversation.unreadMentionCount ?? 0) > 0}
						<span
							role="img"
							aria-label={m.chat_mention_unread()}
							class="grid size-4 shrink-0 place-items-center rounded-full bg-warning text-warning-foreground"
						>
							<AtSignIcon class="size-3" strokeWidth={3} aria-hidden="true" />
						</span>
					{/if}
					{#if isUnread}
						<span
							class="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-subtle px-1 text-center text-sm leading-none font-bold text-accent-foreground"
							aria-label={m.chat_unread_count({ count: conversation.unreadCount })}
						>
							{describeUnreadBadge(conversation.unreadCount)}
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
		<ConversationRowMenu {conversation} {onChange} {onDelete} />
	</span>
</div>
