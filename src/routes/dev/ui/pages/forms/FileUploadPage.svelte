<script lang="ts">
	import { FileUpload } from '@eiol/ui/file-upload';
	import { FormField } from '@eiol/ui/form-field';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const MB = 1024 * 1024;
	const LONG_NAME =
		'Biên bản họp với khách hàng về phạm vi giai đoạn hai của dự án, bản đã ký đủ các bên.pdf';

	let files = $state<File[]>([]);
	let accept = $state('image/*,.pdf');
	let maxSize = $state<string>('1');
	let maxFiles = $state<string>('3');
	let multiple = $state(true);
	let disabled = $state(false);
	let invalid = $state(false);
	let attachments = $state<File[]>([new File(['x'.repeat(2048)], LONG_NAME)]);
</script>

<Controls>
	{#snippet preview()}
		<div class="grid w-full max-w-md gap-2">
			<FormField
				label="Attachments"
				description="Images or PDF. Files are only collected here, never uploaded."
				error={invalid ? 'Attach the signed contract.' : undefined}
				{disabled}
			>
				{#snippet children(control)}
					<FileUpload
						{...control}
						bind:files
						accept={accept || undefined}
						maxSize={maxSize === 'none' ? undefined : Number(maxSize) * MB}
						maxFiles={maxFiles === 'none' ? undefined : Number(maxFiles)}
						{multiple}
						{disabled}
					/>
				{/snippet}
			</FormField>
			<output class="text-xs text-muted-foreground" aria-label="Playground value">
				{files.map((file) => file.name).join(', ') || 'none'}
			</output>
		</div>
	{/snippet}
	<KnobText label="accept" bind:value={accept} />
	<KnobSelect label="maxSize (MB)" options={['none', '1', '10']} bind:value={maxSize} />
	<KnobSelect label="maxFiles" options={['none', '1', '3']} bind:value={maxFiles} />
	<KnobSwitch label="multiple" bind:checked={multiple} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
</Controls>

<Example title="States">
	<div class="grid w-full gap-6 sm:grid-cols-2">
		<FormField label="Avatar" required description="One image, 2 MB at most.">
			{#snippet children(control)}
				<FileUpload {...control} accept="image/*" maxSize={2 * MB} multiple={false} />
			{/snippet}
		</FormField>
		<FormField label="Invalid" error="At least one file is required.">
			{#snippet children(control)}<FileUpload {...control} />{/snippet}
		</FormField>
		<FormField label="Disabled" disabled>
			{#snippet children(control)}<FileUpload {...control} disabled />{/snippet}
		</FormField>
		<FormField label="Long file name">
			{#snippet children(control)}<FileUpload {...control} bind:files={attachments} />{/snippet}
		</FormField>
	</div>
</Example>
