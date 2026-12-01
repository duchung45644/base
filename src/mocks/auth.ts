// Auth endpoints of docs/user-flows.md flows 1–3 for the dev backend. The screens map the
// machine codes to messages; these bodies only play the backend contract, so their text is not
// shown to the user.
import { http, HttpResponse } from 'msw';
import { isStrongPassword } from '#lib/core/auth/passwordRule.ts';

interface Credentials {
	identifier?: string;
	email?: string;
	password?: string;
}

interface NewUserBody extends Credentials {
	username?: string;
}

interface TokenConfirmation {
	token?: string;
}

interface ResetConfirmation extends TokenConfirmation {
	password?: string;
}

interface WorkspaceDraft {
	name?: string;
	slug?: string;
}

const DEMO_EMAIL = 'demo@eiol.dev';
/** The same demo account by each identifier the sign-in field accepts. */
const DEMO_IDENTIFIERS = [DEMO_EMAIL, 'demo', '0900000000'];
const DEMO_PASSWORD = 'password123';
const UNVERIFIED_EMAIL = 'unverified@eiol.dev';
const LIMITED_EMAIL = 'limited@eiol.dev';
const MIN_PASSWORD_LENGTH = 8;
const TAKEN_USERNAMES = ['demo', 'admin'];
const TAKEN_SLUGS = ['acme', 'globex'];

function errorResponse(
	status: number,
	code: string,
	message: string,
	headers?: Record<string, string>
): Response {
	return HttpResponse.json({ error: code, message }, { status, headers });
}

function emptyResponse(): Response {
	return new HttpResponse(null, { status: 204 });
}

function weakPassword(): Response {
	return errorResponse(422, 'WEAK_PASSWORD', 'Password does not meet the rule');
}

async function parseBody<T>(request: Request): Promise<T> {
	return (await request.json()) as T;
}

export function buildAuthHandlers(tokenFor: () => string) {
	return [
		http.post('*/api/auth/sessions', async ({ request }) => {
			const { identifier, password } = await parseBody<Credentials>(request);
			if (identifier === UNVERIFIED_EMAIL) {
				return errorResponse(403, 'EMAIL_NOT_VERIFIED', 'Email is not verified');
			}
			if (identifier === LIMITED_EMAIL) {
				return errorResponse(429, 'RATE_LIMITED', 'Too many attempts', {
					'Retry-After': '30'
				});
			}
			if (identifier && DEMO_IDENTIFIERS.includes(identifier) && password === DEMO_PASSWORD) {
				return HttpResponse.json({ accessToken: tokenFor() });
			}
			return errorResponse(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
		}),

		http.delete('*/api/auth/sessions/current', () => emptyResponse()),

		http.post('*/api/users', async ({ request }) => {
			const { username, password } = await parseBody<NewUserBody>(request);
			if (username && TAKEN_USERNAMES.includes(username.toLowerCase())) {
				return errorResponse(409, 'USERNAME_TAKEN', 'Username is taken');
			}
			return isStrongPassword(password ?? '') ? emptyResponse() : weakPassword();
		}),

		http.post('*/api/auth/password-resets', () => emptyResponse()),

		http.post('*/api/auth/password-resets/confirm', async ({ request }) => {
			const { token, password } = await parseBody<ResetConfirmation>(request);
			if ((password?.length ?? 0) < MIN_PASSWORD_LENGTH) return weakPassword();
			if (token === 'valid') return emptyResponse();
			return errorResponse(400, 'TOKEN_INVALID', 'Reset token is invalid');
		}),

		http.post('*/api/auth/email-verifications/confirm', async ({ request }) => {
			const { token } = await parseBody<TokenConfirmation>(request);
			if (token === 'valid') return HttpResponse.json({ accessToken: tokenFor() });
			if (token === 'expired') {
				return errorResponse(400, 'TOKEN_EXPIRED', 'Verification token has expired');
			}
			return errorResponse(400, 'TOKEN_INVALID', 'Verification token is invalid');
		}),

		http.post('*/api/auth/email-verifications', () => emptyResponse()),

		// What the CMS turned on; Facebook is off so the screen is seen hiding one.
		http.get('*/api/auth/providers', () =>
			HttpResponse.json({
				providers: ['google', 'microsoft', 'linkedin', 'apple'],
				buttonStyle: 'labelled'
			})
		),

		http.get('*/api/auth/oauth/:provider/authorize', () =>
			HttpResponse.json({ url: '/oauth/callback?code=mock&state=s1' })
		),

		http.post('*/api/auth/oauth/callback', async ({ request }) => {
			const { code } = await parseBody<{ code?: string }>(request);
			if (code === 'mock') {
				return HttpResponse.json({ accessToken: tokenFor(), next: '/' });
			}
			return errorResponse(400, 'OAUTH_FAILED', 'Google sign-in failed');
		}),

		http.get('*/api/me/workspaces', () =>
			HttpResponse.json({
				items: [
					{ slug: 'acme', name: 'Acme' },
					{ slug: 'globex', name: 'Globex' }
				],
				lastUsed: null
			})
		),

		http.get('*/api/workspaces/slug-availability', ({ request }) => {
			const slug = new URL(request.url).searchParams.get('slug') ?? '';
			return HttpResponse.json({ available: !TAKEN_SLUGS.includes(slug) });
		}),

		http.post('*/api/workspaces', async ({ request }) => {
			const { name, slug } = await parseBody<WorkspaceDraft>(request);
			if (!slug || TAKEN_SLUGS.includes(slug)) {
				return errorResponse(409, 'SLUG_TAKEN', 'Address is taken');
			}
			return HttpResponse.json({ slug, name: name ?? '' }, { status: 201 });
		})
	];
}
