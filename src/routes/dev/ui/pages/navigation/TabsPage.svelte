<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import * as Tabs from '@eiol/ui/tabs';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';

	const VIEWS = ['overview', 'activity', 'files'] as const;
	const VIEW_LABELS: Record<string, string> = {
		overview: 'Overview',
		activity: 'Activity',
		files: 'Files'
	};

	let variant = $state<string>('default');
	let activationMode = $state<string>('automatic');
	let orientation = $state<string>('horizontal');
	let playgroundValue = $state('overview');

	// The tab lives in the URL (?tab=activity), so a reload, a shared link and Back all land on
	// it. replaceState: switching tabs is not a new history entry (GitHub, Linear).
	const urlTab = $derived.by(() => {
		const tab = page.url.searchParams.get('tab') ?? '';
		return (VIEWS as readonly string[]).includes(tab) ? tab : 'overview';
	});

	function setUrlTab(tab: string): void {
		const target = resolve(`/dev/ui/[group]/[name]?tab=${encodeURIComponent(tab)}`, {
			group: 'navigation',
			name: 'tabs'
		});
		void goto(target, { replace: true, reset: false });
	}
</script>

{#snippet views()}
	{#each VIEWS as view (view)}
		<Tabs.Content value={view} class="p-2 text-sm text-muted-foreground">
			The {VIEW_LABELS[view].toLowerCase()} of task T-101.
		</Tabs.Content>
	{/each}
{/snippet}

<Controls>
	{#snippet preview()}
		<Tabs.Root
			bind:value={playgroundValue}
			activationMode={activationMode as 'automatic' | 'manual'}
			orientation={orientation as 'horizontal' | 'vertical'}
			class="w-full max-w-md"
		>
			<Tabs.List variant={variant as 'default' | 'line'} aria-label="Task views (playground)">
				{#each VIEWS as view (view)}
					<Tabs.Trigger value={view}>{VIEW_LABELS[view]}</Tabs.Trigger>
				{/each}
				<Tabs.Trigger value="archived" disabled>Archived</Tabs.Trigger>
			</Tabs.List>
			{@render views()}
		</Tabs.Root>
	{/snippet}
	<KnobSelect label="list variant" options={['default', 'line']} bind:value={variant} />
	<KnobSelect
		label="activationMode"
		options={['automatic', 'manual']}
		bind:value={activationMode}
	/>
	<KnobSelect label="orientation" options={['horizontal', 'vertical']} bind:value={orientation} />
</Controls>

<Example title="Value kept in the URL (?tab=…)">
	<Tabs.Root bind:value={() => urlTab, setUrlTab} class="w-full max-w-md">
		<Tabs.List variant="line" aria-label="Task views">
			{#each VIEWS as view (view)}
				<Tabs.Trigger value={view}>{VIEW_LABELS[view]}</Tabs.Trigger>
			{/each}
		</Tabs.List>
		{@render views()}
	</Tabs.Root>
	<span class="text-sm text-muted-foreground" data-testid="url-tab">{urlTab}</span>
</Example>

<section class="grid gap-2 text-sm">
	<h2 class="text-sm font-semibold text-muted-foreground">Keyboard (WAI-ARIA tabs)</h2>
	<ul class="grid list-disc gap-1 pl-5 text-muted-foreground">
		<li>Tab enters the list on the selected tab, Tab again leaves it for the panel.</li>
		<li>Arrow keys move between tabs (Left/Right, or Up/Down when vertical); Home and End jump.</li>
		<li>
			automatic (default): moving selects. manual: moving only focuses, Enter or Space selects — for
			panels that are slow to show.
		</li>
	</ul>
</section>
