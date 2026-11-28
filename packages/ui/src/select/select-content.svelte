<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui';
	import { cn, type WithoutChild } from '../cn/index.ts';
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

<!-- HeroUI's select popover and list box (components/select.css, list-box.css). Bridges:
     HeroUI sizes from React Aria's --trigger-width / --trigger-anchor-point, bits-ui gives
     --bits-select-anchor-width / --bits-select-content-transform-origin; HeroUI animates on
     data-entering / data-exiting with data-placement, bits-ui marks data-state open / closed with
     data-side, so its keyframes are applied per side here (bits-ui waits for the exit animation
     before unmounting). -->
<SelectPortal {...portalProps}>
	<SelectPrimitive.Content
		bind:ref
		{sideOffset}
		{preventScroll}
		data-slot="select-content"
		class={cn(
			'select__popover relative z-50 max-h-(--bits-select-content-available-height) min-w-(--bits-select-anchor-width) origin-(--bits-select-content-transform-origin) text-overlay-foreground',
			'data-open:[animation:heroui-overlay-enter-95_150ms_var(--ease-smooth)] data-[side=bottom]:data-open:[animation-name:heroui-overlay-enter-95-ny] data-[side=left]:data-open:[animation-name:heroui-overlay-enter-95-x] data-[side=right]:data-open:[animation-name:heroui-overlay-enter-95-nx] data-[side=top]:data-open:[animation-name:heroui-overlay-enter-95-y]',
			'data-closed:pointer-events-none data-closed:[animation:heroui-overlay-exit_100ms_var(--ease-smooth)]',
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
