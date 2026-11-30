<script lang="ts" module>
	export type ProgressCircleSize = 'sm' | 'md' | 'lg';

	const SIZES: Record<ProgressCircleSize, string> = {
		sm: 'progress-circle--sm',
		md: 'progress-circle--md',
		lg: 'progress-circle--lg'
	};
</script>

<script lang="ts">
	import { cn } from '../cn/index.ts';

	let {
		value,
		size = 'md',
		'aria-label': ariaLabel,
		class: className
	}: {
		value: number;
		size?: ProgressCircleSize;
		'aria-label': string;
		class?: string;
	} = $props();

	// pathLength=100 makes the dash array a percentage, so the arc stays correct at every size.
	const percent = $derived(Math.min(100, Math.max(0, value)));
</script>

<div
	data-slot="progress-circle"
	role="progressbar"
	aria-label={ariaLabel}
	aria-valuenow={percent}
	aria-valuemin={0}
	aria-valuemax={100}
	class={cn('progress-circle', SIZES[size], className)}
>
	<svg class="progress-circle__track" viewBox="0 0 36 36" aria-hidden="true">
		<circle
			class="progress-circle__track-circle stroke-default"
			cx="18"
			cy="18"
			r="14"
			fill="none"
			stroke-width="4"
		/>
		<circle
			class="progress-circle__fill-circle stroke-accent transition-[stroke-dasharray] duration-(--motion-fast) motion-reduce:transition-none"
			cx="18"
			cy="18"
			r="14"
			fill="none"
			stroke-width="4"
			stroke-linecap="round"
			pathLength="100"
			stroke-dasharray={`${percent} 100`}
			transform="rotate(-90 18 18)"
		/>
	</svg>
</div>
