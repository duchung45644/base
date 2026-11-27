<script lang="ts">
	import * as Select from '@eiol/ui/select';
	import { Label } from '@eiol/ui/label';

	let {
		label,
		options,
		value = $bindable()
	}: { label: string; options: readonly string[]; value: string } = $props();
	const id = $props.id();
</script>

<div class="grid gap-1.5">
	<Label for={id}>{label}</Label>
	<Select.Root type="single" bind:value>
		<Select.Trigger {id} size="sm" class="w-full">{value}</Select.Trigger>
		<Select.Content>
			{#each options as option (option)}
				<Select.Item value={option} label={option} />
			{/each}
		</Select.Content>
	</Select.Root>
</div>
