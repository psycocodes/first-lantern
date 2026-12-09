# First Lantern Demo Video Rebuild — Source & Timecode Map

Output file: [`docs/video/first-lantern-demo-rebuilt.mp4`](../first-lantern-demo-rebuilt.mp4) (`52.40s`, `1920x1080`, `30fps`, H.264 High `yuv420p`, AAC 48 kHz stereo `192 kbps`, `faststart`, `~-19 LUFS` warm mix).

Existing exports (`docs/video/first-lantern-demo-final-xf.mp4`, `first-lantern-demo-final.mp4`, `first-lantern-demo.mp4`, `first-lantern-demo-subbed.mp4`) and original `docs/video/in/*` files are preserved untouched.

---

## 1. Raw Video Inspection (`docs/video/in/raw-capture.mp4`)

- **Specs:** `72.650s`, `1920x1080`, `60fps` H.264 (`aac` audio track silent at `~ -67 dBFS`).
- **Observed timeline:**
  - `00.000 – 09.983s` — Real Reddit `r/FirstLantern` feed showing post *"First Lantern · 2026-12-09 · Set a place at the long table"* (Yesterday: `Fizzled · 15/40 joined`, *"Unfurl the bridge banners"*), `1 committed · split crowd`. Mouse enters (`4.17s`), moves onto `Open your 80% call →` (`6.77–8.33s`), clicks (`~9.95s`).
  - `10.017 – 24.583s` — Blank purple Reddit modal while expanded view loads (**skipped**; replaced with a `0.50s` dip through dark `#0e1526`).
  - `24.583 – 66.233s` — Expanded game inside Reddit (`Day 009 · Reset in 22h 31m`, *"Set a place at the long table"*). Threshold sits at **`80%`** (`Lantern hung at 80%`, `Forecast · Fizzled · 15 of 41 would join if Reset ran now.`, `You'd hold out through Reset.`, `40 townsfolk · split crowd · 1d streak / 0 pts`). Subtle cursor drift `24.6–33.5s`, static `33.5–66.23s`.
  - `66.250 – 72.650s` — Expanded game switches directly at frame `66.250s` from `80%` to **`40%`**: slider at `40%`, harbor flag **`You · 40%`**, button **`Lantern hung at 40%`**, Forecast strip **`Forecast · Fizzled · 15 of 41 would join if Reset ran now.`**, `You'd hold out through Reset.`

### Honest source limits observed in `raw-capture.mp4`
1. **No live slider drag or Commit click animation:** At `66.250s`, `raw-capture.mp4` cuts directly between `Lantern hung at 80%` and `Lantern hung at 40%`. Rather than inventing fake UI clicks or substituting mock footage for Reddit gameplay, `R2` cross-dissolves cleanly (`0.40s`) from `80%` to `40%` and `R3` highlights the resulting saved state (`Lantern hung at 40%`) and provisional Forecast (`Forecast · not the final result`).
2. **No Reset or Cascade/Result in `raw-capture.mp4`:** The raw capture ends at `72.650s` on `Today's call`. Therefore `R4` is captured from the local built client's deterministic `?mock&state=replay` mode (`http://localhost:4173/game.html?mock&state=replay`) and is explicitly disclosed both on the Reset bridge card (`Demo · Next: local Cascade preview (mock data)`) and continuously during `R4` (`Local preview · mock data`).

---

## 2. Regenerated Raw Shots (`docs/video/rebuild/in/r1.mp4 .. r4.mp4`)

| Clip | Path | Raw Source & In/Out Timecodes | Duration | Final Timeline Placement |
|---|---|---|---|---|
| **Hook** | `rebuild/gen/hook.mp4` | Live Harbor night canvas (`game.html?mock&state=replay`) + opener plate | `5.20s` (used `5.00s`) | `00:00.00 – 00:05.00` (xfade `0.35s` @ `4.65s`) |
| **R1** | `rebuild/in/r1.mp4` | `raw-capture.mp4` `04.35–09.95s` (Reddit feed + click) → `0.50s` dip → `24.60–28.00s` (expanded view) | `9.00s` (used `0.20–8.80s` = `8.60s`) | `00:04.65 – 00:13.25` (xfade `0.35s` @ `12.90s`) |
| **R2** | `rebuild/in/r2.mp4` | `raw-capture.mp4` `27.60–32.20s` (`80%`) → `0.40s` cross-dissolve → `66.25–70.15s` (`40%`) | `8.10s` (used `0.10–8.10s` = `8.00s`) | `00:12.90 – 00:20.90` (xfade `0.35s` @ `20.55s`) |
| **R3** | `rebuild/in/r3.mp4` | `raw-capture.mp4` `69.75–72.65s` + `3.20s` clean final-frame hold (`Lantern hung at 40%`, Fizzled Forecast) | `6.10s` | `00:20.55 – 00:26.65` (xfade `0.35s` @ `26.30s`) |
| **Reset** | `rebuild/gen/reset.mp4` | Live Harbor unlit night canvas (`game.html?mock&state=no-history`) + Reset disclosure card | `4.00s` | `00:26.30 – 00:30.30` (xfade `0.35s` @ `29.95s`) |
| **R4** | `rebuild/in/r4.mp4` | `localhost:4173/game.html?mock&state=replay` (`1280x720@1.5x` = `1920x1080`, night, 1.0x real-time from Wave 0 → Held beat → `Tipped! You tipped it` → `Joined in Wave 1 +10`, `Pivotal bonus +15`, `Total +25 pts`, `3d streak`) | `16.20s` | `00:29.95 – 00:46.15` (xfade `0.35s` @ `45.80s`) |
| **End** | `rebuild/gen/end.mp4` | Live Harbor golden sunset canvas (`game.html?mock&state=pivotal`) + `First Lantern` / `r/FirstLantern` CTA | `6.20s` (+`0.40s` tail hold) | `00:45.80 – 00:52.40` |

