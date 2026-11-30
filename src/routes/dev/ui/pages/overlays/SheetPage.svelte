<script lang="ts">
	import { Badge } from '@eiol/ui/badge';
	import { Button, buttonVariants } from '@eiol/ui/button';
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';
	import * as Sheet from '@eiol/ui/sheet';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';

	const SIDES = ['right', 'left', 'bottom'] as const;
	const SIZES = ['sm', 'md', 'lg', 'xl', 'full'] as const;
	const TASKS = [
		{ id: 'T-101', title: 'Plan Q1 roadmap', status: 'Doing', owner: 'An' },
		{ id: 'T-102', title: 'Review the hiring brief', status: 'To do', owner: 'Bình' },
		{ id: 'T-103', title: 'Ship the invoice export', status: 'Done', owner: 'Chi' }
	];

	let side = $state<string>('right');
	let size = $state<string>('sm');
	let peekId = $state<string | null>(null);
	const peeked = $derived(TASKS.find((task) => task.id === peekId));
</script>

<Controls>
	{#snippet preview()}
		<Sheet.Root>
			<Sheet.Trigger class={buttonVariants({ variant: 'outline' })}>Open sheet</Sheet.Trigger>
			<Sheet.Content
				side={side as Sheet.SheetSide}
				size={size as Sheet.SheetSize}
				data-testid="playground-sheet"
			>
				<Sheet.Header>
					<Sheet.Title>Edit profile</Sheet.Title>
					<Sheet.Description>Changes are saved when you press Save.</Sheet.Description>
				</Sheet.Header>
				<div class="grid gap-2 px-4">
					<Label for="sheet-name">Name</Label>
					<Input id="sheet-name" value="Nguyễn An" />
				</div>
				<Sheet.Footer>
					<Sheet.Close class={buttonVariants()}>Save</Sheet.Close>
				</Sheet.Footer>
			</Sheet.Content>
		</Sheet.Root>
	{/snippet}
	<KnobSelect label="side" options={SIDES} bind:value={side} />
	<KnobSelect label="size" options={SIZES} bind:value={size} />
</Controls>

<Example title="Task peek over a list (decision S-P7)">
	<ul class="grid w-full gap-1" aria-label="Tasks">
		{#each TASKS as task (task.id)}
			<li>
				<button
					type="button"
					class="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus"
					onclick={() => (peekId = task.id)}
				>
					<span class="text-muted">{task.id}</span>
					<span class="flex-1">{task.title}</span>
					<Badge variant="outline">{task.status}</Badge>
				</button>
			</li>
		{/each}
	</ul>
	<Sheet.Root
		open={peeked !== undefined}
		onOpenChange={(isOpen) => {
			if (!isOpen) peekId = null;
		}}
	>
		<Sheet.Content side="right" size="lg">
			{#if peeked}
				<Sheet.Header>
					<span class="text-xs text-muted">{peeked.id}</span>
					<Sheet.Title>{peeked.title}</Sheet.Title>
					<Sheet.Description>Owner: {peeked.owner} · {peeked.status}</Sheet.Description>
				</Sheet.Header>
				<p class="px-4 text-muted">
					The list stays where it was behind the panel; closing returns focus to the row.
				</p>
				<Sheet.Footer class="flex-row justify-end">
					<Button variant="outline" onclick={() => (peekId = null)}>Close</Button>
					<Button>Open full page</Button>
				</Sheet.Footer>
			{/if}
		</Sheet.Content>
	</Sheet.Root>
</Example>

<Example title="Sides">
	{#each SIDES as edge (edge)}
		<Sheet.Root>
			<Sheet.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
				{edge}
			</Sheet.Trigger>
			<Sheet.Content side={edge} size="md">
				<Sheet.Header>
					<Sheet.Title>From the {edge}</Sheet.Title>
					<Sheet.Description>Esc, the × or a click outside closes it.</Sheet.Description>
				</Sheet.Header>
			</Sheet.Content>
		</Sheet.Root>
	{/each}
</Example>

<Example title="Filters from the bottom">
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: 'outline' })}>Filters</Sheet.Trigger>
		<Sheet.Content side="bottom" size="md" class="mx-auto max-w-xl">
			<Sheet.Header>
				<Sheet.Title>Filters</Sheet.Title>
				<Sheet.Description>Choose what the list shows.</Sheet.Description>
			</Sheet.Header>
			<div class="grid gap-2 px-4">
				<Label for="filter-status">Status</Label>
				<Input id="filter-status" value="Any status" />
				<Label for="filter-owner">Owner</Label>
				<Input id="filter-owner" value="Anyone" />
				<Label for="filter-project">Project</Label>
				<Input id="filter-project" value="All projects" />
			</div>
			<Sheet.Footer>
				<Sheet.Close class={buttonVariants()}>Apply</Sheet.Close>
			</Sheet.Footer>
		</Sheet.Content>
	</Sheet.Root>
</Example>
