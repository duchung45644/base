<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { AvatarStack, type AvatarStackPerson } from '@eiol/ui/avatar';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';

	const PEOPLE: AvatarStackPerson[] = [
		{ id: 'an', name: 'Nguyễn An', initials: 'NA', src: favicon },
		{ id: 'binh', name: 'Trần Bình', initials: 'TB' },
		{ id: 'chi', name: 'Lê Chi', initials: 'LC' },
		{ id: 'dung', name: 'Phạm Dũng', initials: 'PD' },
		{ id: 'em', name: 'Hoàng Em', initials: 'HE' },
		{ id: 'giang', name: 'Vũ Giang', initials: 'VG' },
		{ id: 'hoa', name: 'Đỗ Hoa', initials: 'ĐH' }
	];

	let count = $state<string>('7');
	let max = $state<string>('4');
	let size = $state<string>('default');
</script>

<Controls>
	{#snippet preview()}
		<AvatarStack
			people={PEOPLE.slice(0, Number(count))}
			max={Number(max)}
			size={size as 'sm' | 'default' | 'lg'}
		/>
	{/snippet}
	<KnobSelect label="people" options={['1', '3', '4', '5', '7']} bind:value={count} />
	<KnobSelect label="max" options={['2', '3', '4', '6']} bind:value={max} />
	<KnobSelect label="size" options={['sm', 'default', 'lg']} bind:value={size} />
</Controls>

<Example title="Overflow: +N, names on hover or focus">
	<div data-testid="stack-overflow"><AvatarStack people={PEOPLE} max={4} /></div>
</Example>

<Example title="Everyone fits: no +N">
	<AvatarStack people={PEOPLE.slice(0, 4)} max={4} />
</Example>

<Example title="Sizes">
	<AvatarStack people={PEOPLE} max={3} size="sm" />
	<AvatarStack people={PEOPLE} max={3} />
	<AvatarStack people={PEOPLE} max={3} size="lg" />
</Example>
