<script lang="ts">
	import Bold from '@lucide/svelte/icons/bold';
	import { buttonVariants } from '@eiol/ui/button';
	import * as Tooltip from '@eiol/ui/tooltip';
	import Example from '../../catalog/Example.svelte';

	const SIDES = ['top', 'right', 'bottom', 'left'] as const;
</script>

<Tooltip.Provider>
	<Example title="Icon button (the usual case)">
		<Tooltip.Root>
			<Tooltip.Trigger
				class={buttonVariants({ variant: 'outline', size: 'icon' })}
				aria-label="Bold"
			>
				<Bold />
			</Tooltip.Trigger>
			<Tooltip.Content>Bold <kbd class="ml-1">Ctrl B</kbd></Tooltip.Content>
		</Tooltip.Root>
	</Example>

	<Example title="Sides">
		{#each SIDES as side (side)}
			<Tooltip.Root>
				<Tooltip.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
					{side}
				</Tooltip.Trigger>
				<Tooltip.Content {side}>On the {side}</Tooltip.Content>
			</Tooltip.Root>
		{/each}
	</Example>

	<Example title="Long text wraps">
		<Tooltip.Root>
			<Tooltip.Trigger class={buttonVariants({ variant: 'outline' })}>Hover me</Tooltip.Trigger>
			<Tooltip.Content class="max-w-64">
				A tooltip is a label, not a manual — but when it must be long, it wraps instead of running
				off the screen.
			</Tooltip.Content>
		</Tooltip.Root>
	</Example>
</Tooltip.Provider>
