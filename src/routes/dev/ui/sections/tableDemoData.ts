// Sample rows for the workbench table: enough of them to prove the virtual scroll.
export interface DemoItem extends Record<string, unknown> {
	id: string;
	title: string;
	/** undefined: no status yet (the grouped table shows it under "(None)"). */
	status: 'todo' | 'doing' | 'done' | 'blocked' | undefined;
	assignee: string;
	due: Date;
	/** YYYY-MM-DD. */
	created: string;
	estimate: number;
}

const STATUSES = ['todo', 'doing', 'done'] as const;
const PEOPLE = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khoa'];
const DAY_MS = 24 * 60 * 60 * 1000;
const START = Date.UTC(2026, 10, 1);

export function buildDemoItems(count: number): DemoItem[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `item-${i + 1}`,
		title: `Work item ${String(i + 1).padStart(4, '0')}`,
		status: STATUSES[i % STATUSES.length],
		assignee: PEOPLE[(i * 7) % PEOPLE.length],
		due: new Date(START + ((i * 13) % 60) * DAY_MS),
		created: new Date(START - (i % 30) * DAY_MS).toISOString().slice(0, 10),
		estimate: ((i * 5) % 16) + 1
	}));
}

/** Sub-items of a demo row, as a server would return them after a lazy load. */
export function buildDemoChildren(parent: DemoItem, count = 3): DemoItem[] {
	return Array.from({ length: count }, (_, i) => ({
		...parent,
		id: `${parent.id}.${i + 1}`,
		title: `${parent.title}.${i + 1}`,
		estimate: ((parent.estimate + i * 3) % 16) + 1
	}));
}

/** Rows with no status, for the "(None)" group. */
export function buildDemoItemsWithoutStatus(count: number): DemoItem[] {
	return buildDemoItems(count).map((item, i) => ({
		...item,
		id: `unsorted-${i + 1}`,
		title: `Unsorted item ${i + 1}`,
		status: undefined
	}));
}

/** A row typed into the add row: only its title is known. */
export function buildDemoRow(id: string, title: string, status: DemoItem['status']): DemoItem {
	const created = new Date(START).toISOString().slice(0, 10);
	return { id, title, status, assignee: '—', due: new Date(START), created, estimate: 1 };
}
