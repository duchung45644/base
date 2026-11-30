<script lang="ts">
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
	import { cn, type WithoutChild, type WithoutChildrenOrChild } from '../cn/index.ts';
	import AlertDialogOverlay from './alert-dialog-overlay.svelte';
	import AlertDialogPortal from './alert-dialog-portal.svelte';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		size = 'default',
		portalProps,
		...restProps
	}: WithoutChild<AlertDialogPrimitive.ContentProps> & {
		size?: 'default' | 'sm';
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof AlertDialogPortal>>;
	} = $props();
</script>

<!-- HeroUI's modal dialog (components/modal.css) on bits-ui. Centred with inset-0 + m-auto rather
     than translate, because HeroUI's enter/exit keyframes animate transform; bits-ui's
     data-state open / closed stands in for HeroUI's data-entering / data-exiting. -->
<AlertDialogPortal {...portalProps}>
	<AlertDialogOverlay />
	<!-- z-60: a confirmation always sits above any dialog that asked for it (z-50). -->
	<AlertDialogPrimitive.Content
		bind:ref
		data-slot="alert-dialog-content"
		data-size={size}
		class={cn(
			'group/alert-dialog-content modal__dialog fixed inset-0 z-60 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-full gap-6 overflow-y-auto text-overlay-foreground outline-none data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg data-open:[animation:heroui-overlay-enter-95_var(--motion-panel)_var(--ease-enter)] data-closed:[animation:heroui-overlay-exit_var(--motion-panel)_var(--ease-exit)]',
			className
		)}
		{...restProps}
	/>
</AlertDialogPortal>
