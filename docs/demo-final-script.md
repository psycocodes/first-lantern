# First Lantern: final demo script (56 s)

Supersedes the timeline in `demo-video.md`. Same rules apply: under 60 s, public YouTube/Vimeo, real Reddit footage, disclose the accelerated Reset and the simulated Townsfolk. Hard stop 07:15 IST. Budget: about 30 min of user effort (about 12 min capture, 8 min VO, 10 min assembly and upload).

**Footage rule.** Judges want the game running on Reddit. Every shot marked `REDDIT` is captured by the user. Shots marked `AI` are generated locally and are bridges, cutaways and cards only. The `MOCK` rows are a fallback for a Reddit shot the user could not get, and are never presented as Reddit. The prototype `docs/prototypes/result-reveal.html` is a design prototype and is not what ships. Use it only if the shipped result card looks like it, otherwise use the shipped `replay` and `pivotal` mock states.

## 1. Shot list (total 56.0 s)

| # | Time | On screen | Source | Camera / crop | Overlay | SFX / music |
|---|------|-----------|--------|---------------|---------|-------------|
| 1 | 0:00–0:04 | Quiet harbor, lanterns unlit, slow drift. A tiny flicker of one lantern at the end. | REDDIT clip C0 (quiet harbor, 8 s plate from the expanded view). Fallback MOCK: `game.html?mock&state=first` | Full 1920x1080, slow push-in 100% to 110% | **Would you go first?** (large, centered, 96 px) | Low ambient pad fades in. Single soft chime at 3.5 s. |
| 2 | 0:04–0:09 | Reddit feed, the First Lantern post visible with its title, tap the inline Play button, expanded view opens. | REDDIT clip C1 | Wide enough to show Reddit chrome and the post title for 2 s, then crop to the post card | **First Lantern · a daily crowd game** | Soft UI tap on the click. |
| 3 | 0:09–0:18 | Today's Goal "Light the lanterns on the hill". The flag is dragged once to 40% and the sentence "I'll join if 40% of others do" reads clearly. | REDDIT clip C2. Fallback MOCK: `game.html?mock&state=choose` | Crop to the Goal and picker, 1.25x. Keep the sentence in frame. | **One Goal. Your condition.** | Slider tick sounds (the app's own). |
| 4 | 0:18–0:25 | Commit tapped, saved state, Forecast verdict, countdown to Reset. | REDDIT clip C3. Fallback MOCK: `game.html?mock&state=forecast-tip` | Crop to the Commit button, then pan down to the Forecast. Hold the saved proof for 2 s. | **Forecast ≠ final result** | App save cue. |
| 5 | 0:25–0:27 | Time-jump card on a dark night background. | AI clip A1 (HTML card) | Static, cross-dissolve in and out | **Reset · 00:00 UTC** and small **Demo: Reset advanced on a test post** | Low whoosh, then 0.3 s silence. |
| 6 | 0:27–0:37 | The Cascade: lanterns light wave by wave, wave counter climbs, held beat before the tip mark, then Tipped. | REDDIT clip C4 (reopened test post, full replay uncut). Fallback MOCK: `game.html?mock&state=replay`, which autoplays from Wave 1. | Full composition, no crop. Keep the wave counter and tip mark visible. | Small: **Crowd includes labelled simulated Townsfolk** | The app's wave chimes. Let them breathe with no VO from 0:34 to 0:37. |
| 7 | 0:37–0:45 | Final result and personal outcome (Pivotal if genuinely earned, otherwise the actual Joiner or Holdout line). Points and Streak visible. | REDDIT clip C4 tail. Fallback MOCK: `game.html?mock&state=pivotal`. Optional polish: prototype `docs/prototypes/result-reveal.html` clicking `button[data-k=pivotal]`, only if shipped. | Punch in to the result card, 1.2x | **Tipped** and, only if real, **Pivotal +25** | Final chord from the app. |
| 8 | 0:45–0:51 | Streak, then the "Post result comment" button (tap it once if it works and show the real comment), then today's picker. | REDDIT clip C5. Fallback MOCK: `game.html?mock&state=joined` | Crop to the Streak and Share row | **Your call today. Your Cascade tomorrow.** | Soft tap. |
| 9 | 0:51–0:56 | End card: harbor plate behind, FIRST LANTERN, "Make your call on Reddit", real post or subreddit URL. | AI clip A2 over REDDIT C0 plate (or MOCK `first`) | Static | **FIRST LANTERN** / **Make your call on Reddit** / `<real URL>` | Pad resolves, single chime, fade to silence by 0:56. |

