#!/usr/bin/env bash
# Both apps behind a real nginx on this machine, the way staging and production serve them:
# the old app's dist, this repo's build, the Eios server conf patched by apply-to-eios-conf.sh.
# Backend APIs are a stub that answers 401, so the new app shows "signed out" — this checks
# routing, cookies and assets, not features.
#
#   deploy/local/two-apps.sh                 # serve on http://127.0.0.1:18090 until Ctrl-C
#   deploy/local/two-apps.sh --check         # serve, run tests/two-apps with Playwright, stop
#
# Env: EIOS_CONF (default ../Eios/infra/staging-docker/nginx.staging.conf),
#      OLD_DIST (default ../Eios/frontend/dist), NGINX_BIN (default nginx),
#      PREFIXES (default "/tasks") — what the new app serves in this run.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
EIOS_CONF="${EIOS_CONF:-$REPO/../Eios/infra/staging-docker/nginx.staging.conf}"
OLD_DIST="$(cd "${OLD_DIST:-$REPO/../Eios/frontend/dist}" && pwd)"
NGINX_BIN="${NGINX_BIN:-nginx}"
PREFIXES="${PREFIXES:-/tasks}"
PORT=18090 STUB=18091
T="$(mktemp -d)"

cleanup() {
	[ -f "$T/nginx.pid" ] && kill "$(cat "$T/nginx.pid")" 2>/dev/null || true
	# The build baked in this run's prefix list; put the committed list back.
	git -C "$REPO" checkout -q -- deploy/nginx/eios-next-prefixes.map src/lib/core/routing/nextPrefixes.ts
	rm -rf "$T"
}
trap cleanup EXIT

echo "▶ build the new app for prefixes: $PREFIXES"
tr ' ' '\n' <<<"$PREFIXES" > "$T/prefixes.txt"
(cd "$REPO" && node scripts/gen-next-routes.mjs "$T/prefixes.txt" >/dev/null && npm run --silent build >/dev/null 2>&1)
cp "$REPO/deploy/nginx/eios-next-prefixes.map" "$REPO/deploy/nginx/eios-next-http.conf" "$T/"
echo "✓ built"

mkdir -p "$T/logs"
"$REPO/deploy/nginx/apply-to-eios-conf.sh" "$EIOS_CONF" "$REPO/build" |
	sed -E \
		-e "s#listen 80;#listen $PORT;#" \
		-e "s#proxy_pass http://[^;/]+(/?)[^;]*;#proxy_pass http://127.0.0.1:$STUB;#" \
		-e "s#root (/var/www/html/Eios/frontend(/dist)?|/usr/share/nginx/html);#root $OLD_DIST;#" \
		-e "/access_log .*oauth_dbg;/d" > "$T/eios.conf"

cat > "$T/nginx.conf" <<CONF
pid $T/nginx.pid;
error_log $T/logs/error.log;
events {}
http {
    # The types the two apps ship (a portable nginx may come without mime.types).
    types {
        text/html html; text/css css; text/javascript js mjs; application/json json;
        image/svg+xml svg; image/png png; image/jpeg jpg jpeg; image/webp webp; image/gif gif;
        font/woff2 woff2; font/woff woff; text/plain txt; application/wasm wasm;
    }
    default_type application/octet-stream;
    access_log $T/logs/access.log;
    client_body_temp_path $T/tmp_body; proxy_temp_path $T/tmp_proxy;
    fastcgi_temp_path $T/tmp_fcgi; uwsgi_temp_path $T/tmp_uwsgi; scgi_temp_path $T/tmp_scgi;
    include eios-next-http.conf;
    # Every backend: not signed in.
    server { listen $STUB; location / { default_type application/json; return 401 '{"error":"UNAUTHENTICATED","message":"stub"}'; } }
    include eios.conf;
}
CONF
"$NGINX_BIN" -p "$T" -c "$T/nginx.conf" -t -q
"$NGINX_BIN" -p "$T" -c "$T/nginx.conf"
echo "✓ http://127.0.0.1:$PORT  (old app: $OLD_DIST, new app: $REPO/build)"

if [ "${1:-}" = "--check" ]; then
	(cd "$REPO" && npx playwright test -c tests/two-apps/playwright.config.ts --reporter=line)
else
	echo "  opt in: /__ui/next   back: /__ui/classic   Ctrl-C to stop"
	while sleep 3600; do :; done
fi
