<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { buttonVariants } from '@eiol/ui/button';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import Example from '../../catalog/Example.svelte';

	let showDone = $state(true);
	let density = $state('comfortable');
	let last = $state('—');
</script>

<Example title="Actions, checkboxes, radios, sub-menu">
	<DropdownMenu.Root>
		<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline' })}>
			Options
		</DropdownMenu.Trigger>
		<DropdownMenu.Content class="w-56">
			<DropdownMenu.Group>
				<DropdownMenu.Label>Task</DropdownMenu.Label>
				<DropdownMenu.Item onSelect={() => (last = 'rename')}>
					<Pencil /> Rename <DropdownMenu.Shortcut>F2</DropdownMenu.Shortcut>
				</DropdownMenu.Item>
				<DropdownMenu.Item disabled>Archive (disabled)</DropdownMenu.Item>
				<DropdownMenu.Item variant="destructive" onSelect={() => (last = 'delete')}>
					<Trash2 /> Delete
				</DropdownMenu.Item>
			</DropdownMenu.Group>
			<DropdownMenu.Separator />
			<DropdownMenu.CheckboxItem bind:checked={showDone}>Show done</DropdownMenu.CheckboxItem>
			<DropdownMenu.Separator />
			<DropdownMenu.RadioGroup bind:value={density}>
				<DropdownMenu.RadioItem value="comfortable">Comfortable</DropdownMenu.RadioItem>
				<DropdownMenu.RadioItem value="compact">Compact</DropdownMenu.RadioItem>
			</DropdownMenu.RadioGroup>
			<DropdownMenu.Separator />
			<DropdownMenu.Sub>
				<DropdownMenu.SubTrigger>Move to</DropdownMenu.SubTrigger>
				<DropdownMenu.SubContent>
					<DropdownMenu.Item onSelect={() => (last = 'move: Backlog')}>Backlog</DropdownMenu.Item>
					<DropdownMenu.Item onSelect={() => (last = 'move: Sprint 12')}>
						Sprint 12
					</DropdownMenu.Item>
				</DropdownMenu.SubContent>
			</DropdownMenu.Sub>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
	<span class="text-sm text-muted-foreground">
		Last: {last} · show done: {showDone} · density: {density}
	</span>
</Example>
