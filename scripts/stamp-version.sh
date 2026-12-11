#!/usr/bin/env bash
# Cache-buster. Run after changing css/site.css or js/site.js.
# Sets ?v=<timestamp> on every site.css / site.js link in every page,
# so visitors' browsers fetch the new files instead of a cached copy.
set -euo pipefail
cd "$(dirname "$0")/.."
TS=$(date +%Y%m%d%H%M)
FILES=$(find . -name '*.html' -not -path './family/*' -not -path './.git/*')
for f in $FILES; do
  perl -pi -e 's/(site\.(?:css|js))(\?v=\d+)?"/$1?v='"$TS"'"/g' "$f"
done
echo "Stamped site.css and site.js with v=$TS in $(echo "$FILES" | wc -l | tr -d ' ') pages."
