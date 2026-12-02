<script lang="ts">
	import * as Avatar from '@eiol/ui/avatar';
	import { buildInitials } from '../model/buildInitials.ts';
	import type { Person } from '../model/person.types.ts';

	// A person's picture, or their initials (the app's one rule) when there is none or it fails.
	// Decorative by default: the name is written next to it almost everywhere.
	interface Props {
		person: Person;
		size?: 'sm' | 'default' | 'lg';
		class?: string;
		/** Size of the initials, for a large avatar (the default suits the small ones). */
		fallbackClass?: string;
	}

	let { person, size = 'default', class: className, fallbackClass }: Props = $props();
</script>

<Avatar.Root {size} class={className} aria-hidden="true">
	{#if person.avatarUrl}<Avatar.Image src={person.avatarUrl} alt="" />{/if}
	<Avatar.Fallback class={fallbackClass ?? 'text-[0.625rem]'}>
		{buildInitials(person)}
	</Avatar.Fallback>
</Avatar.Root>
