import { describe, expect, it } from 'vitest';
import { buildBreadcrumbView } from './breadcrumbTrail.ts';

const trail = (count: number) =>
	Array.from({ length: count }, (_, index) => ({ label: `L${index + 1}` }));
const labels = (items: { label: string }[]) => items.map((item) => item.label);

describe('buildBreadcrumbView', () => {
	it('keeps a short trail whole', () => {
		const view = buildBreadcrumbView(trail(4), 4);
		expect(labels(view.head)).toEqual(['L1', 'L2', 'L3', 'L4']);
		expect(view.hidden).toEqual([]);
		expect(view.tail).toEqual([]);
	});

	it('folds the middle of a long trail, keeping the first and the last levels', () => {
		const view = buildBreadcrumbView(trail(7), 4);
		expect(labels(view.head)).toEqual(['L1']);
		expect(labels(view.hidden)).toEqual(['L2', 'L3', 'L4', 'L5']);
		expect(labels(view.tail)).toEqual(['L6', 'L7']);
	});

	it('never shows fewer than first, the menu and last', () => {
		const view = buildBreadcrumbView(trail(5), 1);
		expect(labels(view.head)).toEqual(['L1']);
		expect(labels(view.hidden)).toEqual(['L2', 'L3', 'L4']);
		expect(labels(view.tail)).toEqual(['L5']);
	});
});
