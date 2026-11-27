<script lang="ts">
	import Monitor from '@lucide/svelte/icons/monitor';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { Button } from '@eiol/ui/button';
	import { setMode, userPrefersMode } from '@eiol/ui/theme';

	const MODES = [
		{ value: 'light', label: 'Light', Icon: Sun },
		{ value: 'dark', label: 'Dark', Icon: Moon },
		{ value: 'system', label: 'System', Icon: Monitor }
	] as const;
</script>

<div class="flex items-center gap-1" role="group" aria-label="Theme">
	{#each MODES as { value, label, Icon } (value)}
		<Button
			size="icon-sm"
			variant={userPrefersMode.current === value ? 'secondary' : 'ghost'}
			aria-label={label}
			aria-pressed={userPrefersMode.current === value}
			title={label}
			onclick={() => setMode(value)}
		>
			<Icon />
		</Button>
	{/each}
</div>
