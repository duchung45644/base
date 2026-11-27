<script lang="ts">
	import { Checkbox } from '@eiol/ui/checkbox';
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="With an input (click the label to focus)">
	<div class="grid w-full max-w-sm gap-1.5">
		<Label for="catalog-label-email">Email</Label>
		<Input id="catalog-label-email" type="email" placeholder="an@eiol.ai" />
	</div>
</Example>

<Example title="With a checkbox">
	<div class="flex items-center gap-2">
		<Checkbox id="catalog-label-terms" />
		<Label for="catalog-label-terms">Notify me by email</Label>
	</div>
	<div class="flex items-center gap-2">
		<Checkbox id="catalog-label-off" disabled />
		<Label for="catalog-label-off">Disabled peer dims the label</Label>
	</div>
</Example>
