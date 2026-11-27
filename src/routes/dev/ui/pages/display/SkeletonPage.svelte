<script lang="ts">
	import { Skeleton } from '@eiol/ui/skeleton';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="A person row">
	<div class="flex items-center gap-3">
		<Skeleton class="size-10 rounded-full" />
		<div class="grid gap-2">
			<Skeleton class="h-4 w-48" />
			<Skeleton class="h-4 w-32" />
		</div>
	</div>
</Example>

<Example title="A card">
	<div class="grid w-full max-w-sm gap-3">
		<Skeleton class="h-32 w-full rounded-lg" />
		<Skeleton class="h-4 w-3/4" />
		<Skeleton class="h-4 w-1/2" />
	</div>
</Example>
