#!/usr/bin/env bash
# Reproducible master assembly for docs/video/first-lantern-demo-rebuilt.mp4
# 1080p30 H.264 yuv420p + 48kHz stereo AAC (~-19 LUFS), restrained crossfades,
# soft de-essed narration, 100% original procedural SFX/pad, burned-in subtitles.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
VIDEO_DIR="$(cd "$HERE/.." && pwd)"
IN="$HERE/in"
VO="$IN/clean"
GEN="$HERE/gen"
TMP="$HERE/tmp_build"
OUT="$VIDEO_DIR/first-lantern-demo-rebuilt.mp4"
ASS="$HERE/first-lantern-demo-rebuilt.ass"
FONT="/usr/share/fonts/gsfonts/NimbusSans-Bold.otf"

mkdir -p "$TMP"
trap 'rm -rf "$TMP"' EXIT

for req in "$GEN/hook.mp4" "$IN/r1.mp4" "$IN/r2.mp4" "$IN/r3.mp4" "$GEN/reset.mp4" "$IN/r4.mp4" "$GEN/end.mp4" \
           "$GEN/pad_bed.wav" "$GEN/r4_sfx.wav" "$VO/vo1.wav" "$VO/vo8.wav"; do
  [[ -s "$req" ]] || { echo "Missing required input: $req" >&2; exit 1; }
done

# 1. Trim exact segment durations (preserving 0.35s overlap handles for restrained crossfades):
#    hook (5.20->5.00), r1 (9.00->8.60), r2 (8.10->8.20 padded? no r2 is 8.10->8.00),
#    r3 (6.10), reset (4.00), r4 (16.20), end (6.20)
#    Crossfade = 0.35s between shots (6 xfades = 2.10s overlap).
#    5.00 + 8.60 + 8.00 + 6.10 + 4.00 + 16.20 + 6.20 - 2.10 = 52.00s!
#    Wait: let's add 0.60s gentle hold to end (via tpad 0.40s) -> 52.60s matching ASS timeline!
ffmpeg -y -v error -i "$GEN/hook.mp4"  -t 5.00 -vf "fps=30,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium "$TMP/c1_hook.mp4"
ffmpeg -y -v error -ss 0.20 -i "$IN/r1.mp4" -t 8.60 -vf "fps=30,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium "$TMP/c2_r1.mp4"
ffmpeg -y -v error -ss 0.10 -i "$IN/r2.mp4" -t 8.00 -vf "fps=30,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium "$TMP/c3_r2.mp4"
ffmpeg -y -v error -i "$IN/r3.mp4"    -t 6.10 -vf "fps=30,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium "$TMP/c4_r3.mp4"
ffmpeg -y -v error -i "$GEN/reset.mp4" -t 4.00 -vf "fps=30,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium "$TMP/c5_reset.mp4"
ffmpeg -y -v error -i "$IN/r4.mp4"    -t 16.20 -vf "fps=30,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium "$TMP/c6_r4.mp4"
ffmpeg -y -v error -i "$GEN/end.mp4"   -vf "fps=30,tpad=stop_mode=clone:stop_duration=0.40,format=yuv420p" -t 6.60 -an -c:v libx264 -crf 15 -preset medium "$TMP/c7_end.mp4"

# Offsets with D=0.35s crossfade:
#   c1_hook  : 0.00 -> 5.00  | xfade1 @ 4.65 -> c2_r1 (8.60s -> ends 13.25)
#   c2_r1    : 4.65 -> 13.25 | xfade2 @ 12.90 -> c3_r2 (8.00s -> ends 20.90)
#   c3_r2    : 12.90 -> 20.90| xfade3 @ 20.55 -> c4_r3 (6.10s -> ends 26.65)
#   c4_r3    : 20.55 -> 26.65| xfade4 @ 26.30 -> c5_reset (4.00s -> ends 30.30)
#   c5_reset : 26.30 -> 30.30| xfade5 @ 29.95 -> c6_r4 (16.20s -> ends 46.15)
#   c6_r4    : 29.95 -> 46.15| xfade6 @ 45.80 -> c7_end (6.60s -> ends 52.40)

