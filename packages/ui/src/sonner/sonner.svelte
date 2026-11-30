<script lang="ts">
	import { mode } from 'mode-watcher';
	import { Toaster as Sonner, type ToasterProps as SonnerProps } from 'svelte-sonner';
	import Loader2Icon from '@lucide/svelte/icons/loader-2';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import OctagonXIcon from '@lucide/svelte/icons/octagon-x';
	import InfoIcon from '@lucide/svelte/icons/info';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';

	let { ...restProps }: SonnerProps = $props();

	// The raw tokens (--overlay, --status-success…), not Tailwind's --color-*: `@theme inline` never
	// emits those as CSS variables, so var(--color-overlay) resolved to nothing and every toast
	// was transparent.
	// Each kind of toast takes its colour from the status tokens (the same ones as group pills
	// and badges): the token as text and border on a light tint of it over the popover colour.
	// The neutral toast is the surface colour with no border, as HeroUI's toast; its corner is
	// --toast-radius, so a theme sets it.
	const tint = (token: string, percent: number) =>
		`color-mix(in oklab, var(--${token}) ${percent}%, var(--overlay))`;
	const tone = (kind: string, token: string) =>
		`--${kind}-bg: ${tint(token, 10)}; --${kind}-border: ${tint(token, 35)}; --${kind}-text: var(--${token});`;
	const TONE_STYLE = [
		'--normal-bg: var(--surface); --normal-text: var(--surface-foreground); --normal-border: transparent; --border-radius: var(--toast-radius);',
		tone('success', 'status-success'),
		tone('info', 'status-info'),
		tone('warning', 'status-warning'),
		tone('error', 'danger')
	].join(' ');
</script>

<Sonner
	theme={mode.current}
	class="toaster group"
	richColors
	style={TONE_STYLE}
	toastOptions={{
		classes: {
			toast: 'cn-toast shadow-overlay'
		}
	}}
	{...restProps}
>
	{#snippet loadingIcon()}
		<Loader2Icon class="size-4 animate-spin" />
	{/snippet}
	{#snippet successIcon()}
		<CircleCheckIcon class="size-4" />
	{/snippet}
	{#snippet errorIcon()}
		<OctagonXIcon class="size-4" />
	{/snippet}
	{#snippet infoIcon()}
		<InfoIcon class="size-4" />
	{/snippet}
	{#snippet warningIcon()}
		<TriangleAlertIcon class="size-4" />
	{/snippet}
</Sonner>
