<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	const inputGroupAddonVariants = tv({
		base: "text-sm flex cursor-text items-center justify-center gap-2 select-none [&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none",
		variants: {
			align: {
				'inline-start': 'order-first',
				'inline-end': 'order-last',
				'block-start': 'order-first w-full justify-start',
				'block-end': 'order-last w-full justify-start'
			}
		},
		defaultVariants: {
			align: 'inline-start'
		}
	});

	export type InputGroupAddonAlign = VariantProps<typeof inputGroupAddonVariants>['align'];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from '../cn/index.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		align = 'inline-start',
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		align?: InputGroupAddonAlign;
	} = $props();

	// HeroUI's prefix/suffix CSS is selected by data-slot, not by the public align prop.
	const isSuffix = $derived(align === 'inline-end' || align === 'block-end');
	const addonSlot = $derived(isSuffix ? 'input-group-suffix' : 'input-group-prefix');
</script>

<div
	bind:this={ref}
	role="group"
	data-slot={addonSlot}
	data-align={align}
	class={cn(
		isSuffix ? 'input-group__suffix' : 'input-group__prefix',
		inputGroupAddonVariants({ align }),
		className
	)}
	onclick={(event) => {
		if ((event.target as HTMLElement).closest('button')) {
			return;
		}
		event.currentTarget.parentElement?.querySelector('input')?.focus();
	}}
	{...restProps}
>
	{@render children?.()}
</div>
