<script lang="ts">
	import * as Avatar from '@eiol/ui/avatar';
	import { Badge } from '@eiol/ui/badge';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { Checkbox } from '@eiol/ui/checkbox';
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';
	import { Progress } from '@eiol/ui/progress';
	import * as RadioGroup from '@eiol/ui/radio-group';
	import * as Select from '@eiol/ui/select';
	import { Switch } from '@eiol/ui/switch';
	import * as Tabs from '@eiol/ui/tabs';
	import { formatThemeLabel } from './themeList.ts';

	import * as Dialog from '@eiol/ui/dialog';
	import * as DropdownMenu from '@eiol/ui/dropdown-menu';
	import * as Popover from '@eiol/ui/popover';
	import * as Tooltip from '@eiol/ui/tooltip';
	import { buttonVariants } from '@eiol/ui/button';

	// One theme's look on the parts most screens use, overlays included. Rendered inside the
	// theme's own frame (theme-frame route), so menus, dialogs and tooltips, which open in a
	// portal on <body>, carry the theme too.
	let { theme }: { theme: string } = $props();
	const id = $props.id();
</script>

<section aria-label={formatThemeLabel(theme)} class="grid gap-4 p-4">
	<h2 class="text-base font-semibold">{formatThemeLabel(theme)}</h2>

	<div class="flex flex-wrap gap-2">
		<Button>Save</Button>
		<Button variant="secondary">Secondary</Button>
		<Button variant="outline">Outline</Button>
		<Button variant="ghost">Ghost</Button>
		<Button variant="destructive">Delete</Button>
		<Button variant="link">Link</Button>
	</div>

	<div class="grid gap-2 sm:grid-cols-2">
		<Input aria-label="Task name" placeholder="Task name" />
		<Select.Root type="single" value="doing">
			<Select.Trigger aria-label="Status" class="w-full">In progress</Select.Trigger>
			<Select.Content>
				<Select.Item value="todo" label="To do" />
				<Select.Item value="doing" label="In progress" />
				<Select.Item value="done" label="Done" />
			</Select.Content>
		</Select.Root>
	</div>

	<div class="flex flex-wrap items-center gap-4 text-sm">
		<Label class="gap-2"><Switch checked aria-label="On" /> On</Label>
		<Label class="gap-2"><Switch aria-label="Off" /> Off</Label>
		<Label class="gap-2"><Checkbox checked aria-label="Checked" /> Checked</Label>
		<RadioGroup.Root value="a" class="flex gap-3" aria-label="Choice">
			<Label class="gap-2"><RadioGroup.Item value="a" id="{id}-a" /> A</Label>
			<Label class="gap-2"><RadioGroup.Item value="b" id="{id}-b" /> B</Label>
		</RadioGroup.Root>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		<Badge>Default</Badge>
		<Badge variant="secondary">Secondary</Badge>
		<Badge variant="outline">Outline</Badge>
		<Badge variant="destructive">Blocked</Badge>
		<span class="rounded-md bg-status-success/15 px-2 py-0.5 text-xs text-status-success">
			Done
		</span>
		<span class="rounded-md bg-status-warning/15 px-2 py-0.5 text-xs text-status-warning">
			At risk
		</span>
		<span class="rounded-md bg-status-info/15 px-2 py-0.5 text-xs text-status-info">Doing</span>
	</div>

	<div class="flex flex-wrap gap-2">
		<DropdownMenu.Root>
			<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
				Menu
			</DropdownMenu.Trigger>
			<DropdownMenu.Content class="w-44">
				<DropdownMenu.Item>Rename</DropdownMenu.Item>
				<DropdownMenu.Item>Duplicate</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item variant="destructive">Delete</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
		<Popover.Root>
			<Popover.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
				Popover
			</Popover.Trigger>
			<Popover.Content class="w-56 text-sm">A popover on this theme's surface.</Popover.Content>
		</Popover.Root>
		<Tooltip.Provider>
			<Tooltip.Root>
				<Tooltip.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
					Tooltip
				</Tooltip.Trigger>
				<Tooltip.Content>Saved 2 minutes ago</Tooltip.Content>
			</Tooltip.Root>
		</Tooltip.Provider>
		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({ size: 'sm' })}>Dialog</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Header>
					<Dialog.Title>Delete task?</Dialog.Title>
					<Dialog.Description>This cannot be undone.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
					<Dialog.Close class={buttonVariants({ variant: 'destructive' })}>Delete</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	</div>

	<Tabs.Root value="list">
		<Tabs.List>
			<Tabs.Trigger value="list">List</Tabs.Trigger>
			<Tabs.Trigger value="board">Board</Tabs.Trigger>
			<Tabs.Trigger value="calendar">Calendar</Tabs.Trigger>
		</Tabs.List>
	</Tabs.Root>

	<Card.Root size="sm">
		<Card.Header>
			<Card.Title>Quarterly plan</Card.Title>
			<Card.Description>12 tasks · due 31/12</Card.Description>
		</Card.Header>
		<Card.Content class="grid gap-3">
			<Progress value={60} aria-label="Progress" />
			<div class="flex items-center gap-2 text-sm text-muted">
				<Avatar.Root size="sm"><Avatar.Fallback>VA</Avatar.Fallback></Avatar.Root>
				Nguyễn Văn An
			</div>
		</Card.Content>
	</Card.Root>
</section>
