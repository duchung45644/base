<script lang="ts">
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import XIcon from '@lucide/svelte/icons/x';
	import { parseDate } from '@internationalized/date';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { Calendar } from '../calendar/index.ts';
	import { cn } from '../cn/index.ts';
	import * as Popover from '../popover/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import DateTextInput from './DateTextInput.svelte';
	import { FIELD_BOX, FIELD_ICON_BUTTON, focusCalendarDay, toCalendarDate } from './fieldBox.ts';

	// One date: type it in the user's order or pick it from a calendar (WAI-ARIA APG date picker
	// dialog). Values are ISO dates (YYYY-MM-DD) or null; the field's other attributes (id,
	// aria-describedby from FormField…) go on the text input.
	type Props = Omit<HTMLInputAttributes, 'value' | 'min' | 'max' | 'type'> & {
		value?: string | null;
		/** Inclusive bounds, ISO. Days outside are disabled; typing one is an error. */
		min?: string;
		max?: string;
		/** Shows a button that empties the field. */
		clearable?: boolean;
		/** What is wrong with the typed text, worded: give it to FormField's error. */
		typedError?: string;
		onvaluechange?: (value: string | null) => void;
	};

	let {
		value = $bindable(null),
		min,
		max,
		clearable = true,
		disabled = false,
		typedError = $bindable(),
		onvaluechange,
		class: className,
		...restProps
	}: Props = $props();

	let open = $state(false);
	let input = $state<HTMLInputElement | null>(null);
	let textInput = $state<DateTextInput>();
	let content = $state<HTMLElement | null>(null);

	function setValue(next: string | null): void {
		textInput?.reset();
		if (next === value) return;
		value = next;
		onvaluechange?.(next);
	}
</script>

<div data-slot="date-picker" class={cn(FIELD_BOX, className)}>
	<DateTextInput
		bind:this={textInput}
		bind:ref={input}
		bind:typedError
		{value}
		{min}
		{max}
		{disabled}
		oncommit={setValue}
		onopencalendar={() => (open = true)}
		{...restProps}
	/>
	{#if clearable && value && !disabled}
		<button
			type="button"
			class={FIELD_ICON_BUTTON}
			aria-label={uiText.current.clearDate}
			onclick={() => {
				setValue(null);
				input?.focus();
			}}
		>
			<XIcon class="size-4" />
		</button>
	{/if}
	<Popover.Root bind:open>
		<Popover.Trigger
			class={cn(FIELD_ICON_BUTTON, 'me-1')}
			aria-label={uiText.current.chooseDate}
			{disabled}
		>
			<CalendarIcon class="size-4" />
		</Popover.Trigger>
		<Popover.Content
			bind:ref={content}
			class="w-auto p-0"
			align="end"
			onOpenAutoFocus={(event) => focusCalendarDay(event, content)}
			onCloseAutoFocus={(event) => {
				event.preventDefault();
				input?.focus();
			}}
		>
			<Calendar
				type="single"
				value={value ? parseDate(value) : undefined}
				minValue={toCalendarDate(min)}
				maxValue={toCalendarDate(max)}
				onValueChange={(next) => {
					setValue(next ? next.toString() : null);
					open = false;
				}}
			/>
		</Popover.Content>
	</Popover.Root>
</div>
