<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: DialogPrimitive.OverlayProps = $props();
</script>

<DialogPrimitive.Overlay
	bind:ref
	data-slot="dialog-overlay"
	class={cn(
		'fixed inset-0 isolate z-50 bg-backdrop motion-reduce:animate-none data-open:[animation:heroui-overlay-fade-in_var(--motion-panel)_var(--ease-enter)] data-closed:[animation:heroui-overlay-fade-out_var(--motion-panel)_var(--ease-exit)]',
		className
	)}
	{...restProps}
/>