Real-versus-mock rule: if any REDDIT clip is missing, the mock substitute must carry a small corner tag **Local preview** and the Devpost text must say so. Never cut a Fizzled recording into a Tipped graphic, and never show a Pivotal badge the user did not earn.

## 2. Voiceover (record exactly this)

Pace is about 2.3 words/s. One line per shot, with a second of silence between lines. Total 105 words.

| Shot | Line | Words | Target |
|------|------|-------|--------|
| 1 | "Everyone's waiting for someone else. Would you go first?" | 9 | 3.9 s |
| 2 | "This is First Lantern, a daily crowd game on Reddit." | 10 | 4.3 s |
| 3 | "Each day, one Goal. Choose how many others must join before you do. Forty percent: four in ten." | 18 | 7.8 s |
| 4 | "Commit. Your Forecast shows how it would end right now. The real result waits for Reset." | 16 | 7.0 s |
| 5 | (silent) | 0 | 2 s |
| 6 | "Then the crowd resolves. The bravest join first, and each wave pulls in the next." | 15 | 6.5 s, then 3.5 s of chimes |
| 7 | "It tips, or it fizzles. If it only tipped because you joined, you were Pivotal." | 16 | 7.0 s |
| 8 | "Share a spoiler-safe comment, keep your streak, and come back tomorrow." | 11 | 4.8 s |
| 9 | "First Lantern. Light the way, or wait for the crowd?" | 10 | 4.3 s |

If the real result is not Pivotal, replace line 7 with the matching line from `demo-video.md` (for example "This time, the chain stopped short. I held out. Tomorrow brings another chance.") and keep it under 8 s.

**Delivery.** Calm and curious, close to the mic, not a trailer voice. The opener is a real question with a lift on "go first". Stress "others", "you" and "tomorrow". Give "Commit." its own beat. Say "Reset" as a plain word, not "UTC". Say "forty percent". Read line 6 slightly slower, then stop and let the chimes play. Line 9 ends on a gentle rise, not a shout. Do two full takes and one pickup of lines 1 and 9. Record the VO last, after the real clips are fixed, and time-fit each line to its shot instead of speeding it up.

## 3. Clips

### 3a. Claude / another agent can generate (no user needed)

Setup, once:

```bash
cd /shared/code/root/tipping-point && npm run build
python3 -m http.server 4173 -d dist/client &        # serves game.html, splash.html
mkdir -p /tmp/demo && cd /tmp/demo
npm i -D playwright@1.49.0 && npx playwright install chromium
```

Recorder helper `rec.mjs` (one call per clip). Playwright writes `.webm` (convert to mp4 with ffmpeg). `node rec.mjs <url> <w> <h> <seconds> <out>`:

```js
import { chromium } from 'playwright';
const [url, w, h, s, out] = process.argv.slice(2);
const b = await chromium.launch(); 
const c = await b.newContext({ viewport: { width: +w, height: +h }, recordVideo: { dir: out, size: { width: +w, height: +h } } });
const p = await c.newPage(); await p.goto(url); await p.waitForTimeout(+s * 1000);
await c.close(); await b.close();
```

Convert: `ffmpeg -i out/*.webm -r 30 -c:v libx264 -pix_fmt yuv420p -crf 18 clip.mp4`.

