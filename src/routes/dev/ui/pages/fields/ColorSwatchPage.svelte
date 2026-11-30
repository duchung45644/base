<script lang="ts">
	import { ColorSwatchPicker } from '@eiol/ui/color-swatch';
	import Example from '../../catalog/Example.svelte';

	const LABEL_COLOURS = [
		{ value: 'red', label: 'Red', colour: '#ef4444' },
		{ value: 'orange', label: 'Orange', colour: '#f97316' },
		{ value: 'yellow', label: 'Yellow', colour: '#eab308' },
		{ value: 'green', label: 'Green', colour: '#22c55e' },
		{ value: 'teal', label: 'Teal', colour: '#14b8a6' },
		{ value: 'blue', label: 'Blue', colour: '#3b82f6' },
		{ value: 'violet', label: 'Violet', colour: '#8b5cf6' },
		{ value: 'slate', label: 'Slate', colour: '#64748b' }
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
