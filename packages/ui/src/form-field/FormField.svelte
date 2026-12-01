<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../cn/index.ts';
	import { Label } from '../label/index.ts';
	import type { FieldControlProps } from './formField.types.ts';

	// The base of every form row: label, control, description and error, wired the way WAI-ARIA
	// asks (label for/id, aria-describedby, aria-invalid, aria-required), so no screen repeats it.
	interface Props {
		label: string;
		/** Help under the control; read out with it (aria-describedby). */
		description?: string;
		/** A message makes the field invalid: red edge, aria-invalid, read out after the description. */
		error?: string;
		/** Shows the marker and sets aria-required; the check itself stays the form's. */
		required?: boolean;
		/** Dims the label; disable the control itself too. */
		disabled?: boolean;
		/** Keeps the label for screen readers and the accessible name, drawn off-screen (the control carries a placeholder). */
		hideLabel?: boolean;
		/**
		 * A control made of several elements (radio group, range) is named by aria-labelledby, since
		 * a <label for> can only point at one element.
		 */
		group?: boolean;
		id?: string;
		class?: string;
		children: Snippet<[FieldControlProps]>;
	}

	let {
		label,
		description,
		error,
		required = false,
		disabled = false,
		hideLabel = false,
		group = false,
		id: givenId,
		class: className,
		children
	}: Props = $props();

	const generatedId = $props.id();
	const id = $derived(givenId ?? `field-${generatedId}`);
	const control = $derived<FieldControlProps>({
		id,
		'aria-describedby':
			[description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') ||
			undefined,
		'aria-invalid': error ? 'true' : undefined,
		'aria-required': required ? 'true' : undefined,
		'aria-labelledby': group ? `${id}-label` : undefined
	});
</script>

<div
	data-slot="form-field"
	data-invalid={error ? '' : undefined}
	data-disabled={disabled ? '' : undefined}
	class={cn('grid min-w-0 gap-1.5', className)}
>
	{#if group}
		<span id="{id}-label" class={cn('text-sm leading-none font-medium', disabled && 'opacity-50')}>
			{label}{#if required}<span aria-hidden="true" class="ms-0.5 text-danger">*</span>{/if}
		</span>
	{:else}
		<Label
			for={id}
			class={cn('block break-words', hideLabel && 'sr-only', disabled && 'opacity-50')}
		>
			{label}{#if required}<span aria-hidden="true" class="ms-0.5 text-danger">*</span>{/if}
		</Label>
	{/if}
	{@render children(control)}
	{#if description}
		<p id="{id}-description" class="text-sm break-words text-muted">{description}</p>
	{/if}
	{#if error}
		<p id="{id}-error" class="text-sm break-words text-danger">{error}</p>
	{/if}
</div>
