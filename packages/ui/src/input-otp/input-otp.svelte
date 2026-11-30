<script lang="ts">
	import { PinInput as InputOTPPrimitive } from 'bits-ui';
	import { cn, mapDisabledState } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		inputRef = $bindable(null),
		class: className,
		value = $bindable(''),
		...restProps
	}: InputOTPPrimitive.RootProps = $props();

	// HeroUI's disabled look reads data-disabled="true"; bits-ui marks the same state as an empty
	// attribute, so it has to be bridged before the class can take effect.
	const disabledState = $derived(
		mapDisabledState({
			...restProps,
			'data-disabled': restProps.disabled ? '' : restProps['data-disabled']
		})
	);
</script>

<InputOTPPrimitive.Root
	bind:ref
	bind:inputRef
	bind:value
	data-slot="input-otp"
	spellcheck={false}
	class={cn('input-otp input-otp--primary', className)}
	{...restProps}
	{...disabledState}
/>
