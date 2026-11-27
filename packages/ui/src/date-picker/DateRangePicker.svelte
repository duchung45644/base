<script lang="ts">
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import XIcon from '@lucide/svelte/icons/x';
	import { cn } from '../cn/index.ts';
	import * as Popover from '../popover/index.ts';
	import { RangeCalendar } from '../range-calendar/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import DateTextInput from './DateTextInput.svelte';
	import type { DateRange } from './datePicker.types.ts';
	import { FIELD_BOX, FIELD_ICON_BUTTON, focusCalendarDay, toCalendarDate } from './fieldBox.ts';

	// A start and an end date in one field: two typed inputs and a two-month range calendar.
	// The field is a group (name it with FormField's group mode); each input is named From / To.
	interface Props {
		value?: DateRange;
		min?: string;
		max?: string;
		clearable?: boolean;
		disabled?: boolean;
		typedError?: string;
		onvaluechange?: (value: DateRange) => void;
		id?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		'aria-invalid'?: 'true' | 'false' | boolean;
		'aria-required'?: 'true' | 'false' | boolean;
		class?: string;
	}

	let {
		value = $bindable({ start: null, end: null }),
		min,
		max,
		clearable = true,
		disabled = false,
		typedError = $bindable(),
		onvaluechange,
		id,
		class: className,
		...aria
	}: Props = $props();

	let open = $state(false);
	let startInput = $state<HTMLInputElement | null>(null);
	let startText = $state<DateTextInput>();
	let endText = $state<DateTextInput>();
	let startError = $state<string>();
	let endError = $state<string>();
	let content = $state<HTMLElement | null>(null);

	const calendarValue = $derived({
		start: toCalendarDate(value.start ?? undefined),
		end: toCalendarDate(value.end ?? undefined)
	});

	function setValue(next: DateRange): void {
		if (next.start === value.start && next.end === value.end) return;
		value = next;
		onvaluechange?.(next);
	}

	/** A start typed after the end drops the end, as a calendar pick would. */
	function commitStart(start: string | null): void {
		setValue({ start, end: start && value.end && value.end < start ? null : value.end });
	}

	function clear(): void {
		startText?.reset();
		endText?.reset();
		setValue({ start: null, end: null });
		startInput?.focus();
	}
</script>

<div
	{id}
	role="group"
	data-slot="date-range-picker"
	aria-labelledby={aria['aria-labelledby']}
	class={cn(FIELD_BOX, className)}
>
	<DateTextInput
		bind:this={startText}
		bind:ref={startInput}
		bind:typedError={
			() => startError,
			(next) => {
				startError = next;
				typedError = next ?? endError;
			}
		}
		value={value.start}
		{min}
		max={value.end ?? max}
		{disabled}
		aria-label={uiText.current.from}
		aria-describedby={aria['aria-describedby']}
		aria-invalid={aria['aria-invalid']}
		aria-required={aria['aria-required']}
		oncommit={commitStart}
		onopencalendar={() => (open = true)}
	/>
	<span aria-hidden="true" class="text-muted-foreground">–</span>
	<DateTextInput
		bind:this={endText}
		bind:typedError={
			() => endError,
			(next) => {
				endError = next;
				typedError = startError ?? next;
			}
		}
		value={value.end}
		min={value.start ?? min}
		{max}
		{disabled}
		aria-label={uiText.current.to}
		aria-describedby={aria['aria-describedby']}
		aria-invalid={aria['aria-invalid']}
		aria-required={aria['aria-required']}
		oncommit={(end) => setValue({ start: value.start, end })}
		onopencalendar={() => (open = true)}
	/>
	{#if clearable && (value.start || value.end) && !disabled}
		<button
			type="button"
			class={FIELD_ICON_BUTTON}
			aria-label={uiText.current.clearDate}
			onclick={clear}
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
				startInput?.focus();
			}}
		>
			<RangeCalendar
				value={calendarValue}
				numberOfMonths={2}
				minValue={toCalendarDate(min)}
				maxValue={toCalendarDate(max)}
				onValueChange={(next) => {
					if (!next.start || !next.end) return;
					startText?.reset();
					endText?.reset();
					setValue({ start: next.start.toString(), end: next.end.toString() });
					open = false;
				}}
			/>
		</Popover.Content>
	</Popover.Root>
</div>
