<script lang="ts">
	import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@eiol/ui/input-otp';
	import { Label } from '@eiol/ui/label';
	import Example from '../../catalog/Example.svelte';

	let code = $state('');
	let grouped = $state('');
	let fixed = $state('123456');
</script>

<Example title="Verification code">
	<div class="grid w-full max-w-sm gap-2">
		<Label for="catalog-otp-code">Verification code</Label>
		<InputOTP id="catalog-otp-code" bind:value={code} maxlength={6}>
			<InputOTPGroup>
				<InputOTPSlot index={0} />
				<InputOTPSlot index={1} />
				<InputOTPSlot index={2} />
				<InputOTPSlot index={3} />
				<InputOTPSlot index={4} />
				<InputOTPSlot index={5} />
			</InputOTPGroup>
		</InputOTP>
	</div>
</Example>

<Example title="Grouped">
	<div class="grid w-full max-w-sm gap-2">
		<InputOTP bind:value={grouped} maxlength={8}>
			<InputOTPGroup>
				<InputOTPSlot index={0} />
				<InputOTPSlot index={1} />
				<InputOTPSlot index={2} />
				<InputOTPSlot index={3} />
			</InputOTPGroup>
			<InputOTPSeparator />
			<InputOTPGroup>
				<InputOTPSlot index={4} />
				<InputOTPSlot index={5} />
				<InputOTPSlot index={6} />
				<InputOTPSlot index={7} />
			</InputOTPGroup>
		</InputOTP>
	</div>
</Example>

<Example title="Disabled">
	<div class="grid w-full max-w-sm gap-2">
		<InputOTP bind:value={fixed} maxlength={6} disabled>
			<InputOTPGroup>
				<InputOTPSlot index={0} />
				<InputOTPSlot index={1} />
				<InputOTPSlot index={2} />
				<InputOTPSlot index={3} />
				<InputOTPSlot index={4} />
				<InputOTPSlot index={5} />
			</InputOTPGroup>
		</InputOTP>
	</div>
</Example>
