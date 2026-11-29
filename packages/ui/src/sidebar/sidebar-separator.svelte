<script lang="ts">
	import { Separator } from '../separator/index.ts';
	import { cn } from '../cn/index.ts';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Separator> = $props();
</script>

<Separator
	bind:ref
	data-slot="sidebar-separator"
	data-sidebar="separator"
	class={cn('mx-2 w-auto bg-separator', className)}
	{...restProps}
/>
