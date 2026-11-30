<script lang="ts">
	import { Slider } from '@eiol/ui/slider';
	import Example from '../../catalog/Example.svelte';

	let volume = $state(40);
	let range = $state([25, 75]);
</script>

<Example title="Single value">
	<div class="grid w-full max-w-sm gap-2 text-sm">
		<Slider type="single" bind:value={volume} min={0} max={100} aria-label="Volume" />
		<span class="text-muted">Value: {volume}</span>
	</div>
</Example>

<Example title="Range">
	<div class="grid w-full max-w-sm gap-2 text-sm">
		<Slider type="multiple" bind:value={range} min={0} max={100} aria-label="Price range" />
		<span class="text-muted">{range[0]}–{range[1]}</span>
	</div>
</Example>

<Example title="Disabled">
	<div class="grid w-full max-w-sm gap-2 text-sm">
		<Slider type="single" value={60} min={0} max={100} disabled aria-label="Disabled slider" />
	</div>
</Example>
