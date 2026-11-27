<script lang="ts">
	import * as Breadcrumb from '@eiol/ui/breadcrumb';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';

	const LEVELS = [
		'Workspace',
		'Marketing',
		'Campaign 2027',
		'Launch week',
		'Landing page',
		'Hero copy',
		'Final review'
	];
	const levelsOf = (count: number) =>
		LEVELS.slice(0, count).map((label, index) => ({ label, href: `#level-${index + 1}` }));

	let depth = $state<string>('7');
	let maxItems = $state<string>('4');
</script>

<Controls>
	{#snippet preview()}
		<Breadcrumb.BreadcrumbTrail items={levelsOf(Number(depth))} maxItems={Number(maxItems)} />
	{/snippet}
	<KnobSelect label="levels" options={['1', '2', '3', '4', '5', '6', '7']} bind:value={depth} />
	<KnobSelect label="maxItems" options={['3', '4', '5', '7']} bind:value={maxItems} />
</Controls>

<Example title="Short trail: every level shows">
	<Breadcrumb.BreadcrumbTrail items={levelsOf(3)} />
</Example>

<Example title="Long trail: the middle folds into …">
	<div data-testid="long-trail">
		<Breadcrumb.BreadcrumbTrail items={levelsOf(7)} />
	</div>
</Example>

<Example title="From the parts (custom content)">
	<Breadcrumb.Root>
		<Breadcrumb.List>
			<Breadcrumb.Item><Breadcrumb.Link href="#home">Home</Breadcrumb.Link></Breadcrumb.Item>
			<Breadcrumb.Separator>/</Breadcrumb.Separator>
			<Breadcrumb.Item><Breadcrumb.Page>Settings</Breadcrumb.Page></Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
</Example>
