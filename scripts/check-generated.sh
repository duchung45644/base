#!/usr/bin/env bash
# Generated clients must match openapi/. Regenerates and fails if anything changed — someone
# edited generated code by hand, or updated a spec without regenerating.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run --silent gen:api >/dev/null
if ! git diff --quiet --exit-code -- src/lib/api/generated; then
	echo "src/lib/api/generated does not match openapi/. Run 'npm run gen:api' and commit the result." >&2
	git --no-pager diff --stat -- src/lib/api/generated >&2
	exit 1
fi
if [ -n "$(git ls-files --others --exclude-standard -- src/lib/api/generated)" ]; then
	echo "gen:api produced files that are not committed:" >&2
	git ls-files --others --exclude-standard -- src/lib/api/generated >&2
	exit 1
fi
echo "generated client matches openapi/"
