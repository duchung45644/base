<script lang="ts">
	import { Label } from '@eiol/ui/label';
	import { Switch } from '@eiol/ui/switch';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';

	let checked = $state(true);
	let disabled = $state(false);
	let size = $state<string>('default');
</script>

<Controls>
	{#snippet preview()}
		<div class="flex items-center gap-2">
			<Switch id="catalog-switch" bind:checked {disabled} size={size as 'sm' | 'default'} />
			<Label for="catalog-switch">Email notifications</Label>
		</div>
	{/snippet}
	<KnobSwitch label="checked" bind:checked />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSelect label="size" options={['default', 'sm']} bind:value={size} />
</Controls>

<Example title="States and sizes">
	<Switch aria-label="Off" />
	<Switch aria-label="On" checked />
	<Switch aria-label="Disabled off" disabled />
	<Switch aria-label="Disabled on" disabled checked />
	<Switch aria-label="Small" size="sm" checked />
</Example>
