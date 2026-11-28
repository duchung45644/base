<script lang="ts">
	import { formatContrastLevel, getContrastRatio } from '@eiol/ui/theme';
	import { readTokenOverBackground } from '../../catalog/readTokenColor.ts';

	// Every colour token of tokens.css. A new token is added here too, so its contrast is seen.
	const TOKEN_GROUPS = [
		{ title: 'Surfaces', tokens: ['background', 'surface', 'overlay', 'default'] },
		{
			title: 'Text',
			tokens: [
				'foreground',
				'surface-foreground',
				'overlay-foreground',
				'muted',
				'default-foreground'
			]
		},
		{ title: 'Brand', tokens: ['accent', 'accent-foreground'] },
		{ title: 'Status', tokens: ['danger', 'status-success', 'status-warning', 'status-info'] },
		{ title: 'Lines', tokens: ['border', 'field-border', 'focus'] },
		{ title: 'Charts', tokens: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] }
	];

	let ratios = $state<Record<string, number>>({});

	function measure(): void {
		const background = readTokenOverBackground('background', 'background');
		ratios = Object.fromEntries(
			TOKEN_GROUPS.flatMap(({ tokens }) => tokens).map((token) => [
				token,
				getContrastRatio(readTokenOverBackground(token, 'background'), background)
			])
		);
	}

	// Re-measure when the theme class on <html> changes — the moment the new values apply.
	$effect(() => {
		measure();
		const observer = new MutationObserver(measure);
		observer.observe(document.documentElement, { attributeFilter: ['class', 'style'] });
		return () => observer.disconnect();
	});
</script>

<p class="text-sm text-muted">
	Contrast is measured against <code>--background</code> in the current theme (switch it in the top bar).
	Text needs 4.5:1 (AA); lines and large text 3:1.
</p>

{#each TOKEN_GROUPS as group (group.title)}
	<section class="grid gap-3">
		<h2 class="text-sm font-semibold text-muted">{group.title}</h2>
		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{#each group.tokens as token (token)}
				{@const ratio = ratios[token]}
				<li class="grid gap-2 rounded-lg border border-border p-2" data-token={token}>
					<div
						class="h-12 rounded-md border border-border"
						style="background: var(--{token})"
					></div>
					<code class="text-xs">--{token}</code>
					<span class="text-xs text-muted" data-testid="contrast">
						{ratio ? `${ratio.toFixed(2)}:1 · ${formatContrastLevel(ratio)}` : '…'}
					</span>
				</li>
			{/each}
		</ul>
	</section>
{/each}
