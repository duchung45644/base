<script lang="ts">
	import FileIcon from '@lucide/svelte/icons/file';
	import UploadIcon from '@lucide/svelte/icons/upload';
	import XIcon from '@lucide/svelte/icons/x';
	import { tick } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { Button, buttonVariants } from '../button/index.ts';
	import { cn } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import { buildFileSelection, type FileRejection } from './fileRules.ts';

	// Collects files — a button and a drop zone — and reports them; it never uploads. The
	// caller sends `files` where it needs to. The button is the focusable control: the field's
	// id and aria-* (from FormField) go on it, so the label names it.
	type Props = Omit<HTMLButtonAttributes, 'children' | 'onclick'> & {
		files?: File[];
		/** As the input's accept ('.pdf,image/*'); checked on drop too. */
		accept?: string;
		/** Bytes per file. */
		maxSize?: number;
		maxFiles?: number;
		multiple?: boolean;
		onfileschange?: (files: File[]) => void;
		/** Files refused on the last pick or drop; their messages show under the zone. */
		onreject?: (rejected: FileRejection[]) => void;
	};

	let {
		files = $bindable([]),
		accept,
		maxSize,
		maxFiles,
		multiple = true,
		disabled = false,
		onfileschange,
		onreject,
		class: className,
		...restProps
	}: Props = $props();

	let input = $state<HTMLInputElement | null>(null);
	let list = $state<HTMLUListElement | null>(null);
	let chooseButton = $state<HTMLButtonElement | null>(null);
	let isDragging = $state(false);
	let rejected = $state<FileRejection[]>([]);

	const text = $derived(uiText.current);

	function describeRejection({ file, reason }: FileRejection): string {
		if (reason === 'type') return text.fileTypeNotAllowed(file.name);
		if (reason === 'size') return text.fileTooLarge(file.name, text.formatFileSize(maxSize ?? 0));
		return text.tooManyFiles(maxFiles ?? 0);
	}

	function addFiles(incoming: File[]): void {
		const base = multiple ? files : [];
		const limit = multiple ? maxFiles : 1;
		const result = buildFileSelection(base, multiple ? incoming : incoming.slice(0, 1), {
			accept,
			maxSize,
			maxFiles: limit
		});
		rejected = result.rejected;
		if (result.rejected.length > 0) onreject?.(result.rejected);
		if (result.files.length !== files.length || !multiple) setFiles(result.files);
	}

	function setFiles(next: File[]): void {
		files = next;
		onfileschange?.(next);
	}

	/** After a remove, focus stays in the list (the next file) or goes back to the button. */
	async function removeAt(index: number): Promise<void> {
		setFiles(files.filter((_, position) => position !== index));
		rejected = [];
		await tick();
		const buttons = list?.querySelectorAll<HTMLButtonElement>('button') ?? [];
		(buttons[Math.min(index, buttons.length - 1)] ?? chooseButton)?.focus();
	}

	function handleDrop(event: DragEvent): void {
		event.preventDefault();
		isDragging = false;
		if (!disabled) addFiles([...(event.dataTransfer?.files ?? [])]);
	}
</script>

<div data-slot="file-upload" class={cn('grid min-w-0 gap-2', className)}>
	<div
		role="presentation"
		data-dragging={isDragging ? '' : undefined}
		class={cn(
			'flex flex-col items-center gap-2 rounded-md border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground transition-colors',
			'has-[[aria-invalid=true]]:border-destructive data-dragging:border-ring data-dragging:bg-accent',
			disabled && 'cursor-not-allowed bg-muted opacity-70'
		)}
		ondragenter={(event) => {
			event.preventDefault();
			if (!disabled) isDragging = true;
		}}
		ondragover={(event) => event.preventDefault()}
		ondragleave={(event) => {
			if (!event.currentTarget.contains(event.relatedTarget as Node | null)) isDragging = false;
		}}
		ondrop={handleDrop}
	>
		<UploadIcon class="size-5" aria-hidden="true" />
		<p>{text.dropFilesHere}</p>
		<button
			bind:this={chooseButton}
			type="button"
			{disabled}
			{...restProps}
			class={cn(
				buttonVariants({ variant: 'outline', size: 'sm' }),
				'aria-invalid:border-destructive'
			)}
			onclick={() => input?.click()}
		>
			{text.chooseFiles}
		</button>
		<input
			bind:this={input}
			type="file"
			class="sr-only"
			tabindex="-1"
			aria-hidden="true"
			{accept}
			{multiple}
			{disabled}
			onchange={(event) => {
				addFiles([...(event.currentTarget.files ?? [])]);
				// Picking the same file again after removing it must fire change again.
				event.currentTarget.value = '';
			}}
		/>
	</div>
	{#if rejected.length > 0}
		<ul role="alert" class="grid gap-1 text-sm text-destructive">
			{#each rejected as rejection, index (index)}
				<li class="break-words">{describeRejection(rejection)}</li>
			{/each}
		</ul>
	{/if}
	{#if files.length > 0}
		<ul bind:this={list} aria-label={text.chosenFiles} class="grid gap-1">
			{#each files as file, index (`${file.name}-${file.size}-${file.lastModified}`)}
				<li
					class="flex min-w-0 items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-sm"
				>
					<FileIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
					<span class="min-w-0 flex-1 truncate" title={file.name}>{file.name}</span>
					<span class="shrink-0 text-xs text-muted-foreground">
						{text.formatFileSize(file.size)}
					</span>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={text.removeFile(file.name)}
						{disabled}
						onclick={() => removeAt(index)}
					>
						<XIcon />
					</Button>
				</li>
			{/each}
		</ul>
	{/if}
</div>
