<script lang="ts">
	import { Accordion as AccordionPrimitive } from 'bits-ui';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { cn, type WithoutChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		level = 3,
		children,
		...restProps
	}: WithoutChild<AccordionPrimitive.TriggerProps> & {
		level?: AccordionPrimitive.HeaderProps['level'];
	} = $props();
</script>

<AccordionPrimitive.Header {level} class="accordion__heading flex">
	<AccordionPrimitive.Trigger
		data-slot="accordion-trigger"
		bind:ref
		class={cn(
			'accordion__trigger group/accordion-trigger flex flex-1 items-center justify-between px-4 py-4 text-start text-sm font-medium no-highlight',
			className
		)}
		{...restProps}
	>
		{@render children?.()}
		<ChevronDownIcon
			data-slot="accordion-trigger-icon"
			class="accordion__indicator pointer-events-none ms-auto size-4 shrink-0 text-muted transition-transform duration-(--motion-fast) group-aria-expanded/accordion-trigger:-rotate-180 motion-reduce:transition-none"
		/>
	</AccordionPrimitive.Trigger>
</AccordionPrimitive.Header>
