#!/bin/sh
# Look up one function: its code, and who calls it. Runs on this machine only, no Google account.
#   sh dev/graph.sh regrow        first run installs Google's SpannerCG (about 80 MB) outside the repository
set -e
T="${LOWTIDE_TOOLS:-$HOME/.lowtide-tools}"; S="$T/node_modules/.bin/spannercg"
cd "$(dirname "$0")/.."
[ -x "$S" ] || npm install --prefix "$T" --ignore-scripts --no-audit --no-fund --silent @google-cloud/spannercg@0.1.19
"$S" index . --quiet >/dev/null 2>&1 || { echo "index failed: $S index ."; exit 1; }
[ -n "$1" ] || exit 0
"$S" node "$1" | grep -v '^\*\*\(Trail\|Called by\)'
# its own list of callers misses some (anything inside the X actions, for one), so list every use plainly
echo "Every use:"; grep -rnw -- "$1" dev/src dev/test | cut -c1-150
