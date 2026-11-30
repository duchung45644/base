<script lang="ts">
	import { ColorSwatchPicker } from '@eiol/ui/color-swatch';
	import Example from '../../catalog/Example.svelte';

	// In the app these colours come from the data (a label's colour); the catalog has no data, so
	// it borrows theme tokens (raw values are a lint error outside data).
	const LABEL_COLOURS = [
		{ value: 'red', label: 'Red', colour: 'var(--danger)' },
		{ value: 'amber', label: 'Amber', colour: 'var(--status-warning)' },
		{ value: 'green', label: 'Green', colour: 'var(--status-success)' },
		{ value: 'blue', label: 'Blue', colour: 'var(--accent)' },
		{ value: 'chart-1', label: 'Chart 1', colour: 'var(--chart-1)' },
		{ value: 'chart-2', label: 'Chart 2', colour: 'var(--chart-2)' },
		{ value: 'chart-3', label: 'Chart 3', colour: 'var(--chart-3)' },
		{ value: 'slate', label: 'Slate', colour: 'var(--muted)' }
	];

	let selected = $state('blue');
	const chosenLabel = $derived(
		LABEL_COLOURS.find((option) => option.value === selected)?.label ?? 'None'
	);
</script>

<Example title="Label colours">
	<div class="grid w-full gap-3 text-sm">
		<ColorSwatchPicker bind:value={selected} options={LABEL_COLOURS} />
		<span class="text-muted">Chosen: {chosenLabel}</span>
	</div>
</Example>
