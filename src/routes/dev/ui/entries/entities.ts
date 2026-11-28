// Catalog pages of the app's shared entities (src/lib/entities): parts built on @eiol/ui that
// talk to the API, shown against the fake backend. Written as plain objects: entry() would
// name an @eiol/ui folder after the id, and these have none.
import type { CatalogEntry } from '../catalogModel.ts';

export const ENTITIES: readonly CatalogEntry[] = [
	{
		id: 'person-picker',
		group: 'entities',
		title: 'Person picker',
		description:
			'Choose one or several workspace members: search by name or email, avatars, you first.',
		importLine: "import { PersonPicker, PersonMultiPicker } from '#lib/entities/person/index.ts';"
	}
];
