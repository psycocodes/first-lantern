#!/usr/bin/env bash
# Renders caption PNGs and the Reset/End cards into gen/ with ffmpeg + the game's pixel fonts.
# Fonts: gen/pixelify-sans.ttf, gen/jersey10-latin.ttf (converted from dist/client/*.woff2 with fontTools).
set -euo pipefail
cd "$(dirname "$0")/gen"
P=pixelify-sans.ttf J=jersey10-latin.ttf BG=0x0e1526 GOLD=0xffd285 CREAM=0xfff3d6
txt() { printf '%s' "$2" >"t_$1.txt"; echo "t_$1.txt"; }
cap() { # cap <name> <text> [big|corner]
  local f; f=$(txt "$1" "$2") style="fontsize=58:fontcolor=$CREAM:x=(w-tw)/2:y=h-th-90:box=1:boxcolor=0x0a0f1e@0.8:boxborderw=22"
  [ "${3:-}" = big ] && style="fontsize=116:fontcolor=$CREAM:x=(w-tw)/2:y=(h-th)/2-260:borderw=6:bordercolor=black"
  [ "${3:-}" = corner ] && style="fontsize=30:fontcolor=$GOLD:x=w-tw-40:y=36:box=1:boxcolor=0x0a0f1e@0.8:boxborderw=10"
  ffmpeg -y -loglevel error -f lavfi -i "color=black@0.0:s=1920x1080,format=rgba" -frames:v 1 -vf "drawtext=text_shaping=0:fontfile=$P:textfile=$f:$style" "$1.png"
}
cap cap1 "WOULD YOU GO FIRST?" big
cap local "Local preview" corner
fade="alpha='min(1,max(0,(t-%s)/0.5))'"
# Reset card, 2.6 s
ffmpeg -y -loglevel error -f lavfi -i "color=$BG:s=1920x1080:r=30:d=2.6" -vf "vignette=PI/4,\
drawtext=text_shaping=0:fontfile=$P:textfile=$(txt r1 'Reset'):fontsize=150:fontcolor=$GOLD:x=(w-tw)/2:y=330:$(printf "$fade" 0),\
drawtext=text_shaping=0:fontfile=$P:textfile=$(txt r2 'midnight UTC'):fontsize=64:fontcolor=$CREAM:x=(w-tw)/2:y=530:$(printf "$fade" 0.2),\
drawtext=text_shaping=0:fontfile=$J:textfile=$(txt r3 'demo: Reset advanced on a test post'):fontsize=40:fontcolor=0xb9c4e0:x=(w-tw)/2:y=660:$(printf "$fade" 0.4),format=yuv420p" -c:v libx264 -crf 18 reset.mp4
# End card, 5.6 s: a breathing lantern under the title
ffmpeg -y -loglevel error -f lavfi -i "color=$BG:s=1920x1080:r=30:d=5.6" -filter_complex "format=gbrp,\
split[a][b];[b]drawbox=x=920:y=610:w=80:h=110:color=$GOLD:t=fill,gblur=sigma=70[g];\
[a][g]blend=all_mode=screen,drawbox=x=944:y=640:w=32:h=48:color=$GOLD:t=fill,vignette=PI/4,\
drawtext=text_shaping=0:fontfile=$P:textfile=$(txt e1 'FIRST LANTERN'):fontsize=170:fontcolor=$GOLD:x=(w-tw)/2:y=230:$(printf "$fade" 0),\
drawtext=text_shaping=0:fontfile=$P:textfile=$(txt e2 'A new Goal every day'):fontsize=60:fontcolor=$CREAM:x=(w-tw)/2:y=440:$(printf "$fade" 0.4),\
drawtext=text_shaping=0:fontfile=$P:textfile=$(txt e3 'r/FirstLantern'):fontsize=80:fontcolor=$CREAM:x=(w-tw)/2:y=800:$(printf "$fade" 0.9),\
drawtext=text_shaping=0:fontfile=$J:textfile=$(txt e4 'Play it in the Reddit post'):fontsize=42:fontcolor=0xb9c4e0:x=(w-tw)/2:y=910:$(printf "$fade" 1.1),format=yuv420p" -c:v libx264 -crf 18 end.mp4
rm -f t_*.txt
echo "cards + captions ready in $(pwd)"
