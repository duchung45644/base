#!/usr/bin/env bash
# Rewrites the Eios server block so its SPA branches answer with $spa_entry instead of the old
# app's /index.html, and includes the new app's locations.
#   apply-to-eios-conf.sh <eios.conf.production> <web-build-dir> > patched.conf
# Only HTML branches change; no proxy_pass is touched. Output is reviewed with `diff` and
# installed by the owner (CLAUDE.md 3b: production nginx is the owner's to run).
set -euo pipefail
CONF="${1:?eios server conf}"
WEB_BUILD="${2:?web build dir, e.g. /var/www/html/Web/build}"
HERE="$(cd "$(dirname "$0")" && pwd)"

sed \
	-e 's#rewrite \^ /index\.html last;#rewrite ^ $spa_entry last;#' \
	-e 's#try_files \$uri \$uri/ /index\.html;#try_files $uri $uri/ $spa_entry;#' \
	"$CONF" |
	awk -v snippet="$HERE/eios-next-server.conf" -v build="$WEB_BUILD" '
		/^[[:space:]]*index index\.html;/ && !done {
			print
			print ""
			print "    # ---- New app (Web repo), served to users who opted in: see eios-next-server.conf ----"
			while ((getline line < snippet) > 0) { gsub(/WEB_BUILD/, build, line); print "    " line }
			done = 1
			next
		}
		{ print }
	'
