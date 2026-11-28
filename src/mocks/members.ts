import { foldText } from '@eiol/ui/text';
import type { Member } from '../lib/api/generated/spike/model/index.ts';

// Fake workspace members: Vietnamese and Western names, one without name parts, one without
// diacritics, so the picker's search and the initials rule meet every case.
export const MEMBERS_BY_WORKSPACE: Record<string, Member[]> = {
	acme: [
		{
			id: 'user-1',
			displayName: 'Trần Minh Đức',
			givenName: 'Minh Đức',
			familyName: 'Trần',
			email: 'duc@acme.test'
		},
		{
			id: 'user-2',
			displayName: 'Nguyễn Văn An',
			givenName: 'Văn An',
			familyName: 'Nguyễn',
			email: 'an@acme.test'
		},
		{
			id: 'user-3',
			displayName: 'Lê Hoa',
			givenName: 'Hoa',
			familyName: 'Lê',
			email: 'hoa@acme.test'
		},
		{
			id: 'user-4',
			displayName: 'John Smith',
			givenName: 'John',
			familyName: 'Smith',
			email: 'john@acme.test'
		},
		{
			id: 'user-5',
			displayName: 'Pham Thi Mai',
			givenName: 'Thi Mai',
			familyName: 'Pham',
			email: 'mai@acme.test'
		},
		{ id: 'user-6', displayName: 'build-bot', email: 'bot@acme.test' }
	],
	globex: [
		{
			id: 'user-1',
			displayName: 'Trần Minh Đức',
			givenName: 'Minh Đức',
			familyName: 'Trần',
			email: 'duc@globex.test'
		},
		{
			id: 'user-7',
			displayName: 'Mary Jane Watson',
			givenName: 'Mary Jane',
			familyName: 'Watson',
			email: 'mj@globex.test'
		}
	]
};

/** A search for this text fails with 500, to exercise the picker's error state. */
export const FAILING_MEMBER_QUERY = 'zzfail';

/** What the real endpoint promises: case and accents ignored, the caller first, `limit` rows. */
export function listMatchingMembers(
	workspace: string,
	callerId: string,
	query: string,
	limit: number
): Member[] {
	const needle = foldText(query.trim());
	const matches = (MEMBERS_BY_WORKSPACE[workspace] ?? []).filter((member) =>
		[member.displayName, member.email ?? ''].some((text) => foldText(text).includes(needle))
	);
	matches.sort((a, b) => Number(b.id === callerId) - Number(a.id === callerId));
	return matches.slice(0, limit);
}
