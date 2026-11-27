<script lang="ts">
	import { parseDate } from '@internationalized/date';
	import { RangeCalendar } from '@eiol/ui/range-calendar';
	import Example from '../../catalog/Example.svelte';

	// The range grid on its own. Forms use DateRangePicker, which adds typed inputs and a popover.
</script>

<Example title="Range over two months">
	<RangeCalendar
		value={{ start: parseDate('2026-11-24'), end: parseDate('2026-12-05') }}
		numberOfMonths={2}
		class="rounded-md border border-border"
	/>
</Example>
