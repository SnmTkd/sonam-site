#!/usr/bin/env bash
# Turns realize-agent-screen-demo.gif into a small video + still image, and switches the demo on.
# Check every frame for client names and account IDs BEFORE running this.
# Usage: tools/add_demo.sh path/to/file.gif
set -euo pipefail
gif="$1"; site="${2:-$(cd "$(dirname "$0")/.." && pwd)/public}"
ffmpeg -loglevel error -y -i "$gif" -an -vf "scale='trunc(min(1600,iw)/2)*2':-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 24 -preset slow -movflags +faststart "$site/assets/agent-demo.mp4"
ffmpeg -loglevel error -y -i "$gif" -frames:v 1 -vf "scale='min(1600,iw)':-2:flags=lanczos" "$site/assets/agent-demo.webp"
python3 -c 'import sys,pathlib; p=pathlib.Path(sys.argv[1]); p.write_text(p.read_text().replace("id=\"demo\" hidden>", "id=\"demo\">"))' "$site/index.html"
ls -lh "$site"/assets/agent-demo.*
