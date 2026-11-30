<script lang="ts">
	import { Tooltip as TooltipPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';
	import type { WithoutChildrenOrChild } from '../cn/index.ts';
	import TooltipPortal from './tooltip-portal.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 0,
		side = 'top',
		children,
		arrowClasses,
		portalProps,
		...restProps
	}: TooltipPrimitive.ContentProps & {
		arrowClasses?: string;
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof TooltipPortal>>;
	} = $props();
</script>

<TooltipPortal {...portalProps}>
	<TooltipPrimitive.Content
		bind:ref
		data-slot="tooltip-content"
		{sideOffset}
		{side}
		class={cn(
			'tooltip z-50 inline-flex w-fit origin-(--bits-tooltip-content-transform-origin) items-center gap-1.5 text-overlay-foreground has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm',
			// HeroUI's tooltip (components/tooltip.css): bits-ui opens a tooltip as delayed-open or
			// instant-open, not open, so the shared motion is applied to both by hand.
			'data-[state=delayed-open]:[animation:heroui-overlay-enter-90_var(--motion-fast)_var(--ease-enter)] data-[state=instant-open]:[animation:heroui-overlay-enter-90_var(--motion-fast)_var(--ease-enter)] data-closed:pointer-events-none data-closed:[animation:heroui-overlay-exit_var(--motion-fast)_var(--ease-exit)]',
			className
		)}
		{...restProps}
	>
		{@render children?.()}
		<TooltipPrimitive.Arrow>
			{#snippet child({ props })}
				<!-- Like Radix: the wrapper takes the popper transforms, only the inner square rotates. -->
				<div {...props}>
					<div
						class={cn(
							'z-50 size-2.5 translate-y-[calc(-50%_-_2px)] translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-overlay fill-overlay',
							arrowClasses
						)}
						data-side={props['data-side']}
					></div>
				</div>
			{/snippet}
		</TooltipPrimitive.Arrow>
	</TooltipPrimitive.Content>
</TooltipPortal>
