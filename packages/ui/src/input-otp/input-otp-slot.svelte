<script lang="ts">
	import { PinInput as InputOTPPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';

	let {
		ref = $bindable(null),
		cell,
		class: className,
		...restProps
	}: InputOTPPrimitive.CellProps = $props();
</script>

<!-- HeroUI's slot (components/input-otp.css) reads data-active and data-filled; bits-ui's cell
     already knows both, so the look follows keyboard input without a second source of truth. -->
<InputOTPPrimitive.Cell
	{cell}
	bind:ref
	data-slot="input-otp-slot"
	class={cn('input-otp__slot', className)}
	{...restProps}
>
	{#snippet child({ props })}
		<div {...props} data-active={cell.isActive} data-filled={cell.char ? 'true' : undefined}>
			<span class="input-otp__slot-value">{cell.char}</span>
			{#if cell.hasFakeCaret}
				<div class="pointer-events-none absolute inset-0 flex items-center justify-center">
					<div class="input-otp__caret"></div>
				</div>
			{/if}
		</div>
	{/snippet}
</InputOTPPrimitive.Cell>
