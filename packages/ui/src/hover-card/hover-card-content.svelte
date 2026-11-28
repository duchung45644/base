<script lang="ts">
	import { LinkPreview as HoverCardPrimitive } from 'bits-ui';
	import { cn, OVERLAY_MOTION, type WithoutChildrenOrChild } from '../cn/index.ts';
	import HoverCardPortal from './hover-card-portal.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		side = 'bottom',
		sideOffset = 4,
		align = 'center',
		portalProps,
		...restProps
	}: HoverCardPrimitive.ContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof HoverCardPortal>>;
	} = $props();
</script>

<HoverCardPortal {...portalProps}>
	<HoverCardPrimitive.Content
		bind:ref
		data-slot="hover-card-content"
		{side}
		{sideOffset}
		{align}
		class={cn(
			'popover z-50 w-64 origin-(--bits-link-preview-content-transform-origin) bg-overlay p-4 p-4 text-sm text-overlay-foreground outline-hidden',
			OVERLAY_MOTION,
			className
		)}
		{...restProps}
	/>
</HoverCardPortal>
