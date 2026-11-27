import { describe, expect, it } from 'vitest';
import { foldText } from './foldText.ts';

describe('foldText', () => {
	it('drops case and accents, đ included', () => {
		expect(foldText('Bình Đông')).toBe('binh dong');
	});
});
