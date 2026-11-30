<script lang="ts" module>
	import { type VariantProps, tv } from 'tailwind-variants';
	import { cn, type WithElementRef } from '../cn/index.ts';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	// HeroUI's button (@heroui/styles components/button.css): the BEM classes carry the look and
	// read native :hover / :active / :focus-visible / :disabled / aria-disabled, which a plain
	// <button> or <a> already has, so no state bridge is needed. Our variant and size names stay
	// (the public API); each maps onto HeroUI's. `link` is not a HeroUI button, so it keeps its
	// own classes without the button box; `xs` has no HeroUI size and narrows `button--sm`.
	export const buttonVariants = tv({
		base: 'transition-[transform,background-color,box-shadow] duration-(--motion-fast)',
		variants: {
			variant: {
				default: 'button button--primary',
				outline: 'button button--outline',
				secondary: 'button button--secondary',
				ghost: 'button button--ghost',
				destructive: 'button button--danger-soft',
				link: 'inline-flex items-center gap-1.5 text-sm font-medium text-link underline-offset-4 outline-none hover:underline focus-visible:focus-ring disabled:status-disabled'
			},
			size: {
				default: 'button--md',
				xs: 'button--sm h-6 gap-1 px-2 text-xs',
				sm: 'button--sm',
				lg: 'button--lg',
				icon: 'button--md button--icon-only',
				'icon-xs': 'button--sm button--icon-only size-6',
				'icon-sm': 'button--sm button--icon-only',
				'icon-lg': 'button--lg button--icon-only'
			}
		},
		compoundVariants: [{ variant: 'link', class: 'h-auto px-0' }],
		defaultVariants: {
			variant: 'default',
			size: 'default'
		}
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
	export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & {
			variant?: ButtonVariant;
			size?: ButtonSize;
		};
</script>

<script lang="ts">
	let {
		class: className,
		variant = 'default',
		size = 'default',
		ref = $bindable(null),
		href = undefined,
		type = 'button',
		disabled,
		children,
		...restProps
	}: ButtonProps = $props();

	// A disabled control must not react to a press; the transition itself still applies.
	const activeScale = $derived(disabled ? '' : 'active:scale-[0.97]');
</script>

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), activeScale, className)}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? 'link' : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), activeScale, className)}
		{type}
		{disabled}
		{...restProps}
	>
		{@render children?.()}
	</button>
{/if}