*Note on `r4.mp4` capture:* Replaced the older `docs/video/gen/raw-replay/*.webm` (25fps, had 3.6s loading screen and grey viewport clipping after 20s) and `raw-pivotal/*.webm` (had 6s loading screen and grey clipping) with a clean `30fps` 1.0x capture from the running built client (`959d1f8`), logging exact DOM beat timestamps to `rebuild/r4_marks.json`.

---

## 3. Original Narration Inspection (`/home/Mohikshit/kdeconnect-storage/audio.aac`)

- **Specs:** `67.840s`, 48 kHz stereo AAC, quiet room floor (`-73.5 dBFS` at `0.05–0.70s`), peak `-0.74 dBFS`.
- **Auditioned takes & selected cuts** (stored under `docs/video/rebuild/in/vo1..vo8.wav` and cleaned under `docs/video/rebuild/in/clean/vo1..vo8.wav`):

| Line | Selected Source Timecode | Spoken Text (exact) | Timeline Start | Retake / Cleaning Notes |
|---|---|---|---|---|
| **vo1** | `00.65 – 04.45s` (`3.80s`) | *"One lantern can light a whole town. Would you go first?"* | `00:00.40` | Single complete take; clean natural `0.85s` pause before question |
| **vo2** | `05.05 – 07.95s` (`2.90s`) | *"First Lantern, a daily game inside a Reddit post."* | `00:05.50` | Single complete take |
| **vo3** | `08.75 – 12.90s` (`4.15s`) | *"One Goal a day. You choose how many others must join before you do."* | `00:13.60` | Single complete take; differs from aspirational 57s script (no "40 percent" spoken) |
| **vo4** | `13.90 – 15.95s` (`2.05s`) | *"Commit and see your Forecast."* | `00:21.45` | Single complete take; level-matched from `-26.8` to `-19.0 LUFS` |
| **vo5** | `29.95 – 32.55s` (`2.60s`) | *"At Reset, the whole crowd resolves."* | `00:27.00` | Selected **Take L5D** over `L5A` (`17.0–19.6s`, which misspoke *"cloud"* and was used in the prior edit), `L5B`, `L5C` (stumble), and `L5E` |
| **vo6** | `42.80 – 46.85s` (`4.05s`) | *"The brave light first. Each wave pulls in the next."* | `00:30.25` | Finishes `~2.2s` before `Tipped!` so Waves 6–11 chimes & heartbeat breathe |
| **vo7** | `47.60 – 51.90s` (`4.30s`) | *"It tips, or it fizzles. Tip it and you shall score."* | `00:37.90` | Kept exact spoken wording (*"you shall score"*); de-essed & level-matched |
| **vo8** | `60.60 – 64.40s` (`3.80s`) | *"New Goal tomorrow, on r/FirstLantern."* | `00:46.60` | Selected **Take L8C** (warm, complete, unhurried) over `L8A` (clipped end), `L8B` (repeated), and `L8D` |

### Audio Processing & Rights Hygiene
- **Voice treatment (`prepare_sources.py`):** Replaced the old harsh chain (`+2.5 dB @ 3.5 kHz`, `+1.5 dB @ 10 kHz`, `-3 dB @ 275 Hz`, `-14 LUFS`) with a gentle chain: `75 Hz` HPF, light `afftdn` (`nr=8`, profiled from `0.04–0.69s` room tone), `deesser`, softening dips (`-1.5 dB @ 3.8 kHz`, `-2.0 dB @ 6.5 kHz`, `12.5 kHz` LPF), gentle 2:1 compressor, and `-19.0 LUFS` two-pass `loudnorm`.
- **SFX & ambient bed (`synth_audio.mjs`):** Zero unknown-rights assets (excluded `kazashi` files and omitted the buzzing `sfx/ambient-pad-40s.wav`). All UI cues, frame-locked Cascade wave chimes, personal accent, held-beat heartbeat, Tipped finale chord + swell, ScoreCard coin ticks, and warm Cmaj9/shoreline bed are 100% originally synthesized modeling `src/client/game/harborAudio.ts`, passed through its `2.6 kHz` warmth low-pass filter, sidechain-ducked beneath narration, and faded cleanly to silence.

---

## 4. Reproducible Rebuild Commands

```bash
python3 docs/video/rebuild/prepare_sources.py
TMPDIR=/tmp node docs/video/rebuild/capture_r4_and_cards.mjs
node docs/video/rebuild/synth_audio.mjs
bash docs/video/rebuild/assemble_rebuilt.sh
```
