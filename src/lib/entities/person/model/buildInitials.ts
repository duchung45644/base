import type { Person } from './person.types.ts';

const splitWords = (text: string | undefined): string[] =>
	(text ?? '').normalize('NFC').trim().split(/\s+/).filter(Boolean);

const firstLetter = (word: string): string => (Array.from(word)[0] ?? '').toUpperCase();

/**
 * The one initials rule of the app (owner, 28/11/2026), the same whatever order the name is
 * written in:
 * - a given name of two words or more → its last two words ("Văn An" → "VA");
 * - a one-word given name → given + family ("John" "Smith" → "JS", "Hoa" "Lê" → "HL");
 * - no parts → the last two words of the display name; one word → one letter.
 */
export function buildInitials(
	person: Pick<Person, 'displayName' | 'givenName' | 'familyName'>
): string {
	const given = splitWords(person.givenName);
	const family = splitWords(person.familyName);
	if (given.length >= 2) return given.slice(-2).map(firstLetter).join('');
	if (given.length === 1 && family.length > 0)
		return firstLetter(given[0]) + firstLetter(family[0]);
	const words = given.length === 1 ? given : splitWords(person.displayName);
	return words.slice(-2).map(firstLetter).join('');
}
