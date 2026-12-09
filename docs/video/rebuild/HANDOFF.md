# Rebuild Status — Complete

- **Final export:** `docs/video/first-lantern-demo-rebuilt.mp4` (`52.40s`, `1920x1080` 30fps H.264 `yuv420p` + 48kHz stereo AAC `192 kbps`, `faststart`, `-17.0 LUFS`, `-2.8 dBFS` true peak).
- **Source & timecode documentation:** [`SOURCES.md`](SOURCES.md).
- **Reproducible pipeline:**
  1. `prepare_sources.py` — derives `in/r1..r3.mp4` from `docs/video/in/raw-capture.mp4` and extracts/cleans `in/clean/vo1..vo8.wav` from `/home/Mohikshit/kdeconnect-storage/audio.aac`.
  2. `capture_r4_and_cards.mjs` — captures `in/r4.mp4` (`1.0x` real-time from `game.html?mock&state=replay`), records `r4_marks.json`, and renders `gen/hook.mp4`, `gen/reset.mp4`, `gen/end.mp4`.
  3. `synth_audio.mjs` — synthesizes 100% original procedural SFX & ambient pad modeling `src/client/game/harborAudio.ts`.
  4. `assemble_rebuilt.sh` — builds and mixes `docs/video/first-lantern-demo-rebuilt.mp4` with `first-lantern-demo-rebuilt.ass` / `.srt`.
