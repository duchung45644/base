<script lang="ts">
	import { Calendar as CalendarPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: CalendarPrimitive.DayProps = $props();
</script>

<CalendarPrimitive.Day
	bind:ref
	class={cn(
		'flex size-(--cell-size) flex-col items-center justify-center gap-1 rounded-(--cell-radius) p-0 leading-none font-normal whitespace-nowrap select-none',
		'[&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)',
		'not-data-selected:hover:bg-default/50 not-data-selected:hover:text-default-foreground',
		'[&[data-today]:not([data-selected])]:bg-default [&[data-today]:not([data-selected])]:text-default-foreground [&[data-today][data-disabled]]:text-muted',
		'data-[selected]:bg-accent data-[selected]:text-accent-foreground data-[selected]:hover:text-foreground',
		// Outside months
		'[&[data-outside-month]:not([data-selected])]:text-muted [&[data-outside-month]:not([data-selected])]:hover:text-default-foreground',
		// Disabled
		'data-[disabled]:pointer-events-none data-[disabled]:text-muted data-[disabled]:opacity-50',
		// Unavailable
		'data-[unavailable]:text-muted data-[unavailable]:line-through',
		// focus
		'focus-visible:relative focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
		// inner spans
		'[&>span]:text-xs [&>span]:opacity-70',
		className
	)}
	{...restProps}
/>
