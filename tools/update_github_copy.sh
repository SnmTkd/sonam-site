#!/usr/bin/env bash
# Copies public/ into the snmtkd.github.io repository (https://snmtkd.github.io) and points the share card there.
# Usage: tools/update_github_copy.sh path/to/snmtkd.github.io   then commit and push that repository.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; to="$1"
[ -d "$to/.git" ] || { echo "Not a repository: $to"; exit 1; }
cp -R "$here/public/." "$to/"
touch "$to/.nojekyll"
python3 - "$to/index.html" <<'P'
import sys,pathlib
p=pathlib.Path(sys.argv[1]);s=p.read_text().replace("https://sonamchoden.com/","https://snmtkd.github.io/")
# search engines should treat sonamchoden.com as the main address
p.write_text(s.replace('rel="canonical" href="https://snmtkd.github.io/"','rel="canonical" href="https://sonamchoden.com/"'))
P
