<script lang="ts">
	import EyeIcon from '@lucide/svelte/icons/eye';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import LockIcon from '@lucide/svelte/icons/lock';
	import { cn, type WithElementRef } from '../cn/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import InputGroupAddon from './input-group-addon.svelte';
	import InputGroupButton from './input-group-button.svelte';
	import Root from './input-group.svelte';

	type Props = WithElementRef<Omit<HTMLInputAttributes, 'value'>, HTMLInputElement> & {
		value?: string;
		/** A lock icon before the field, as the other leading-icon fields (email, name) have. */
		hasLockIcon?: boolean;
	};

	let {
		ref = $bindable(null),
		value = $bindable(''),
		hasLockIcon = false,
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
	{#if hasLockIcon}
		<InputGroupAddon>
			<LockIcon aria-hidden="true" />
		</InputGroupAddon>
	{/if}
	<input
		{...restProps}
		bind:this={ref}
		bind:value
		type={isShown ? 'text' : 'password'}
		data-slot="input-group-input"
		class="input-group__input w-full min-w-0 flex-1"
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
