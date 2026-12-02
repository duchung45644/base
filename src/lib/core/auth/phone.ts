// The backend takes a phone number only as E.164 (+84901234567), and the people typing one write
// it the way they dial: 0901 234 567. Turning the second into the first is the app's job, since
// the server cannot tell which country a bare "090…" belongs to.
const DEFAULT_COUNTRY_CODE = '84';
const FORMATTING = /[\s().-]/g;

/**
 * A number as the backend wants it. A Vietnamese local number (leading 0), a number with the
 * country code but no "+", and an international "00…" prefix all become "+<digits>". Anything
 * that is not a phone number is returned as typed, so a bad value still reaches the server's
 * own validation instead of being silently rewritten.
 */
export function normalizePhone(input: string): string {
	const typed = input.trim();
	const compact = typed.replace(FORMATTING, '');
	if (!/^\+?\d{8,15}$/.test(compact)) return typed;
	if (compact.startsWith('+')) return compact;
	if (compact.startsWith('00')) return `+${compact.slice(2)}`;
	if (compact.startsWith('0')) return `+${DEFAULT_COUNTRY_CODE}${compact.slice(1)}`;
	if (compact.startsWith(DEFAULT_COUNTRY_CODE)) return `+${compact}`;
	return typed;
}

/** True when the sign-in field holds a phone number, so it is sent in the form the server stores. */
export function looksLikePhone(input: string): boolean {
	return /^\+?\d{8,15}$/.test(input.trim().replace(FORMATTING, ''));
}
