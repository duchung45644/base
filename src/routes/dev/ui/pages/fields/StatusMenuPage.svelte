<script lang="ts">
	import { StatusMenu, type StatusOption } from '@eiol/ui/status-menu';
	import Example from '../../catalog/Example.svelte';

	const STATUSES: readonly StatusOption[] = [
		{ value: 'todo', label: 'To do', tone: 'neutral' },
		{ value: 'doing', label: 'In progress', tone: 'info' },
		{ value: 'done', label: 'Done', tone: 'success' },
		{ value: 'cancelled', label: 'Cancelled', tone: 'neutral' }
	];

	let current = $state(STATUSES[1]);
</script>

<Example title="Move a task">
	<div class="grid w-full gap-4 sm:grid-cols-3">
		<div class="flex flex-wrap items-center gap-2">
			<StatusMenu value={current} options={STATUSES} onchange={(option) => (current = option)} />
			<span class="text-xs text-muted">{current.value}</span>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<StatusMenu
				value={STATUSES[3]}
				options={STATUSES}
				disabled
				onchange={(option) => (current = option)}
			/>
			<span class="text-xs text-muted">Disabled</span>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<StatusMenu value={STATUSES[2]} options={[]} onchange={(option) => (current = option)} />
			<span class="text-xs text-muted">No transitions left</span>
		</div>
	</div>
</Example>
