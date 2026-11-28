import { describe, expect, it } from 'vitest';
import { mapDisabledState, mapInvalidState } from './heroState.ts';

describe('the bits-ui to HeroUI state bridge', () => {
	it('turns an empty data-disabled into the "true" HeroUI matches', () => {
		expect(mapDisabledState({ 'data-disabled': '' })).toEqual({ 'data-disabled': 'true' });
		expect(mapDisabledState({ 'data-disabled': undefined })).toEqual({});
	});

	it('marks a field invalid only when aria-invalid says so', () => {
		expect(mapInvalidState(true)).toEqual({ 'data-invalid': 'true' });
		expect(mapInvalidState('true')).toEqual({ 'data-invalid': 'true' });
		expect(mapInvalidState('false')).toEqual({});
		expect(mapInvalidState(undefined)).toEqual({});
	});
});
