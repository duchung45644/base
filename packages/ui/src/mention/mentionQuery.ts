// The "@query" a mention picker reads from a text input. Pure: the component owns the caret and
// the suggestion list, these functions only read and splice the string.

export interface MentionQuery {
	start: number;
	query: string;
}

/**
 * The "@query" being typed at the caret, or null: "@" must start the text or follow a space
 * or newline; the query runs to the caret and holds no space.
 */
export function findMentionQuery(text: string, caret: number): MentionQuery | null {
	const before = text.slice(0, caret);
	const at = before.lastIndexOf('@');
	if (at < 0) return null;
	const charBefore = before[at - 1];
	if (
		charBefore !== undefined &&
		charBefore !== ' ' &&
		charBefore !== '\n' &&
		charBefore !== '\t'
	) {
		return null;
	}
	const query = before.slice(at + 1);
	if (/\s/.test(query)) return null;
	return { start: at, query };
}

/** Text with the "@query" at `start` replaced by "@Name " and the new caret position. */
export function insertMention(
	text: string,
	start: number,
	caret: number,
	name: string
): { text: string; caret: number } {
	const mention = `@${name} `;
	const nextText = text.slice(0, start) + mention + text.slice(caret);
	return { text: nextText, caret: start + mention.length };
}
