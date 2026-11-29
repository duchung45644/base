// Every page of the catalog (@eiol/ui, then the app's shared entities), by group in sidebar order (one file per group).
import type { CatalogEntry } from './catalogModel.ts';
import { OVERLAYS } from './entries/overlays.ts';
import { NAVIGATION } from './entries/navigation.ts';
import { FORMS } from './entries/forms.ts';
import { FIELDS } from './entries/fields.ts';
import { DISPLAY } from './entries/display.ts';
import { FEEDBACK } from './entries/feedback.ts';
import { DATA } from './entries/data.ts';
import { ENTITIES } from './entries/entities.ts';
import { FOUNDATIONS } from './entries/foundations.ts';

export const CATALOG: readonly CatalogEntry[] = [
	...OVERLAYS,
	...NAVIGATION,
	...FORMS,
	...FIELDS,
	...DISPLAY,
	...FEEDBACK,
	...DATA,
	...ENTITIES,
	...FOUNDATIONS
];
