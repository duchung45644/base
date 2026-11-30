<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { Badge } from '../badge/index.ts';
	import { cn, MOTION_MS, prefersReducedMotion } from '../cn/index.ts';
	import { Input } from '../input/index.ts';
	import { uiText } from '../text/index.ts';
	import { addTag, removeTag } from './tagList.ts';

	// Chips plus an input: Enter or comma adds, Backspace on an empty input removes the last chip.
	// Suggestions are a datalist, so the browser keeps its native keyboard and screen-reader help.
	interface Props {
		tags: string[];
		max?: number;
		suggestions?: readonly string[];
		/** The accessible name of the group of chips and its input. */
		label: string;
		class?: string;
	}

	let { tags = $bindable([]), max, suggestions, label, class: className }: Props = $props();

	const suggestionsId = $props.id();
	let draft = $state('');

	function add(): void {
		const next = addTag(tags, draft, max);
		if (next.length === tags.length) return;
		tags = next;
		draft = '';
	}

	function remove(index: number): void {
		tags = removeTag(tags, index);
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter' || event.key === ',') {
			event.preventDefault();
			add();
		} else if (event.key === 'Backspace' && !draft && tags.length > 0) {
			event.preventDefault();
			remove(tags.length - 1);
		}
	}
</script>

<div role="group" aria-label={label} class={cn('flex flex-wrap items-center gap-1', className)}>
	{#each tags as tag, index (index)}
		<span
			class="inline-flex"
			animate:flip={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.panel }}
			in:fade={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.fast }}
			out:fade={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.fast }}
		>
			<Badge variant="secondary" class="gap-0.5 pe-0.5">
				{tag}
				<button
					type="button"
					aria-label={uiText.current.removeTag(tag)}
					class="inline-flex size-4 items-center justify-center rounded-sm hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-focus"
					onclick={() => remove(index)}
				>
					<X class="size-3" aria-hidden="true" />
				</button>
			</Badge>
		</span>
	{/each}
	<Input
		bind:value={draft}
		aria-label={label}
		placeholder={uiText.current.addTag}
		list={suggestions?.length ? suggestionsId : undefined}
		class="min-w-24 flex-1"
		onkeydown={handleKeydown}
	/>
	{#if suggestions?.length}
		<datalist id={suggestionsId}>
			{#each suggestions as suggestion (suggestion)}
				<option value={suggestion}></option>
			{/each}
		</datalist>
	{/if}
</div>
