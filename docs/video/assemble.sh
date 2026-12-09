#!/usr/bin/env bash
# Stitch the First Lantern demo (38 s, 1920x1080 H.264) → docs/video/first-lantern-demo.mp4
# Inputs (docs/video/in/): r1.mp4 feed→Play, r2.mp4 pick 40%, r3.mp4 Commit+Forecast,
#   r4.mp4 Cascade replay → result card, vo.wav (8 lines, ~1 s pause between) or vo1.wav..vo8.wav.
# Missing Reddit clips fall back to gen/mock-*.mp4 with a "Local preview" tag.
# Generated parts: ./cards.sh (hook title, Reset/End cards, Local-preview tag), gen/music.wav, gen/mock-*.mp4.
# Subtitles are burned in afterwards from first-lantern-demo.srt (subtitles pass).
# Tunables (seconds into each clip): R1_SS R2_SS R3_SS R4_SS HOOK_SS R4_SPEED, RESULT=fizzled.
set -euo pipefail
cd "$(dirname "$0")"
IN=${IN:-in} G=gen T=gen/tmp
mkdir -p "$T"
R1_SS=${R1_SS:-2} R2_SS=${R2_SS:-1} R3_SS=${R3_SS:-1} R4_SS=${R4_SS:-1} HOOK_SS=${HOOK_SS:-6} R4_SPEED=${R4_SPEED:-1}

# seg <out> <src> <start> <dur> <caption.png|-> [speed] [tag]   start<0 means "from end"
seg() {
  local out=$1 src=$2 ss=$3 dur=$4 cap=$5 sp=${6:-1} tag=${7:-}
  local seek=(-ss "$ss"); [[ $ss == -* ]] && seek=(-sseof "$ss")
  local ins=(-i "$src") vf="[0:v]setpts=(PTS-STARTPTS)/$sp,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0e1526,fps=30,format=yuv420p[v0]" last=v0 n=1
  if [ "$cap" != - ]; then ins+=(-i "$G/$cap"); vf+=";[$last][$n:v]overlay[v$n]"; last=v$n; n=$((n+1)); fi
  if [ -n "$tag" ]; then ins+=(-i "$G/local.png"); vf+=";[$last][$n:v]overlay[v$n]"; last=v$n; n=$((n+1)); fi
  local a="anullsrc=r=48000:cl=stereo"
  if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$src" | grep -q .; then
    vf+=";[0:a]aresample=48000,atempo=$sp,aformat=channel_layouts=stereo,apad[a]"
  else
    vf+=";$a[a]"
  fi
  ffmpeg -y -loglevel error "${seek[@]}" -t "$(awk "BEGIN{print $dur*$sp}")" "${ins[@]}" -filter_complex "$vf" \
    -map "[$last]" -map "[a]" -t "$dur" -r 30 -c:v libx264 -crf 18 -preset veryfast -c:a aac -ar 48000 -b:a 192k "$T/$out.mp4"
}
pick() { if [ -f "$IN/$1" ]; then echo "$IN/$1 -"; else echo "$G/$2 tag"; fi; }

read -r S1 t1 <<<"$(pick r1.mp4 mock-first.mp4)"
read -r S2 t2 <<<"$(pick r2.mp4 mock-choose.mp4)"
read -r S3 t3 <<<"$(pick r3.mp4 mock-forecast-tip.mp4)"
read -r S4 t4 <<<"$(pick r4.mp4 mock-replay.mp4)"
S7=$S4 t7=$t4; [ "$t4" = tag ] && { S7=$G/mock-pivotal.mp4; [ "${RESULT:-}" = fizzled ] && S7=$G/mock-fizzle-held.mp4; }
nt() { [ "$1" = tag ] && echo tag || echo ""; }

seg s1 "$S4" "$HOOK_SS" 3 cap1.png 1 "$(nt "$t4")"
seg s2 "$S1" "$R1_SS" 4 - 1 "$(nt "$t1")"
seg s3 "$S2" "$R2_SS" 6 - 1 "$(nt "$t2")"
seg s4 "$S3" "$R3_SS" 4 - 1 "$(nt "$t3")"
seg s5 "$G/reset.mp4" 0.3 2 -
seg s6 "$S4" "$R4_SS" 9 - "$R4_SPEED" "$(nt "$t4")"
seg s7 "$S7" -5.2 5 - 1 "$(nt "$t7")"
seg s8 "$G/end.mp4" 0.4 5 -
printf "file '%s'\n" s1.mp4 s2.mp4 s3.mp4 s4.mp4 s5.mp4 s6.mp4 s7.mp4 s8.mp4 >"$T/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$T/list.txt" -c copy "$T/picture.mp4"

# Voiceover: 8 lines placed at fixed starts (seconds).
STARTS=(0.15 3.1 7.1 13.1 17.1 20.0 28.1 33.3)
if [ -f "$IN/vo.wav" ] && { [ ! -f "$IN/vo1.wav" ] || [ "$IN/vo.wav" -nt "$IN/vo1.wav" ]; }; then
  # Split one take on pauses ≥0.6 s; keeps the 8 longest speech runs in order.
  python3 - "$IN/vo.wav" "$IN" <<'PY'
import re, subprocess, sys
src, out = sys.argv[1], sys.argv[2]
log = subprocess.run(['ffmpeg','-i',src,'-af','silencedetect=n=-38dB:d=0.6','-f','null','-'],capture_output=True,text=True).stderr
dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src]))
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
cuts, t = [], 0.0
for s, e in zip(starts, ends + [dur]):
    if s - t > 0.25: cuts.append((t, s))
    t = e
if dur - t > 0.25: cuts.append((t, dur))
runs = sorted(sorted(cuts, key=lambda c: c[1]-c[0], reverse=True)[:8])
assert len(runs) == 8, f'found {len(runs)} spoken lines in {src}, need 8 — record vo1..vo8.wav instead'
for i, (a, b) in enumerate(runs, 1):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-ss',str(max(a-0.08,0)),'-to',str(b+0.15),f'{out}/vo{i}.wav'],check=True)
print('split vo.wav into 8 lines:', [round(b-a,1) for a,b in runs])
PY
fi
vo_in=() vo_f="" n=0
if [ -f "$IN/vo1.wav" ]; then
  for i in 1 2 3 4 5 6 7 8; do
    vo_in+=(-i "$IN/vo$i.wav"); ms=$(awk "BEGIN{printf \"%d\", ${STARTS[$((i-1))]}*1000}")
    vo_f+="[$((i+1)):a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=80,adelay=${ms}|${ms}[v$i];"; n=$i
  done
  vo_f+="$(for i in $(seq 1 $n); do printf '[v%s]' "$i"; done)amix=inputs=$n:normalize=0,volume=1.6,asplit=2[vo][key];"
  mix="[1:a]volume=3.0[m];[m][key]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[md];[0:a]volume=0.8[g];[g][md][vo]amix=inputs=3:normalize=0"
else
  echo "no VO found — music + game sound only"; vo_f=""
  mix="[1:a]volume=3.0[m];[0:a]volume=0.8[g];[g][m]amix=inputs=2:normalize=0"
fi
ffmpeg -y -loglevel error -i "$T/picture.mp4" -i "$G/music.wav" "${vo_in[@]}" \
  -filter_complex "${vo_f}${mix},loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:38[aout]" \
  -map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest first-lantern-demo.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 first-lantern-demo.mp4
echo "→ $(pwd)/first-lantern-demo.mp4"
