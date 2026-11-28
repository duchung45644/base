<script lang="ts">
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: AlertDialogPrimitive.OverlayProps = $props();
</script>

<AlertDialogPrimitive.Overlay
	bind:ref
	data-slot="alert-dialog-overlay"
	class={cn(
		'fixed inset-0 z-60 bg-backdrop motion-reduce:animate-none data-open:[animation:heroui-overlay-fade-in_150ms_var(--ease-out)] data-closed:[animation:heroui-overlay-fade-out_100ms_var(--ease-out)]',
		className
	)}
	{...restProps}
/>
