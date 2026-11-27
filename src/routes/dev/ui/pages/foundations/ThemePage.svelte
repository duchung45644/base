<script lang="ts">
	import { Badge } from '@eiol/ui/badge';
	import { Button } from '@eiol/ui/button';
	import { mode, userPrefersMode } from '@eiol/ui/theme';
	import Example from '../../catalog/Example.svelte';
	import ThemeToggle from '../../catalog/ThemeToggle.svelte';
</script>

<Example title="Choose">
	<ThemeToggle />
	<span class="text-sm text-muted-foreground" data-testid="theme-state">
		chosen: {userPrefersMode.current} · showing: {mode.current}
	</span>
</Example>

<Example title="Preview">
	<Button>Primary</Button>
	<Button variant="outline">Outline</Button>
	<Badge variant="secondary">Badge</Badge>
	<span class="rounded-md bg-muted px-2 py-1 text-sm">Muted surface</span>
</Example>

<p class="text-sm text-muted-foreground">
	The choice is the <code>.dark</code> class on &lt;html&gt;, kept by mode-watcher. Every page of this
	catalog can be checked in both themes with the toggle in the top bar.
</p>
