<script lang="ts">
	import { FormField } from '@eiol/ui/form-field';
	import { TimeInput } from '@eiol/ui/time-input';
	import Example from '../../catalog/Example.svelte';

	let start = $state('09:00');
	let end = $state('17:30');
</script>

<Example title="Working hours">
	<div class="grid w-full max-w-sm gap-4 text-sm">
		<FormField label="Start time" description="Quarter-hour steps within the working day.">
			{#snippet children(control)}
				<TimeInput {...control} bind:value={start} min="08:00" max="18:00" />
			{/snippet}
		</FormField>
		<FormField label="End time">
			{#snippet children(control)}
				<TimeInput {...control} bind:value={end} min="08:00" max="18:00" />
			{/snippet}
		</FormField>
		<FormField label="Disabled" disabled>
			{#snippet children(control)}
				<TimeInput {...control} value="12:00" disabled />
			{/snippet}
		</FormField>
	</div>
</Example>
