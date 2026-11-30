<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace } from '#lib/core/session/session.svelte.ts';
	import { buttonVariants } from '@eiol/ui/button';
	import * as Sheet from '@eiol/ui/sheet';
	import TaskDetail from './TaskDetail.svelte';

	// The peek lives in the URL (?task=KEY, S-P7): shareable, and Back closes it.
	const peekKey = $derived(page.url.searchParams.get('task'));
	const fullPageHref = $derived(
		peekKey
			? resolve('/(app)/[workspace]/tasks/[key]', { workspace: getWorkspace(), key: peekKey })
			: null
	);

	// Back closes the peek; a moved task's new key replaces the entry instead of adding one.
	function goToKey(key: string | null, replace = false): void {
		const workspace = getWorkspace();
		const target = key
			? resolve(`/(app)/[workspace]/tasks?task=${encodeURIComponent(key)}`, { workspace })
			: resolve('/(app)/[workspace]/tasks', { workspace });
		void goto(target, { replace, reset: false });
	}
</script>

<Sheet.Root
	open={peekKey !== null}
	onOpenChange={(isOpen) => {
		if (!isOpen) goToKey(null);
	}}
>
	<Sheet.Content side="right" size="lg">
		{#if peekKey}
			<TaskDetail taskKey={peekKey} onmoved={(key) => goToKey(key, true)}>
				{#snippet heading(task)}<Sheet.Title>{task.title}</Sheet.Title>{/snippet}
			</TaskDetail>
			<Sheet.Footer class="flex-row justify-end">
				{#if fullPageHref}
					<a class={buttonVariants({ variant: 'outline' })} href={fullPageHref}>
						{m.task_peek_open_full_page()}
					</a>
				{/if}
			</Sheet.Footer>
		{/if}
	</Sheet.Content>
</Sheet.Root>
