<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="Full card">
	<Card.Root class="w-full max-w-sm self-start">
		<Card.Header>
			<Card.Title>Quarterly plan</Card.Title>
			<Card.Description>12 tasks · due 31/12</Card.Description>
			<Card.Action><Button variant="ghost" size="sm">Edit</Button></Card.Action>
		</Card.Header>
		<Card.Content class="text-sm">Goals, owners and the three risks to watch.</Card.Content>
		<Card.Footer class="justify-end gap-2">
			<Button variant="outline">Cancel</Button>
			<Button>Open</Button>
		</Card.Footer>
	</Card.Root>
	<Card.Root class="w-full max-w-sm self-start">
		<Card.Header>
			<Card.Title>A title long enough to wrap onto a second line inside the card</Card.Title>
		</Card.Header>
		<Card.Content class="text-sm text-muted">Content only, no footer.</Card.Content>
	</Card.Root>
</Example>
