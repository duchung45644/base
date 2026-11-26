<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/ui/button/index.ts';
	import { confirm } from '#lib/ui/confirm/index.ts';
	import { FormDialog } from '#lib/ui/form-dialog/index.ts';
	import { Input } from '#lib/ui/input/index.ts';
	import { Label } from '#lib/ui/label/index.ts';

	let lastAnswer = $state('—');
	let formOpen = $state(false);
	let name = $state('');
	let saving = $state(false);
	let saved = $state('—');

	async function askDelete(): Promise<void> {
		const ok = await confirm({
			title: 'Delete this task?',
			description: 'It moves to the trash for 30 days.',
			confirmLabel: 'Delete',
			tone: 'danger'
		});
		lastAnswer = ok ? 'confirmed' : 'cancelled';
	}

	function openForm(): void {
		name = '';
		formOpen = true;
	}

	async function save(): Promise<void> {
		saving = true;
		await new Promise((r) => setTimeout(r, 400));
		saving = false;
		saved = name;
		formOpen = false;
		toast.success(`Saved “${name}”`);
	}
</script>

<section class="grid gap-4" aria-labelledby="dialogs-title">
	<h2 id="dialogs-title" class="text-lg font-semibold">Confirm and form dialog</h2>
	<div class="flex flex-wrap items-center gap-3">
		<Button variant="destructive" onclick={askDelete}>Delete…</Button>
		<span class="text-sm text-muted-foreground">
			Answer: <b data-testid="confirm-answer">{lastAnswer}</b>
		</span>
	</div>
	<div class="flex flex-wrap items-center gap-3">
		<Button variant="outline" onclick={openForm}>Rename…</Button>
		<span class="text-sm text-muted-foreground">
			Saved: <b data-testid="form-saved">{saved}</b>
		</span>
	</div>

	<FormDialog
		bind:open={formOpen}
		title="Rename"
		description="Closing with unsaved text asks first."
		dirty={name !== ''}
		submitting={saving}
		onsubmit={save}
	>
		<div class="grid gap-2">
			<Label for="dev-name">Name</Label>
			<Input id="dev-name" bind:value={name} />
		</div>
	</FormDialog>
</section>
