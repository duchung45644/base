<script lang="ts">
	// The status as a pill; the menu only lists the transitions the caller's server allows, so the
	// library never guesses which statuses a task may move to.
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { cn } from '../cn/index.ts';
	import type { GroupTone } from '../data-table/index.ts';
	import { GROUP_TONE_CLASSES } from '../data-table/tree/groupTone.ts';
	import * as DropdownMenu from '../dropdown-menu/index.ts';
	import { uiText } from '../text/index.ts';

	export interface StatusOption {
		value: string;
		label: string;
		tone: GroupTone;
	}

	interface Props {
		value: StatusOption;
		/** The statuses this item may move to, from the server. */
		options: readonly StatusOption[];
		onchange: (option: StatusOption) => void;
		disabled?: boolean;
		class?: string;
	}

	let { value, options, onchange, disabled = false, class: className }: Props = $props();

	const canChange = $derived(!disabled && options.length > 0);
	const pill = $derived(
		cn(
			'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs',
			GROUP_TONE_CLASSES[value.tone]
		)
	);
	const label = $derived(value.label);
</script>

<span class={cn('inline-flex items-center', className)}>
	{#if canChange}
		<DropdownMenu.Root>
			<DropdownMenu.Trigger
				{disabled}
				aria-label={`${uiText.current.changeStatus}: ${label}`}
				data-status={value.value}
				class={pill}
			>
				{label}
				<ChevronDown class="size-3" aria-hidden="true" />
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="start">
				{#each options as option (option.value)}
					<DropdownMenu.Item onSelect={() => onchange(option)}>
						<span
							class={cn('size-2 shrink-0 rounded-full', GROUP_TONE_CLASSES[option.tone])}
							aria-hidden="true"
						></span>
						{option.label}
					</DropdownMenu.Item>
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	{:else}
		<span class={pill} data-status={value.value}>{label}</span>
	{/if}
</span>
