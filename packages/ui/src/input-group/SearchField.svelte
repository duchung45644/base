<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';
	import { cn, type WithElementRef } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = WithElementRef<
		Omit<HTMLInputAttributes, 'value' | 'placeholder'>,
		HTMLInputElement
	> & {
		value?: string;
		placeholder?: string;
	};

	let {
		ref = $bindable(null),
		value = $bindable(''),
		placeholder,
		class: className,
		...restProps
	}: Props = $props();

	// Keep the default reactive: a language change must reach the placeholder without a new prop.
	const shownPlaceholder = $derived(placeholder ?? uiText.current.searchPlaceholder);

	function clear(): void {
		value = '';
		ref?.focus();
	}
</script>

<!-- HeroUI's search field (components/search-field.css): the group owns the fill, border and
     focus-within ring, while the clear button is a real button with a translated name. -->
<div class={cn('search-field', className)} data-empty={value.length === 0 ? 'true' : undefined}>
	<div class="search-field__group">
		<SearchIcon
			aria-hidden="true"
			data-slot="search-field-search-icon"
			class="search-field__search-icon"
		/>
		<input
			{...restProps}
			bind:this={ref}
			bind:value
			placeholder={shownPlaceholder}
			type="search"
			data-slot="search-field-input"
			class="search-field__input"
		/>
		{#if value.length > 0}
			<button
				type="button"
				data-slot="search-field-clear-button"
				class="search-field__clear-button"
				aria-label={uiText.current.clearSearch}
				onclick={clear}
			>
				<XIcon aria-hidden="true" data-slot="close-button-icon" />
			</button>
		{/if}
	</div>
</div>
