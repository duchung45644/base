<script lang="ts" module>
	export type Side = 'top' | 'right' | 'bottom' | 'left';
	/** Width of a left/right sheet, height of a top/bottom one. Phones always get most of the screen. */
	export type SheetSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

	// sm is shadcn's own width; lg suits a task peek over a list (Linear's and Jira's side panels).
	const SIDE_SIZES: Record<SheetSize, string> = {
		sm: 'sm:max-w-sm',
		md: 'sm:max-w-lg',
		lg: 'sm:max-w-2xl',
		xl: 'sm:max-w-4xl',
		full: 'w-full sm:max-w-none'
	};
	const EDGE_SIZES: Record<SheetSize, string> = {
		sm: 'max-h-[30vh]',
		md: 'max-h-[50vh]',
		lg: 'max-h-[70vh]',
		xl: 'max-h-[85vh]',
		full: 'h-full'
	};
</script>

<script lang="ts">
	import { Dialog as SheetPrimitive } from 'bits-ui';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '../button/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import { cn, type WithoutChildrenOrChild } from '../cn/index.ts';
	import SheetOverlay from './sheet-overlay.svelte';
	import SheetPortal from './sheet-portal.svelte';
	import type { Snippet } from 'svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		side = 'right',
		size = 'sm',
		showCloseButton = true,
		portalProps,
		children,
		...restProps
	}: WithoutChildrenOrChild<SheetPrimitive.ContentProps> & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof SheetPortal>>;
		side?: Side;
		size?: SheetSize;
		showCloseButton?: boolean;
		children: Snippet;
	} = $props();
</script>

<SheetPortal {...portalProps}>
	<SheetOverlay />
	<SheetPrimitive.Content
		bind:ref
		data-slot="sheet-content"
		data-side={side}
		data-placement={side === 'bottom' ? 'bottom' : undefined}
		class={cn(
			'fixed z-50 flex flex-col gap-4 bg-overlay bg-clip-padding text-sm text-overlay-foreground shadow-overlay transition duration-(--motion-panel) ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10',
			side === 'bottom' && 'drawer__dialog max-h-[85dvh] overflow-y-auto overscroll-contain',
			side === 'left' || side === 'right'
				? SIDE_SIZES[size]
				: side === 'bottom'
					? undefined
					: EDGE_SIZES[size],
			className
		)}
		data-size={size}
		{...restProps}
	>
		{#if side === 'bottom'}
			<div
				data-slot="sheet-grabber"
				class="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-default"
				aria-hidden="true"
			></div>
		{/if}
		{@render children?.()}
		{#if showCloseButton}
			<SheetPrimitive.Close data-slot="sheet-close">
				{#snippet child({ props })}
					<Button variant="ghost" class="absolute top-4 right-4" size="icon-sm" {...props}>
						<XIcon />
						<span class="sr-only">{uiText.current.close}</span>
					</Button>
				{/snippet}
			</SheetPrimitive.Close>
		{/if}
	</SheetPrimitive.Content>
</SheetPortal>
