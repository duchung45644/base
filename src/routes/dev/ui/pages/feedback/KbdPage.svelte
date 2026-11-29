<script lang="ts">
	import * as Kbd from '@eiol/ui/kbd';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="Single key">
	<Kbd.Root>Esc</Kbd.Root>
</Example>

<Example title="Shortcut">
	<Kbd.Group>
		<Kbd.Root>Ctrl</Kbd.Root>
		<Kbd.Root>K</Kbd.Root>
	</Kbd.Group>
</Example>

<Example title="In a sentence">
	<p class="text-sm">Press <Kbd.Root>K</Kbd.Root> to search tasks.</p>
</Example>
