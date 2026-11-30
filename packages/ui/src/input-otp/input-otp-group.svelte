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

<!-- HeroUI's input-otp__group (components/input-otp.css) supplies the gap between slots. -->
<div
	bind:this={ref}
	data-slot="input-otp-group"
	aria-hidden="true"
	class={cn('input-otp__group', className)}
	{...restProps}
>
	{@render children?.()}
</div>
