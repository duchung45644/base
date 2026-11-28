<script lang="ts">
	import { ScrollArea } from '@eiol/ui/scroll-area';
	import { Separator } from '@eiol/ui/separator';
	import Example from '../../catalog/Example.svelte';

	const TAGS = Array.from({ length: 40 }, (_, index) => `v1.${40 - index}.0`);
	const CARDS = Array.from({ length: 12 }, (_, index) => `Sprint ${index + 1}`);
</script>

<Example title="Vertical">
	<ScrollArea class="h-72 w-48 rounded-md border border-border" data-testid="scroll-vertical">
		<div class="p-4">
			<h3 class="mb-4 text-sm font-medium">Releases</h3>
			{#each TAGS as tag (tag)}
				<div class="text-sm">{tag}</div>
				<Separator class="my-2" />
			{/each}
		</div>
	</ScrollArea>
</Example>

<Example title="Horizontal">
	<ScrollArea orientation="horizontal" class="w-full max-w-md rounded-md border border-border">
		<div class="flex w-max gap-3 p-4">
			{#each CARDS as card (card)}
				<div class="flex h-20 w-32 items-center justify-center rounded-md bg-default text-sm">
					{card}
				</div>
			{/each}
		</div>
	</ScrollArea>
</Example>

<Example title="Both directions">
	<ScrollArea orientation="both" class="h-48 w-full max-w-md rounded-md border border-border">
		<div class="grid w-[48rem] grid-cols-6 gap-2 p-4">
			{#each Array.from({ length: 60 }, (_, index) => index + 1) as cell (cell)}
				<div class="rounded-md bg-default p-3 text-center text-sm">{cell}</div>
			{/each}
		</div>
	</ScrollArea>
</Example>
