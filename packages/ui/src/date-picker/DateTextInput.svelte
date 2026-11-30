<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import { findBoundViolation, formatDateText, parseDateText } from './dateText.ts';

	// The typed half of a date picker: shows the value in the user's order, keeps what is being
	// typed as a draft, and commits it on Enter or blur — never mid-typing, so '1/1' does not jump.
	type Props = Omit<HTMLInputAttributes, 'value' | 'min' | 'max'> & {
		value: string | null;
		min?: string;
		max?: string;
		/** A date the person typed that reads well: ISO, or null for cleared text. */
		oncommit: (value: string | null) => void;
		/** Alt+ArrowDown, as in the APG date picker: open the calendar. */
		onopencalendar?: () => void;
		/** Worded for the field's error line; undefined while the text reads well. */
		typedError?: string;
		ref?: HTMLInputElement | null;
	};

	let {
		value,
		min,
		max,
		oncommit,
		onopencalendar,
		typedError = $bindable(),
		ref = $bindable(null),
		class: className,
		...restProps
	}: Props = $props();

	/** null: show the value; text: what is being typed. */
	let draft = $state<string | null>(null);

	const pattern = $derived(uiText.current.datePattern);
	const shown = $derived(draft ?? formatDateText(value, pattern));

	function commit(): void {
		if (draft === null) return;
		const parsed = parseDateText(draft, pattern);
		if (!parsed.ok) {
			typedError = uiText.current.dateInvalid(pattern);
			return;
		}
		const violation = parsed.value && findBoundViolation(parsed.value, min, max);
		if (violation === 'min' && min) {
			typedError = uiText.current.dateTooEarly(formatDateText(min, pattern));
			return;
		}
		if (violation === 'max' && max) {
			typedError = uiText.current.dateTooLate(formatDateText(max, pattern));
			return;
		}
		draft = null;
		typedError = undefined;
		if (parsed.value !== value) oncommit(parsed.value);
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter') {
			commit();
		} else if (event.key === 'Escape' && draft !== null) {
			// Back to the saved value; the Esc is spent here, not on a dialog around the form.
			event.stopPropagation();
			draft = null;
			typedError = undefined;
		} else if (event.key === 'ArrowDown' && event.altKey) {
			event.preventDefault();
			onopencalendar?.();
		}
	}

	/** Another source changed the value (calendar, clear): drop the draft and its error. */
	export function reset(): void {
		draft = null;
		typedError = undefined;
	}
</script>

<input
	bind:this={ref}
	type="text"
	inputmode="numeric"
	autocomplete="off"
	placeholder={pattern}
	data-slot="date-input"
	{...restProps}
	aria-invalid={typedError || restProps['aria-invalid'] ? 'true' : undefined}
	class={cn(
		'h-full w-full min-w-0 bg-transparent px-3 text-base text-field-foreground outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed sm:text-sm',
		className
	)}
	value={shown}
	oninput={(event) => (draft = event.currentTarget.value)}
	onblur={commit}
	onkeydown={handleKeydown}
/>
