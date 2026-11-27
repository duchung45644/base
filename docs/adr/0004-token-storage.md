# 0004. Access token in memory; refresh token in an httpOnly cookie owned by the backend

- Status: Accepted
- Date: 2026-11-26

## Context

OWASP (HTML5 Security and Session Management cheat sheets) advises against storing session
tokens in Web Storage: any script that runs on the page (XSS, a compromised dependency) can read
them. The conventional SPA pattern is a short-lived access token held in memory and a refresh
token in an `HttpOnly; Secure; SameSite` cookie, rotated on use, with CSRF protection on the
refresh endpoint (OAuth 2.0 for Browser-Based Apps, IETF draft).
Inventory fact: the old React app keeps the access token in localStorage: `Eios/frontend/src/lib/phienNguoiDung.ts:51`
reads `localStorage.getItem('access_token')`, and its test sets it
(`phienNguoiDung.test.ts:27`). The owner decided on 26/11 that the new backend contract requires
the refresh token in an httpOnly cookie (memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11)); it is `README.md` Backend contract item 6.

## Decision

The backend sets the refresh token in an `HttpOnly; Secure; SameSite` cookie with CSRF
protection and issues a short-lived access token. The app keeps the access token in memory only,
never in localStorage. This is backend contract item 6.

## Consequences

- A reload needs a refresh call before the first API request.
- Requires the new backend to implement the cookie and CSRF protection.
- Route guards are UX only and `/me` loads in the `(app)` layout (`docs/permission-matrix.md`
  section 8); reload and expiry follow `docs/user-flows.md` flow 1 (refresh first, then
  `/login?next=` on failure).
- Lint refuses `localStorage` member access in the app (`eslint.config.js`, `no-restricted-syntax`,
  message "Tokens never go to localStorage").

## Alternatives rejected

Tokens in localStorage: readable by any script on the page (OWASP). Old app: localStorage
(`Eios/frontend/src/lib/phienNguoiDung.ts:51`); EIOL: memory + httpOnly cookie, for the OWASP reason.

## Proposed (owner / backend to confirm)

- **CSRF (recommended):** refresh cookie `SameSite=Strict` (or `Lax` if a cross-site entry needs
  it), `Path=/api/auth/refresh`, plus a custom request header or double-submit token, per the
  OWASP CSRF Prevention cheat sheet.
- **Rotation (recommended):** refresh token rotated on every use, with reuse detection that
  revokes the token family (OAuth 2.0 for Browser-Based Apps).

## Note for the owner (outside EIOL's scope)

The owner said the old React app "must switch too" (memory note `frontend-rebuild-svelte.md`,
26/11). That is work in the old repo (0005, 0018), not an EIOL decision.

## Sources

`README.md` (Backend contract 6); memory note `frontend-rebuild-svelte.md` (owner decisions, 26/11).
