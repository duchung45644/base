// Where a row sits in a tree or grouped table: what its chevron and treegrid attributes show.
export interface TreeRowPlace {
	/** aria-level: 1-based, and one deeper than usual under a group header. */
	level: number;
	/** Tree rows on: the first cell shows the chevron (or its blank) indented by depth. */
	indent: boolean;
	depth: number;
	expandable: boolean;
	expanded: boolean;
	/** The last load of its children failed; opening it again retries. */
	failed: boolean;
	position: number;
	siblingCount: number;
}
