<script lang="ts">
	import { tick } from 'svelte';
	import { cn } from '../cn/index.ts';
	import { Input } from '../input/index.ts';
	import { uiText } from '../text/index.ts';
	import { Textarea } from '../textarea/index.ts';
	import { decideInlineEdit } from './inlineEdit.ts';

	// Text that looks like a label until clicked. A failed save keeps the draft on screen: losing
	// what someone typed because the network blipped is worse than leaving the editor open.
	interface Props {
		value: string;
		onsave: (value: string) => Promise<void>;
		required?: boolean;
		/** The accessible name of the editor, e.g. the task field being changed. */
		label: string;
		multiline?: boolean;
		class?: string;
	}

	let {
		value,
		onsave,
		required = true,
		label,
		multiline = false,
		class: className
	}: Props = $props();

	let editor = $state({ isOpen: false, draft: '', isSaving: false, isInvalid: false });
	let input: HTMLInputElement | HTMLTextAreaElement | null = $state(null);
	let button: HTMLButtonElement | undefined = $state();

	async function open(): Promise<void> {
		editor.draft = value;
		editor.isInvalid = false;
		editor.isOpen = true;
		await tick();
		input?.focus();
		input?.select();
	}

	function closeEditor(): void {
		editor.isOpen = false;
		editor.isInvalid = false;
		editor.isSaving = false;
		button?.focus();
	}

	async function commit(): Promise<void> {
		if (!editor.isOpen || editor.isSaving) return;
		const outcome = decideInlineEdit(value, editor.draft, required);
		if (outcome.kind === 'cancel') {
			closeEditor();
			return;
		}
		if (outcome.kind === 'invalid') {
			editor.isInvalid = true;
			input?.focus();
			return;
		}
		editor.isInvalid = false;
		editor.isSaving = true;
		try {
			await onsave(outcome.value);
			closeEditor();
		} catch {
			editor.isSaving = false;
			editor.isInvalid = true;
			// The input was disabled while saving; it takes focus only once the DOM has re-enabled it.
			await tick();
			input?.focus();
		}
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape') {
			event.preventDefault();
			closeEditor();
			return;
		}
		const isCommitKey = multiline
			? event.key === 'Enter' && (event.ctrlKey || event.metaKey)
			: event.key === 'Enter';
		if (isCommitKey) {
			event.preventDefault();
			void commit();
		}
	}
</script>

<span class={cn('inline-flex min-w-0 items-center', className)}>
	{#if editor.isOpen}
		{#if multiline}
			<Textarea
				bind:ref={input}
				bind:value={editor.draft}
				aria-label={label}
				aria-invalid={editor.isInvalid}
				aria-busy={editor.isSaving}
				disabled={editor.isSaving}
				rows={3}
				class="min-w-0"
				onkeydown={handleKeydown}
				onblur={() => void commit()}
			/>
		{:else}
			<Input
				bind:ref={input}
				bind:value={editor.draft}
				aria-label={label}
				aria-invalid={editor.isInvalid}
				aria-busy={editor.isSaving}
				disabled={editor.isSaving}
				class="min-w-0"
				onkeydown={handleKeydown}
				onblur={() => void commit()}
			/>
		{/if}
	{:else}
		<button
			bind:this={button}
			type="button"
			aria-label={`${uiText.current.edit}: ${label}`}
			class="min-w-0 truncate rounded-sm text-left hover:underline focus-visible:ring-2 focus-visible:ring-focus"
			onclick={open}
		>
			{value}
		</button>
	{/if}
</span>
