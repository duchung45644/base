<script lang="ts">
	import { resolve } from '$app/paths';
	import lockup from '#lib/assets/app/eiol-lockup.png';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';

	// The lockup picture is 225 x 93: the wing on the left, the word EIOL beside it. Mini shows
	// only the wing (the picture cut to a 40 px frame); wide shows all of it, with the tagline
	// laid under the word at the place measured on the picture (the old app's numbers).
	const ART_W = 225;
	const ART_H = 93;
	const LOCKUP_W = 202;
	const LOCKUP_H = Math.round((LOCKUP_W * ART_H) / ART_W);
	const MARK_W = 40;
	const MARK_IMG_W = Math.round((MARK_W * ART_W) / 95);
	const TAGLINE_LEFT_PERCENT = (95 / ART_W) * 100;
	const TAGLINE_TOP_PERCENT = (69 / ART_H) * 100;

	const workspace = $derived(session.workspace ?? '');
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<Sidebar.MenuButton
			size="lg"
			tooltipContent="EIOL"
			class="h-auto! bg-transparent! p-0! group-data-[collapsible=icon]:h-10! group-data-[collapsible=icon]:w-10!"
		>
			{#snippet child({ props })}
				<a
					{...props}
					href={resolve('/(app)/[workspace]', { workspace })}
					class="{props.class} justify-center overflow-hidden"
				>
					<span
						class="relative block h-(--lockup-h) w-(--lockup-w) shrink-0 overflow-hidden transition-[width,height] duration-300 ease-in-out group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10"
						style="--lockup-w: {LOCKUP_W}px; --lockup-h: {LOCKUP_H}px;"
					>
						<img
							src={lockup}
							alt="EIOL — Enterprise intelligent & Orchestration Layer"
							class="block w-(--lockup-w) max-w-none object-contain transition-[width] duration-300 ease-in-out group-data-[collapsible=icon]:w-(--mark-w)"
							style="--mark-w: {MARK_IMG_W}px;"
						/>
						<span
							class="absolute text-[8px] leading-[1.2] font-medium tracking-wide whitespace-nowrap opacity-75 transition-opacity duration-300 group-data-[collapsible=icon]:opacity-0"
							style="left: {TAGLINE_LEFT_PERCENT}%; top: calc({TAGLINE_TOP_PERCENT}% + 1px);"
						>
							Enterprise intelligent &amp;<br />Orchestration Layer
						</span>
					</span>
				</a>
			{/snippet}
		</Sidebar.MenuButton>
	</Sidebar.MenuItem>
</Sidebar.Menu>
