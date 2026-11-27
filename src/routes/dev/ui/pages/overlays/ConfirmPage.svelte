<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import { confirm } from '@eiol/ui/confirm';
	import DialogsSection from '../../sections/DialogsSection.svelte';
	import Example from '../../catalog/Example.svelte';

	let answer = $state('—');

	async function ask(tone: 'danger' | undefined): Promise<void> {
		const ok = await confirm({
			title: tone ? 'Remove this member?' : 'Publish now?',
			description: tone ? 'They lose access at once.' : 'Everyone in the workspace sees it.',
			confirmLabel: tone ? 'Remove' : 'Publish',
			tone
		});
		answer = ok ? 'yes' : 'no';
	}
</script>

<Example title="Tones">
	<Button variant="outline" onclick={() => ask(undefined)}>Neutral</Button>
	<Button variant="destructive" onclick={() => ask('danger')}>Danger</Button>
	<span class="text-sm text-muted-foreground">Answer: {answer}</span>
</Example>

<DialogsSection />
