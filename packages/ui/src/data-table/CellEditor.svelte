<script lang="ts" generics="TRow">
	import { toEditorValue } from './cellEditing.svelte.ts';
	import type { CellEditorKind } from './dataTable.types.ts';

	// The editor inside a cell (WAI-ARIA grid editing): Enter commits, Esc cancels, Tab commits
	// and moves to the next editable cell (Shift+Tab: the previous), leaving the cell commits.
	interface Props {
		kind: CellEditorKind<TRow>;
		row: TRow;
		columnId: string;
		label: string;
		initial: string | number | Date | null | undefined;
		/** `move`: Tab (1) or Shift+Tab (-1) asks for the next editable cell; 0 = Enter, stay. */
		oncommit: (value: unknown, move: 1 | -1 | 0 | undefined) => void;
		oncancel: () => void;
	}

	let { kind, row, columnId, label, initial, oncommit, oncancel }: Props = $props();

	const inputKind = $derived(typeof kind === 'string' ? kind : undefined);
	// The editor starts from the value the cell held when it opened, and keeps its own text.
	const startText = () => String(toEditorValue(initial, inputKind) ?? '');
	let text = $state(startText());
	let element = $state<HTMLInputElement | HTMLSelectElement | null>(null);
	// The first commit or cancel wins: removing the editor may fire a late blur.
	let done = false;

	$effect(() => {
		element?.focus();
		if (element instanceof HTMLInputElement && inputKind === 'text') element.select();
	});

	function parse(): unknown {
		if (inputKind === 'number') return text.trim() === '' ? null : Number(text);
		if (inputKind === 'date') return text === '' ? null : text;
		return text;
	}

	function finish(value: unknown, move: 1 | -1 | 0 | undefined): void {
		if (done) return;
		done = true;
		oncommit(value, move);
	}

	function cancel(): void {
		if (done) return;
		done = true;
		oncancel();
	}

	function handleKeydown(event: KeyboardEvent): void {
		// Typing is the editor's business: the grid must not move or select on these keys.
		event.stopPropagation();
		if (event.key === 'Enter') {
			event.preventDefault();
			finish(parse(), 0);
		} else if (event.key === 'Escape') {
			event.preventDefault();
			cancel();
		} else if (event.key === 'Tab') {
			event.preventDefault();
			finish(parse(), event.shiftKey ? -1 : 1);
		}
	}

	const fieldClass =
		'h-7 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
</script>

<!-- Clicks inside the editor must not open the row. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="flex w-full min-w-0" onclick={(event) => event.stopPropagation()}>
	{#if typeof kind === 'function'}
		{@render kind({
			row,
			columnId,
			value: initial,
			commit: (value) => finish(value, 0),
			cancel
		})}
	{:else if typeof kind === 'object'}
		<select
			bind:this={element}
			bind:value={text}
			class={fieldClass}
			aria-label={label}
			onkeydown={handleKeydown}
			onchange={() => finish(text, 0)}
			onblur={() => finish(text, undefined)}
		>
			{#each kind.options as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	{:else}
		<input
			bind:this={element}
			value={text}
			oninput={(event) => (text = event.currentTarget.value)}
			type={kind === 'number' ? 'number' : kind === 'date' ? 'date' : 'text'}
			class={fieldClass}
			aria-label={label}
			onkeydown={handleKeydown}
			onblur={() => finish(parse(), undefined)}
		/>
	{/if}
</div>
