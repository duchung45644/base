<script lang="ts">
	import { buttonVariants } from '@eiol/ui/button';
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';
	import * as Popover from '@eiol/ui/popover';
	import Example from '../../catalog/Example.svelte';

	const SIDES = ['top', 'right', 'bottom', 'left'] as const;
</script>

<Example title="With a form">
	<Popover.Root>
		<Popover.Trigger class={buttonVariants({ variant: 'outline' })}>Set due date</Popover.Trigger>
		<Popover.Content class="grid gap-3">
			<Popover.Header>
				<Popover.Title>Due date</Popover.Title>
				<Popover.Description>Saved when the popover closes.</Popover.Description>
			</Popover.Header>
			<Label for="catalog-due">Date</Label>
			<Input id="catalog-due" type="date" />
		</Popover.Content>
	</Popover.Root>
</Example>

<Example title="Sides">
	{#each SIDES as side (side)}
		<Popover.Root>
			<Popover.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
				{side}
			</Popover.Trigger>
			<Popover.Content {side} class="w-48 text-sm">Opens on the {side}.</Popover.Content>
		</Popover.Root>
	{/each}
</Example>
