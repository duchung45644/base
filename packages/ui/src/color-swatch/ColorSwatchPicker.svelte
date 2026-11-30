<script lang="ts" module>
	export interface ColorSwatchOption {
		value: string;
		label: string;
		/** A colour from the app's data, not a design token. */
		colour: string;
	}
</script>

<script lang="ts">
	import { RadioGroup as RadioGroupPrimitive } from 'bits-ui';
	import CheckIcon from '@lucide/svelte/icons/check';
	import { RadioGroup } from '../radio-group/index.ts';
	import { cn, mapDisabledState, type WithoutChildrenOrChild } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';

	type Props = WithoutChildrenOrChild<RadioGroupPrimitive.RootProps> & {
		options: ColorSwatchOption[];
	};

	let {
		ref = $bindable(null),
		value = $bindable<string>(),
		options,
		'aria-label': ariaLabel,
		class: className,
		...restProps
	}: Props = $props();

	// The default follows uiText so the group's name changes with the app's language.
	const label = $derived(ariaLabel ?? uiText.current.pickColour);
</script>

<!-- HeroUI's colour swatch picker (components/color-swatch-picker.css) supplies the round item,
     selected shrink and focus ring. RadioGroup from bits-ui keeps arrows and single-choice
     behaviour; the item needs its own child snippet because RadioGroupItem renders a radio dot. -->
<RadioGroup.Root
	bind:ref
	bind:value
	aria-label={label}
	class={cn('color-swatch-picker flex flex-wrap items-center gap-2', className)}
	{...restProps}
>
	{#each options as option (option.value)}
		<RadioGroupPrimitive.Item value={option.value} aria-label={option.label}>
			{#snippet child({ props, checked })}
				<button
					{...props}
					{...mapDisabledState(props)}
					data-slot="color-swatch-picker-item"
					data-selected={checked ? 'true' : undefined}
					class="color-swatch-picker__item"
				>
					<span class="color-swatch-picker__swatch" style="background-color: {option.colour}"
					></span>
					<span class="color-swatch-picker__indicator" aria-hidden="true">
						<CheckIcon />
					</span>
				</button>
			{/snippet}
		</RadioGroupPrimitive.Item>
	{/each}
</RadioGroup.Root>
