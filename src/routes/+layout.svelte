<script lang="ts">
	import '../app.css';
	import { ModeWatcher } from '@eiol/ui/theme';
	import favicon from '#lib/assets/favicon.svg';
	import { LazyConfirmHost } from '@eiol/ui/confirm';
	import { LazyToaster } from '@eiol/ui/sonner';
	import { setUiText } from '@eiol/ui/text';
	import { onMount } from 'svelte';
	import { startScrollbarFade } from '#lib/core/scrollbar/scrollbarFade.ts';
	import { buildUiText } from './buildUiText.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The design system's own words, in the user's language (buildUiText.ts).
	// In an effect, so a language change gives the library its words again, with no reload.
	$effect.pre(() => setUiText(buildUiText()));

	onMount(() => startScrollbarFade());
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<ModeWatcher />
<!-- Both fetched on first use or when idle: they are not needed to paint the first screen. -->
<LazyToaster />
<LazyConfirmHost />
{@render children()}
