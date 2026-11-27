<script lang="ts">
	import * as Avatar from '@eiol/ui/avatar';
	import * as HoverCard from '@eiol/ui/hover-card';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';

	const SIDES = ['bottom', 'top', 'right', 'left'] as const;
	const DELAYS = ['300', '700', '0'] as const;

	let side = $state<string>('bottom');
	let openDelay = $state<string>('300');
</script>

{#snippet personCard()}
	<div class="flex gap-3">
		<Avatar.Root size="lg"><Avatar.Fallback>NA</Avatar.Fallback></Avatar.Root>
		<div class="grid gap-1">
			<p class="font-medium">Nguyễn An</p>
			<p class="text-muted-foreground">Product designer · Hà Nội</p>
			<p class="text-xs text-muted-foreground">12 open tasks</p>
		</div>
	</div>
{/snippet}

<Controls>
	{#snippet preview()}
		<HoverCard.Root openDelay={Number(openDelay)}>
			<HoverCard.Trigger href="#people/an" class="text-primary underline-offset-4 hover:underline">
				@Nguyễn An
			</HoverCard.Trigger>
			<HoverCard.Content side={side as 'bottom'} class="w-72">
				{@render personCard()}
			</HoverCard.Content>
		</HoverCard.Root>
	{/snippet}
	<KnobSelect label="side" options={SIDES} bind:value={side} />
	<KnobSelect label="openDelay (ms)" options={DELAYS} bind:value={openDelay} />
</Controls>

<Example title="A mention inside text">
	<p class="text-sm">
		Assigned to
		<HoverCard.Root openDelay={300}>
			<HoverCard.Trigger
				href="#people/an"
				class="text-primary underline-offset-4 hover:underline"
				data-testid="mention"
			>
				@Nguyễn An
			</HoverCard.Trigger>
			<HoverCard.Content class="w-72" data-testid="mention-card">
				{@render personCard()}
			</HoverCard.Content>
		</HoverCard.Root>
		— the card is a preview: the link itself still opens the profile, and a touch screen, which has no
		hover, just follows it.
	</p>
</Example>
