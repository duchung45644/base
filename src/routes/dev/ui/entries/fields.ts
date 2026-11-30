// Catalog pages of the fields group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const FIELDS: readonly CatalogEntry[] = [
	entry(
		'fields',
		'status-menu',
		'Status menu',
		'The current status as a pill; the menu only offers the transitions allowed by the server.',
		"import { StatusMenu, type StatusOption } from '@eiol/ui/status-menu';"
	),
	entry(
		'fields',
		'inline-edit',
		'Inline edit',
		'Click text to edit it; Enter or blur saves, and a failed save keeps the draft.',
		"import { InlineEdit } from '@eiol/ui/inline-edit';"
	),
	entry(
		'fields',
		'tag-input',
		'Tag input',
		'Chips and an input: Enter or comma adds a tag, Backspace in an empty input removes the last.',
		"import { TagInput } from '@eiol/ui/tag-input';"
	),
	entry(
		'fields',
		'time-input',
		'Time input',
		'Native time control with minute steps; fits FormField and its aria-* wiring.',
		"import { TimeInput } from '@eiol/ui/time-input';"
	),
	entry(
		'fields',
		'mention',
		'Mention input',
		'Type @ to search people and insert a mention; keyboard and screen reader friendly.',
		"import { MentionInput } from '@eiol/ui/mention';"
	),
	entry(
		'fields',
		'number-field',
		'Number field',
		'A number with − / + and arrow keys, kept inside min and max: estimates, limits, counts.',
		"import { NumberField } from '@eiol/ui/number-field';"
	),
	entry(
		'fields',
		'input-otp',
		'Input OTP',
		'One digit per slot with bits-ui keyboard handling; groups and a separator split long codes.',
		"import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from '@eiol/ui/input-otp';"
	),
	entry(
		'fields',
		'input-group',
		'Input group',
		'Leading and trailing addons around an input, plus ready search and password fields.',
		"import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, SearchField, PasswordInput } from '@eiol/ui/input-group';"
	),
	entry(
		'fields',
		'slider',
		'Slider',
		'One thumb or a range on the same track, with a visible focus ring on each thumb.',
		"import { Slider } from '@eiol/ui/slider';"
	),
	entry(
		'fields',
		'color-swatch',
		'Colour swatch',
		'Round radios that show a colour from your data; arrow keys move between choices.',
		"import { ColorSwatchPicker } from '@eiol/ui/color-swatch';"
	)
];