ffmpeg -y -v error \
  -i "$TMP/c1_hook.mp4" \
  -i "$TMP/c2_r1.mp4" \
  -i "$TMP/c3_r2.mp4" \
  -i "$TMP/c4_r3.mp4" \
  -i "$TMP/c5_reset.mp4" \
  -i "$TMP/c6_r4.mp4" \
  -i "$TMP/c7_end.mp4" \
  -filter_complex "\
    [0:v][1:v]xfade=transition=fade:duration=0.35:offset=4.65[v01];\
    [v01][2:v]xfade=transition=fade:duration=0.35:offset=12.90[v02];\
    [v02][3:v]xfade=transition=fade:duration=0.35:offset=20.55[v03];\
    [v03][4:v]xfade=transition=fade:duration=0.35:offset=26.30[v04];\
    [v04][5:v]xfade=transition=fade:duration=0.35:offset=29.95[v05];\
    [v05][6:v]xfade=transition=fade:duration=0.35:offset=45.80,\
    fade=t=in:st=0:d=0.25:color=0x071526,\
    fade=t=out:st=51.85:d=0.55:color=0x071526,\
    drawtext=fontfile=${FONT}:text='Forecast · not the final result':fontsize=24:fontcolor=0xffd078:x=(w-text_w)/2:y=66:box=1:boxcolor=0x0b1a2e@0.82:boxborderw=10:enable='between(t,20.90,26.25)',\
    drawtext=fontfile=${FONT}:text='Local preview · mock data':fontsize=24:fontcolor=0xffd078:x=(w-text_w)/2:y=24:box=1:boxcolor=0x0b1a2e@0.82:boxborderw=10:enable='between(t,30.30,45.75)',\
    format=yuv420p[v]" \
  -map "[v]" -r 30 -c:v libx264 -crf 15 -preset medium "$TMP/picture_nosub.mp4"

# 2. Burn legible ASS subtitles (synced to c1..c7 offsets: reset @ 26.30, r4 @ 29.95, end @ 45.80)
#    Adjust SRT/ASS times to match exact 52.40s offsets:
cat > "$TMP/subs.ass" <<'ASS'
[Script Info]
Title: First Lantern Demo (Rebuilt)
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Nimbus Sans,38,&H00FFF6E5,&H000000FF,&H7A091322,&H7A091322,0,0,0,0,100,100,0,0,4,11,0,2,260,260,26,1
Style: R4Safe,Nimbus Sans,38,&H00FFF6E5,&H000000FF,&H7A091322,&H7A091322,0,0,0,0,100,100,0,0,4,11,0,2,720,160,28,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.40,0:00:04.25,Default,,0,0,0,,One lantern can light a whole town.\NWould you go first?
Dialogue: 0,0:00:05.50,0:00:08.35,Default,,0,0,0,,First Lantern: a daily game inside a Reddit post.
Dialogue: 0,0:00:13.60,0:00:17.65,Default,,0,0,0,,One Goal a day. You choose how many\Nothers must join before you do.
Dialogue: 0,0:00:21.45,0:00:23.45,Default,,0,0,0,,Commit and see your Forecast.
Dialogue: 0,0:00:27.00,0:00:29.50,Default,,0,0,0,,At Reset, the whole crowd resolves.
Dialogue: 0,0:00:30.25,0:00:34.15,R4Safe,,0,0,0,,The brave light first.\NEach wave pulls in the next.
Dialogue: 0,0:00:37.90,0:00:42.10,R4Safe,,0,0,0,,It tips, or it fizzles.\NTip it and you shall score.
Dialogue: 0,0:00:46.60,0:00:50.40,Default,,0,0,0,,New Goal tomorrow, on r/FirstLantern.
ASS
cp "$TMP/subs.ass" "$ASS"

cat > "$HERE/first-lantern-demo-rebuilt.srt" <<'SRT'
1
00:00:00,400 --> 00:00:04,250
One lantern can light a whole town.
Would you go first?

2
00:00:05,500 --> 00:00:08,350
First Lantern: a daily game inside a Reddit post.

3
00:00:13,600 --> 00:00:17,650
One Goal a day. You choose how many
others must join before you do.

4
00:00:21,450 --> 00:00:23,450
Commit and see your Forecast.

5
00:00:27,000 --> 00:00:29,500
At Reset, the whole crowd resolves.

6
00:00:30,250 --> 00:00:34,150
The brave light first.
Each wave pulls in the next.

7
00:00:37,900 --> 00:00:42,100
It tips, or it fizzles.
Tip it and you shall score.

8
00:00:46,600 --> 00:00:50,400
New Goal tomorrow, on r/FirstLantern.
SRT

ffmpeg -y -v error -i "$TMP/picture_nosub.mp4" \
  -vf "ass=$TMP/subs.ass,format=yuv420p" \
  -c:v libx264 -profile:v high -level 4.1 -crf 17 -preset medium \
  -an "$TMP/picture.mp4"

