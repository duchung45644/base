<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import { notifyUndo, toast } from '@eiol/ui/sonner';
	import Example from '../../catalog/Example.svelte';

	let undone = $state(0);
	let tasks = $state(['Plan Q1 roadmap', 'Review the hiring brief', 'Ship the invoice export']);

	function deleteTask(title: string): void {
		const index = tasks.indexOf(title);
		tasks = tasks.filter((task) => task !== title);
		// Put it back where it was: Undo restores the place, not only the item.
		notifyUndo(`Deleted “${title}”`, {
			onUndo: () => {
				tasks = [...tasks.slice(0, index), title, ...tasks.slice(index)];
			}
		});
	}

	function settleAfter(ms: number, fail: boolean): Promise<string> {
		return new Promise((done, failWith) =>
			setTimeout(() => (fail ? failWith(new Error('demo')) : done('Plan Q1')), ms)
		);
	}

	const KINDS = [
		{ label: 'Default', show: () => toast('Task moved to Doing') },
		{ label: 'Success', show: () => toast.success('Task saved') },
		{ label: 'Error', show: () => toast.error('Could not save the task') },
		{ label: 'Warning', show: () => toast.warning('The due date is in the past') },
		{ label: 'Info', show: () => toast.info('Sync resumes when you are online') },
		{
			label: 'With description',
			show: () =>
				toast.error('Could not save the task', {
					description: 'The server did not answer. Your text is kept; try again.'
				})
		},
		{
			label: 'With "Undo"',
			show: () => toast('Task deleted', { action: { label: 'Undo', onClick: () => (undone += 1) } })
		},
		{
			label: 'Promise (ok)',
			show: () =>
				toast.promise(settleAfter(1200, false), {
					loading: 'Saving…',
					success: (name) => `Saved “${name}”`,
					error: 'Could not save'
				})
		},
		{
			label: 'Promise (fails)',
			show: () =>
				toast.promise(settleAfter(1200, true), {
					loading: 'Saving…',
					success: 'Saved',
					error: 'Could not save'
				})
		},
		{
			label: 'Long text',
			show: () =>
				toast.info(
					'A much longer message that wraps to a second and third line to check the layout of the toast.'
				)
		}
	];
</script>

<Example title="Kinds">
	{#each KINDS as kind (kind.label)}
		<Button variant="outline" onclick={kind.show}>{kind.label}</Button>
	{/each}
	<span class="text-sm text-muted-foreground" data-testid="toast-undone">Undone: {undone}</span>
</Example>

<Example title="notifyUndo(): delete at once, Undo for 8 seconds">
	<ul class="grid w-full max-w-md gap-1" aria-label="Undo demo tasks">
		{#each tasks as task (task)}
			<li
				class="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-1.5"
			>
				<span class="text-sm">{task}</span>
				<Button size="sm" variant="ghost" onclick={() => deleteTask(task)}>Delete</Button>
			</li>
		{/each}
	</ul>
</Example>

<section class="grid gap-2 text-sm">
	<h2 class="text-sm font-semibold text-muted-foreground">Conventions</h2>
	<ul class="grid list-disc gap-1 pl-5">
		<li>Success closes itself after about 4 seconds; errors stay longer (or until closed).</li>
		<li>After deleting or moving, show an "Undo" toast instead of asking first (Linear, Gmail).</li>
		<li>
			An API error gets a toast only when the screen has no place to show it inline (a field, a row,
			a form).
		</li>
		<li>Words come from messages/, never literals: <code>toast.success(m.task_saved())</code>.</li>
	</ul>
	<p class="text-muted-foreground">
		Full text: packages/ui/README.md, section "Toast conventions".
	</p>
</section>
