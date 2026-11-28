<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import * as Avatar from '@eiol/ui/avatar';
	import Example from '../../catalog/Example.svelte';

	const SIZES = ['sm', 'default', 'lg'] as const;
	const PEOPLE = ['AN', 'BT', 'CL', 'DM'];
</script>

<Example title="Sizes, with picture and with initials">
	{#each SIZES as size (size)}
		<Avatar.Root {size}>
			<Avatar.Image src={favicon} alt="EIOL" />
			<Avatar.Fallback>EI</Avatar.Fallback>
		</Avatar.Root>
		<Avatar.Root {size}><Avatar.Fallback>AN</Avatar.Fallback></Avatar.Root>
	{/each}
</Example>

<Example title="Group with overflow count">
	<Avatar.Group>
		{#each PEOPLE as initials (initials)}
			<Avatar.Root><Avatar.Fallback>{initials}</Avatar.Fallback></Avatar.Root>
		{/each}
		<Avatar.GroupCount>+5</Avatar.GroupCount>
	</Avatar.Group>
</Example>

<Example title="With a status badge">
	<Avatar.Root>
		<Avatar.Fallback>AN</Avatar.Fallback>
		<Avatar.Badge class="bg-status-success" />
	</Avatar.Root>
</Example>