| ID | Clip | URL / file | Viewport | Duration | Use |
|----|------|-----------|----------|----------|-----|
| M1 | First visit, harbor and picker | `http://localhost:4173/game.html?mock&state=first` | 1920x1080 | 10 s | Shot 1 fallback |
| M2 | Choose today | `...game.html?mock&state=choose` | 1920x1080 | 12 s | Shot 3 fallback (drag the flag to 40% with `page.mouse` if recording interactively, otherwise use the keyboard: focus the slider and press ArrowRight four times) |
| M3 | Saved, likely Tipped | `...game.html?mock&state=forecast-tip` | 1920x1080 | 10 s | Shot 4 fallback |
| M4 | Replay (autoplays from Wave 1) | `...game.html?mock&state=replay` | 1920x1080 | 20 s | Shot 6 fallback. Trim to the final 10 s run. |
| M5 | Pivotal result | `...game.html?mock&state=pivotal` | 1920x1080 | 10 s | Shot 7 fallback |
| M6 | Joiner result and streak | `...game.html?mock&state=joined` | 1920x1080 | 8 s | Shot 8 fallback |
| V1 | Vertical set of M1, M3, M5 for a Shorts or Reels cut (optional) | same URLs | 1080x1920 | 10 s each | Optional |
| P1 | Prototype result reveal | `file:///shared/code/root/tipping-point/docs/prototypes/result-reveal.html`, then `page.click('button[data-k="pivotal"]')`, wait 16 s | 430x932 (phone), device scale 2 | 16 s | Optional shot 7 polish, only if shipped |
| A1 | Time-jump card | HTML card, `/tmp/demo/a1.html` (dark `#0e1526` background, Pixelify Sans, text "Reset · 00:00 UTC" in `#ffd285`, small line "Demo: Reset advanced on a test post") | 1920x1080 | 2 s (record 3 s, trim) | Shot 5 |
| A2 | End card | HTML card `/tmp/demo/a2.html` with "FIRST LANTERN", "Make your call on Reddit", real URL, lantern glow animation | 1920x1080 | 5 s | Shot 9 overlay (render with a transparent background, or over C0) |
| S1 | Captions | `demo-captions.srt` from section 4 | n/a | 56 s | Burn in or upload with the video |

Gallery for checking all states at once: `http://localhost:4173/game.html?mock&gallery`.

### 3b. The user must capture (needs real Reddit)

Record at 1920x1080, 30 fps in OBS with the mic muted, with 2 s of stillness at the start and end of each clip. Use a test post for C2 to C5 so the moderator Resolve works, and keep the "Test post" label visible.

| ID | Capture | Length |
|----|---------|--------|
| C0 | Quiet harbor plate in expanded view, no cursor movement (also used under the end card) | 8 s |
| C1 | Feed with the public post visible, tap the inline Play button, expanded view opens | 8 s |
| C2 | Today's Goal, drag the Threshold once to 40%, hold the sentence | 10 s |
| C3 | Tap Commit, saved state and Forecast on screen, countdown visible | 10 s |
| C4 | After mod menu "Resolve now" on the test post, reopen: full Cascade uncut, then the result card held 4 s | 20 s |
| C5 | Streak and "Post result comment" (tap once, wait for confirmation, show the real comment) then today's picker. Skip the tap if it fails. | 10 s |

Do C1 on the public post and C2 to C5 on the test post. The overlay in shots 5 and 6 discloses that.

## 4. Captions (`demo-captions.srt`)

