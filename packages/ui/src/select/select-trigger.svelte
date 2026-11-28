<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { cn, type WithoutChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		children,
		size = 'default',
		...restProps
	}: WithoutChild<SelectPrimitive.TriggerProps> & {
		size?: 'sm' | 'default';
	} = $props();
</script>

<!-- HeroUI's select trigger (components/select.css). Native :hover, :focus-visible and :disabled
     match as they are; three states are bridged with HeroUI's own utilities, because bits-ui
     puts them on the trigger rather than on a `.select` wrapper:
     aria-invalid → status-invalid-field, data-placeholder → placeholder colour,
     data-state="open" → the indicator turns (HeroUI: .select__indicator[data-open="true"]); read
     from this trigger only, not any open ancestor such as a dialog.
     `sm` has no HeroUI size: it lowers the 36px minimum to 32px. -->
<SelectPrimitive.Trigger
	bind:ref
	data-slot="select-trigger"
	data-size={size}
	class={cn(
		'group/select-trigger select__trigger w-fit items-center gap-1.5 text-start whitespace-nowrap aria-invalid:bg-field-focus aria-invalid:status-invalid-field data-placeholder:text-field-placeholder data-[size=sm]:min-h-8 data-[size=sm]:py-1.5 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5',
		className
	)}
	{...restProps}
>
	{@render children?.()}
	<ChevronDownIcon
		data-slot="select-default-indicator"
		class="select__indicator group-data-[state=open]/select-trigger:rotate-180"
	/>
</SelectPrimitive.Trigger>
