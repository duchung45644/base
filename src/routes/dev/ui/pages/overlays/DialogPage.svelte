<script lang="ts">
	import { Button, buttonVariants } from '@eiol/ui/button';
	import * as Dialog from '@eiol/ui/dialog';
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';
	import Example from '../../catalog/Example.svelte';

	let open = $state(false);
	const LONG_TEXT = 'This paragraph is long on purpose. '.repeat(40);
</script>

<Example title="Basic">
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Open dialog</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>Edit profile</Dialog.Title>
				<Dialog.Description>Changes are saved when you press Save.</Dialog.Description>
			</Dialog.Header>
			<div class="grid gap-2">
				<Label for="catalog-dialog-name">Name</Label>
				<Input id="catalog-dialog-name" value="Nguyễn Văn An" />
			</div>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
				<Dialog.Close class={buttonVariants()}>Save</Dialog.Close>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</Example>

<Example title="Long content scrolls inside">
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Long text</Dialog.Trigger>
		<Dialog.Content class="max-h-[80dvh] overflow-y-auto">
			<Dialog.Header>
				<Dialog.Title>Terms</Dialog.Title>
				<Dialog.Description>{LONG_TEXT}</Dialog.Description>
			</Dialog.Header>
		</Dialog.Content>
	</Dialog.Root>
</Example>

<Example title="Controlled (bind:open)">
	<Button variant="outline" onclick={() => (open = true)}>Open from code</Button>
	<span class="text-sm text-muted-foreground">open = {open}</span>
	<Dialog.Root bind:open>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>Opened by state</Dialog.Title>
				<Dialog.Description>Closing sets open back to false.</Dialog.Description>
			</Dialog.Header>
		</Dialog.Content>
	</Dialog.Root>
</Example>
