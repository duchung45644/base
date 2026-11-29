<script lang="ts">
	import { InlineEdit } from '@eiol/ui/inline-edit';
	import Example from '../../catalog/Example.svelte';

	let title = $state('Review API migration');
	let detail = $state('Align the payload with the new backend contract.');
	let lastSaved = $state('Review API migration');

	// The catalog has no backend: saving takes 300 ms, and the text "fail" rejects to show that
	// the draft stays in the editor.
	async function saveTitle(next: string): Promise<void> {
		await new Promise((resolve) => setTimeout(resolve, 300));
		title = next;
		lastSaved = next;
	}

	async function saveDetail(next: string): Promise<void> {
		await new Promise((resolve) => setTimeout(resolve, 300));
		if (next === 'fail') throw new Error('Example save failure');
		detail = next;
	}
</script>

<Example title="Task title">
	<div class="grid w-full gap-1 text-sm">
		<InlineEdit value={title} label="Task title" onsave={saveTitle} />
		<span class="text-xs text-muted">Saved: {lastSaved}</span>
	</div>
</Example>

<Example title="Long text and failure">
	<div class="grid w-full gap-1 text-sm">
		<InlineEdit value={detail} label="Task detail" multiline required onsave={saveDetail} />
		<span class="text-xs text-muted">Type "fail" to keep the draft open.</span>
	</div>
</Example>
