# 0022. Browser security: CSP in the page, other headers on the web server, tokens per ADR 0004

- Status: Proposed (prepared 2026-11-28; the owner asked us to learn from conanak99/phimheo-secure)

## Context

Most of phimheo-secure's fixes are server-side (SSR, ORM, scrypt), so they do not carry over to a
SPA. These do carry over: a Content-Security-Policy and the standard security headers, no session
token readable by JavaScript, no raw HTML rendered from data, and every permission decided by the
server. This app already has two of them:

- `{@html}` is an error (`svelte/no-at-html-tags`, in eslint-plugin-svelte's recommended set);
- `localStorage` is an error (eslint.config.js, probed by check-lint-rules).

## Decision

1. **CSP in every page.** SvelteKit's `kit.csp` (vite.config.ts, `mode: 'hash'`) writes a
   `<meta http-equiv="content-security-policy">` with hashes for its own inline boot script.
   - Only `'self'` may run script.
   - `connect-src` allows `'self'` plus the Sentry origin taken from `VITE_SENTRY_DSN`.
   - `object-src` is `'none'`.
   - Style allows `'unsafe-inline'`, because Svelte transitions and bits-ui positioning set
     style attributes.
   - Google Fonts are allowed for the theme comparison in `/dev/ui`.
2. **Headers on the web server.** A `<meta>` cannot carry these, so nginx sets them for every
   response:

   ```nginx
   add_header Content-Security-Policy "frame-ancestors 'none'" always;
   add_header X-Frame-Options "DENY" always;
   add_header X-Content-Type-Options "nosniff" always;
   add_header Referrer-Policy "strict-origin-when-cross-origin" always;
   add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
   add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
   ```

   Two browser CSPs combine: each must allow a load, so the header adds framing protection
   without loosening the meta. Revisit `Permissions-Policy` when meetings need the camera.

3. **What the backend contract requires.** This goes into the contract document; it is
   enforced by the backend, not here.
   - Tokens as ADR 0004 decided: the refresh token is an `HttpOnly; Secure; SameSite` cookie,
     and the short-lived access token lives in memory, never in web storage. The CSP above is
     what keeps a script that could read that memory from running.
   - State-changing requests check `Origin` (or carry a CSRF token).
   - Every permission is decided server-side. The SPA hides what you cannot do, which is a
     convenience, not a guard (permission-matrix.md).
   - Error responses carry a code, never stack traces or other users' data.
   - Search parameters are bound, never concatenated into SQL.

## Consequences

- An injected `<script>`, or a script from another origin, does not run, even if a sanitiser
  misses it.
- A new third-party origin (analytics, a CDN, an embed) needs a CSP entry in vite.config.ts.
  The browser console names the refused URL.
- Verified on 28/11/2026: no CSP violation in the built app (`vite preview`) on `/`,
  `/dev/ui/forms/button`, `/dev/ui/foundations/themes`, `/dev/ui/overlays/dialog` and
  `/dev/theme-frame/claude`.

## Sources

- https://github.com/conanak99/phimheo-secure (README: "Các vấn đề bảo mật đã được giải quyết").
- SvelteKit `kit.csp` configuration docs.
