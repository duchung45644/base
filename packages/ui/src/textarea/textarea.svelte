<script lang="ts">
	import { cn, mapInvalidState, type WithElementRef, type WithoutChildren } from '../cn/index.ts';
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

<!-- HeroUI's textarea (components/textarea.css): native :hover, :focus and :disabled match;
     its invalid look reads data-invalid="true", bridged from aria-invalid. -->
<textarea
	bind:this={ref}
	data-slot={dataSlot}
	data-auto-grow={autoGrow ? '' : undefined}
	{rows}
	class={cn('textarea flex w-full min-w-0 resize-y', autoGrow && 'resize-none', className)}
	bind:value
	{...mapInvalidState(restProps['aria-invalid'])}
	{...restProps}></textarea>
