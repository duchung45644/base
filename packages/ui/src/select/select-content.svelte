<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui';
	import { cn, OVERLAY_MOTION, type WithoutChild } from '../cn/index.ts';
	import type { WithoutChildrenOrChild } from '../cn/index.ts';
	import SelectPortal from './select-portal.svelte';
	import SelectScrollDownButton from './select-scroll-down-button.svelte';
	import SelectScrollUpButton from './select-scroll-up-button.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 4,
		portalProps,
		children,
		preventScroll = true,
		...restProps
	}: WithoutChild<SelectPrimitive.ContentProps> & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof SelectPortal>>;
	} = $props();
</script>

<!-- HeroUI's select popover and list box (components/select.css, list-box.css). HeroUI sizes
     from React Aria's --trigger-width / --trigger-anchor-point; bits-ui gives
     --bits-select-anchor-width / --bits-select-content-transform-origin. Motion: OVERLAY_MOTION. -->
<SelectPortal {...portalProps}>
	<SelectPrimitive.Content
		bind:ref
		{sideOffset}
		{preventScroll}
		data-slot="select-content"
		class={cn(
			'select__popover relative z-50 max-h-(--bits-select-content-available-height) min-w-(--bits-select-anchor-width) origin-(--bits-select-content-transform-origin) text-overlay-foreground',
			OVERLAY_MOTION,
			className
		)}
		{...restProps}
	>
		<SelectScrollUpButton />
		<SelectPrimitive.Viewport data-slot="list-box" class="list-box w-full scroll-my-1">
			{@render children?.()}
		</SelectPrimitive.Viewport>
		<SelectScrollDownButton />
	</SelectPrimitive.Content>
</SelectPortal>
