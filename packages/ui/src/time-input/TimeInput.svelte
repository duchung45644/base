<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '../cn/index.ts';

	// Native <input type="time"> brings keyboard editing, screen-reader semantics and the browser's
	// 24h/12h format for the user's locale; a custom clock would have to rebuild all three. It also
	// accepts FormField's aria-* props through the spread, so the field stays labelled and described.
	interface Props extends Omit<
		HTMLInputAttributes,
		'type' | 'value' | 'step' | 'min' | 'max' | 'class'
	> {
		value: string;
		/** Minutes between choices; the native step is in seconds. */
		step?: number;
		min?: string;
		max?: string;
		id?: string;
		disabled?: boolean;
		class?: string;
	}

	let {
		value = $bindable(''),
		step = 15,
		min,
		max,
		id,
		disabled = false,
		class: className,
		...restProps
	}: Props = $props();
</script>

<input
	type="time"
	class={cn('input input--primary w-full min-w-0', className)}
	bind:value
	step={step * 60}
	{min}
	{max}
	{id}
	{disabled}
	{...restProps}
/>
