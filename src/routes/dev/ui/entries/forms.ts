// Catalog pages of the forms group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const FORMS: readonly CatalogEntry[] = [
	entry(
		'forms',
		'button',
		'Button',
		'Every action. Variants by weight, sizes by density.',
		"import { Button } from '@eiol/ui/button';"
	),
	entry(
		'forms',
		'input',
		'Input',
		'A single-line text field.',
		"import { Input } from '@eiol/ui/input';"
	),
	entry(
		'forms',
		'label',
		'Label',
		'Names a control; clicking it focuses the control.',
		"import { Label } from '@eiol/ui/label';"
	),
	entry(
		'forms',
		'select',
		'Select',
		'Pick one value from a short list.',
		"import * as Select from '@eiol/ui/select';"
	),
	entry(
		'forms',
		'checkbox',
		'Checkbox',
		'On, off or mixed; for a choice that is saved with a form.',
		"import { Checkbox } from '@eiol/ui/checkbox';"
	),
	entry(
		'forms',
		'switch',
		'Switch',
		'On or off, taking effect at once.',
		"import { Switch } from '@eiol/ui/switch';"
	),
	entry(
		'forms',
		'textarea',
		'Textarea',
		'Multi-line text. Fixed height that scrolls, or autoGrow with an optional maxRows.',
		"import { Textarea } from '@eiol/ui/textarea';"
	),
	entry(
		'forms',
		'radio-group',
		'Radio group',
		'Pick one of a few options, all visible. Arrow keys move the choice.',
		"import * as RadioGroup from '@eiol/ui/radio-group';"
	),
	entry(
		'forms',
		'date-picker',
		'Date picker',
		'One date or a range: type it (dd/mm/yyyy in Vietnamese) or pick it; min, max, clear.',
		"import { DatePicker, DateRangePicker } from '@eiol/ui/date-picker';"
	),
	entry(
		'forms',
		'combobox',
		'Combobox',
		'Search and pick one or several values from a long list, local or from a server search.',
		"import { Combobox, MultiCombobox } from '@eiol/ui/combobox';"
	),
	entry(
		'forms',
		'file-upload',
		'File upload',
		'Pick or drop files, with type, size and count limits. Collects File objects; never uploads.',
		"import { FileUpload } from '@eiol/ui/file-upload';"
	),
	entry(
		'forms',
		'form-field',
		'Form field',
		'Label, control, description and error, wired for screen readers. The base of every form.',
		"import { FormField } from '@eiol/ui/form-field';"
	)
];
