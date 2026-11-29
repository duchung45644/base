// Turns a failure into words for the user. The backend sends only a machine code (contract
// item 2); every sentence the user reads comes from messages/{vi,en}.json.
import { ApiError } from '../../api/transport/http.ts';
import type { ApiErrorError } from '../../api/generated/spike/model/index.ts';
import { m } from '../i18n/paraglide/messages.js';

type ErrorCode = ApiErrorError;

// Typed by the spec's error enum: a new code in openapi/ without a message here fails tsc.
const MESSAGES: Record<ErrorCode, () => string> = {
	UNAUTHENTICATED: m.error_unauthenticated,
	TASK_NOT_FOUND: m.error_task_not_found,
	WORKSPACE_NOT_FOUND: m.error_workspace_not_found
};

function isKnownCode(code: string): code is ErrorCode {
	return Object.hasOwn(MESSAGES, code);
}

/** The text to show for any thrown value; unknown failures get one generic sentence. */
export function formatErrorMessage(error: unknown): string {
	if (error instanceof ApiError && isKnownCode(error.code)) return MESSAGES[error.code]();
	return m.error_unknown();
}
