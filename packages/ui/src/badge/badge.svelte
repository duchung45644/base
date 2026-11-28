<script lang="ts" module>
	import { type VariantProps, tv } from 'tailwind-variants';

	export const badgeVariants = tv({
		base: 'h-5 gap-1 rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus aria-invalid:border-danger aria-invalid:ring-danger dark:aria-invalid:ring-danger [&>svg]:pointer-events-none',
		variants: {
			variant: {
				default: 'bg-accent text-accent-foreground [a]:hover:bg-accent/80',
				secondary: 'bg-default text-default-foreground [a]:hover:bg-default/80',
				destructive:
					'bg-danger/10 [a]:hover:bg-danger/20 focus-visible:ring-danger dark:focus-visible:ring-danger text-danger dark:bg-danger/20',
				outline: 'border-border text-foreground [a]:hover:bg-default [a]:hover:text-muted',
				ghost: 'hover:bg-default hover:text-muted dark:hover:bg-default/50',
				link: 'text-accent underline-offset-4 hover:underline'
			}
		},
		defaultVariants: {
			variant: 'default'
		}
	});

	export type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from '../cn/index.ts';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		href,
		class: className,
		variant = 'default',
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		variant?: BadgeVariant;
	} = $props();
</script>

<svelte:element
	this={href ? 'a' : 'span'}
	bind:this={ref}
	data-slot="badge"
	{href}
	class={cn(badgeVariants({ variant }), className)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
