<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	export const buttonGroupVariants = tv({
		base: 'button-group [&_.button:active]:transform-none [&_.button[data-pressed=true]]:transform-none',
		variants: {
			orientation: {
				horizontal: 'button-group--horizontal',
				vertical: 'button-group--vertical'
			},
			role: {
				group: '',
				toolbar: 'toolbar'
			}
		},
		compoundVariants: [
			{ orientation: 'horizontal', role: 'toolbar', class: 'toolbar--horizontal' },
			{ orientation: 'vertical', role: 'toolbar', class: 'toolbar--vertical' }
		],
		defaultVariants: {
			orientation: 'horizontal',
			role: 'group'
		}
	});

	export type ButtonGroupOrientation = VariantProps<typeof buttonGroupVariants>['orientation'];
	export type ButtonGroupRole = VariantProps<typeof buttonGroupVariants>['role'];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from '../cn/index.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		orientation = 'horizontal',
		role = 'group',
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		orientation?: ButtonGroupOrientation;
		role?: ButtonGroupRole;
	} = $props();
</script>

<div
	bind:this={ref}
	{role}
	data-slot="button-group"
	data-orientation={orientation}
	class={cn(buttonGroupVariants({ orientation, role }), className)}
	{...restProps}
>
	{@render children?.()}
</div>
