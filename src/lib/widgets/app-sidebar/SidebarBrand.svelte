<script lang="ts">
	import { resolve } from '$app/paths';
	import lockup from '#lib/assets/app/eiol-lockup.png';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';

	// The lockup picture is 225 x 93: the wing on the left, the word EIOL beside it, the tagline
	// laid under the word at the place measured on the picture (the old app's numbers). One layer
	// does both states: it is scaled down with a transform (the compositor animates it, no layout
	// per frame) while the frame around it shrinks to 40 px and cuts everything but the wing. The
	// frame must never be narrower than the picture while the picture is still large: opening, the
	// frame leads (200 ms, ease-out) and the picture follows; closing, the picture shrinks first
	// (200 ms) and the frame follows (300 ms, ease-in).
	const ART_W = 225;
	const ART_H = 93;
	const LOCKUP_W = 202;
	const LOCKUP_H = Math.round((LOCKUP_W * ART_H) / ART_W);
	const MARK_W = 40;
	// The wing is the left 95 px of the picture; scaled so those 95 px become the 40 px frame.
	const MARK_SCALE = MARK_W / ((LOCKUP_W * 95) / ART_W);
	const TAGLINE_LEFT_PERCENT = (95 / ART_W) * 100;
	const TAGLINE_TOP_PERCENT = (69 / ART_H) * 100;

	const workspace = $derived(session.workspace ?? '');
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<Sidebar.MenuButton size="lg" tooltipContent="EIOL" class="bg-transparent! p-0!">
			{#snippet child({ props })}
				<a
					{...props}
					href={resolve('/(app)/[workspace]', { workspace })}
					class="{props.class} relative block h-(--lockup-h)! w-(--lockup-w)! overflow-hidden transition-[height,width,margin] duration-200 ease-out group-data-[collapsible=icon]:ms-[3.5px] group-data-[collapsible=icon]:h-10! group-data-[collapsible=icon]:w-10! group-data-[collapsible=icon]:duration-300 group-data-[collapsible=icon]:ease-in"
					style="--lockup-h: {LOCKUP_H}px; --lockup-w: {LOCKUP_W}px; --mark-scale: {MARK_SCALE};"
				>
					<span
						class="absolute top-0 left-0 block origin-top-left scale-100 transition-transform duration-300 ease-in-out group-data-[collapsible=icon]:scale-(--mark-scale) group-data-[collapsible=icon]:duration-200 group-data-[collapsible=icon]:ease-out"
						style="width: {LOCKUP_W}px; height: {LOCKUP_H}px;"
					>
						<img
							src={lockup}
							alt="EIOL — Enterprise intelligent & Orchestration Layer"
							class="block max-w-none object-contain"
							style="width: {LOCKUP_W}px;"
						/>
						<span
							class="absolute text-[8px] leading-[1.2] font-medium tracking-wide whitespace-nowrap opacity-75 transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0"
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
