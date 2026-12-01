<script lang="ts">
	import MessageSquareOff from '@lucide/svelte/icons/message-square-off';
	import { resolve } from '$app/paths';
	import { tick } from 'svelte';
	import { formatDayMonth } from '#lib/core/i18n/format.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace } from '#lib/core/session/session.svelte.ts';
	import { Button } from '@eiol/ui/button';
	import { Skeleton } from '@eiol/ui/skeleton';
	import { Spinner } from '@eiol/ui/spinner';
	import type { MessageListState } from '../state/messageListState.svelte.ts';
	import MessageBubble from './MessageBubble.svelte';
	import OutgoingBubble from './OutgoingBubble.svelte';

	interface Props {
		list: MessageListState;
		conversationName: string;
		onRetry: (localId: string) => void;
	}

	let { list, conversationName, onRetry }: Props = $props();

	const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];

	let scroller = $state<HTMLElement | null>(null);
	let older = $state<HTMLElement | null>(null);
	let rows = $state<HTMLElement | null>(null);
	// The first page has been scrolled to the newest message: only now may the top sentinel ask for older pages.
	let isAtNewest = $state(false);
	let heightBefore = 0; // scrollHeight when an older page was asked for, 0 when none is pending

	const listHref = $derived(resolve('/(app)/[workspace]/chat', { workspace: getWorkspace() }));
	const waiting = $derived(list.timeline.filter((entry) => entry.kind === 'outgoing').length);
	let lastWaiting = 0;

	$effect(() => list.startClock());

	// A typed message appears at the bottom: follow it so the caller sees what they just sent.
	$effect(() => {
		const count = waiting;
		if (count > lastWaiting && scroller) {
			const box = scroller;
			void tick().then(() => (box.scrollTop = box.scrollHeight));
		}
		lastWaiting = count;
	});

	// First page: show the newest message. The rows' height is only final once they are laid out
	// (a page that was already cached renders in the same pass as the scroller), so the jump waits
	// for the list to take a size, and only then may the top sentinel ask for older pages.
	$effect(() => {
		if (!scroller || !rows || isAtNewest) return;
		const box = scroller;
		const rowsBox = rows;
		const observer = new ResizeObserver(() => {
			if (rowsBox.offsetHeight === 0) return;
			box.scrollTop = box.scrollHeight;
			isAtNewest = true;
		});
		observer.observe(rowsBox);
		return () => observer.disconnect();
	});

	// Ask for older messages when the top scrolls near; re-observes after every page.
	$effect(() => {
		if (
			!scroller ||
			!older ||
			!isAtNewest ||
			!list.hasOlder ||
			list.loadOlderFailed ||
			list.isLoadingOlder
		)
			return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting) || !scroller) return;
				heightBefore = scroller.scrollHeight;
				list.loadOlder();
			},
			{ root: scroller, rootMargin: '200px' }
		);
		observer.observe(older);
		return () => observer.disconnect();
	});

	// An older page landed above: keep the message the reader was looking at where it was.
	$effect(() => {
		void list.timeline.length;
		if (!scroller || heightBefore === 0 || list.isLoadingOlder) return;
		const box = scroller;
		void tick().then(() => {
			box.scrollTop += box.scrollHeight - heightBefore;
			heightBefore = 0;
		});
	});
</script>

<div
	bind:this={scroller}
	role="log"
	aria-label={m.chat_messages_label()}
	aria-busy={list.isPending || list.isLoadingOlder}
	class="flex-1 overflow-y-auto p-4"
>
	{#if list.isPending}
		<div class="flex flex-col gap-3">
			{#each SKELETON_ROWS as index (index)}
				<div class="flex {index % 2 === 0 ? '' : 'justify-end'}">
					<Skeleton class="h-10 w-2/3 rounded-2xl" />
				</div>
			{/each}
		</div>
	{:else if list.notFound}
		<div class="flex h-full flex-col items-center justify-center text-center">
			<div
				class="flex max-w-sm flex-col items-center gap-3 rounded-lg border border-border bg-default p-6"
			>
				<MessageSquareOff class="size-8 text-muted" aria-hidden="true" />
				<h2 class="font-semibold">{m.chat_not_found_title()}</h2>
				<p class="text-sm text-muted">{m.chat_not_found_hint()}</p>
				<a href={listHref} class="text-foreground underline">{m.chat_back_to_list()}</a>
			</div>
		</div>
	{:else if list.error}
		<div class="flex h-full flex-col items-center justify-center gap-2 text-center">
			<h2 class="font-semibold">{m.chat_messages_failed_title()}</h2>
			<p class="text-sm text-muted">{m.chat_messages_failed_hint()}</p>
			<Button variant="outline" onclick={() => list.retry()}>{m.chat_list_retry()}</Button>
		</div>
	{:else if list.timeline.length === 0}
		<div class="flex h-full flex-col items-center justify-center gap-2 text-center">
			<h2 class="font-semibold">{m.chat_messages_empty_title()}</h2>
			<p class="text-sm text-muted">{m.chat_messages_empty_hint({ name: conversationName })}</p>
		</div>
	{:else}
		<div bind:this={older} class="flex min-h-6 items-center justify-center py-2">
			{#if list.isLoadingOlder}
				<Spinner aria-hidden="true" />
			{:else if list.loadOlderFailed}
				<div class="flex items-center gap-2 text-xs text-muted">
					<span>{m.chat_messages_failed_title()}</span>
					<Button variant="outline" size="sm" onclick={() => list.loadOlder()}>
						{m.chat_list_retry()}
					</Button>
				</div>
			{/if}
		</div>
		<ul bind:this={rows} class="flex flex-col gap-3">
			{#each list.timeline as entry (entry.key)}
				<li>
					{#if entry.kind === 'day'}
						<div class="flex justify-center">
							<span class="rounded-full bg-default px-3 py-1 text-xs text-muted">
								{#if entry.day.kind === 'today'}
									{m.chat_day_today()}
								{:else if entry.day.kind === 'yesterday'}
									{m.chat_day_yesterday()}
								{:else}
									{formatDayMonth(entry.day.date)}
								{/if}
							</span>
						</div>
					{:else if entry.kind === 'message'}
						<MessageBubble message={entry.message} isMine={entry.isMine} />
					{:else}
						<OutgoingBubble
							outgoing={entry.outgoing}
							onRetry={() => onRetry(entry.outgoing.localId)}
						/>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
