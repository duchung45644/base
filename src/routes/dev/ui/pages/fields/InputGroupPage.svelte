<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import {
		InputGroup,
		InputGroupAddon,
		InputGroupInput,
		InputGroupText,
		PasswordInput,
		SearchField
	} from '@eiol/ui/input-group';
	import Example from '../../catalog/Example.svelte';

	let query = $state('');
	let password = $state('');
</script>

<Example title="Icon and text addons">
	<div class="grid w-full max-w-sm gap-3 text-sm">
		<InputGroup>
			<InputGroupAddon>
				<SearchIcon aria-hidden="true" />
			</InputGroupAddon>
			<InputGroupInput aria-label="Search tasks" placeholder="Search tasks" />
			<InputGroupAddon align="inline-end">
				<InputGroupText>⌘K</InputGroupText>
			</InputGroupAddon>
		</InputGroup>
		<InputGroup>
			<InputGroupAddon>
				<InputGroupText>https://</InputGroupText>
			</InputGroupAddon>
			<InputGroupInput aria-label="Site address" value="eiol.ai" />
			<InputGroupAddon align="inline-end">
				<InputGroupText>.ai</InputGroupText>
			</InputGroupAddon>
		</InputGroup>
	</div>
</Example>

<Example title="Search field">
	<div class="grid w-full max-w-sm gap-2 text-sm">
		<SearchField bind:value={query} placeholder="Search tasks" />
		<span class="text-muted">Search: {query || '(empty)'}</span>
	</div>
</Example>

<Example title="Password field">
	<div class="grid w-full max-w-sm gap-2 text-sm">
		<PasswordInput bind:value={password} placeholder="Password" />
		<span class="text-muted">Characters: {password.length}</span>
	</div>
</Example>
