#!/usr/bin/env bash
# Runs a real nginx on the real Eios server conf (patched by apply-to-eios-conf.sh) and checks
# which app answers each request. Upstreams are replaced by a stub that answers "api".
#   test-nginx.sh <eios.conf.production>      (NGINX_BIN=path/to/nginx if not on PATH)
set -euo pipefail
EIOS_CONF="${1:?path to Eios infra/nginx/eios.conf.production}"
NGINX_BIN="${NGINX_BIN:-nginx}"
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
PORT=18080 STUB=18081
T="$(mktemp -d)"
trap '[ -f "$T/nginx.pid" ] && kill "$(cat "$T/nginx.pid")" 2>/dev/null; rm -rf "$T"' EXIT

# Two fake SPAs and their assets.
mkdir -p "$T/old/assets" "$T/web/_app/immutable/entry" "$T/logs"
echo "OLD APP" > "$T/old/index.html"
echo "NEW APP" > "$T/web/index.html"
echo "console.log(1)" > "$T/web/_app/immutable/entry/start.abc123.js"
echo '{"version":"1"}' > "$T/web/_app/version.json"

# Test prefix list: /tasks and /calendar moved; everything else stays old.
printf '/tasks\n/calendar\n' > "$T/prefixes.txt"
node "$REPO/scripts/gen-next-routes.mjs" "$T/prefixes.txt" "$T/eios-next-prefixes.map" >/dev/null
cp "$HERE/eios-next-http.conf" "$T/"

"$HERE/apply-to-eios-conf.sh" "$EIOS_CONF" "$T/web" |
	sed -E \
		-e "s#listen 80;#listen $PORT;#" \
		-e "s#proxy_pass http://[^;/]+(/?)[^;]*;#proxy_pass http://127.0.0.1:$STUB;#" \
		-e "s#root /var/www/html/Eios/frontend/dist;#root $T/old;#" \
		-e "s#root /var/www/html/Eios/frontend;#root $T/old;#" \
		-e "/access_log .*oauth_dbg;/d" > "$T/eios.conf"

cat > "$T/nginx.conf" <<CONF
pid $T/nginx.pid;
error_log $T/logs/error.log;
events {}
http {
    access_log off;
    client_body_temp_path $T/tmp_body; proxy_temp_path $T/tmp_proxy;
    fastcgi_temp_path $T/tmp_fcgi; uwsgi_temp_path $T/tmp_uwsgi; scgi_temp_path $T/tmp_scgi;
    include eios-next-http.conf;
    server { listen $STUB; location / { return 200 "api"; } }
    include eios.conf;
}
CONF

"$NGINX_BIN" -p "$T" -c "$T/nginx.conf" -t -q
"$NGINX_BIN" -p "$T" -c "$T/nginx.conf"
sleep 0.3

fail=0
HTML='Accept: text/html,application/xhtml+xml'
check() { # name, expected body, curl args...
	local name="$1" want="$2"; shift 2
	local got; got="$(curl -s "$@" | head -c 40)"
	if [ "$got" = "$want" ]; then echo "ok   $name"; else echo "FAIL $name: want '$want' got '$got'"; fail=1; fi
}
check_header() { # name, header regex, curl args...
	local name="$1" want="$2"; shift 2
	if curl -s -D - -o /dev/null "$@" | grep -qiE "$want"; then echo "ok   $name"; else echo "FAIL $name: no header /$want/"; fail=1; fi
}
U="http://127.0.0.1:$PORT"
NEXT=(-H "Cookie: eios_ui=next")

check "no cookie: /tasks page -> old app"                "OLD APP" -H "$HTML" "$U/tasks"
check "opted in: /tasks page -> new app"                 "NEW APP" -H "$HTML" "${NEXT[@]}" "$U/tasks"
check "opted in: /tasks/123 page -> new app"             "NEW APP" -H "$HTML" "${NEXT[@]}" "$U/tasks/123"
check "opted in: /tasks API call -> backend"             "api"     -H "Accept: application/json" "${NEXT[@]}" "$U/tasks"
check "opted in: /email page (not moved) -> old app"     "OLD APP" -H "$HTML" "${NEXT[@]}" "$U/email"
check "opted in: /tasksfoo is not /tasks -> old app"     "OLD APP" -H "$HTML" "${NEXT[@]}" "$U/tasksfoo"
check "opted in: /calendar (SPA fallback) -> new app"    "NEW APP" -H "$HTML" "${NEXT[@]}" "$U/calendar"
check "opted in: / (not moved) -> old app"               "OLD APP" -H "$HTML" "${NEXT[@]}" "$U/"
check "other cookie value -> old app"                    "OLD APP" -H "$HTML" -H "Cookie: eios_ui=classic" "$U/tasks"
check "opted in: /synapse page -> old app"               "OLD APP" -H "$HTML" "${NEXT[@]}" "$U/synapse"
check "new app bundle served"                            "console.log(1)" "$U/_app/immutable/entry/start.abc123.js"
check_header "bundle cached immutable"                   "Cache-Control: .*immutable" "$U/_app/immutable/entry/start.abc123.js"
check_header "new index never cached"                    "Cache-Control: no-cache" -H "$HTML" "${NEXT[@]}" "$U/tasks"
check_header "missing bundle not cached by CDN"          "Cache-Control: no-store" "$U/_app/immutable/entry/gone.js"
check_header "/__ui/next sets the cookie"                "Set-Cookie: eios_ui=next;" "$U/__ui/next"
check_header "/__ui/classic clears the cookie"           "Set-Cookie: eios_ui=;.*Max-Age=0" "$U/__ui/classic"
check_header "/__ui/next redirects home"                 "^Location: /\s*$" "$U/__ui/next"

exit $fail
