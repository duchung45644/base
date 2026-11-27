<script lang="ts">
	import { RangeCalendar as RangeCalendarPrimitive } from 'bits-ui';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { buttonVariants, type ButtonVariant } from '../button/index.ts';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		children,
		variant = 'ghost',
		'aria-label': ariaLabel,
		...restProps
	}: RangeCalendarPrimitive.NextButtonProps & {
		variant?: ButtonVariant;
	} = $props();
</script>

{#snippet Fallback()}
	<ChevronRightIcon class={cn('cn-rtl-flip size-4', className)} />
{/snippet}

<RangeCalendarPrimitive.NextButton
	bind:ref
	class={cn(
		buttonVariants({ variant }),
		'size-(--cell-size) bg-transparent p-0 select-none disabled:opacity-50',
		'rtl:rotate-180',
		className
	)}
	{...restProps}
>
	<!-- bits-ui writes its own English aria-label last; the child snippet lets ours win. -->
	{#snippet child({ props })}
		<button {...props} aria-label={ariaLabel ?? (props['aria-label'] as string)}>
			{#if children}
				{@render children?.()}
			{:else}
				{@render Fallback()}
			{/if}
		</button>
	{/snippet}
</RangeCalendarPrimitive.NextButton>
