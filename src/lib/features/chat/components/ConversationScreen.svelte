<script lang="ts">
	import { Skeleton } from '@eiol/ui/skeleton';
	import { MessageListState } from '../state/messageListState.svelte.ts';
	import ConversationHeader from './ConversationHeader.svelte';
	import MessageComposer from './MessageComposer.svelte';
	import MessageList from './MessageList.svelte';

	interface Props {
		conversationId: string;
	}

	let { conversationId }: Props = $props();

	const list = new MessageListState(() => conversationId);
</script>

<section class="flex h-full flex-col">
	{#if list.notFound}
		<MessageList {list} conversationName="" onRetry={(id) => list.retrySend(id)} />
	{:else}
		{#if list.conversation.data}
			<ConversationHeader
				name={list.conversation.data.name}
				memberCount={list.conversation.data.memberCount}
				isAi={list.conversation.data.isAi}
			/>
		{:else}
			<div class="flex h-15 items-center border-b border-border px-2">
				<Skeleton class="h-5 w-32" />
			</div>
		{/if}
		<MessageList
			{list}
			conversationName={list.conversation.data?.name ?? ''}
			onRetry={(id) => list.retrySend(id)}
		/>
		<MessageComposer {conversationId} onSend={(text) => list.send(text)} />
	{/if}
</section>
