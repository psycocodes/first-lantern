#!/usr/bin/env bash
# Clean recorded audio for the demo → docs/video/in/clean/ (same names; originals untouched).
#   bash docs/video/clean.sh            process every vo*/r*.mp4 in in/ once
#   bash docs/video/clean.sh FILE...    process just those
#   WATCH=1 bash docs/video/clean.sh    keep watching in/ (20 s poll, 45 min), process new/changed files once stable 10 s
# VO (vo.* / vo1..vo8.*, any audio format) → .wav 48 kHz mono, -16 LUFS / -1.5 dBTP.
#   Noise profile is sampled from 0.1–0.9 s, so start each VO file with ~1 s of room tone.
# Screen clips (r1..r4.mp4) → video copied untouched, light denoise on audio, -20 LUFS.
# Then: IN=in/clean bash docs/video/assemble.sh
set -euo pipefail
cd "$(dirname "$0")"
SRC=${SRC:-in} OUT=${OUT:-in/clean}
mkdir -p "$OUT"

# noise floor ≈ RMS of the quietest 0.5 s window (assumes ~1 s of room tone somewhere, ideally at the start)
floor() { ffmpeg -hide_banner -nostats -i "$1" -map 0:a:0 -af "aresample=48000,asetnsamples=24000,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null - 2>&1 \
  | awk -F= '/RMS_level/ && $2!="-inf" {v=$2+0; if (m=="" || v<m) m=v} END {printf "%.1f dBFS", (m==""?-120:m)}'; }
lufs() { ffmpeg -hide_banner -nostats -i "$1" -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 \
  | awk '/Integrated loudness:/ {s=1} s && /I:/ {i=$2} /True peak:/ {t=1} t && /Peak:/ {p=$2} END {printf "%s LUFS, TP %s dBTP", i, p}'; }

# two-pass loudnorm: measure, then apply linear gain with measured values
norm() { # norm <in> <prefilter> <I> → prints filter string
  local j; j=$(ffmpeg -hide_banner -nostats -i "$1" -map 0:a:0 -af "$2,loudnorm=I=$3:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
  local g; g() { echo "$j" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
  echo "$2,loudnorm=I=$3:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
}

VO_PRE="highpass=f=80,asendcmd=c='0.1 afftdn sn start;0.9 afftdn sn stop',afftdn=nr=18:nf=-60:tn=1,agate=threshold=0.015:ratio=2:range=0.25:attack=10:release=250,deesser=i=0.35:m=0.5:f=0.5,equalizer=f=275:t=q:w=1.0:g=-3,equalizer=f=3500:t=q:w=1.2:g=2.5,highshelf=f=10000:g=1.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=150:makeup=2"
CLIP_PRE="highpass=f=40,afftdn=nr=8:nf=-55:tn=1"

clean() {
  local f=$1 b; b=$(basename "$f")
  case "$b" in
    vo.*|vo[1-8].*)
      local o="$OUT/${b%.*}.wav"
      ffmpeg -hide_banner -loglevel error -y -i "$f" -map 0:a:0 -af "$(norm "$f" "aformat=channel_layouts=mono,$VO_PRE" -16)" -ar 48000 -ac 1 -c:a pcm_s16le "$o" ;;
    r[1-4].mp4)
      local o="$OUT/$b"
      if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | grep -q .; then
        ffmpeg -hide_banner -loglevel error -y -i "$f" -map 0:v:0 -map 0:a:0 -c:v copy -af "$(norm "$f" "$CLIP_PRE" -20)" -c:a aac -b:a 192k -movflags +faststart "$o"
      else cp -f "$f" "$o"; echo "$b: no audio stream, copied as-is"; return; fi ;;
    *) return ;;
  esac
  echo "$b → $o | before: $(lufs "$f"), floor $(floor "$f") | after: $(lufs "$o"), floor $(floor "$o")"
}

if [ $# -gt 0 ]; then for f; do clean "$f"; done; exit; fi

list() { find "$SRC" -maxdepth 1 -type f \( -name 'vo.*' -o -name 'vo[1-8].*' -o -name 'r[1-4].mp4' \) | sort; }
if [ -z "${WATCH:-}" ]; then for f in $(list); do clean "$f"; done; exit; fi

declare -A done_sig
end=$((SECONDS + ${WATCH_SECS:-2700}))
echo "watching $SRC/ for vo*.{wav,m4a,mp3,...} and r1..r4.mp4 until $(date -d "+$((end-SECONDS)) sec" +%H:%M)"
while [ $SECONDS -lt $end ]; do
  for f in $(list); do
    s1=$(stat -c '%s:%Y' "$f"); [ "${done_sig[$f]:-}" = "$s1" ] && continue
    sleep 10; [ "$(stat -c '%s:%Y' "$f" 2>/dev/null)" = "$s1" ] || continue   # still being written
    clean "$f" || echo "$(basename "$f"): FAILED"
    done_sig[$f]=$s1
  done
  sleep 20
done
echo "watch ended"
