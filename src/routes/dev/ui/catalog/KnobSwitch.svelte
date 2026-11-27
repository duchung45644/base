<script lang="ts">
	import { Label } from '@eiol/ui/label';
	import { Switch } from '@eiol/ui/switch';

	let { label, checked = $bindable() }: { label: string; checked: boolean } = $props();
	const id = $props.id();
</script>

<div class="flex items-center justify-between gap-2">
	<Label for={id}>{label}</Label>
	<Switch {id} bind:checked />
</div>
