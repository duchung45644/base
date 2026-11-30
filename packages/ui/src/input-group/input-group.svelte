<script lang="ts">
	import { cn, type WithElementRef } from '../cn/index.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<!-- HeroUI's input-group (components/input-group.css): the shell owns the fill, border and
     focus-within ring, so the shadcn slot-by-slot state classes are no longer needed. -->
<div
	bind:this={ref}
	data-slot="input-group"
	role="group"
	class={cn('input-group input-group--primary input-group--full-width', className)}
	{...restProps}
>
	{@render children?.()}
</div>
