#!/usr/bin/env bash
# Rebuilds docs/video/sfx/*.wav: copies/normalizes kazashi cues + synthesizes original cues with ffmpeg.
set -euo pipefail
SRC="${KAZASHI:-$HOME/Documents/kazashi-demo-video}"
OUT="$(cd "$(dirname "$0")" && pwd)"
GEN="$OUT/../gen"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
TRIM="silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"

peak() { # in out  -> 48k stereo wav, trimmed, peak -3 dBFS
  ffmpeg -v error -y -i "$1" -af "$TRIM,aresample=48000" -ac 2 -c:a pcm_s16le "$TMP/p.wav"
  local mx; mx=$(ffmpeg -i "$TMP/p.wav" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-\?[0-9.]*\) dB/\1/p')
  ffmpeg -v error -y -i "$TMP/p.wav" -af "volume=$(awk -v m="$mx" 'BEGIN{print -3-m}')dB" -c:a pcm_s16le "$OUT/$2.wav"
}
bed() { # in out  -> 48k stereo wav at -18 LUFS
  ffmpeg -v error -y -i "$1" -af "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-3:LRA=11,aresample=48000" -ac 2 -c:a pcm_s16le "$OUT/$2.wav"
}
syn() { # name duration expr  -> synthesized then peak-normalized
  ffmpeg -v error -y -f lavfi -i "aevalsrc='$3':s=48000:d=$2" "$TMP/s.wav"; peak "$TMP/s.wav" "$1"
}

# --- reused from kazashi-demo-video (copies; originals untouched)
peak "$SRC/riser.mp3" hook-riser
peak "$SRC/impact.mp3" hook-impact
peak "$SRC/impact-rev.wav" hook-impact-reverse
peak "$SRC/drone.mp3" hook-drone
peak "$SRC/whoosh.mp3" whoosh
peak "$SRC/swipe.mp3" swipe
peak "$SRC/blip.mp3" ui-tap
peak "$SRC/pop.mp3" ui-pop
peak "$SRC/tick.mp3" ui-tick
peak "$SRC/flip.mp3" ui-flip
peak "$SRC/ui-close.mp3" ui-close
peak "$SRC/stamp.mp3" result-stamp
peak "$SRC/chime.mp3" chime-single
peak "$SRC/success.mp3" tip-stinger-alt
peak "$SRC/error.mp3" fizzle-stinger-alt
peak "$SRC/line-draw.wav" line-draw
bed "$SRC/music-a.mp3" music-bed-a
bed "$SRC/music-b.mp3" music-bed-b
bed "$SRC/bg.wav" music-bed-bg
[ -f "$GEN/pad.wav" ] && bed "$GEN/pad.wav" music-bed-pad-gen

# --- original synthesis (ffmpeg aevalsrc; no third-party audio)
syn lantern-whoomp 0.9 "0.8*sin(2*PI*(70*t+60*t*t))*exp(-5*t)*(1-exp(-60*t))+0.25*(random(0)-0.5)*exp(-9*t)*(1-exp(-40*t))"
i=1; for f in 523.25 587.33 659.25 783.99 880 1046.5; do
  syn "wave-chime-$i" 1.4 "(0.6*sin(2*PI*$f*t)+0.2*sin(4*PI*$f*t)*exp(-4*t)+0.08*sin(6*PI*$f*t)*exp(-7*t))*exp(-3.2*t)*(1-exp(-300*t))"
  i=$((i+1)); done
ffmpeg -v error -y -f lavfi -i "aevalsrc='$(for k in 0 1 2 3 4 5; do f=$(echo "523.25 587.33 659.25 783.99 880 1046.5" | cut -d' ' -f$((k+1))); s=$(awk -v k=$k 'BEGIN{print k*0.22}'); printf "+gte(t,%s)*0.5*sin(2*PI*%s*(t-%s))*exp(-3*(t-%s))" "$s" "$f" "$s" "$s"; done | sed 's/^+//')':s=48000:d=2.8" "$TMP/l.wav" && peak "$TMP/l.wav" wave-chime-ladder
syn heartbeat 1.1 "sin(2*PI*52*t)*exp(-18*t)*(1-exp(-200*t))+0.7*gte(t,0.28)*sin(2*PI*48*(t-0.28))*exp(-16*(t-0.28))"
syn heartbeat-x3 3.0 "sin(2*PI*52*mod(t,0.95))*exp(-18*mod(t,0.95))*(1-exp(-200*mod(t,0.95)))+0.7*gte(mod(t,0.95),0.28)*sin(2*PI*48*(mod(t,0.95)-0.28))*exp(-16*(mod(t,0.95)-0.28))"
syn coin 0.5 "0.5*lt(t,0.07)*sin(2*PI*1245*t)+0.5*gte(t,0.07)*sin(2*PI*1865*t)*exp(-7*(t-0.07))"
syn ui-commit 0.45 "(0.6*sin(2*PI*392*t)+0.4*gte(t,0.09)*sin(2*PI*587.33*(t-0.09)))*exp(-6*t)*(1-exp(-400*t))"
syn tip-stinger 2.6 "0.3*(gte(t,0)*sin(2*PI*523.25*t)+gte(t,0.09)*sin(2*PI*659.25*(t-0.09))+gte(t,0.18)*sin(2*PI*783.99*(t-0.18))+gte(t,0.27)*sin(2*PI*1046.5*(t-0.27))+gte(t,0.27)*0.5*sin(2*PI*1318.5*(t-0.27)))*exp(-1.4*t)*(1-exp(-300*t))"
syn fizzle-stinger 1.8 "0.55*sin(2*PI*(440*t-70*t*t))*exp(-1.8*t)*(0.75+0.25*sin(2*PI*7*t))+0.12*(random(0)-0.5)*exp(-3*t)*gte(t,0.6)"
syn ambient-pad-40s 40 "(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t*1.002)+0.7*sin(2*PI*196*t*0.998)+0.5*sin(2*PI*246.94*t)+0.3*sin(2*PI*261.63*t*1.003))*(0.7+0.3*sin(2*PI*0.11*t))*min(1,t/4)*min(1,(40-t)/5)"
bed "$OUT/ambient-pad-40s.wav" ambient-pad-40s.tmp && mv "$OUT/ambient-pad-40s.tmp.wav" "$OUT/ambient-pad-40s.wav"
rm -f "$OUT/wave-chime-ladder.tmp"
echo done
