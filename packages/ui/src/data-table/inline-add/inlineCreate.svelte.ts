// The inline "new row" input of DataTable: where it is open, what is typed, and saving it
// through the caller's `oncreate`. The text lives here, not in the input element, so it
// survives the input scrolling out of the virtual window and back.
import type { RowDraft } from '../dataTable.types.ts';
import { resolveSlot } from '../drag/dropTarget.ts';
import type { FlatItem } from '../body/flattenRows.ts';
import type { InputPlace } from './inlineItems.ts';

export class InlineCreate {
	place = $state<InputPlace | undefined>();
	text = $state('');
	saving = $state(false);
	failed = $state(false);
	readonly #create: () => ((draft: RowDraft) => Promise<string>) | undefined;
	readonly #onCreated: () => void;

	constructor(
		create: () => ((draft: RowDraft) => Promise<string>) | undefined,
		onCreated: () => void = () => {}
	) {
		this.#create = create;
		this.#onCreated = onCreated;
	}

	open(place: InputPlace): void {
		this.place = place;
		this.text = '';
		this.failed = false;
	}

	/** The "+" on the border above item `gap`; false where no row can go. */
	openAtGap<TRow>(items: FlatItem<TRow>[], gap: number): boolean {
		const slot = resolveSlot(items, gap);
		if (!slot) return false;
		this.open({ target: slot.target, beforeItemId: items[gap]?.id, depth: slot.depth });
		return true;
	}

	/** A group's "+" or "Add row" item (or an empty table's): the input ends the group, so it
	 *  is drawn above the next group's header. */
	openInGroup<TRow>(items: FlatItem<TRow>[], groupKey: string | undefined): void {
		const header = items.findIndex((item) => item.kind === 'group' && item.key === groupKey);
		const nextGroup = header < 0 ? undefined : findNext(items, header, () => true);
		this.open({ target: { parentId: null, groupKey }, beforeItemId: nextGroup, depth: 0 });
	}

	/** "Add child": the input goes below the row's visible children, one level deeper. */
	openChild<TRow>(
		items: FlatItem<TRow>[],
		item: { id: string; depth: number; groupKey: string | undefined }
	): void {
		const at = items.findIndex((candidate) => candidate.id === item.id);
		const below = findNext(items, at, (next) => next.depth > item.depth);
		this.open({
			target: { parentId: item.id, groupKey: item.groupKey },
			beforeItemId: below,
			depth: item.depth + 1
		});
	}

	/** "Add row" on a row: the input goes below the row and its visible children, same level. */
	openBelow<TRow>(
		items: FlatItem<TRow>[],
		item: { id: string; depth: number; parentId: string | undefined; groupKey: string | undefined }
	): void {
		const at = items.findIndex((candidate) => candidate.id === item.id);
		const below = findNext(items, at, (next) => next.depth > item.depth);
		this.open({
			target: { parentId: item.parentId ?? null, groupKey: item.groupKey, afterId: item.id },
			beforeItemId: below,
			depth: item.depth
		});
	}

	close(): void {
		this.place = undefined;
		this.text = '';
		this.failed = false;
	}

	/** Saves the text; on success the input moves below the new row, ready for the next one. */
	async submit(): Promise<void> {
		const place = this.place;
		const create = this.#create();
		const text = this.text.trim();
		if (!place || !create || !text || this.saving) return;
		this.saving = true;
		this.failed = false;
		try {
			const id = await create({ ...place.target, text });
			this.#onCreated();
			if (this.place !== place) return;
			// Only the saved text is cleared: anything typed while saving is the next row.
			if (this.text.trim() === text) this.text = '';
			// Same spot on screen; the next row goes right after the one just saved.
			const { parentId, groupKey } = place.target;
			this.place = { ...place, target: { parentId, groupKey, afterId: id } };
		} catch {
			// The text stays, so Enter retries.
			if (this.place === place) this.failed = true;
		} finally {
			this.saving = false;
		}
	}
}

/** Id of the first item after `from` that is not inside it (`inside`) nor the open input;
 *  group headers always end the search. undefined = the end of the list. */
function findNext<TRow>(
	items: FlatItem<TRow>[],
	from: number,
	inside: (item: Exclude<FlatItem<TRow>, { kind: 'group' }>) => boolean
): string | undefined {
	for (let index = from + 1; index < items.length; index++) {
		const item = items[index];
		if (item.kind === 'group') return item.id;
		if (item.kind !== 'input' && !inside(item)) return item.id;
	}
	return undefined;
}
