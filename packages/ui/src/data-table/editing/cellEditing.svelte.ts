// Inline cell editing: which cell is open, which saves are pending, which failed. The table
// never changes the row itself: `onedit` saves and the caller's rows bring the new value back.
// While the save is pending the cell shows the typed value dimmed; when it is rejected the
// cell shows the old value again, marked, and the error is reported (toast).
import { toast } from '../../sonner/index.ts';
import { uiText } from '../../text/uiText.svelte.ts';
import { findEditableCell, type CellPlace } from './cellKeys.ts';
import type { CellEditHandler, DataColumn } from '../dataTable.types.ts';
import type { FlatItem } from '../body/flattenRows.ts';

export interface CellRef {
	rowId: string;
	columnId: string;
}

export interface CellEditingInputs<TRow> {
	getRowId: (row: TRow) => string;
	columnsById: () => Map<string, DataColumn<TRow>>;
	onedit: () => CellEditHandler<TRow> | undefined;
	canEdit: () => ((row: TRow, columnId: string) => boolean) | undefined;
	/** Read out once a save fails. */
	announce: (message: string) => void;
}

const keyOf = (rowId: string, columnId: string) => `${rowId}\u0000${columnId}`;

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
	return Object.fromEntries(Object.entries(record).filter(([other]) => other !== key));
}

/** The value an editor starts from, as the editor holds it: text, number, or YYYY-MM-DD. */
export function toEditorValue(value: unknown, kind: unknown): string | number | null {
	if (value === null || value === undefined) return kind === 'number' ? null : '';
	if (value instanceof Date) {
		const pad = (n: number) => String(n).padStart(2, '0');
		return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
	}
	if (kind === 'number') return Number(value);
	return kind === 'date' ? String(value).slice(0, 10) : String(value);
}

export class CellEditing<TRow> {
	/** The open editor; undefined = none. */
	editing = $state<CellRef | undefined>();
	/** Values being saved, by cell. */
	pending = $state<Record<string, unknown>>({});
	/** Error messages of the last failed save, by cell, until the cell is edited again. */
	failed = $state<Record<string, string>>({});
	readonly #input: CellEditingInputs<TRow>;

	constructor(input: CellEditingInputs<TRow>) {
		this.#input = input;
	}

	#handler(columnId: string): CellEditHandler<TRow> | undefined {
		const column = this.#input.columnsById().get(columnId);
		if (!column?.editor) return undefined;
		return column.onedit ?? this.#input.onedit();
	}

	/** Has an editor and a save handler, is not saving, and the caller's canEdit allows it. */
	isEditable(row: TRow, columnId: string): boolean {
		if (!this.#handler(columnId)) return false;
		if (keyOf(this.#input.getRowId(row), columnId) in this.pending) return false;
		return this.#input.canEdit()?.(row, columnId) ?? true;
	}

	isEditing(rowId: string, columnId: string): boolean {
		return this.editing?.rowId === rowId && this.editing.columnId === columnId;
	}

	pendingValue(rowId: string, columnId: string): { value: unknown } | undefined {
		const key = keyOf(rowId, columnId);
		return key in this.pending ? { value: this.pending[key] } : undefined;
	}

	failure(rowId: string, columnId: string): string | undefined {
		return this.failed[keyOf(rowId, columnId)];
	}

	start(row: TRow, columnId: string): boolean {
		if (!this.isEditable(row, columnId)) return false;
		const rowId = this.#input.getRowId(row);
		this.failed = without(this.failed, keyOf(rowId, columnId));
		this.editing = { rowId, columnId };
		return true;
	}

	/** The editable cell Tab (1) or Shift+Tab (-1) goes to from `from`. */
	next(
		items: FlatItem<TRow>[],
		columnIds: string[],
		from: CellPlace,
		step: 1 | -1
	): CellPlace | undefined {
		return findEditableCell(items, columnIds, from, step, (row, id) => this.isEditable(row, id));
	}

	cancel(): void {
		this.editing = undefined;
	}

	/** Closes the editor and saves `value` unless it is what the cell already holds. */
	async commit(row: TRow, columnId: string, value: unknown): Promise<void> {
		const rowId = this.#input.getRowId(row);
		if (!this.isEditing(rowId, columnId)) return;
		this.editing = undefined;
		const column = this.#input.columnsById().get(columnId);
		const handler = this.#handler(columnId);
		if (!column || !handler) return;
		const kind = typeof column.editor === 'string' ? column.editor : undefined;
		const before = toEditorValue((column.editValue ?? column.value)?.(row), kind);
		if (before === value) return;
		const key = keyOf(rowId, columnId);
		this.pending = { ...this.pending, [key]: value };
		try {
			await handler(row, columnId, value);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			this.failed = { ...this.failed, [key]: message };
			toast.error(uiText.current.editFailed, { description: message });
			this.#input.announce(uiText.current.editFailed);
		} finally {
			this.pending = without(this.pending, key);
		}
	}
}

/** What a cell shows while its new value is being saved. */
export function formatEditValue<TRow>(
	column: DataColumn<TRow> | undefined,
	value: unknown
): string {
	const editor = column?.editor;
	if (editor && typeof editor === 'object') {
		return editor.options.find((option) => option.value === value)?.label ?? String(value ?? '');
	}
	return String(value ?? '');
}
