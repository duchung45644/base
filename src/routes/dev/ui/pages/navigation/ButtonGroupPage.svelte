<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import * as ButtonGroup from '@eiol/ui/button-group';
	import Example from '../../catalog/Example.svelte';

	const VIEWS = ['List', 'Board', 'Calendar'] as const;
	const FORMATS = ['Bold', 'Italic', 'Link'] as const;

	let view = $state<string>('List');
	let formats = $state<string[]>([]);

	function toggleFormat(format: string): void {
		formats = formats.includes(format)
			? formats.filter((applied) => applied !== format)
			: [...formats, format];
	}
</script>

<Example title="View switch">
	<ButtonGroup.Root aria-label="Task view">
		{#each VIEWS as item (item)}
			<Button
				variant="outline"
				size="sm"
				aria-pressed={view === item}
				onclick={() => (view = item)}
			>
				{item}
			</Button>
		{/each}
	</ButtonGroup.Root>
	<span class="text-sm text-muted">View: {view}</span>
</Example>

<Example title="A toolbar of formatting actions">
	<ButtonGroup.Root role="toolbar" aria-label="Formatting">
		{#each FORMATS as item, index (item)}
			{#if index === 2}
				<ButtonGroup.Separator />
			{/if}
			<Button
				variant="outline"
				size="sm"
				aria-pressed={formats.includes(item)}
				onclick={() => toggleFormat(item)}
			>
				{item}
			</Button>
		{/each}
	</ButtonGroup.Root>
	<span class="text-sm text-muted">Applied: {formats.join(', ') || 'none'}</span>
</Example>

<Example title="Vertical group">
	<ButtonGroup.Root orientation="vertical" aria-label="Move task">
		<Button variant="outline" size="icon-sm" aria-label="Move up">↑</Button>
		<Button variant="outline" size="icon-sm" aria-label="Move down">↓</Button>
	</ButtonGroup.Root>
</Example>
