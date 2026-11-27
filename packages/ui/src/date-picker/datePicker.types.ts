/** A range of ISO dates (YYYY-MM-DD); either end may be open. */
export interface DateRange {
	start: string | null;
	end: string | null;
}
