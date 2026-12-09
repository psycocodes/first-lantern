#!/usr/bin/env bash
# Renders hook.mp4, reset.mp4, and end.mp4 into docs/video/gen/ using the game's Harbor canvas + pixel assets.
set -euo pipefail
cd "$(dirname "$0")"
TMPDIR=/tmp node ./render_visuals.mjs
