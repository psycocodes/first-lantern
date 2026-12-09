#!/usr/bin/env python3
"""
Derives fresh R1..R3 raw video cuts from docs/video/in/raw-capture.mp4
and extracts + gently cleans/de-esses VO takes vo1..vo8 from
/home/Mohikshit/kdeconnect-storage/audio.aac into docs/video/rebuild/in/.

Run from repo root or anywhere:
  python3 docs/video/rebuild/prepare_sources.py
"""
import os
import re
import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
RAW_VIDEO = REPO / "docs/video/in/raw-capture.mp4"
RAW_AUDIO = Path("/home/Mohikshit/kdeconnect-storage/audio.aac")
OUT_IN = Path(__file__).resolve().parent / "in"
OUT_CLEAN = OUT_IN / "clean"
TMP = Path(__file__).resolve().parent / "tmp_prep"

OUT_IN.mkdir(parents=True, exist_ok=True)
OUT_CLEAN.mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)


def run(cmd):
    subprocess.run(cmd, check=True)


def build_raw_video_cuts():
    """
    Raw capture timeline (docs/video/in/raw-capture.mp4, 72.65s @ 60fps):
      0.00 -  9.98 : Reddit r/FirstLantern feed, cursor moves to "Open your 80% call ->", clicks ~9.95s
     10.00 - 24.58 : Blank Reddit expanded-view loading modal (unusable, skipped)
     24.60 - 66.23 : Expanded game inside Reddit ("Set a place at the long table"), 80% saved
     66.25 - 72.65 : Expanded game updated to 40% ("Lantern hung at 40%", "Forecast · Fizzled · 15 of 41")
    """
    r1a = TMP / "r1a.mp4"
    r1b = TMP / "r1b.mp4"
    # R1a: 4.35 - 9.95s (5.60s) with gentle 0.25s dip out at end to bridge skipped loading
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "4.35", "-to", "9.95", "-i", str(RAW_VIDEO),
        "-vf", "fps=30,format=yuv420p,fade=t=out:st=5.35:d=0.25:color=0x0e1526",
        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", str(r1a),
    ])
    # R1b: 24.60 - 28.00s (3.40s) with gentle 0.25s dip in from dark
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "24.60", "-to", "28.00", "-i", str(RAW_VIDEO),
        "-vf", "fps=30,format=yuv420p,fade=t=in:st=0:d=0.25:color=0x0e1526",
        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", str(r1b),
    ])
    # Concat R1a + R1b -> rebuild/in/r1.mp4 (9.00s total, includes 0.4s handle)
    lst = TMP / "r1_list.txt"
    lst.write_text(f"file '{r1a}'\nfile '{r1b}'\n")
    run([
        "ffmpeg", "-y", "-v", "error",
        "-f", "concat", "-safe", "0", "-i", str(lst),
        "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", str(OUT_IN / "r1.mp4"),
    ])

    # R2: 27.60 - 32.20s (4.60s at 80%) xfade 0.40s -> 66.25 - 70.15s (3.90s at 40%) = 8.10s
    r2a = TMP / "r2a.mp4"
    r2b = TMP / "r2b.mp4"
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "27.60", "-to", "32.20", "-i", str(RAW_VIDEO),
        "-vf", "fps=30,format=yuv420p",
        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", str(r2a),
    ])
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "66.25", "-to", "70.15", "-i", str(RAW_VIDEO),
        "-vf", "fps=30,format=yuv420p",
        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", str(r2b),
    ])
    run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(r2a), "-i", str(r2b),
        "-filter_complex", "[0:v][1:v]xfade=transition=fade:duration=0.40:offset=4.20,format=yuv420p[v]",
        "-map", "[v]", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
        "-movflags", "+faststart", str(OUT_IN / "r2.mp4"),
    ])

    # R3: 69.75 - 72.65s (2.90s) + 3.20s clean hold of final frame (6.10s total, incl 0.4s handle)
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", "69.75", "-to", "72.65", "-i", str(RAW_VIDEO),
        "-vf", "fps=30,tpad=stop_mode=clone:stop_duration=3.20,format=yuv420p",
        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
        "-movflags", "+faststart", str(OUT_IN / "r3.mp4"),
    ])
    print("Built R1, R2, R3 under", OUT_IN)


