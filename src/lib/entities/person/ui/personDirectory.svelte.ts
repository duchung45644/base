import type { ComboboxOption, SearchOptions } from '@eiol/ui/combobox';
import { SvelteMap } from 'svelte/reactivity';
import { m } from '#lib/core/i18n/locale.ts';
import { session } from '#lib/core/session/session.svelte.ts';
import { searchPeople } from '../api/searchPeople.ts';
import type { Person } from '../model/person.types.ts';

/**
 * The people a picker's searches returned, so a chosen id keeps its avatar and name after the
 * list closes; and the one mapping from a person to a list option. Shared by both pickers.
 */
export class PersonDirectory {
	#known = new SvelteMap<string, Person>();

	find(id: string): Person | undefined {
		return this.#known.get(id);
	}

	/** Options naming the given people, for values chosen before any search. */
	buildOptions(people: readonly Person[]): ComboboxOption[] {
		return people.map((person) => this.#toOption(person));
	}

	readonly search: SearchOptions = async (query, signal) => {
		const people = await searchPeople(query, signal);
		for (const person of people) this.#known.set(person.id, person);
		return people.map((person) => this.#toOption(person));
	};

	#toOption(person: Person): ComboboxOption {
		// The caller is marked so they can assign themselves without reading every name.
		const isMe = person.id === session.claims?.userId;
		const description = [isMe ? m.person_picker_me() : '', person.email ?? '']
			.filter(Boolean)
			.join(' · ');
		return { value: person.id, label: person.displayName, description: description || undefined };
	}
}
