// In-memory data behind the workbench's grouped tree table: what a feature would keep in its
// query cache. It answers the table's onmove / oncreate the way a caller should: update the
// rows at once (optimistic), the table only reports where they go.
import type { MoveTarget, RowDraft, RowMove } from '@eiol/ui/data-table';
import {
	buildDemoChildren,
	buildDemoItems,
	buildDemoItemsWithoutStatus,
	buildDemoRow,
	type DemoItem
} from './tableDemoData.ts';

const LOAD_DELAY_MS = 600;
const CREATE_DELAY_MS = 300;
/** This row's first load fails, to show the retry path. */
export const FLAKY_ID = 'item-10';
/** Typing this into the add row makes the save fail, to show the error path. */
export const FAILING_TEXT = 'fail';

/** The "(None)" group's key is empty: a row moved or added there has no status. */
const toStatus = (groupKey: string) => (groupKey || undefined) as DemoItem['status'];

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export class TreeDemoState {
	rows = $state<DemoItem[]>([...buildDemoItems(60), ...buildDemoItemsWithoutStatus(3)]);
	childrenById = $state<Record<string, DemoItem[]>>({});
	#failedOnce = false;
	#created = 0;

	/** Every second top-level row has sub-items until loaded; afterwards its list decides. */
	hasChildren = (row: DemoItem): boolean => {
		const loaded = this.childrenById[row.id];
		if (loaded) return loaded.length > 0;
		return /^item-\d+$/.test(row.id) && Number(row.id.slice(5)) % 2 === 0;
	};

	getChildren = (row: DemoItem): DemoItem[] | undefined =>
		this.childrenById[row.id] ?? (this.hasChildren(row) ? undefined : []);

	loadChildren = async (row: DemoItem): Promise<void> => {
		await wait(LOAD_DELAY_MS);
		if (row.id === FLAKY_ID && !this.#failedOnce) {
			this.#failedOnce = true;
			throw new Error('demo: first load fails');
		}
		if (!this.childrenById[row.id]) this.#setChildren(row.id, buildDemoChildren(row));
	};

	move = ({ ids, target }: RowMove): void => {
		const moved = ids.flatMap((id) => {
			const found = this.#find(id);
			return found ? [found] : [];
		});
		for (const row of moved) this.#remove(row.id);
		const groupKey = target.groupKey;
		const placed =
			groupKey === undefined ? moved : moved.map((row) => ({ ...row, status: toStatus(groupKey) }));
		this.#insert(placed, target);
	};

	create = async (draft: RowDraft): Promise<string> => {
		await wait(CREATE_DELAY_MS);
		if (draft.text === FAILING_TEXT) throw new Error('demo: this create fails');
		this.#created += 1;
		const parent = draft.parentId ? this.#find(draft.parentId) : undefined;
		const status =
			draft.groupKey !== undefined ? toStatus(draft.groupKey) : (parent?.status ?? 'todo');
		const row = buildDemoRow(`new-${this.#created}`, draft.text, status);
		this.#insert([row], draft);
		return row.id;
	};

	#find(id: string): DemoItem | undefined {
		return [this.rows, ...Object.values(this.childrenById)].flat().find((row) => row.id === id);
	}

	#remove(id: string): void {
		this.rows = this.rows.filter((row) => row.id !== id);
		for (const [parentId, children] of Object.entries(this.childrenById)) {
			if (children.some((row) => row.id === id))
				this.#setChildren(
					parentId,
					children.filter((row) => row.id !== id)
				);
		}
	}

	/** A new parent's unloaded children are loaded first, as a server would return them. */
	#insert(rows: DemoItem[], target: MoveTarget): void {
		const parentId = target.parentId;
		const parent = parentId ? this.#find(parentId) : undefined;
		const siblings = parentId
			? (this.childrenById[parentId] ??
				(parent && this.hasChildren(parent) ? buildDemoChildren(parent) : []))
			: this.rows;
		const anchor = target.beforeId ?? target.afterId;
		const anchorIndex = siblings.findIndex((row) => row.id === anchor);
		const at =
			anchorIndex < 0 ? siblings.length : anchorIndex + (target.afterId !== undefined ? 1 : 0);
		const next = [...siblings.slice(0, at), ...rows, ...siblings.slice(at)];
		if (parentId) this.#setChildren(parentId, next);
		else this.rows = next;
	}

	#setChildren(parentId: string, children: DemoItem[]): void {
		this.childrenById = { ...this.childrenById, [parentId]: children };
	}
}
