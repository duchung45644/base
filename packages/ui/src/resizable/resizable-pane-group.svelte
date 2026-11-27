<script lang="ts">
	import * as ResizablePrimitive from 'paneforge';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		this: paneGroup = $bindable(),
		layout = $bindable(),
		onLayoutChange,
		class: className,
		...restProps
	}: ResizablePrimitive.PaneGroupProps & {
		this?: ResizablePrimitive.PaneGroup;
		/**
		 * Pane sizes in percent, in pane order. Bindable: it follows every drag and key press,
		 * and setting it moves the panes — keep it in a user preference, never in localStorage
		 * (so do not use paneforge's autoSaveId).
		 */
		layout?: number[];
	} = $props();

	function handleLayoutChange(next: number[]): void {
		layout = next;
		onLayoutChange?.(next);
	}

	const isSameLayout = (a: readonly number[], b: readonly number[]) =>
		a.length === b.length && a.every((size, index) => Math.abs(size - b[index]) < 0.01);

	// Pushes a layout set from outside into paneforge, whose layout lives in its own state and is
	// changed only through setLayout(). Skipped when it already matches (our own echo).
	$effect(() => {
		if (!paneGroup || !layout) return;
		if (!isSameLayout(paneGroup.getLayout(), layout)) paneGroup.setLayout(layout);
	});
</script>

<ResizablePrimitive.PaneGroup
	bind:ref
	bind:this={paneGroup}
	data-slot="resizable-pane-group"
	class={cn('flex h-full w-full data-[direction=vertical]:flex-col', className)}
	onLayoutChange={handleLayoutChange}
	{...restProps}
/>
