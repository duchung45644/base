<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import type { Snippet } from 'svelte';
	import { fade } from 'svelte/transition';
	import { cn, MOTION_MS, prefersReducedMotion } from '../cn/index.ts';
	import { uiText } from '../text/index.ts';

	// A notification row. Time arrives already formatted (the app owns locale and relative time),
	// and the caller decides whether the title links anywhere.
	interface Props {
		title: string;
		body?: string;
		time: string;
		isUnread: boolean;
		href?: string;
		avatar?: Snippet;
		onmarkread?: () => void;
		class?: string;
	}

	let { title, body, time, isUnread, href, avatar, onmarkread, class: className }: Props = $props();
</script>

<div class={cn('flex items-start gap-3', className)}>
	{#if avatar}<div class="shrink-0">{@render avatar()}</div>{/if}
	<div class="min-w-0 flex-1">
		<div class="flex items-center gap-2">
			{#if href}
				<a {href} class={cn('truncate text-sm', isUnread && 'font-semibold')}>{title}</a>
			{:else}
				<span class={cn('truncate text-sm', isUnread && 'font-semibold')}>{title}</span>
			{/if}
			{#if isUnread}
				<span
					class="size-2 shrink-0 rounded-full bg-accent"
					aria-hidden="true"
					out:fade={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.fast }}
				></span>
				<span class="sr-only">{uiText.current.unread}</span>
			{/if}
		</div>
		{#if body}<p class="line-clamp-2 text-sm text-muted">{body}</p>{/if}
		<span class="text-xs text-muted">{time}</span>
	</div>
	{#if isUnread && onmarkread}
		<button
			type="button"
			aria-label={uiText.current.markAsRead}
			class="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted hover:bg-default hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
			onclick={onmarkread}
		>
			<Check class="size-4" aria-hidden="true" />
		</button>
	{/if}
</div>
