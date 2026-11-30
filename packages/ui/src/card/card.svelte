<script lang="ts">
	import { cn, type WithElementRef } from '../cn/index.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		size = 'default',
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & { size?: 'default' | 'sm' } = $props();
</script>

<!-- HeroUI's card (components/card.css): surface fill, surface shadow, 24px radius. Our parts keep
     their own spacing (--card-spacing on header, content and footer), so the card's p-4 is reset. -->
<div
	bind:this={ref}
	data-slot="card"
	data-size={size}
	class={cn(
		'group/card card card--default flex flex-col gap-(--card-spacing) overflow-hidden px-0 py-(--card-spacing) text-sm text-surface-foreground [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
