<script lang="ts">
	import type { WithElementRef } from '../cn/index.ts';
	import { cn } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLElement>> = $props();
</script>

<nav
	bind:this={ref}
	data-slot="breadcrumb"
	aria-label={uiText.current.breadcrumb}
	class={cn(className)}
	{...restProps}
>
	{@render children?.()}
</nav>
