export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;

/**
 * The sign-up password rule: 8-64 characters with an uppercase letter, a lowercase letter, a
 * digit and a special character. The server decides; this only lets the form say so early.
 */
export function isStrongPassword(password: string): boolean {
	return (
		password.length >= MIN_PASSWORD_LENGTH &&
		password.length <= MAX_PASSWORD_LENGTH &&
		/\p{Lu}/u.test(password) &&
		/\p{Ll}/u.test(password) &&
		/\p{Nd}/u.test(password) &&
		/[^\p{L}\p{Nd}]/u.test(password)
	);
}
