<script lang="ts">
	import { parseDate, type DateValue } from '@internationalized/date';
	import { Calendar } from '@eiol/ui/calendar';
	import Example from '../../catalog/Example.svelte';

	// The month grid on its own. Forms use DatePicker, which wraps it in a popover with a typed input.
	let value = $state<DateValue | undefined>(parseDate('2026-11-27'));
</script>

<Example title="Single date">
	<Calendar type="single" bind:value class="rounded-md border border-border" />
	<Calendar
		type="single"
		captionLayout="dropdown"
		class="rounded-md border border-border"
		minValue={parseDate('2026-11-10')}
		maxValue={parseDate('2026-12-20')}
	/>
</Example>