```srt
1
00:00:00,200 --> 00:00:03,900
Everyone's waiting for someone else.
Would you go first?

2
00:00:04,200 --> 00:00:08,600
This is First Lantern,
a daily crowd game on Reddit.

3
00:00:09,200 --> 00:00:17,000
Each day, one Goal. Choose how many others
must join before you do. Forty percent: four in ten.

4
00:00:18,200 --> 00:00:24,900
Commit. Your Forecast shows how it would end right now.
The real result waits for Reset.

5
00:00:27,300 --> 00:00:33,800
Then the crowd resolves. The bravest join first,
and each wave pulls in the next.

6
00:00:37,300 --> 00:00:44,300
It tips, or it fizzles. If it only tipped
because you joined, you were Pivotal.

7
00:00:45,300 --> 00:00:50,100
Share a spoiler-safe comment, keep your streak,
and come back tomorrow.

8
00:00:51,200 --> 00:00:55,500
First Lantern. Light the way,
or wait for the crowd?
```

Re-time against the real take before burning in. Keep captions in the lower band, 40–48 px, clear of the picker and result.

## 5. Assembly checklist

1. Project: 1920x1080, 30 fps. Tracks, bottom to top: V1 picture, V2 overlays and cards (A1, A2, text), A1 VO, A2 game audio, A3 music pad (optional, only if self-made or properly licensed).
2. Lay the clips per section 1. Straight cuts only, cross-dissolve on shots 5 and 9. Do not cut inside the Cascade.
3. Place VO line by line at the starts in section 4. Shot lengths follow the audio, not the other way round.
4. Mix: VO at -3 dB peak. Game audio 12–18 dB under VO and ducked a further 6 dB while VO plays (sidechain or keyframes), then raised back to full during the 0:34–0:37 chime beat. Music pad -24 dB under everything, fade out by 0:56. Check on a phone speaker.
5. Add overlays and the SRT captions. Check the overlay never covers the picker, joined count or result.
6. Watch twice, once with sound and once muted. Confirm total length is 55–58 s, Reddit is identifiable by 0:09, and the accelerated Reset and simulated Townsfolk are disclosed.
7. Export MP4, H.264, AAC 192 kbps, 1920x1080, 30 fps, 12 Mbps VBR. Example: `ffmpeg -i master.mov -c:v libx264 -preset slow -b:v 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart first-lantern-demo.mp4`.
8. Upload to YouTube as Unlisted first and check playback in a private window, then set to Public. Upload `demo-captions.srt` as captions.
9. Paste the URL into the Devpost video field. Final check: opens signed out.

**Title:** First Lantern — Would You Go First? | Reddit Daily Game Demo

**Description:**
```
First Lantern is a daily crowd game that runs inside a Reddit post (Devvit Web).
Each day there is one Goal. You set a Threshold: "I'll join only if X% of others do."
At Reset the crowd resolves like dominoes, and you watch the Cascade light the harbor wave by wave.
It ends Tipped or Fizzled, and you may have been Pivotal.

Play: <REAL POST URL>
Code: https://github.com/psycocodes/first-lantern
Note: Reset was advanced on a test post for this demo. The crowd includes labelled simulated Townsfolk.
Built for Reddit's Game of the Day 2026 hackathon.
```

## 6. 30-second fallback cut

Use if time is short. Needs only C1, C3 and C4, plus the cards, all captured in one 10-minute session. No separate VO takes beyond 4 lines. Silent-safe through captions.

| Time | Shot | Source | VO |
|------|------|--------|----|
| 0:00–0:03 | Harbor plate, **Would you go first?** | C0 | "Would you go first?" (4 words) |
| 0:03–0:08 | Reddit feed to expanded | C1 | "First Lantern, a daily crowd game on Reddit." (8) |
| 0:08–0:14 | Threshold at 40%, Commit, Forecast | C3 (C2 trimmed to the first 2 s) | "Pick when you'll join. Commit." (6) |
| 0:14–0:16 | Time-jump card | A1 | none |
| 0:16–0:26 | Cascade and result | C4 | "The crowd resolves. It tips, or it fizzles." (8), then chimes |
| 0:26–0:30 | End card | A2 | "Light the way, or wait for the crowd?" (8) |

That is 34 words and 30 s. Drop the share, streak and Pivotal explanation first, and do not add music.
