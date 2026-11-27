<script lang="ts">
	import * as ContextMenu from '@eiol/ui/context-menu';
	import { notifyUndo } from '@eiol/ui/sonner';
	import Example from '../../catalog/Example.svelte';

	const STATUSES = ['To do', 'Doing', 'Done'];

	let lastAction = $state('—');
	let isWatching = $state(true);
	let status = $state('Doing');
	let isDeleted = $state(false);

	function deleteTask(): void {
		isDeleted = true;
		lastAction = 'Delete';
		notifyUndo('Task deleted', {
			onUndo: () => {
				isDeleted = false;
			}
		});
	}
</script>

<Example title="Right-click a task">
	{#if isDeleted}
		<p class="text-sm text-muted-foreground">
			Deleted. Press "Undo" in the toast to bring it back.
		</p>
	{:else}
		<ContextMenu.Root>
			<ContextMenu.Trigger
				class="flex h-24 w-full max-w-md items-center justify-center rounded-md border border-dashed border-border text-sm"
				data-testid="context-target"
			>
				T-101 · Plan Q1 roadmap · {status}
			</ContextMenu.Trigger>
			<ContextMenu.Content class="w-56">
				<ContextMenu.Item onSelect={() => (lastAction = 'Open')}>
					Open
					<ContextMenu.Shortcut>Enter</ContextMenu.Shortcut>
				</ContextMenu.Item>
				<ContextMenu.Item onSelect={() => (lastAction = 'Copy link')}>Copy link</ContextMenu.Item>
				<ContextMenu.Sub>
					<ContextMenu.SubTrigger>Move to</ContextMenu.SubTrigger>
					<ContextMenu.SubContent>
						<ContextMenu.RadioGroup bind:value={status}>
							{#each STATUSES as option (option)}
								<ContextMenu.RadioItem value={option}>{option}</ContextMenu.RadioItem>
							{/each}
						</ContextMenu.RadioGroup>
					</ContextMenu.SubContent>
				</ContextMenu.Sub>
				<ContextMenu.CheckboxItem bind:checked={isWatching}>Watch</ContextMenu.CheckboxItem>
				<ContextMenu.Separator />
				<ContextMenu.Item variant="destructive" onSelect={deleteTask}>Delete</ContextMenu.Item>
			</ContextMenu.Content>
		</ContextMenu.Root>
	{/if}
	<span class="text-sm text-muted-foreground" data-testid="context-last">{lastAction}</span>
	<span class="text-sm text-muted-foreground" data-testid="context-watch">
		Watching: {isWatching ? 'yes' : 'no'}
	</span>
</Example>

<section class="grid gap-2 text-sm">
	<h2 class="text-sm font-semibold text-muted-foreground">Rule</h2>
	<p class="text-muted-foreground">
		A context menu is a shortcut, never the only way: every action in it is also in the row's ⋯
		menu, so touch and keyboard users reach it too.
	</p>
</section>
