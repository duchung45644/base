// Which rule the server refused a password for. The server sends one PASSWORD_* code per rule
// (identification contract, 2026-12-04); the sentence the user reads comes from messages/.
import { ApiError } from '../../api/transport/http.ts';
import { m } from '../i18n/paraglide/messages.js';

const MESSAGES: Record<string, () => string> = {
	PASSWORD_BAD_LENGTH: m.auth_password_bad_length,
	PASSWORD_REPEATED_CHARACTER: m.auth_password_repeated_character,
	PASSWORD_SEQUENCE: m.auth_password_sequence,
	PASSWORD_KEYBOARD_RUN: m.auth_password_keyboard_run,
	PASSWORD_TOO_COMMON: m.auth_password_too_common,
	PASSWORD_CONTAINS_PERSONAL_INFO: m.auth_password_contains_personal_info
};

/** The sentence for a refused password, or null when the error is about something else. */
export function passwordRejectionMessage(error: unknown): string | null {
	if (!(error instanceof ApiError) || !Object.hasOwn(MESSAGES, error.code)) return null;
	return MESSAGES[error.code]();
}
