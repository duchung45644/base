import { beforeEach, describe, expect, it, vi } from 'vitest';

// Typed by its call signature so mock.calls can be read: (message, options) → id.
const sonnerToast = vi.fn<(message: string, options: unknown) => number>(() => 7);
vi.mock('svelte-sonner', () => ({ toast: sonnerToast }));

const { notifyUndo, UNDO_DURATION_MS } = await import('./notifyUndo.ts');
const { setUiText, uiText } = await import('../text/uiText.svelte.ts');

interface ShownOptions {
	duration: number;
	description?: string;
	action: { label: string; onClick: () => void };
}
const lastOptions = () => sonnerToast.mock.calls.at(-1)?.[1] as ShownOptions;

describe('notifyUndo', () => {
	beforeEach(() => sonnerToast.mockClear());

	it('shows the message with an Undo action in the library words, for 8 s by default', () => {
		setUiText({ ...uiText.current, undo: 'Hoàn tác' });
		const id = notifyUndo('Task deleted', { onUndo: () => {} });
		expect(id).toBe(7);
		expect(sonnerToast.mock.calls[0][0]).toBe('Task deleted');
		expect(lastOptions().action.label).toBe('Hoàn tác');
		expect(lastOptions().duration).toBe(UNDO_DURATION_MS);
	});

	it('takes its own duration and description', () => {
		notifyUndo('Moved to Done', { onUndo: () => {}, durationMs: 3000, description: '3 tasks' });
		expect(lastOptions().duration).toBe(3000);
		expect(lastOptions().description).toBe('3 tasks');
	});

	it('calls onUndo once, however often Undo is pressed', () => {
		const onUndo = vi.fn();
		notifyUndo('Task deleted', { onUndo });
		lastOptions().action.onClick();
		lastOptions().action.onClick();
		expect(onUndo).toHaveBeenCalledTimes(1);
	});
});
