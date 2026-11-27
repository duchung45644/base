/**
 * What FormField hands its control: spread it on the input, select trigger, radio group…
 * so the label, the description and the error are wired to it without the caller repeating ids.
 */
export interface FieldControlProps {
	id: string;
	'aria-describedby'?: string;
	'aria-invalid'?: 'true';
	/** bits-ui controls (radio group, select) write their own from `required`: pass that too. */
	'aria-required'?: 'true';
	/** Only for a group control (radio group, date range…), which a <label for> cannot name. */
	'aria-labelledby'?: string;
}
