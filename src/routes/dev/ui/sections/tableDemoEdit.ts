// The workbench table's fake save: 300 ms, like a server round trip. Saving the title "fail"
// is refused, to show the error path; rows whose id ends in 0 are read-only (canEdit), the way
// a server's capability flags would mark them.
import type { DemoItem } from './tableDemoData.ts';

const SAVE_DELAY_MS = 300;
export const FAILING_TITLE = 'fail';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export const canEditDemo = (row: DemoItem): boolean => !row.id.endsWith('0');

/** Resolves with the changed fields. The caller merges them into the CURRENT row: another
 *  save of the same row (Tab to the next cell) may have finished in between. */
export async function saveDemoEdit(columnId: string, value: unknown): Promise<Partial<DemoItem>> {
	await wait(SAVE_DELAY_MS);
	if (columnId === 'title' && value === FAILING_TITLE) {
		throw new Error(`The server refused the title "${FAILING_TITLE}"`);
	}
	switch (columnId) {
		case 'title':
			return { title: String(value) };
		case 'status':
			return { status: value as DemoItem['status'] };
		case 'due':
			return value ? { due: new Date(`${String(value)}T00:00:00Z`) } : {};
		case 'estimate':
			return { estimate: Number(value ?? 0) };
		default:
			return {};
	}
}
