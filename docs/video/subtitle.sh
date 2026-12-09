#!/usr/bin/env bash
# Burn first-lantern-demo.srt into the assembled demo. Last step of the pipeline, after assemble.sh.
# usage: subtitle.sh [in.mp4] [in.srt] [out.mp4]
set -euo pipefail
cd "$(dirname "$0")"
IN=${1:-first-lantern-demo.mp4}
SRT=${2:-first-lantern-demo.srt}
OUT=${3:-first-lantern-demo-subbed.mp4}
[[ -s $IN && -s $SRT ]] || { echo "missing $IN or $SRT" >&2; exit 1; }

# Helvetica is not installed here; fontconfig maps it to Nimbus Sans (URW's Helvetica metric clone).
FONT=${SUB_FONT:-Nimbus Sans}
read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$IN" | tr x ' ')
# Style values are in output pixels (PlayRes = video size). Box: BorderStyle 4 = one box per event, colour BackColour,
# padding = Outline. &H66 alpha ≈ 60% opaque black. Side margins cap a line at ~42 chars (~720 px of Nimbus Sans at 46 px); libass balances 2-line wraps.
S=$H
fs=$((46 * S / 1080)); mv=$((${SUB_MARGINV:-60} * S / 1080)); pad=$((14 * S / 1080)); ml=$(((W - 720 * S / 1080) / 2))
STYLE="PlayResX=$W,PlayResY=$H,WrapStyle=0,FontName=$FONT,Fontsize=$fs,PrimaryColour=&H00FFFFFF,BackColour=&H66000000,OutlineColour=&HFF000000,BorderStyle=4,Outline=$pad,Shadow=0,Bold=0,Alignment=2,MarginV=$mv,MarginL=$ml,MarginR=$ml"

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp "$SRT" "$tmp/s.srt"   # filter-arg-safe path
ffmpeg -y -hide_banner -loglevel error -i "$IN" \
  -vf "subtitles=$tmp/s.srt:force_style='$STYLE'" \
  -map 0:v -map 0:a? -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -c:a copy -movflags +faststart "$tmp/out.mp4"
mv "$tmp/out.mp4" "$OUT"
echo "$OUT $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")s $(du -h "$OUT" | cut -f1)"
