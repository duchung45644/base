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

	// Pick several values (labels, assignees): the list stays open while choosing, each choice
	// shows as a chip in the trigger, Backspace in the empty search drops the last one.
	type Props = Omit<HTMLButtonAttributes, 'value' | 'children'> & {
		value?: string[];
		/** As in Combobox: searched locally, or only naming chosen values when `search` is given. */
		options?: readonly ComboboxOption[];
		search?: SearchOptions;
		placeholder?: string;
		searchPlaceholder?: string;
		/** The list's line when nothing matches (default: the library's "No results"). */
		emptyText?: string;
		/** Drawn before each option's label in the list and the trigger: an avatar, an icon. */
		leading?: Snippet<[ComboboxOption]>;
		clearable?: boolean;
		onvaluechange?: (value: string[]) => void;
	};

	let {
		value = $bindable([]),
		options = [],
		search,
		placeholder,
		searchPlaceholder,
		emptyText,
		leading,
		clearable = true,
		disabled = false,
		onvaluechange,
		class: className,
		...restProps
	}: Props = $props();

	let open = $state(false);
	/** Options picked from a remote search, which `options` may not hold. */
	let picked = $state<Record<string, ComboboxOption>>({});

	const chips = $derived(
		value.map(
			(item) =>
				picked[item] ??
				options.find((option) => option.value === item) ?? { value: item, label: item }
		)
	);

	function setValue(next: string[]): void {
		value = next;
		onvaluechange?.(next);
	}

	function toggle(option: ComboboxOption): void {
		picked[option.value] = option;
		setValue(
			value.includes(option.value)
				? value.filter((item) => item !== option.value)
				: [...value, option.value]
		);
	}
</script>

<div data-slot="multi-combobox" class={cn('relative w-full', className)}>
	<Popover.Root bind:open>
		<Popover.Trigger {disabled}>
			<!-- A plain button: the caller's attributes (id, aria-* from FormField) merge with bits-ui's. -->
			{#snippet child({ props })}
				<button
					{...mergeProps(props, restProps, {
						role: 'combobox',
						'aria-expanded': open,
						'aria-haspopup': 'listbox' as const,
						class: cn(TRIGGER_CLASS, clearable && value.length > 0 && 'pr-14'),
						onkeydown: (event: KeyboardEvent) => openOnArrowDown(event, () => (open = true))
					})}
				>
					{#if chips.length === 0}
						<span class="truncate text-muted">
							{placeholder ?? uiText.current.choose}
						</span>
					{:else}
						<span class="flex min-w-0 flex-wrap gap-1">
							{#each chips as chip (chip.value)}
								<span
									data-slot="combobox-chip"
									class="flex max-w-40 items-center gap-1 rounded-sm bg-default px-1.5 py-0.5 text-xs text-default-foreground"
								>
									{@render leading?.(chip)}
									<span class="truncate">{chip.label}</span>
								</span>
							{/each}
						</span>
					{/if}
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
				selected={value}
				onpick={toggle}
				onbackspace={() => value.length > 0 && setValue(value.slice(0, -1))}
			/>
		</Popover.Content>
	</Popover.Root>
	{#if clearable && value.length > 0 && !disabled}
		<button
			type="button"
			class={CLEAR_CLASS}
			aria-label={uiText.current.clearSelection}
			onclick={() => setValue([])}
		>
			<XIcon class="size-4" />
		</button>
	{/if}
</div>
