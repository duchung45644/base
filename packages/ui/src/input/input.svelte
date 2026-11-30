<script lang="ts">
	import { cn, mapInvalidState, type WithElementRef } from '../cn/index.ts';
	import type { HTMLInputAttributes, HTMLInputTypeAttribute } from 'svelte/elements';

	type InputType = Exclude<HTMLInputTypeAttribute, 'file'>;

	type Props = WithElementRef<
		Omit<HTMLInputAttributes, 'type'> &
			({ type: 'file'; files?: FileList | null } | { type?: InputType; files?: undefined })
	>;

	let {
		ref = $bindable(null),
		value = $bindable(),
		type,
		files = $bindable(),
		class: className,
		'data-slot': dataSlot = 'input',
		...restProps
	}: Props = $props();

	// HeroUI's field (components/input.css): native :hover, :focus and :disabled already match;
	// its invalid look reads data-invalid="true", bridged from the aria-invalid FormField sets.
	const invalid = $derived(mapInvalidState(restProps['aria-invalid']));
</script>

{#if type === 'file'}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(
			'input input--primary w-full min-w-0 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
			className
		)}
		type="file"
		bind:files
		bind:value
		{...invalid}
		{...restProps}
	/>
{:else}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn('input input--primary w-full min-w-0', className)}
		{type}
		bind:value
		{...invalid}
		{...restProps}
	/>
{/if}
