<script lang="ts">
	import { RangeCalendar as RangeCalendarPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: RangeCalendarPrimitive.DayProps = $props();
</script>

<RangeCalendarPrimitive.Day
	bind:ref
	class={cn(
		'flex size-(--cell-size) flex-col items-center justify-center gap-1 rounded-(--cell-radius) p-0 leading-none font-normal whitespace-nowrap select-none',
		'not-data-selected:hover:bg-default/50 not-data-selected:hover:text-default-foreground',
		'data-[range-middle]:rounded-none [&[data-today]:not([data-selected])]:bg-default [&[data-today]:not([data-selected])]:text-default-foreground [&[data-today][data-disabled]]:text-muted',
		// range Start
		'data-[range-start]:bg-accent data-[range-start]:text-accent-foreground data-[range-start]:hover:text-foreground',
		// range End
		'data-[range-end]:bg-accent data-[range-end]:text-accent-foreground data-[range-end]:hover:text-foreground',
		// Outside months
		'[&[data-outside-month]:not([data-selected])]:text-muted [&[data-outside-month]:not([data-selected])]:hover:text-default-foreground',
		// Disabled
		'data-[disabled]:pointer-events-none data-[disabled]:text-muted data-[disabled]:opacity-50',
		// Unavailable
		'data-[unavailable]:line-through',
		'dark:data-[range-middle]:hover:bg-default/0',
		// focus
		'focus-visible:relative focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
		// inner spans
		'[&>span]:text-xs [&>span]:opacity-70',
		className
	)}
	{...restProps}
/>
