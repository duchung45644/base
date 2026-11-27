<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import * as Resizable from '@eiol/ui/resizable';
	import Example from '../../catalog/Example.svelte';

	let layout = $state<number[]>([30, 70]);
	const shownLayout = $derived(layout.map((size) => Math.round(size)).join(' / '));
</script>

<Example title="Two panes, sizes bound (list | detail)">
	<div class="grid w-full gap-3">
		<div class="h-56 rounded-lg border border-border">
			<Resizable.PaneGroup direction="horizontal" bind:layout>
				<Resizable.Pane defaultSize={30} minSize={20}>
					<div class="flex h-full items-center justify-center p-4 text-sm">List</div>
				</Resizable.Pane>
				<Resizable.Handle withHandle />
				<Resizable.Pane defaultSize={70} minSize={30}>
					<div class="flex h-full items-center justify-center p-4 text-sm">Detail</div>
				</Resizable.Pane>
			</Resizable.PaneGroup>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="text-sm text-muted-foreground" data-testid="layout">{shownLayout}</span>
			<Button size="sm" variant="outline" onclick={() => (layout = [50, 50])}>Split evenly</Button>
			<Button size="sm" variant="outline" onclick={() => (layout = [30, 70])}>Reset</Button>
		</div>
	</div>
</Example>

<Example title="Vertical, three panes">
	<div class="h-72 w-full max-w-md rounded-lg border border-border">
		<Resizable.PaneGroup direction="vertical">
			<Resizable.Pane defaultSize={25}>
				<div class="flex h-full items-center justify-center text-sm">Header</div>
			</Resizable.Pane>
			<Resizable.Handle />
			<Resizable.Pane defaultSize={50}>
				<div class="flex h-full items-center justify-center text-sm">Body</div>
			</Resizable.Pane>
			<Resizable.Handle />
			<Resizable.Pane defaultSize={25}>
				<div class="flex h-full items-center justify-center text-sm">Footer</div>
			</Resizable.Pane>
		</Resizable.PaneGroup>
	</div>
</Example>

<section class="grid gap-2 text-sm">
	<h2 class="text-sm font-semibold text-muted-foreground">Keyboard (WAI-ARIA window splitter)</h2>
	<p class="text-muted-foreground">
		Tab to the handle, then the arrow keys resize, Home and End go to the limits. Keep the sizes in
		a user preference; paneforge's autoSaveId writes localStorage, which this app does not use.
	</p>
</section>
