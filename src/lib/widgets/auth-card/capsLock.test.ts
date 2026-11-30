// @vitest-environment jsdom
// getModifierState is a DOM API, so this test needs a DOM-backed KeyboardEvent.
import { describe, expect, it } from 'vitest';
import { isCapsLockOn } from './capsLock.ts';

describe('isCapsLockOn', () => {
	it('reports Caps Lock when the modifier is set', () => {
		expect(isCapsLockOn(new KeyboardEvent('keydown', { modifierCapsLock: true }))).toBe(true);
	});

	it('does not report Caps Lock when the modifier is absent', () => {
		expect(isCapsLockOn(new KeyboardEvent('keydown'))).toBe(false);
	});
});
