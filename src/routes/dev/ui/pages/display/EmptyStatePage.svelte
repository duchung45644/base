<script lang="ts">
	import Inbox from '@lucide/svelte/icons/inbox';
	import SearchX from '@lucide/svelte/icons/search-x';
	import { Button } from '@eiol/ui/button';
	import { DataTable, type DataColumn } from '@eiol/ui/data-table';
	import { EmptyState } from '@eiol/ui/empty';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	interface DemoTask {
		id: string;
		title: string;
	}

	const COLUMNS: DataColumn<DemoTask>[] = [
		{ id: 'title', header: 'Title', value: (row) => row.title }
	];

	let title = $state('No tasks yet');
	let description = $state('Tasks you create or are assigned to show up here.');
	let hasIcon = $state(true);
	let hasAction = $state(true);
	let size = $state<string>('default');
	let rows = $state<DemoTask[]>([]);
</script>

<Controls>
	{#snippet preview()}
		<EmptyState
			{title}
			description={description || undefined}
			icon={hasIcon ? Inbox : undefined}
			size={size as 'default' | 'compact'}
			action={hasAction ? playgroundAction : undefined}
		/>
	{/snippet}
	<KnobText label="title" bind:value={title} />
	<KnobText label="description" bind:value={description} />
	<KnobSwitch label="icon" bind:checked={hasIcon} />
	<KnobSwitch label="action" bind:checked={hasAction} />
	<KnobSelect label="size" options={['default', 'compact']} bind:value={size} />
</Controls>

{#snippet playgroundAction()}
	<Button>Create task</Button>
{/snippet}

<Example title="In a DataTable's empty slot">
	<div class="grid h-72 w-full">
		<DataTable {rows} columns={COLUMNS} getRowId={(row) => row.id} label="Tasks">
			{#snippet empty()}
				<EmptyState
					size="compact"
					icon={Inbox}
					title="No tasks yet"
					description="Create the first one; it shows up here at once."
				>
					{#snippet action()}
						<Button onclick={() => (rows = [{ id: 'T-1', title: 'My first task' }])}>
							Create task
						</Button>
					{/snippet}
				</EmptyState>
			{/snippet}
		</DataTable>
	</div>
</Example>

<Example title="Nothing matches a search (no action: the fix is in the search box)">
	<EmptyState
		icon={SearchX}
		title="No results for “invoice”"
		description="Check the spelling or search all projects."
	/>
</Example>
