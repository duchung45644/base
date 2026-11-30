<script lang="ts">
	import { Label } from '@eiol/ui/label';
	import { NumberField } from '@eiol/ui/number-field';
	import Example from '../../catalog/Example.svelte';

	let hours = $state<number | null>(4);
	let progress = $state<number | null>(30);
	let budget = $state<number | null>(null);
</script>

<Example title="Estimate in hours (0–40, step 0.5)">
	<div class="grid w-48 gap-2">
		<Label for="nf-hours">Estimate (hours)</Label>
		<NumberField id="nf-hours" bind:value={hours} min={0} max={40} step={0.5} />
		<span class="text-sm text-muted" aria-live="polite">Value: {hours ?? 'empty'}</span>
	</div>
</Example>

<Example title="Progress in steps of 10 (0–100)">
	<div class="grid w-48 gap-2">
		<Label for="nf-progress">Progress (%)</Label>
		<NumberField id="nf-progress" bind:value={progress} min={0} max={100} step={10} />
		<span class="text-sm text-muted">Value: {progress ?? 'empty'}</span>
	</div>
</Example>

<Example title="Empty, no bounds; and disabled">
	<div class="grid w-48 gap-2">
		<Label for="nf-budget">Budget</Label>
		<NumberField id="nf-budget" bind:value={budget} />
		<NumberField aria-label="Locked" value={12} disabled />
	</div>
</Example>
