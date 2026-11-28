<script lang="ts">
	import { cn, type WithElementRef } from '../cn/index.ts';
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
</script>

{#if type === 'file'}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(
			'h-9 w-full min-w-0 rounded-field border-(length:--field-border-width) border-field-border bg-field px-2.5 py-1 text-base shadow-field transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted focus-visible:border-focus focus-visible:ring-1 focus-visible:ring-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-default disabled:opacity-70 aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger md:text-sm dark:bg-field-border/30 dark:aria-invalid:border-danger dark:aria-invalid:ring-danger',
			className
		)}
		type="file"
		bind:files
		bind:value
		{...restProps}
	/>
{:else}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(
			'h-9 w-full min-w-0 rounded-field border-(length:--field-border-width) border-field-border bg-field px-2.5 py-1 text-base shadow-field transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted focus-visible:border-focus focus-visible:ring-1 focus-visible:ring-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger md:text-sm dark:bg-field-border/30 dark:aria-invalid:border-danger dark:aria-invalid:ring-danger',
			className
		)}
		{type}
		bind:value
		{...restProps}
	/>
{/if}
