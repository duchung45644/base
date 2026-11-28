<script lang="ts">
	import { ContextMenu as ContextMenuPrimitive } from 'bits-ui';
	import { cn, OVERLAY_MOTION, type WithoutChildrenOrChild } from '../cn/index.ts';
	import ContextMenuPortal from './context-menu-portal.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		align = 'start',
		alignOffset = -3,
		portalProps,
		...restProps
	}: ContextMenuPrimitive.SubContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof ContextMenuPortal>>;
	} = $props();
</script>

<ContextMenuPortal {...portalProps}>
	<ContextMenuPrimitive.SubContent
		bind:ref
		data-slot="context-menu-sub-content"
		{align}
		{alignOffset}
		class={cn(
			'dropdown__popover z-50 min-w-32 origin-(--bits-context-menu-content-transform-origin) overflow-hidden p-1.5 text-overlay-foreground shadow-lg',
			OVERLAY_MOTION,
			className
		)}
		{...restProps}
	/>
</ContextMenuPortal>
