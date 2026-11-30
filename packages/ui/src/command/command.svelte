<script lang="ts">
	import { Command as CommandPrimitive } from 'bits-ui';
	import { cn } from '../cn/index.ts';

	export type CommandRootApi = CommandPrimitive.Root;

	let {
		api = $bindable(null),
		ref = $bindable(null),
		value = $bindable(''),
		class: className,
		...restProps
	}: CommandPrimitive.RootProps & {
		api?: CommandRootApi | null;
	} = $props();
</script>

<CommandPrimitive.Root
	bind:this={api}
	bind:value
	bind:ref
	data-slot="command"
	class={cn(
		'flex size-full flex-col overflow-hidden rounded-[inherit] bg-overlay p-1.5 text-overlay-foreground',
		className
	)}
	{...restProps}
/>
