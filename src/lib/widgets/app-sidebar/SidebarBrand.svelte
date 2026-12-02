<script lang="ts">
	import { resolve } from '$app/paths';
	import lockup from '#lib/assets/app/eiol-lockup.png';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';

	// The lockup picture is 225 x 93: the wing on the left, the word EIOL beside it, the tagline
	// laid under the word at the place measured on the picture (the old app's numbers).
	//
	// Opening and closing animate with a transform (scale and shift) and a clip-path (cut to the
	// wing) on a layer whose own size never changes, so no frame needs a new layout for the logo.
	// Only the height of the slot moves, to lift or lower the menu below on the same 300 ms
	// ease-in-out as the rows.
	const ART_W = 225;
	const ART_H = 93;
	const LOCKUP_W = 202;
	const LOCKUP_H = Math.round((LOCKUP_W * ART_H) / ART_W);
	const MARK_W = 40;
	// The wing is the left 95 px of the picture.
	const WING_W = (LOCKUP_W * 95) / ART_W;
	const MARK_SCALE = MARK_W / WING_W;
	const WING_CUT_RIGHT = LOCKUP_W - WING_W;
	const TAGLINE_LEFT_PERCENT = (95 / ART_W) * 100;
	const TAGLINE_TOP_PERCENT = (69 / ART_H) * 100;

	const workspace = $derived(session.navWorkspace ?? '');
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<Sidebar.MenuButton size="lg" tooltipContent="EIOL" class="bg-transparent! p-0!">
			{#snippet child({ props })}
				<a
					{...props}
					href={resolve('/(app)/[workspace]', { workspace })}
					class="{props.class} relative block h-(--lockup-h)! w-(--lockup-w)! overflow-visible transition-[height] duration-300 ease-in-out group-data-[collapsible=icon]:h-10!"
					style="--lockup-h: {LOCKUP_H}px; --lockup-w: {LOCKUP_W}px; --mark-scale: {MARK_SCALE}; --wing-cut: {WING_CUT_RIGHT}px;"
				>
					<span
						class="absolute top-0 left-0 block origin-top-left translate-x-0 scale-100 transition-[transform,translate,scale,clip-path] duration-300 ease-in-out will-change-transform [clip-path:inset(0_0_0_0)] group-data-[collapsible=icon]:translate-x-[3.5px] group-data-[collapsible=icon]:scale-(--mark-scale) group-data-[collapsible=icon]:[clip-path:inset(0_var(--wing-cut)_0_0)]"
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
