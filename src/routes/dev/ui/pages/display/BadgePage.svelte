<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { Badge, badgeVariants, type BadgeVariant } from '@eiol/ui/badge';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const VARIANTS = Object.keys(badgeVariants.variants.variant) as NonNullable<BadgeVariant>[];
	// Status tones: the tokens are text colours on a 15% tint of themselves (tokens.css).
	const TONES = [
		{ label: 'Done', class: 'bg-status-success/15 text-status-success' },
		{ label: 'At risk', class: 'bg-status-warning/15 text-status-warning' },
		{ label: 'In review', class: 'bg-status-info/15 text-status-info' },
		{ label: 'Blocked', class: 'bg-danger/15 text-danger' }
	];

	let variant = $state<string>('default');
	let text = $state('Badge');
</script>

<Controls>
	{#snippet preview()}
		<Badge variant={variant as BadgeVariant}>{text}</Badge>
	{/snippet}
	<KnobSelect label="variant" options={VARIANTS} bind:value={variant} />
	<KnobText label="text" bind:value={text} />
</Controls>

<Example title="Variants">
	{#each VARIANTS as item (item)}
		<Badge variant={item}>{item}</Badge>
	{/each}
</Example>

<Example title="Status tones (success, warning, info, destructive tokens)">
	{#each TONES as tone (tone.label)}
		<Badge class={tone.class}>{tone.label}</Badge>
	{/each}
</Example>

<Example title="With icon, count, long text">
	<Badge variant="secondary"><Check data-icon="inline-start" /> Verified</Badge>
	<Badge class="tabular-nums">128</Badge>
	<Badge variant="outline" class="max-w-40">
		<span class="truncate">A label that is much too long for a badge</span>
	</Badge>
</Example>
