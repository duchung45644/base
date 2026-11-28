<script lang="ts" module>
	export type ProgressTone = 'default' | 'success' | 'warning' | 'destructive';

	const TONES: Record<ProgressTone, string> = {
		default: 'bg-accent',
		success: 'bg-status-success',
		warning: 'bg-status-warning',
		destructive: 'bg-danger'
	};
</script>

<script lang="ts">
	import { Progress as ProgressPrimitive } from 'bits-ui';
	import { cn, type WithoutChildrenOrChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		max = 100,
		value,
		tone = 'default',
		...restProps
	}: WithoutChildrenOrChild<ProgressPrimitive.RootProps> & {
		/** Colour by meaning (done, at risk, failed), never by decoration. */
		tone?: ProgressTone;
	} = $props();

	// value null = indeterminate (bits-ui leaves aria-valuenow off): the bar pulses at full width.
	const isIndeterminate = $derived(value === null || value === undefined);
	const percent = $derived(
		isIndeterminate ? 100 : Math.min(100, Math.max(0, (100 * (value ?? 0)) / (max || 1)))
	);
</script>

<ProgressPrimitive.Root
	bind:ref
	data-slot="progress"
	data-tone={tone}
	class={cn(
		'relative flex h-1.5 w-full items-center overflow-x-hidden rounded-full bg-default',
		className
	)}
	value={value ?? null}
	{max}
	{...restProps}
>
	<div
		data-slot="progress-indicator"
		class={cn(
			'size-full flex-1 transition-all motion-reduce:transition-none',
			TONES[tone],
			isIndeterminate && 'animate-pulse motion-reduce:animate-none'
		)}
		style="transform: translateX(-{100 - percent}%)"
	></div>
</ProgressPrimitive.Root>
