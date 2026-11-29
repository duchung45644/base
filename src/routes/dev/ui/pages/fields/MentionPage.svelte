<script lang="ts">
	import { MentionInput } from '@eiol/ui/mention';
	import Example from '../../catalog/Example.svelte';

	const PEOPLE = [
		{ id: 'u1', label: 'Alice Nguyen' },
		{ id: 'u2', label: 'Bao Tran' },
		{ id: 'u3', label: 'Chi Le' },
		{ id: 'u4', label: 'Dung Pham' },
		{ id: 'u5', label: 'Giang Vo' },
		{ id: 'u6', label: 'Huy Do' },
		{ id: 'u7', label: 'Linh Bui' },
		{ id: 'u8', label: 'Minh Nguyen' }
	];

	let value = $state('Hello @');
	let mentioned = $state<string[]>([]);

	async function search(
		query: string,
		signal: AbortSignal
	): Promise<readonly { id: string; label: string }[]> {
		await new Promise<void>((resolve, reject) => {
			const timer = setTimeout(resolve, 200);
			signal.addEventListener(
				'abort',
				() => {
					clearTimeout(timer);
					reject(new DOMException('Aborted', 'AbortError'));
				},
				{ once: true }
			);
		});
		const needle = query.toLowerCase();
		return PEOPLE.filter((person) => person.label.toLowerCase().includes(needle));
	}

	function handleMention(person: { id: string; label: string }): void {
		if (!mentioned.includes(person.id)) mentioned = [...mentioned, person.id];
	}
</script>

<Example title="Mention a person">
	<div class="grid w-full max-w-xl gap-3">
		<MentionInput bind:value {search} onmention={handleMention} label="Comment" rows={4} />
		<div class="rounded-field border border-default bg-default/30 p-3 text-xs">
			<div class="font-medium text-foreground">Text</div>
			<pre class="mt-1 whitespace-pre-wrap text-muted">{value}</pre>
			<div class="mt-2 font-medium text-foreground">Mentioned ids</div>
			<div class="mt-1 text-muted">{mentioned.length > 0 ? mentioned.join(', ') : 'none yet'}</div>
		</div>
	</div>
</Example>
