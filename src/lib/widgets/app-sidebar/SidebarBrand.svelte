<script lang="ts">
	import { resolve } from '$app/paths';
	import lockup from '#lib/assets/app/eiol-lockup.png';
	import { session } from '#lib/core/session/session.svelte.ts';
	import * as Sidebar from '@eiol/ui/sidebar';

	// The lockup picture is 225 x 93: the wing on the left, the word EIOL beside it. The wide
	// sidebar shows all of it with the tagline laid under the word at the place measured on the
	// picture (the old app's numbers). Mini shows only the wing: the picture cut to a 40 px frame.
	// Scaling one picture between the two looked jerky, so they are two layers that cross-fade:
	// the full lockup fades out at once (before the column is narrower than it), then the wing fades
	// in; on the way back the lockup waits until the column is wide enough. Only the height moves.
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
			class="bg-transparent! p-0! group-data-[collapsible=icon]:w-full!"
		>
			{#snippet child({ props })}
				<a
					{...props}
					href={resolve('/(app)/[workspace]', { workspace })}
					class="{props.class} relative block h-(--lockup-h)! overflow-hidden transition-[height] duration-300 ease-in-out group-data-[collapsible=icon]:h-10!"
					style="--lockup-h: {LOCKUP_H}px;"
				>
					<span
						class="absolute top-0 left-0 block opacity-100 transition-opacity delay-[120ms] duration-150 group-data-[collapsible=icon]:opacity-0 group-data-[collapsible=icon]:delay-0 group-data-[collapsible=icon]:duration-100"
						style="width: {LOCKUP_W}px; height: {LOCKUP_H}px;"
					>
						<img
							src={lockup}
							alt="EIOL — Enterprise intelligent & Orchestration Layer"
							class="block max-w-none object-contain"
							style="width: {LOCKUP_W}px;"
						/>
						<span
							class="absolute text-[8px] leading-[1.2] font-medium tracking-wide whitespace-nowrap opacity-75"
							style="left: {TAGLINE_LEFT_PERCENT}%; top: calc({TAGLINE_TOP_PERCENT}% + 1px);"
						>
							Enterprise intelligent &amp;<br />Orchestration Layer
						</span>
					</span>
					<span
						aria-hidden="true"
						class="absolute top-0 left-[3.5px] block h-10 w-10 overflow-hidden opacity-0 transition-opacity delay-0 duration-100 group-data-[collapsible=icon]:opacity-100 group-data-[collapsible=icon]:delay-150 group-data-[collapsible=icon]:duration-150"
					>
						<img
							src={lockup}
							alt=""
							class="block max-w-none object-contain"
							style="width: {MARK_IMG_W}px;"
						/>
					</span>
				</a>
			{/snippet}
		</Sidebar.MenuButton>
	</Sidebar.MenuItem>
</Sidebar.Menu>
