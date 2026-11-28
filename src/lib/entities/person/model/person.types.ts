/**
 * A person as the API sends them. The name comes in parts (given, family) as in Google People
 * and Microsoft Graph, because a single string cannot tell "Nguyễn Văn An" (family first) from
 * "John Smith" (given first); `displayName` is the server's own ordering for display.
 */
export interface Person {
	id: string;
	displayName: string;
	/** Given name including any middle name: "Văn An", "John". */
	givenName?: string;
	familyName?: string;
	email?: string;
	avatarUrl?: string;
}