# 3. Audio mix:
#    VO starts (ms):
#      vo1:   400 (0.40 -> ~3.87)
#      vo2:  5500 (5.50 -> ~8.05)
#      vo3: 13600 (13.60 -> ~17.41)
#      vo4: 21450 (21.45 -> ~23.11)
#      vo5: 27000 (27.00 -> ~29.21)
#      vo6: 30250 (30.25 -> ~33.87)  [R4 starts @ 29.95, Wave1 @ 30.60, Hold @ 33.18, Tipped @ 36.05]
#      vo7: 37900 (37.90 -> ~41.82)  [ScoreCard opens @ 37.06, finishes @ 38.34]
#      vo8: 46600 (46.60 -> ~50.06)  [End card @ 45.80 -> 52.40]
#    Game SFX starts (ms):
#      sfx_hook    @  2150
#      sfx_tap     @  9750 (Play button click in r1: 4.65 + (9.95-4.35-0.20) - 0.30 ≈ 9.75)
#      sfx_detent40@ 17050 (40% lands in r2: 12.90 + 4.10 = 17.00)
#      sfx_saved   @ 20700 (Forecast / saved state R3)
#      sfx_reset   @ 26300 (Reset bridge card)
#      r4_sfx      @ 29950 (Exact frame-locked Wave chimes, heartbeat, Tipped chord, coin ticks)
#      sfx_end     @ 45900 (Golden sunset closing bell)
#
#    Levels:
#      VO at ~ -19 LUFS active (soft, warm, never sharp)
#      Game SFX at ~0.35 (-9 dB, ducked gently to -14 dB under VO, blooms cleanly in Cascade climax!)
#      Ambient pad bed very soft underneath (~0.16, ducked further under VO, fades cleanly to silence by 52.4s)

ffmpeg -y -v error \
  -i "$GEN/pad_bed.wav" \
  -i "$VO/vo1.wav" -i "$VO/vo2.wav" -i "$VO/vo3.wav" -i "$VO/vo4.wav" \
  -i "$VO/vo5.wav" -i "$VO/vo6.wav" -i "$VO/vo7.wav" -i "$VO/vo8.wav" \
  -i "$GEN/sfx_hook.wav" -i "$GEN/sfx_tap.wav" -i "$GEN/sfx_detent40.wav" \
  -i "$GEN/sfx_saved.wav" -i "$GEN/sfx_reset.wav" -i "$GEN/r4_sfx.wav" -i "$GEN/sfx_end.wav" \
  -filter_complex "\
    [1:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=400|400[v1];\
    [2:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=5500|5500[v2];\
    [3:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=13600|13600[v3];\
    [4:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=21450|21450[v4];\
    [5:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=27000|27000[v5];\
    [6:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=30250|30250[v6];\
    [7:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=37900|37900[v7];\
    [8:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=46600|46600[v8];\
    [v1][v2][v3][v4][v5][v6][v7][v8]amix=inputs=8:normalize=0,volume=1.10,apad=whole_dur=52.40,atrim=0:52.40,asplit=3[vo][key1][key2];\
    [9:a]adelay=2400|2400[s1];\
    [10:a]adelay=9850|9850[s2];\
    [11:a]adelay=17050|17050[s3];\
    [12:a]adelay=20700|20700[s4];\
    [13:a]adelay=26300|26300[s5];\
    [14:a]adelay=29950|29950[s6];\
    [15:a]adelay=45900|45900[s7];\
    [s1][s2][s3][s4][s5][s6][s7]amix=inputs=7:normalize=0,apad=whole_dur=52.40,atrim=0:52.40,volume=0.50[sfx_raw];\
    [sfx_raw][key1]sidechaincompress=threshold=0.025:ratio=3.0:attack=15:release=320[sfx_ducked];\
    [0:a]atrim=0:52.40,volume=0.14[pad_raw];\
    [pad_raw][key2]sidechaincompress=threshold=0.02:ratio=4.5:attack=25:release=450[pad_ducked];\
    [vo][sfx_ducked][pad_ducked]amix=inputs=3:normalize=0,\
    afade=t=in:st=0:d=0.15,afade=t=out:st=51.20:d=1.20,\
    alimiter=limit=0.85:attack=5:release=60,atrim=0:52.40[aout]" \
  -map "[aout]" -ar 48000 -ac 2 -c:a pcm_s16le "$TMP/mix.wav"

# 4. Final mux H.264 yuv420p + AAC 48kHz stereo faststart
ffmpeg -y -v error -i "$TMP/picture.mp4" -i "$TMP/mix.wav" \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart "$OUT"

echo "Built $OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels,pix_fmt -of compact "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "Summary:|I:|LRA:|Peak:" -A 2 | tail -n 14
