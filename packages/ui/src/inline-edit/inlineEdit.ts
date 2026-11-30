/** What leaving the editor means: 'cancel' when the text is unchanged (after trim), 'invalid'
 * when `required` and empty, else 'save' with the trimmed text. */
export type InlineEditOutcome =
	{ kind: 'cancel' } | { kind: 'invalid' } | { kind: 'save'; value: string };

export function decideInlineEdit(
	original: string,
	draft: string,
	required: boolean
): InlineEditOutcome {
	const value = draft.trim();
	if (value === original.trim()) return { kind: 'cancel' };
	if (!value && required) return { kind: 'invalid' };
	return { kind: 'save', value };
}
