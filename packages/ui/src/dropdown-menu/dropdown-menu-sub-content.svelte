<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui';
	import { cn, OVERLAY_MOTION, type WithoutChildrenOrChild } from '../cn/index.ts';
	import DropdownMenuPortal from './dropdown-menu-portal.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		align = 'start',
		alignOffset = -3,
		portalProps,
		...restProps
	}: DropdownMenuPrimitive.SubContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof DropdownMenuPortal>>;
	} = $props();
</script>

<DropdownMenuPortal {...portalProps}>
	<DropdownMenuPrimitive.SubContent
		bind:ref
		data-slot="dropdown-menu-sub-content"
		{align}
		{alignOffset}
		class={cn(
			'dropdown__popover z-50 min-w-[96px] origin-(--bits-dropdown-menu-content-transform-origin) overflow-hidden p-1.5 text-overlay-foreground',
			OVERLAY_MOTION,
			className
		)}
		{...restProps}
	/>
</DropdownMenuPortal>
