export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

/**
 * The only password rule the form can check without the server: length. Everything else (common
 * passwords, sequences, keyboard runs, the account's own email or name) is decided by the server
 * and comes back as a PASSWORD_* code, see passwordRejection.ts.
 */
export function hasAcceptablePasswordLength(password: string): boolean {
	const length = [...password].length;
	return length >= MIN_PASSWORD_LENGTH && length <= MAX_PASSWORD_LENGTH;
}
