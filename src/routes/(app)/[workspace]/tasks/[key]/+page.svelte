<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { TaskDetail } from '#lib/features/task/index.ts';

	const key = $derived(page.params.key ?? '');

	// A moved task answers under its new key; the address bar follows without a new history entry.
	function showCanonical(canonicalKey: string): void {
		const workspace = page.params.workspace ?? '';
		void goto(resolve('/(app)/[workspace]/tasks/[key]', { workspace, key: canonicalKey }), {
			replace: true
		});
	}
</script>

<div class="md:col-span-2">
	<TaskDetail taskKey={key} onmoved={showCanonical}>
		{#snippet heading(task)}<h1 class="text-xl font-semibold">{task.title}</h1>{/snippet}
	</TaskDetail>
</div>
