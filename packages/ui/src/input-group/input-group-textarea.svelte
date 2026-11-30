<script lang="ts">
	import { Textarea } from '../textarea/index.ts';
	import { cn } from '../cn/index.ts';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...props
	}: ComponentProps<typeof Textarea> = $props();
</script>

<Textarea
	bind:ref
	data-slot="input-group-textarea"
	class={cn('input-group__input', className)}
	bind:value
	{...props}
/>
