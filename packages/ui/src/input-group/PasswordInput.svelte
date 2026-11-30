<script lang="ts">
	import EyeIcon from '@lucide/svelte/icons/eye';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import { cn, type WithElementRef } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import InputGroupButton from './input-group-button.svelte';
	import Root from './input-group.svelte';

	type Props = WithElementRef<Omit<HTMLInputAttributes, 'value'>, HTMLInputElement> & {
		value?: string;
	};

	let {
		ref = $bindable(null),
		value = $bindable(''),
		class: className,
		...restProps
	}: Props = $props();

	let isShown = $state(false);

	function toggleShown(): void {
		isShown = !isShown;
	}
</script>

<!-- A toggle button: a fixed name ("Show password") and aria-pressed for the state, as WAI-ARIA
     toggle buttons do — a name that also flips would announce the state twice. HeroUI's
     input-group CSS handles the fill and focus ring through :focus-within. -->
<Root class={cn('input-group--full-width', className)}>
	<input
		{...restProps}
		bind:this={ref}
		bind:value
		type={isShown ? 'text' : 'password'}
		data-slot="input-group-input"
		class="input-group__input"
	/>
	<div class="input-group__suffix" data-slot="input-group-suffix">
		<InputGroupButton
			size="icon-sm"
			aria-label={uiText.current.showPassword}
			aria-pressed={isShown}
			onclick={toggleShown}
		>
			{#if isShown}
				<EyeOffIcon aria-hidden="true" />
			{:else}
				<EyeIcon aria-hidden="true" />
			{/if}
		</InputGroupButton>
	</div>
</Root>
