<script lang="ts">
	import { Separator } from '@eiol/ui/separator';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="Horizontal">
	<div class="grid w-full gap-3 text-sm">
		<span>Above</span>
		<Separator />
		<span>Below</span>
	</div>
</Example>

<Example title="Vertical">
	<div class="flex h-6 items-center gap-3 text-sm">
		<span>Board</span>
		<Separator orientation="vertical" />
		<span>List</span>
		<Separator orientation="vertical" />
		<span>Calendar</span>
	</div>
</Example>
