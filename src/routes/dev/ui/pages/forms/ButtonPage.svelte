<script lang="ts">
	import Loader from '@lucide/svelte/icons/loader-circle';
	import Plus from '@lucide/svelte/icons/plus';
	import { Button, buttonVariants, type ButtonSize, type ButtonVariant } from '@eiol/ui/button';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const VARIANTS = Object.keys(buttonVariants.variants.variant) as NonNullable<ButtonVariant>[];
	const SIZES = Object.keys(buttonVariants.variants.size) as NonNullable<ButtonSize>[];
	const TEXT_SIZES = SIZES.filter((size) => !size.startsWith('icon'));
	const ICON_SIZES = SIZES.filter((size) => size.startsWith('icon'));

	let variant = $state<string>('default');
	let size = $state<string>('default');
	let disabled = $state(false);
	let loading = $state(false);
	let text = $state('Save changes');
</script>

<Controls>
	{#snippet preview()}
		<Button
			variant={variant as ButtonVariant}
			size={size as ButtonSize}
			disabled={disabled || loading}
		>
			{#if loading}<Loader class="animate-spin" />{/if}
			{size.startsWith('icon') ? '' : text}
			{#if size.startsWith('icon')}<Plus />{/if}
		</Button>
	{/snippet}
	<KnobSelect label="variant" options={VARIANTS} bind:value={variant} />
	<KnobSelect label="size" options={SIZES} bind:value={size} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="loading" bind:checked={loading} />
	<KnobText label="text" bind:value={text} />
</Controls>

<Example title="Variants">
	{#each VARIANTS as item (item)}
		<Button variant={item}>{item}</Button>
	{/each}
</Example>

<Example title="Sizes">
	{#each TEXT_SIZES as item (item)}
		<Button size={item}>Size {item}</Button>
	{/each}
	{#each ICON_SIZES as item (item)}
		<Button size={item} variant="outline" aria-label="Add ({item})"><Plus /></Button>
	{/each}
</Example>

<Example title="States">
	<Button disabled>Disabled</Button>
	<Button disabled><Loader class="animate-spin" /> Saving…</Button>
	<Button><Plus data-icon="inline-start" /> With icon</Button>
	<Button class="max-w-48">
		<span class="truncate">A label far too long to fit in its button</span>
	</Button>
</Example>
