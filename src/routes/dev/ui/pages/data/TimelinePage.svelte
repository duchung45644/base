<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import { Timeline, type TimelineItem } from '@eiol/ui/timeline';
	import Example from '../../catalog/Example.svelte';

	const ACTIVITY: readonly TimelineItem[] = [
		{ id: 'created', title: 'Task created', meta: 'Minh · 24 Nov, 09:12', icon: Plus },
		{ id: 'assigned', title: 'Assigned to Linh', meta: '24 Nov, 09:20', tone: 'info' },
		{ id: 'comment', title: 'Comment added', meta: '25 Nov, 14:05', icon: Pencil },
		{ id: 'done', title: 'Status changed to Done', meta: '26 Nov, 10:30', tone: 'success' }
	];
</script>

<Example title="Task activity">
	<div class="w-full max-w-md text-sm">
		<Timeline items={ACTIVITY}>
			{#snippet body(item: TimelineItem)}
				{#if item.id === 'comment'}
					<p class="text-sm text-muted">The payload matches the new contract now.</p>
				{/if}
			{/snippet}
		</Timeline>
	</div>
</Example>

<Example title="Without icons">
	<div class="w-full max-w-md text-sm">
		<Timeline
			items={[
				{ id: 'blocked', title: 'Marked as blocked', tone: 'warning' },
				{ id: 'unblocked', title: 'Blocker cleared', tone: 'success' }
			]}
		/>
	</div>
</Example>
