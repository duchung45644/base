<script lang="ts">
	import { Slider as SliderPrimitive } from 'bits-ui';
	import { cn, mapDisabledState, type WithoutChildrenOrChild } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		value = $bindable(),
		orientation = 'horizontal',
		class: className,
		...restProps
	}: WithoutChildrenOrChild<SliderPrimitive.RootProps> = $props();

	// HeroUI's slider reads data-disabled="true"; bits-ui marks the same state as an empty attribute.
	const disabledState = $derived(
		mapDisabledState({
			...restProps,
			'data-disabled': restProps.disabled ? '' : restProps['data-disabled']
		})
	);
</script>

<!--
Discriminated Unions + Destructing (required for bindable) do not
get along, so we shut typescript up by casting `value` to `never`.
-->
<!-- HeroUI's slider (components/slider.css) draws the track, fill and thumb; bits-ui keeps the
     pointer and keyboard behaviour. focus-ring is kept on the thumb, which is the focusable part. -->
<SliderPrimitive.Root
	bind:ref
	bind:value={value as never}
	data-slot="slider"
	data-orientation={orientation}
	{orientation}
	class={cn('slider', className)}
	{...restProps}
	{...disabledState}
>
	{#snippet children({ thumbItems })}
		<span data-slot="slider-track" data-orientation={orientation} class="slider__track">
			<SliderPrimitive.Range data-slot="slider-range" class="slider__fill" />
		</span>
		{#each thumbItems as thumb (thumb.index)}
			<SliderPrimitive.Thumb
				data-slot="slider-thumb"
				index={thumb.index}
				class="slider__thumb focus-visible:focus-ring focus-visible:outline-none"
			/>
		{/each}
	{/snippet}
</SliderPrimitive.Root>
