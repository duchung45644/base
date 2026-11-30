<script lang="ts">
	import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@eiol/ui/input-otp';
	import { Label } from '@eiol/ui/label';
	import Example from '../../catalog/Example.svelte';

	let code = $state('');
	let grouped = $state('');
</script>

<Example title="Verification code">
	<div class="grid w-full max-w-sm gap-2">
		<Label for="catalog-otp-code">Verification code</Label>
		<InputOTP id="catalog-otp-code" bind:value={code} maxlength={6}>
			{#snippet children({ cells })}
				<InputOTPGroup>
					{#each cells as cell, index (index)}
						<InputOTPSlot {cell} />
					{/each}
				</InputOTPGroup>
			{/snippet}
		</InputOTP>
		<span class="text-sm text-muted" aria-live="polite">Code: {code || 'empty'}</span>
	</div>
</Example>

<Example title="Grouped 4 + 4">
	<InputOTP bind:value={grouped} maxlength={8} aria-label="Recovery code">
		{#snippet children({ cells })}
			<InputOTPGroup>
				{#each cells.slice(0, 4) as cell, index (index)}
					<InputOTPSlot {cell} />
				{/each}
			</InputOTPGroup>
			<InputOTPSeparator />
			<InputOTPGroup>
				{#each cells.slice(4) as cell, index (index)}
					<InputOTPSlot {cell} />
				{/each}
			</InputOTPGroup>
		{/snippet}
	</InputOTP>
</Example>

<Example title="Disabled">
	<InputOTP value="123456" maxlength={6} disabled aria-label="Locked code">
		{#snippet children({ cells })}
			<InputOTPGroup>
				{#each cells as cell, index (index)}
					<InputOTPSlot {cell} />
				{/each}
			</InputOTPGroup>
		{/snippet}
	</InputOTP>
</Example>
