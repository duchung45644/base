<script lang="ts" module>
	export interface AvatarStackPerson {
		id: string;
		name: string;
		/** Shown when there is no picture or it fails to load. */
		initials: string;
		src?: string;
	}
</script>

<script lang="ts">
	// People as overlapping avatars with a "+N" for the rest, whose names show on hover or focus
	// (GitHub's assignees, Jira's watchers). Built on Avatar.Group / GroupCount; the library does
	// not compute initials: the caller passes them, from the one helper the app has for that.
	import * as Tooltip from '../tooltip/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import Fallback from './avatar-fallback.svelte';
	import GroupCount from './avatar-group-count.svelte';
	import Group from './avatar-group.svelte';
	import Image from './avatar-image.svelte';
	import Root from './avatar.svelte';

	interface Props {
		people: readonly AvatarStackPerson[];
		/** Avatars on screen, the "+N" included. */
		max?: number;
		size?: 'sm' | 'default' | 'lg';
		class?: string;
	}

	let { people, max = 4, size = 'default', class: className }: Props = $props();

	// With room for everyone, no "+N"; otherwise the "+N" takes the last slot (so "+1" never
	// hides a single face that would have fitted).
	const visibleCount = $derived(people.length <= max ? people.length : Math.max(1, max - 1));
	const shown = $derived(people.slice(0, visibleCount));
	const hidden = $derived(people.slice(visibleCount));
</script>

<Group class={className}>
	{#each shown as person (person.id)}
		<Root {size} role="img" aria-label={person.name} title={person.name}>
			{#if person.src}<Image src={person.src} alt="" />{/if}
			<Fallback aria-hidden="true">{person.initials}</Fallback>
		</Root>
	{/each}
	{#if hidden.length > 0}
		<Tooltip.Provider>
			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<GroupCount
							{...props}
							tabindex={0}
							role="img"
							aria-label={uiText.current.morePeople(hidden.length)}
							class="outline-none focus-visible:ring-2 focus-visible:ring-focus"
						>
							+{hidden.length}
						</GroupCount>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content>
					<ul class="grid gap-0.5">
						{#each hidden as person (person.id)}<li>{person.name}</li>{/each}
					</ul>
				</Tooltip.Content>
			</Tooltip.Root>
		</Tooltip.Provider>
	{/if}
</Group>
