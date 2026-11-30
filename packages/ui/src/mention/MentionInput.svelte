<script lang="ts">
	// A textarea that watches for "@query" at the caret and offers people to mention. The caller
	// owns search (often a server call) and the final text; this component only owns the open list.
	import { tick } from 'svelte';
	import { cn } from '../cn/index.ts';
	import { uiText } from '../text/index.ts';
	import { Textarea } from '../textarea/index.ts';
	import { findMentionQuery, insertMention } from './mentionQuery.ts';

	interface MentionPerson {
		id: string;
		label: string;
	}

	interface Props {
		value: string;
		search: (query: string, signal: AbortSignal) => Promise<readonly MentionPerson[]>;
		onmention?: (person: MentionPerson) => void;
		label: string;
		rows?: number;
		class?: string;
	}

	let {
		value = $bindable(),
		search,
		onmention,
		label,
		rows = 3,
		class: className
	}: Props = $props();

	const listboxId = `mention-listbox-${Math.random().toString(36).slice(2)}`;
	let textarea: HTMLTextAreaElement | null = $state(null);
	let suggestions = $state<readonly MentionPerson[]>([]);
	let open = $state(false);
	let activeIndex = $state(0);
	let mentionStart = $state<number | null>(null);
	let searchFailed = $state(false);
	let abortController: AbortController | undefined;
	let requestId = 0;

	function closeList(): void {
		open = false;
		activeIndex = 0;
		mentionStart = null;
		searchFailed = false;
		abortController?.abort();
	}

	async function updateSuggestions(): Promise<void> {
		const caret = textarea?.selectionStart ?? value.length;
		const found = findMentionQuery(value, caret);
		if (!found) {
			closeList();
			return;
		}
		mentionStart = found.start;
		abortController?.abort();
		const controller = new AbortController();
		abortController = controller;
		const currentRequest = ++requestId;
		searchFailed = false;
		try {
			const result = await search(found.query, controller.signal);
			if (currentRequest !== requestId) return;
			suggestions = result;
			open = result.length > 0;
			activeIndex = 0;
		} catch {
			if (controller.signal.aborted) return;
			suggestions = [];
			open = false;
			searchFailed = true;
		}
	}

	function handleInput(): void {
		void updateSuggestions();
	}

	async function pick(person: MentionPerson): Promise<void> {
		const caret = textarea?.selectionStart ?? value.length;
		const start = mentionStart ?? findMentionQuery(value, caret)?.start;
		if (start === null || start === undefined) return;
		const next = insertMention(value, start, caret, person.label);
		value = next.text;
		closeList();
		onmention?.(person);
		await tick();
		textarea?.focus();
		textarea?.setSelectionRange(next.caret, next.caret);
	}

	function handleKeyDown(event: KeyboardEvent): void {
		if (!open || suggestions.length === 0) {
			if (event.key === 'Escape' && (open || searchFailed)) {
				event.preventDefault();
				closeList();
			}
			return;
		}
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			activeIndex = (activeIndex + 1) % suggestions.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			activeIndex = (activeIndex - 1 + suggestions.length) % suggestions.length;
		} else if (event.key === 'Enter' || event.key === 'Tab') {
			event.preventDefault();
			void pick(suggestions[activeIndex]);
		} else if (event.key === 'Escape') {
			event.preventDefault();
			closeList();
		}
	}

	const activeId = $derived(open ? `${listboxId}-option-${activeIndex}` : undefined);
</script>

<div class={cn('relative', className)}>
	<Textarea
		bind:ref={textarea}
		bind:value
		{rows}
		aria-label={label}
		role="combobox"
		aria-expanded={open}
		aria-controls={listboxId}
		aria-autocomplete="list"
		aria-activedescendant={activeId}
		oninput={handleInput}
		onkeydown={handleKeyDown}
		onblur={() => {
			// Delay so a click on an option registers before the list closes.
			setTimeout(closeList, 120);
		}}
	/>
	{#if open}
		<ul
			id={listboxId}
			role="listbox"
			aria-label={uiText.current.mentionSuggestions}
			class="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-field border border-default bg-overlay p-1 shadow-overlay"
		>
			{#each suggestions as person, index (person.id)}
				<li
					id={`${listboxId}-option-${index}`}
					role="option"
					aria-selected={index === activeIndex}
					class={cn(
						'cursor-pointer rounded-field px-2 py-1.5 text-sm',
						index === activeIndex ? 'bg-default text-foreground' : 'text-foreground'
					)}
					onmousedown={(event) => {
						event.preventDefault();
						void pick(person);
					}}
				>
					{person.label}
				</li>
			{/each}
		</ul>
	{:else if searchFailed}
		<div class="mt-1 text-xs text-danger">{uiText.current.searchFailed}</div>
	{/if}
</div>
