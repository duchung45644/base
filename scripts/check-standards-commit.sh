#!/usr/bin/env bash
# Files that define the rules may change only in a commit whose subject starts with
# "standards:" or "standards(<scope>):" (CLAUDE.md 8: `type(scope): what`), so a rule change is always visible in the log — never buried in a feature.
# Usage: check-standards-commit.sh <base-ref>   (checks every commit in base..HEAD)
set -euo pipefail
BASE="${1:?usage: check-standards-commit.sh <base-ref>}"
GUARDED='^(eslint\.config\.js|eslint/.+|\.prettierrc|packages/ui/src/tokens\.css|scripts/check-[^/]+|\.github/workflows/.+|\.githooks/.+|CLAUDE\.md)$'

status=0
for commit in $(git rev-list "$BASE"..HEAD); do
	subject=$(git log -1 --format=%s "$commit")
	touched=$(git diff-tree --no-commit-id --name-only -r "$commit" | grep -E "$GUARDED" || true)
	if [ -n "$touched" ] && ! [[ "$subject" =~ ^standards(\([^\)]*\))?: ]]; then
		echo "$(git log -1 --format='%h %s' "$commit")" >&2
		echo "  changes rule files without a 'standards:' or 'standards(scope):' subject:" >&2
		echo "$touched" | sed 's/^/    /' >&2
		status=1
	fi
done
[ $status -eq 0 ] && echo "rule files changed only in standards commits"
exit $status
