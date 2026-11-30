<script lang="ts">
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import { Skeleton } from '@eiol/ui/skeleton';
	import { ConversationListState } from '../state/conversationListState.svelte.ts';
	import ConversationRow from './ConversationRow.svelte';

	const state = new ConversationListState();
	const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];

	$effect(() => state.startClock());
</script>

<div class="flex-1 overflow-y-auto" aria-busy={state.conversations.isPending}>
	{#if state.conversations.isPending}
		{#each SKELETON_ROWS as index (index)}
			<div class="flex gap-3 px-4 py-3">
				<Skeleton class="size-10 shrink-0 rounded-full" />
				<div class="flex flex-1 flex-col gap-2">
					<Skeleton class="h-4 w-1/2" />
					<Skeleton class="h-3 w-3/4" />
				</div>
			</div>
		{/each}
	{:else if state.error}
		<div class="flex flex-col items-center gap-3 p-6 text-center">
			<p class="text-muted">{m.common_load_failed()}</p>
			<Button variant="outline" onclick={() => state.retry()}>{m.chat_list_retry()}</Button>
		</div>
	{:else if state.items.length === 0}
		<p class="p-6 text-center text-muted">{m.chat_list_empty()}</p>
	{:else}
		<ul>
			{#each state.items as conversation (conversation.id)}
				<li>
					<ConversationRow
						{conversation}
						isSelected={conversation.id === page.params.conversationId}
						now={new Date(state.clockMs)}
					/>
				</li>
			{/each}
		</ul>
	{/if}
</div>
