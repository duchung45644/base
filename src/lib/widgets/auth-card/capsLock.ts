export function isCapsLockOn(event: KeyboardEvent): boolean {
	return event.getModifierState('CapsLock');
}
