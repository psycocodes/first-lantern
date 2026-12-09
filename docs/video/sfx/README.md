# First Lantern demo-video sound library

48 kHz 16-bit stereo WAV, silence-trimmed. SFX peak −3 dBFS; beds −18 LUFS. Rebuild: `./build.sh`. WAVs are git-ignored.

**Licensing:** cues marked "kazashi" came from your earlier project with no recorded source — confirm their license before the public video. Synth cues are original.

| File | Role | Dur (s) | LUFS | Peak dBFS | Source / license | Suggested use |
|---|---|---|---|---|---|---|
| `hook-drone.wav` | Tension drone | 27.38 | -18.8 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | 0:00–0:03 under hook, or Reset countdown |
| `hook-impact.wav` | Hook impact | 1.78 | -14.7 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | 0:02 first lantern lights / title hit |
| `hook-impact-reverse.wav` | Reverse impact (suck-in) | 1.00 | -13.3 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | 0:01.5 lead-in into the hook impact |
| `hook-riser.wav` | Hook riser | 3.67 | -16.7 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | 0:00–0:02 build under the opening dark harbor |
| `ambient-pad-40s.wav` | Cozy ambient pad 40s (Cmaj7, slow swell) | 39.95 | -17.9 | -12.6 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | whole-video bed, -18 LUFS |
| `music-bed-a.wav` | Music bed A | 29.98 | -17.7 | -5.9 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | full-length bed under 30–40s cut |
| `music-bed-b.wav` | Music bed B | 47.43 | -17.9 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | alternate bed |
| `music-bed-bg.wav` | Background bed (bg.wav) | 19.79 | -17.6 | -5.3 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | low ambient bed |
| `music-bed-pad-gen.wav` | Pad bed (docs/video/gen/pad.wav) | 37.89 | -18.1 | -9.0 | Original — synthesized with ffmpeg aevalsrc by the video pipeline (docs/video/gen) (yours, no third-party audio) | bed already made by the video thread |
| `fizzle-stinger.wav` | Fizzle stinger (falling wobble + puff) | 1.80 | -13.5 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Fizzled reveal |
| `fizzle-stinger-alt.wav` | Error (alt fizzle stinger) | 0.45 | -10.3 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | alt for Fizzled reveal (harsher) |
| `tip-stinger.wav` | Tip stinger (rising major arp) | 2.60 | -14.1 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Tipped! reveal |
| `tip-stinger-alt.wav` | Success (alt tip stinger) | 0.51 | -10.2 | -2.9 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | alt for Tipped! reveal |
| `heartbeat.wav` | Heartbeat thump (1×) | 0.59 | -16.9 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | held beat before tip/fizzle |
| `heartbeat-x3.wav` | Heartbeat ×3 | 3.00 | -18.1 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | the held beat, ~3 s before result |
| `lantern-whoomp.wav` | Lantern whoomp | 0.90 | -14.2 | -2.7 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | each lantern igniting; layer under chimes |
| `wave-chime-1.wav` | Wave chime 1 (C-major pentatonic, step 1) | 1.40 | -13.2 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Wave 1 of the Cascade; play in order |
| `wave-chime-2.wav` | Wave chime 2 (C-major pentatonic, step 2) | 1.40 | -13.2 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Wave 2 of the Cascade; play in order |
| `wave-chime-3.wav` | Wave chime 3 (C-major pentatonic, step 3) | 1.40 | -13.1 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Wave 3 of the Cascade; play in order |
| `wave-chime-4.wav` | Wave chime 4 (C-major pentatonic, step 4) | 1.40 | -12.9 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Wave 4 of the Cascade; play in order |
| `wave-chime-5.wav` | Wave chime 5 (C-major pentatonic, step 5) | 1.40 | -12.8 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Wave 5 of the Cascade; play in order |
| `wave-chime-6.wav` | Wave chime 6 (C-major pentatonic, step 6) | 1.40 | -12.4 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Wave 6 of the Cascade; play in order |
| `wave-chime-ladder.wav` | Rising chime ladder (6 notes) | 2.72 | -10.8 | -2.9 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | 0:02–0:04 hook cascade, or a whole Wave |
| `chime-single.wav` | Chime | 1.20 | -23.0 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | caption reveal / streak |
| `coin.wav` | Coin tick | 0.50 | -6.1 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | +10 / +15 Pivotal points count-up |
| `line-draw.wav` | Line draw | 0.18 | n/a (<0.4 s) | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | score card / meter fill |
| `result-stamp.wav` | Result stamp | 0.42 | -23.8 | -2.9 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | TIPPED!/FIZZLED stamp lands |
| `swipe.wav` | Swipe | 0.10 | n/a (<0.4 s) | -2.9 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | threshold slider drag |
| `ui-close.wav` | UI close | 0.23 | n/a (<0.4 s) | -2.6 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | closing panel |
| `ui-commit.wav` | UI commit (two-note up) | 0.45 | -9.7 | -3.0 | Original — synthesized with ffmpeg aevalsrc in build.sh (yours, no third-party audio) | Commit button press |
| `ui-flip.wav` | Flip | 0.44 | -20.9 | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | threshold number flip / card turn |
| `ui-pop.wav` | UI pop | 0.11 | n/a (<0.4 s) | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | tooltip / How-to-play open |
| `ui-tap.wav` | UI tap (blip) | 0.11 | n/a (<0.4 s) | -3.0 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | button taps, picker steps |
| `ui-tick.wav` | Tick (long, loop-like) | 7.45 | -24.3 | -2.9 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | Reset countdown clock; trim to taste |
| `whoosh.wav` | Whoosh | 0.30 | n/a (<0.4 s) | -2.9 | Reused from your kazashi-demo-video project; original source/license NOT recorded there — confirm before public use | scene cuts / panel slide-ins |
