<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { cn, mapDisabledState, type WithoutChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		value,
		label,
		children: childrenProp,
		...restProps
	}: WithoutChild<SelectPrimitive.ItemProps> = $props();
</script>

<!-- HeroUI's list box item (components/list-box-item.css). aria-selected is native to both.
     Bridged: data-disabled="" → "true" (status-disabled), and bits-ui's data-highlighted, which
     marks the pointer and the keyboard item alike, takes HeroUI's hover fill — React Aria would
     show a focus ring for the keyboard item instead, a difference bits-ui cannot tell apart. -->
<SelectPrimitive.Item bind:ref {value} {label} data-slot="list-box-item" {...restProps}>
	{#snippet child({ props, selected, highlighted })}
		<div
			{...props}
			{...mapDisabledState(props)}
			class={cn(
				'list-box-item list-box-item--default text-sm select-none data-highlighted:bg-default',
				className
			)}
		>
			<span data-slot="label" class="flex flex-1 items-center gap-2">
				{#if childrenProp}
					{@render childrenProp({ selected, highlighted })}
				{:else}
					{label || value}
				{/if}
			</span>
			<span data-slot="list-box-item-indicator" class="list-box-item__indicator">
				{#if selected}
					<CheckIcon data-slot="list-box-item-indicator--checkmark" />
				{/if}
			</span>
		</div>
	{/snippet}
</SelectPrimitive.Item>
