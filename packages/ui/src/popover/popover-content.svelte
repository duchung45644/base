<script lang="ts">
	import { Popover as PopoverPrimitive } from 'bits-ui';
	import { cn, OVERLAY_MOTION, type WithoutChildrenOrChild } from '../cn/index.ts';
	import PopoverPortal from './popover-portal.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 4,
		align = 'center',
		portalProps,
		...restProps
	}: PopoverPrimitive.ContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof PopoverPortal>>;
	} = $props();
</script>

<PopoverPortal {...portalProps}>
	<PopoverPrimitive.Content
		bind:ref
		data-slot="popover-content"
		{sideOffset}
		{align}
		class={cn(
			'popover z-50 flex w-72 origin-(--bits-popover-content-transform-origin) flex-col gap-4 bg-overlay p-4 p-4 text-sm text-overlay-foreground outline-hidden',
			OVERLAY_MOTION,
			className
		)}
		{...restProps}
	/>
</PopoverPortal>
