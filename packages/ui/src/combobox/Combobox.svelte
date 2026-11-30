<script lang="ts">
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import XIcon from '@lucide/svelte/icons/x';
	import { mergeProps } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '../cn/index.ts';
	import * as Popover from '../popover/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import ComboboxList from './ComboboxList.svelte';
	import type { ComboboxOption, SearchOptions } from './combobox.types.ts';
	import { CLEAR_CLASS, CONTENT_CLASS, openOnArrowDown, TRIGGER_CLASS } from './comboboxTrigger.ts';

	// Pick one value from a list too long for Select: a trigger opens a searchable list
	// (shadcn's combobox: popover + command). Other attributes (id, aria-* from FormField) go on
	// the trigger.
	type Props = Omit<HTMLButtonAttributes, 'value' | 'children'> & {
		value?: string | null;
		/**
		 * The options, searched locally. With `search`, they only name values already chosen
		 * (the list shows what search returns).
		 */
		options?: readonly ComboboxOption[];
		search?: SearchOptions;
		placeholder?: string;
		searchPlaceholder?: string;
		/** The list's line when nothing matches (default: the library's "No results"). */
		emptyText?: string;
		/** Drawn before each option's label in the list and the trigger: an avatar, an icon. */
		leading?: Snippet<[ComboboxOption]>;
		clearable?: boolean;
		onvaluechange?: (value: string | null) => void;
	};

	let {
		value = $bindable(null),
		options = [],
		search,
		placeholder,
		searchPlaceholder,
		emptyText,
		leading,
		clearable = false,
		disabled = false,
		onvaluechange,
		class: className,
		...restProps
	}: Props = $props();

	let open = $state(false);
	/** The last option picked: with a remote search it may not be in `options`. */
	let picked = $state<ComboboxOption>();

	const selected = $derived(
		value === null
			? undefined
			: picked?.value === value
				? picked
				: options.find((option) => option.value === value)
	);

	function setValue(next: string | null): void {
		if (next === value) return;
		value = next;
		onvaluechange?.(next);
	}
</script>

<div data-slot="combobox" class={cn('relative w-full', className)}>
	<Popover.Root bind:open>
		<Popover.Trigger {disabled}>
			<!-- A plain button: the caller's attributes (id, aria-* from FormField) merge with bits-ui's. -->
			{#snippet child({ props })}
				<button
					{...mergeProps(props, restProps, {
						role: 'combobox',
						'aria-expanded': open,
						'aria-haspopup': 'listbox' as const,
						class: cn(TRIGGER_CLASS, clearable && value && 'pr-14'),
						onkeydown: (event: KeyboardEvent) => openOnArrowDown(event, () => (open = true))
					})}
				>
					<span class="flex min-w-0 items-center gap-2">
						{#if selected}{@render leading?.(selected)}{/if}
						<span class={cn('truncate', !selected && !value && 'text-muted')}>
							{selected?.label ?? value ?? placeholder ?? uiText.current.choose}
						</span>
					</span>
					<ChevronsUpDownIcon data-slot="select-default-indicator" class="select__indicator" />
				</button>
			{/snippet}
		</Popover.Trigger>
		<Popover.Content class={CONTENT_CLASS} align="start">
			<ComboboxList
				{options}
				{search}
				{searchPlaceholder}
				{emptyText}
				{leading}
				selected={value === null ? [] : [value]}
				onpick={(option) => {
					picked = option;
					setValue(option.value);
					open = false;
				}}
			/>
		</Popover.Content>
	</Popover.Root>
	{#if clearable && value && !disabled}
		<button
			type="button"
			class={CLEAR_CLASS}
			aria-label={uiText.current.clearSelection}
			onclick={() => setValue(null)}
		>
			<XIcon class="size-4" />
		</button>
	{/if}
</div>
