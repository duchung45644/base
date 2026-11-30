<script lang="ts">
	import { Switch as SwitchPrimitive } from 'bits-ui';
	import { cn, mapDisabledState, type WithoutChildrenOrChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		size = 'default',
		...restProps
	}: WithoutChildrenOrChild<SwitchPrimitive.RootProps> & {
		size?: 'sm' | 'default';
	} = $props();
</script>

<!-- HeroUI's switch (components/switch.css) on bits-ui. The root is HeroUI's `.switch` and is the
     <button role="switch"> itself, so the native aria-checked, :hover, :active and :focus-visible
     HeroUI's selectors read are already there. `touch-target` widens the 20px track to the 24px
     minimum target (WCAG 2.5.8). The off track is --control-off, not HeroUI's --default:
     it must stand 3:1 against the page (WCAG 1.4.11). -->
<SwitchPrimitive.Root bind:ref bind:checked data-slot="switch" data-size={size} {...restProps}>
	{#snippet child({ props })}
		<button
			{...props}
			{...mapDisabledState(props)}
			class={cn(
				'switch touch-target relative outline-none [--switch-control-bg:var(--control-off)]',
				size === 'sm' ? 'switch--sm' : 'switch--md',
				className
			)}
		>
			<span data-slot="switch-control" class="switch__control">
				<SwitchPrimitive.Thumb data-slot="switch-thumb" class="switch__thumb" />
			</span>
		</button>
	{/snippet}
</SwitchPrimitive.Root>
