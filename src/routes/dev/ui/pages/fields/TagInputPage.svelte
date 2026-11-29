<script lang="ts">
	import { TagInput } from '@eiol/ui/tag-input';
	import Example from '../../catalog/Example.svelte';

	const SUGGESTIONS = ['api', 'backend', 'design', 'frontend', 'qa'] as const;

	let tags = $state<string[]>(['api', 'backend']);
	let limited = $state<string[]>(['design']);
</script>

<Example title="Task labels">
	<div class="grid w-full gap-2 text-sm">
		<TagInput bind:tags suggestions={SUGGESTIONS} label="Task labels" />
		<span class="text-xs text-muted">{tags.join(', ') || 'No labels'}</span>
	</div>
</Example>

<Example title="At most two">
	<div class="grid w-full gap-2 text-sm">
		<TagInput bind:tags={limited} max={2} suggestions={SUGGESTIONS} label="Reviewers" />
		<span class="text-xs text-muted">{limited.join(', ')}</span>
	</div>
</Example>
