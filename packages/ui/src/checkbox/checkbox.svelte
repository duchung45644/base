<script lang="ts">
	import { Checkbox as CheckboxPrimitive } from 'bits-ui';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import { cn, mapDisabledState, type WithoutChildrenOrChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		class: className,
		...restProps
	}: WithoutChildrenOrChild<CheckboxPrimitive.RootProps> = $props();
</script>

<!-- HeroUI's checkbox (components/checkbox.css) on bits-ui. The root <button> is HeroUI's
     `.checkbox`; its native aria-checked, aria-invalid, :hover and :focus-visible are what HeroUI
     reads. Bridged: data-disabled="" → "true", and bits-ui's data-state="indeterminate" →
     data-indeterminate="true". Unchecked, the box keeps a --control-off edge: a control must
     stand 3:1 against the page (WCAG 1.4.11; the borderless exception is for fields only). -->
<CheckboxPrimitive.Root
	bind:ref
	bind:checked
	bind:indeterminate
	data-slot="checkbox"
	{...restProps}
>
	{#snippet child({ props, checked: isChecked, indeterminate: isIndeterminate })}
		<button
			{...props}
			{...mapDisabledState(props)}
			data-indeterminate={isIndeterminate ? 'true' : undefined}
			class={cn('group/checkbox checkbox touch-target relative', className)}
		>
			<span
				data-slot="checkbox-control"
				class="checkbox__control [border-width:1px] border-control-off group-aria-[checked=true]/checkbox:border-transparent group-data-[indeterminate=true]/checkbox:border-transparent"
			>
				<span class="checkbox__indicator">
					{#if isChecked}
						<CheckIcon data-slot="checkbox-default-indicator--checkmark" />
					{/if}
					<MinusIcon data-slot="checkbox-default-indicator--indeterminate" />
				</span>
			</span>
		</button>
	{/snippet}
</CheckboxPrimitive.Root>
