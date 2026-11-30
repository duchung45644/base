<script lang="ts">
	import { Input } from '../input/index.ts';
	import { cn } from '../cn/index.ts';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...props
	}: ComponentProps<typeof Input> = $props();
</script>

<!-- data-slot must match HeroUI's :has() selector, or the group never shows its focus fill. -->
<Input
	bind:ref
	data-slot="input-group-input"
	class={cn('input-group__input', className)}
	bind:value
	{...props}
/>
