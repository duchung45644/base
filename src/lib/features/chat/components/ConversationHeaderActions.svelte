<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import InfoIcon from '@lucide/svelte/icons/info';
	import LanguagesIcon from '@lucide/svelte/icons/languages';
	import PhoneIcon from '@lucide/svelte/icons/phone';
	import SearchIcon from '@lucide/svelte/icons/search';
	import SparklesIcon from '@lucide/svelte/icons/sparkles';
	import VideoIcon from '@lucide/svelte/icons/video';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';

	// The tools beside the title, in the old header's order. Only the shell is built: each one is
	// off with "Coming soon" until its feature lands (search, calls, info panel), like the
	// disabled tabs in the list header.
	const ACTIONS = [
		{ key: 'search', label: () => m.chat_header_search(), icon: SearchIcon },
		{ key: 'ai', label: () => m.chat_header_ai(), icon: SparklesIcon },
		{ key: 'translate', label: () => m.chat_header_translate(), icon: LanguagesIcon },
		{ key: 'call', label: () => m.chat_header_call(), icon: PhoneIcon },
		{ key: 'video', label: () => m.chat_header_video(), icon: VideoIcon },
		{ key: 'tasks', label: () => m.chat_header_tasks(), icon: CircleCheckIcon },
		{ key: 'info', label: () => m.chat_header_info(), icon: InfoIcon }
	] as const;
</script>

<div class="ms-auto flex shrink-0 items-center gap-1.5 max-md:hidden">
	{#each ACTIONS as action (action.key)}
		<Button
			variant="ghost"
			size="icon-sm"
			class="size-9 rounded-[10px] text-muted hover:bg-default hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground [&_svg]:size-[18px]"
			disabled
			aria-label={action.label()}
			title="{action.label()} · {m.shell_nav_soon()}"
		>
			<action.icon aria-hidden="true" />
		</Button>
	{/each}
</div>
