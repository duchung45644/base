<script lang="ts">
	import { cn, type WithElementRef, type WithoutChildren } from '../cn/index.ts';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	type Props = WithoutChildren<WithElementRef<HTMLTextareaAttributes>> & {
		/**
		 * Grow with the text instead of scrolling (a comment box, as in GitHub and Linear). Measured in
		 * script rather than with CSS field-sizing, which Firefox does not support.
		 */
		autoGrow?: boolean;
		/** With autoGrow: stop growing at this many rows and scroll from there. */
		maxRows?: number;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		autoGrow = false,
		maxRows,
		rows = 3,
		class: className,
		'data-slot': dataSlot = 'textarea',
		...restProps
	}: Props = $props();

	function fitToContent(element: HTMLElement): void {
		const style = getComputedStyle(element);
		// border-box: the height holds the borders, scrollHeight does not.
		const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
		const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
		const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
		const limit = maxRows ? maxRows * lineHeight + padding + borders : Infinity;
		element.style.height = 'auto';
		const wanted = element.scrollHeight + borders;
		element.style.height = `${Math.min(wanted, limit)}px`;
		element.style.overflowY = wanted > limit ? 'auto' : 'hidden';
	}

	$effect(() => {
		void value;
		if (autoGrow && ref) fitToContent(ref);
	});
</script>

<textarea
	bind:this={ref}
	data-slot={dataSlot}
	data-auto-grow={autoGrow ? '' : undefined}
	{rows}
	class={cn(
		'flex w-full min-w-0 resize-y rounded-field border-(length:--field-border-width) border-input bg-field px-2.5 py-2 text-base shadow-field transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive',
		autoGrow && 'resize-none',
		className
	)}
	bind:value
	{...restProps}></textarea>
