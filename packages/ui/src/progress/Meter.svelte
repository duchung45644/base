<script lang="ts" module>
	const WARNING_PERCENT = 80;
	const DANGER_PERCENT = 95;

	type MeterTone = 'default' | 'warning' | 'danger';

	const TONES: Record<MeterTone, string> = {
		default: 'bg-accent',
		warning: 'bg-status-warning',
		danger: 'bg-danger'
	};
</script>

<script lang="ts">
	import { cn } from '../cn/index.ts';

	let {
		value,
		max = 100,
		'aria-label': ariaLabel,
		class: className
	}: {
		value: number;
		max?: number;
		'aria-label': string;
		class?: string;
	} = $props();

	const boundedValue = $derived(Math.min(max, Math.max(0, value)));
	const percent = $derived(max > 0 ? (100 * boundedValue) / max : 0);
	const tone: MeterTone = $derived(
		percent > DANGER_PERCENT ? 'danger' : percent > WARNING_PERCENT ? 'warning' : 'default'
	);
</script>

<div
	data-slot="meter"
	data-tone={tone}
	role="meter"
	aria-label={ariaLabel}
	aria-valuenow={boundedValue}
	aria-valuemin={0}
	aria-valuemax={max}
	class={cn('meter meter--md', className)}
>
	<div class="meter__track">
		<div
			class={cn(
				'meter__fill transition-[width] duration-(--motion-fast) motion-reduce:transition-none',
				TONES[tone]
			)}
			style={`width: ${percent}%`}
		></div>
	</div>
</div>