def extract_and_clean_vo():
    """
    Decoded full WAV from audio.aac (48kHz mono PCM).
    Selected best complete takes after auditioning all retakes:
      vo1: 0.72 -  4.24  "One lantern can light a whole town. Would you go first?"
      vo2: 5.12 -  7.74  "First Lantern, a daily game inside a Reddit post."
      vo3: 8.86 - 12.72  "One Goal a day. You choose how many others must join before you do."
      vo4: 13.98 - 15.72 "Commit and see your Forecast."
      vo5: 30.06 - 32.30 "At Reset, the whole crowd resolves." (Take L5D - clean "crowd", vs L5A's "cloud")
      vo6: 42.90 - 46.56 "The brave light first. Each wave pulls in the next."
      vo7: 47.68 - 51.66 "It tips, or it fizzles. Tip it and you shall score."
      vo8: 60.72 - 64.22 "New Goal tomorrow, on r/FirstLantern." (Take L8C - warm, unhurried)
    """
    full_wav = TMP / "orig_full.wav"
    subprocess.run([
        "ffmpeg", "-y", "-v", "warning", "-i", str(RAW_AUDIO),
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(full_wav),
    ], check=False)
    assert full_wav.exists() and full_wav.stat().st_size > 100000

    takes = [
        (1, 0.65, 4.45),
        (2, 5.05, 7.95),
        (3, 8.75, 12.90),
        (4, 13.90, 15.95),
        (5, 29.95, 32.55),
        (6, 42.80, 46.85),
        (7, 47.60, 51.90),
        (8, 60.60, 64.40),
    ]

    # Gentle, warm, non-harsh voice chain:
    # - highpass 75Hz removes sub rumble
    # - very mild afftdn (nr=8, nf=-65) using prepended 0.65s room tone from 0.04-0.69s
    # - deesser tames sharp sibilance ("first", "forecast", "fizzles", "reset")
    # - gentle softening dips at 3.8kHz (-1.5dB) and 6.5kHz (-2.0dB) + 12.5kHz LPF (no harsh presence boost!)
    # - light 2:1 compressor so quiet phrases (L4, L7, L8) match cleanly without pumping
    pre_chain = (
        "highpass=f=75,"
        "asendcmd=c='0.05 afftdn sn start;0.60 afftdn sn stop',"
        "afftdn=nr=8:nf=-65:tn=1,"
        "deesser=i=0.45:m=0.5:f=0.55:s=o,"
        "equalizer=f=3800:t=q:w=1.5:g=-1.5,"
        "equalizer=f=6500:t=q:w=1.2:g=-2.0,"
        "lowpass=f=12500,"
        "acompressor=threshold=-22dB:ratio=2.0:attack=15:release=220:makeup=1"
    )

    for idx, a, b in takes:
        raw_out = OUT_IN / f"vo{idx}.wav"
        clean_out = OUT_CLEAN / f"vo{idx}.wav"
        dur = b - a
        # Save clean un-processed cut (atrim + asetpts first so afade sees 0..dur)
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(full_wav),
            "-af", f"atrim={a:.3f}:{b:.3f},asetpts=N/SR/TB,afade=t=in:st=0:d=0.02,afade=t=out:st={dur-0.04:.3f}:d=0.04",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(raw_out),
        ])

        # Prepend 0.65s room tone from 0.04..0.69 for afftdn noise profile, then trim it off after cleaning
        staged = TMP / f"vo{idx}_staged.wav"
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(full_wav),
            "-filter_complex",
            f"[0:a]atrim=0.04:0.69,asetpts=N/SR/TB[r];"
            f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=N/SR/TB,afade=t=in:st=0:d=0.02,afade=t=out:st={dur-0.04:.3f}:d=0.04[t];"
            f"[r][t]concat=n=2:v=0:a=1[o]",
            "-map", "[o]", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(staged),
        ])

        # Two-pass loudnorm to -19.0 LUFS / -2.0 dBTP on the speech-only portion after pre-filter
        pre_wav = TMP / f"vo{idx}_pre.wav"
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(staged),
            "-af", f"{pre_chain},atrim=start=0.65,asetpts=N/SR/TB",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(pre_wav),
        ])
        measure = subprocess.run([
            "ffmpeg", "-hide_banner", "-nostats", "-i", str(pre_wav),
            "-af", "loudnorm=I=-19.0:TP=-2.0:LRA=9:print_format=json",
            "-f", "null", "-",
        ], capture_output=True, text=True, check=True).stderr
        m = re.search(r"\{[^{}]*\}", measure, re.S)
        assert m, f"loudnorm json missing for vo{idx}: {measure}"
        import json
        stats = json.loads(m.group(0))
        ln = (
            f"loudnorm=I=-19.0:TP=-2.0:LRA=9:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=true"
        )
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(pre_wav),
            "-af", f"{ln},aresample=48000",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(clean_out),
        ])
        dur = b - a
        print(f"  vo{idx}: {a:.2f}-{b:.2f} ({dur:.2f}s) -> clean (-19 LUFS)")


if __name__ == "__main__":
    build_raw_video_cuts()
    extract_and_clean_vo()
    print("prepare_sources complete.")
