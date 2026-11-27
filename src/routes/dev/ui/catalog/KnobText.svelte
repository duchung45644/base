<script lang="ts">
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';

	let { label, value = $bindable() }: { label: string; value: string } = $props();
	const id = $props.id();
</script>

<div class="grid gap-1.5">
	<Label for={id}>{label}</Label>
	<Input {id} bind:value class="h-8" />
</div>
