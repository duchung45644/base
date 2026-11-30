<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '../button/index.ts';
	import { cn, type WithoutChildrenOrChild } from '../cn/index.ts';
	import DialogOverlay from './dialog-overlay.svelte';
	import DialogPortal from './dialog-portal.svelte';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { Snippet } from 'svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		portalProps,
		children,
		showCloseButton = true,
		...restProps
	}: WithoutChildrenOrChild<DialogPrimitive.ContentProps> & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof DialogPortal>>;
		children: Snippet;
		showCloseButton?: boolean;
	} = $props();
</script>

<!-- HeroUI's modal dialog (components/modal.css) on bits-ui. Centred with inset-0 + m-auto rather
     than translate, because HeroUI's enter/exit keyframes animate transform; bits-ui's
     data-state open / closed stands in for HeroUI's data-entering / data-exiting. -->
<DialogPortal {...portalProps}>
	<DialogOverlay />
	<DialogPrimitive.Content
		bind:ref
		data-slot="dialog-content"
		class={cn(
			'modal__dialog fixed inset-0 z-50 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%_-_2rem)] gap-6 overflow-y-auto text-sm text-overlay-foreground outline-none sm:max-w-md data-open:[animation:heroui-overlay-enter-95_var(--motion-panel)_var(--ease-enter)] data-closed:[animation:heroui-overlay-exit_var(--motion-panel)_var(--ease-exit)]',
			className
		)}
		{...restProps}
	>
		{@render children?.()}
		{#if showCloseButton}
			<DialogPrimitive.Close data-slot="dialog-close">
				{#snippet child({ props })}
					<Button variant="ghost" class="absolute top-4 right-4" size="icon-sm" {...props}>
						<XIcon />
						<span class="sr-only">{uiText.current.close}</span>
					</Button>
				{/snippet}
			</DialogPrimitive.Close>
		{/if}
	</DialogPrimitive.Content>
</DialogPortal>
