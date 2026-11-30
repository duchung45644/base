<script lang="ts">
	import { RadioGroup as RadioGroupPrimitive } from 'bits-ui';
	import { cn, mapDisabledState, type WithoutChildrenOrChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithoutChildrenOrChild<RadioGroupPrimitive.ItemProps> = $props();
</script>

<!-- HeroUI's radio (components/radio.css) on bits-ui. The item <button role="radio"> is HeroUI's
     `.radio`. Bridged: bits-ui's data-state="checked" → data-selected (HeroUI tests presence),
     data-disabled="" → "true", and the group's aria-invalid → HeroUI's status-invalid-field on
     the control. Unselected, the circle keeps a --control-off edge (3:1, WCAG 1.4.11). -->
<RadioGroupPrimitive.Item bind:ref data-slot="radio-group-item" {...restProps}>
	{#snippet child({ props, checked })}
		<button
			{...props}
			{...mapDisabledState(props)}
			data-selected={checked ? 'true' : undefined}
			class={cn('group/radio radio touch-target relative', className)}
		>
			<span
				data-slot="radio-control"
				class="radio__control [border-width:1px] border-control-off group-aria-invalid/radio-group:status-invalid-field group-data-selected/radio:border-transparent"
			>
				<span class="radio__indicator"></span>
			</span>
		</button>
	{/snippet}
</RadioGroupPrimitive.Item>
