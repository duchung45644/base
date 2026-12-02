<script lang="ts">
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import { Skeleton } from '@eiol/ui/skeleton';
	import { Spinner } from '@eiol/ui/spinner';
	import { toast } from '@eiol/ui/sonner';
	import {
		ConversationListState,
		type ConversationChange
	} from '../state/conversationListState.svelte.ts';
	import ConversationListHeader from './ConversationListHeader.svelte';
	import ConversationRow from './row/ConversationRow.svelte';

	const list = new ConversationListState();
	const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];

	let scroller = $state<HTMLElement | null>(null);
	let sentinel = $state<HTMLElement | null>(null);

	async function applyChange(id: string, change: ConversationChange): Promise<void> {
		if (!(await list.change(id, change))) toast.error(m.chat_action_failed());
	}

	async function deleteConversation(id: string): Promise<void> {
		if (!(await list.delete(id))) toast.error(m.chat_action_failed());
	}

	$effect(() => list.startClock());
	$effect(() => list.startSearch());

	// Asks for the next page when the end of the list scrolls near. It re-observes after every
	// page (isLoadingMore is read, so the effect re-runs): a sentinel that is still on screen once
	// a page has landed must ask again, and a fresh observe reports its current state at once.
	$effect(() => {
		if (!scroller || !sentinel || !list.hasMore || list.loadMoreFailed || list.isLoadingMore) {
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) list.loadMore();
			},
			{ root: scroller, rootMargin: '200px' }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});
</script>

<div class="flex h-full flex-col">
	<ConversationListHeader
		bind:query={list.query}
		filter={list.filter}
		onFilterChange={(value) => (list.filter = value)}
	/>
	<div
		bind:this={scroller}
		class="flex-1 overflow-y-auto"
		aria-busy={list.conversations.isPending || list.isLoadingMore || list.isRefreshing}
	>
		{#if list.conversations.isPending}
			{#each SKELETON_ROWS as index (index)}
				<div class="flex gap-3 px-4 py-3">
					<Skeleton class="size-10 shrink-0 rounded-full" />
					<div class="flex flex-1 flex-col gap-2">
						<Skeleton class="h-4 w-1/2" />
						<Skeleton class="h-3 w-3/4" />
					</div>
				</div>
			{/each}
		{:else if list.error}
			<div class="flex flex-col items-center gap-3 p-6 text-center">
				<p class="text-muted">{m.common_load_failed()}</p>
				<Button variant="outline" onclick={() => list.retry()}>{m.chat_list_retry()}</Button>
			</div>
		{:else if list.items.length === 0}
			<p class="p-6 text-center text-muted">
				{#if list.isSearching}
					{m.chat_search_empty({ query: list.query.trim() })}
				{:else if list.isFiltered}
					{m.chat_filter_empty()}
				{:else}
					{m.chat_list_empty()}
				{/if}
			</p>
		{:else}
			<ul class="flex flex-col gap-1">
				{#each list.items as conversation (conversation.id)}
					<li>
						<ConversationRow
							{conversation}
							isSelected={conversation.id === page.params.conversationId}
							now={new Date(list.clockMs)}
							onChange={(change) => void applyChange(conversation.id, change)}
							onDelete={() => void deleteConversation(conversation.id)}
							onPrefetch={() => list.prefetch(conversation.id)}
						/>
					</li>
				{/each}
			</ul>
			{#if list.hasMore}
				<div bind:this={sentinel} class="flex justify-center p-4">
					{#if list.loadMoreFailed}
						<div class="flex flex-col items-center gap-2 text-center">
							<p class="text-sm text-muted">{m.common_load_failed()}</p>
							<Button variant="outline" size="sm" onclick={() => list.loadMore()}>
								{m.chat_list_retry()}
							</Button>
						</div>
					{:else if list.isLoadingMore}
						<Spinner aria-hidden="true" />
					{/if}
				</div>
			{/if}
		{/if}
	</div>
</div>
