#!/usr/bin/env bash
# https://snmtkd.github.io is the old address. This writes a page there that forwards visitors to https://sonamchoden.com,
# keeping any #section, with the share card still in place for links already posted.
# Usage: tools/update_github_copy.sh path/to/snmtkd.github.io   then commit and push that repository.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; to="$1"
[ -d "$to/.git" ] || { echo "Not a repository: $to"; exit 1; }
mkdir -p "$to/assets"; cp "$here/public/assets/share-builder.jpg" "$to/assets/"
touch "$to/.nojekyll"
python3 - "$here/public/index.html" "$to/index.html" <<'P'
import sys,re,pathlib
s=pathlib.Path(sys.argv[1]).read_text()
keep=re.findall(r'<(?:title>.*?</title|meta (?:name="(?:description|twitter:card)"|property="og:)[^>]*|link rel="canonical"[^>]*)>',s)
head='\n'.join(k if 'canonical' in k else k.replace('https://sonamchoden.com/','https://snmtkd.github.io/') for k in keep)
page=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{head}
<script>location.replace('https://sonamchoden.com/'+location.search+location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=https://sonamchoden.com/"></noscript>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#F5F0E6;color:#151515;font:1.2rem/1.5 system-ui,sans-serif}}a{{color:inherit}}</style>
</head>
<body><p>Sonam’s site has moved to <a href="https://sonamchoden.com/">sonamchoden.com</a></p></body>
</html>
'''
pathlib.Path(sys.argv[2]).write_text(page)
P
