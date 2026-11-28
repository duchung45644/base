// Catalog pages of the foundations group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const FOUNDATIONS: readonly CatalogEntry[] = [
	entry(
		'foundations',
		'colours',
		'Colours',
		'Every token, with its contrast against the background in the current theme.'
	),
	entry(
		'foundations',
		'themes',
		'Themes side by side',
		'Every theme in packages/ui/src/themes on the same parts, to compare them at a glance.'
	),
	entry('foundations', 'typography', 'Typography', 'Text sizes, weights and tones in use.'),
	entry(
		'foundations',
		'theme',
		'Theme',
		'Light, dark, or follow the system (mode-watcher, the .dark class).',
		"import { setMode, mode } from '@eiol/ui/theme';",
		'theme'
	),
	entry(
		'foundations',
		'language',
		'Language',
		'Vietnamese and English; the design system takes its words from setUiText().',
		"import { setUiText } from '@eiol/ui/text';",
		'text'
	)
];
