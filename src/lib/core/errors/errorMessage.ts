// Turns a failure into words for the user. The backend sends only a machine code (contract
// item 2); every sentence the user reads comes from messages/{vi,en}.json.
import { ApiError } from '../../api/transport/http.ts';
import type { ApiErrorError as SpikeErrorCode } from '../../api/generated/spike/model/index.ts';
import type { ApiErrorError as ChatErrorCode } from '../../api/generated/chat/model/index.ts';
import type { ApiErrorError as TaskErrorCode } from '../../api/generated/task/model/index.ts';
import { m } from '../i18n/paraglide/messages.js';

type ErrorCode = SpikeErrorCode | TaskErrorCode | ChatErrorCode;

// Typed by the spec's error enum: a new code in openapi/ without a message here fails tsc.
const MESSAGES: Record<ErrorCode, () => string> = {
	UNAUTHENTICATED: m.error_unauthenticated,
	TASK_NOT_FOUND: m.error_task_not_found,
	WORKSPACE_NOT_FOUND: m.error_workspace_not_found,
	TASK_EDIT_FORBIDDEN: m.error_task_edit_forbidden,
	TASK_ASSIGN_FORBIDDEN: m.error_task_assign_forbidden,
	TASK_DELETE_FORBIDDEN: m.error_task_delete_forbidden,
	TASK_TRANSITION_NOT_ALLOWED: m.error_task_transition_not_allowed,
	TASK_VERSION_CHANGED: m.error_task_version_changed,
	VALIDATION_FAILED: m.error_validation_failed
};

function isKnownCode(code: string): code is ErrorCode {
	return Object.hasOwn(MESSAGES, code);
}

/** The text to show for any thrown value; unknown failures get one generic sentence. */
export function formatErrorMessage(error: unknown): string {
	if (error instanceof ApiError && isKnownCode(error.code)) return MESSAGES[error.code]();
	return m.error_unknown();
}
