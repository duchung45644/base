<script lang="ts">
	import MinusIcon from '@lucide/svelte/icons/minus';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import { clampNumber, parseNumber, stepNumber } from './numberField.ts';

	// A number with − / + buttons and arrow keys, as React Aria's NumberField (HeroUI's base):
	// role spinbutton, the buttons outside the tab order, and text that is not a number put back
	// to the last value on blur instead of guessed.
	type Props = Omit<HTMLInputAttributes, 'value' | 'type' | 'min' | 'max' | 'step'> & {
		value?: number | null;
		min?: number;
		max?: number;
		step?: number;
		onvaluechange?: (value: number | null) => void;
	};

	let {
		value = $bindable(null),
		min,
		max,
		step = 1,
		disabled = false,
		class: className,
		onvaluechange,
		...restProps
	}: Props = $props();

	const bounds = $derived({ min, max, step });
	let text = $state('');
	// The field shows the value unless the user is mid-edit.
	let editing = $state(false);
	$effect.pre(() => {
		if (!editing) text = value === null || value === undefined ? '' : String(value);
	});

	function commit(next: number | null): void {
		if (next === value) return;
		value = next;
		onvaluechange?.(next);
	}

	function stepBy(count: number): void {
		if (disabled) return;
		editing = false;
		commit(stepNumber(value ?? null, count, bounds));
	}

	function handleBlur(): void {
		editing = false;
		if (text.trim() === '') return commit(null);
		const parsed = parseNumber(text);
		if (parsed === null) text = value === null || value === undefined ? '' : String(value);
		else commit(clampNumber(parsed, bounds));
	}

	const KEY_STEPS: Record<string, number> = {
		ArrowUp: 1,
		ArrowDown: -1,
		PageUp: 10,
		PageDown: -10
	};

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key in KEY_STEPS) {
			event.preventDefault();
			stepBy(KEY_STEPS[event.key]);
		} else if (event.key === 'Home' && min !== undefined) {
			event.preventDefault();
			commit(min);
		} else if (event.key === 'End' && max !== undefined) {
			event.preventDefault();
			commit(max);
		} else if (event.key === 'Enter') {
			handleBlur();
		}
	}

	// HeroUI's CSS finds the buttons by [slot="decrement|increment"] (React Aria's slots); Svelte
	// reserves a literal slot attribute for components, so it goes through a spread.
	const DECREMENT_SLOT = { slot: 'decrement' };
	const INCREMENT_SLOT = { slot: 'increment' };

	const atMin = $derived(
		min !== undefined && value !== null && value !== undefined && value <= min
	);
	const atMax = $derived(
		max !== undefined && value !== null && value !== undefined && value >= max
	);
</script>

<div class={cn('number-field', className)} data-disabled={disabled ? 'true' : undefined}>
	<div class="number-field__group" data-disabled={disabled ? 'true' : undefined}>
		<button
			type="button"
			{...DECREMENT_SLOT}
			class="number-field__decrement-button"
			tabindex={-1}
			aria-label={uiText.current.decrease}
			disabled={disabled || atMin}
			onclick={() => stepBy(-1)}
		>
			<MinusIcon class="size-4" />
		</button>
		<input
			{...restProps}
			class="number-field__input"
			type="text"
			inputmode="decimal"
			role="spinbutton"
			aria-valuenow={value ?? undefined}
			aria-valuemin={min}
			aria-valuemax={max}
			autocomplete="off"
			{disabled}
			bind:value={text}
			oninput={() => (editing = true)}
			onblur={handleBlur}
			onkeydown={handleKeydown}
		/>
		<button
			type="button"
			{...INCREMENT_SLOT}
			class="number-field__increment-button"
			tabindex={-1}
			aria-label={uiText.current.increase}
			disabled={disabled || atMax}
			onclick={() => stepBy(1)}
		>
			<PlusIcon class="size-4" />
		</button>
	</div>
</div>
