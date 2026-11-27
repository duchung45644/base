// Catalog pages of the display group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const DISPLAY: readonly CatalogEntry[] = [
	entry(
		'display',
		'badge',
		'Badge',
		'A small label: a status, a count, a tag.',
		"import { Badge } from '@eiol/ui/badge';"
	),
	entry(
		'display',
		'avatar',
		'Avatar',
		'A person: picture, or initials when there is none.',
		"import * as Avatar from '@eiol/ui/avatar';"
	),
	entry(
		'display',
		'card',
		'Card',
		'A framed block with header, content and footer.',
		"import * as Card from '@eiol/ui/card';"
	),
	entry(
		'display',
		'separator',
		'Separator',
		'A thin line between groups, horizontal or vertical.',
		"import { Separator } from '@eiol/ui/separator';"
	),
	entry(
		'display',
		'skeleton',
		'Skeleton',
		'The shape of content that is still loading.',
		"import { Skeleton } from '@eiol/ui/skeleton';"
	),
	entry(
		'display',
		'empty-state',
		'Empty state',
		'Icon, what is missing, what to do, and one primary action.',
		"import { EmptyState } from '@eiol/ui/empty';",
		'empty'
	),
	entry(
		'display',
		'progress',
		'Progress',
		'How far along: a bar with a value, or a pulse when the end is unknown.',
		"import { Progress } from '@eiol/ui/progress';"
	),
	entry(
		'display',
		'avatar-group',
		'Avatar group',
		'Overlapping avatars; the rest as "+N" with their names on hover or focus.',
		"import { AvatarStack } from '@eiol/ui/avatar';",
		'avatar'
	),
	entry(
		'display',
		'scroll-area',
		'Scroll area',
		'A scrolling box with thin scrollbars that look the same on every system.',
		"import { ScrollArea } from '@eiol/ui/scroll-area';"
	),
	entry(
		'display',
		'resizable',
		'Resizable',
		'Panes split by a handle: drag or arrow keys; sizes are bindable.',
		"import * as Resizable from '@eiol/ui/resizable';"
	),
	entry(
		'display',
		'calendar',
		'Calendar',
		'A month grid. In forms, use Date picker, which wraps it.',
		"import { Calendar } from '@eiol/ui/calendar';"
	),
	entry(
		'display',
		'range-calendar',
		'Range calendar',
		'A grid for a start and an end date. In forms, use Date picker.',
		"import { RangeCalendar } from '@eiol/ui/range-calendar';"
	)
];
