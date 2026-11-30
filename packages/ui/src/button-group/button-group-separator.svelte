<script lang="ts">
	import { Separator } from '../separator/index.ts';
	import { cn } from '../cn/index.ts';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		orientation = 'vertical',
		...restProps
	}: ComponentProps<typeof Separator> = $props();
</script>

<Separator
	bind:ref
	data-slot="button-group-separator"
	{orientation}
	class={cn(
		'button-group__separator bg-current! opacity-15! data-horizontal:w-1/2! data-vertical:h-1/2!',
		className
	)}
	{...restProps}
/>
