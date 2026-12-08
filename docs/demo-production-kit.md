# First Lantern: recording and editing production kit

## The finished piece

A 57-second landscape gameplay demo with a cinematic opening, the player's real Reddit session, one narrator and a restrained closing card. The first question supplies the hook; the complete Cascade supplies the payoff. The game carries most of the video.

**Hook:** “Everyone’s waiting for someone else. Would you go first?”

**Visual identity:** the game's existing harbour, warm lantern light, readable type, water movement and one deliberate choice. Use the shipped game as the visual reference. A new photorealistic style, new 3D town or large mascot production would cost time and make the demo look unlike the playable post.

**Script:** [exact timed storyboard](demo-video.md) and [plain narration text](demo-voiceover.txt). The plain text contains only spoken words; pause after the Cascade explanation in the edit. The default outcome line describes possibilities, so no special badge is required.

**Ready tools:** OBS, Kdenlive and FFmpeg were found on this machine. This document is a production plan; it does not claim any recording or export has been made.

## 1. What to collect, and where it comes from

Keep raw media outside the source repository in a working directory such as `~/Videos/first-lantern-demo/`, with `raw/`, `voice/`, `motion/`, `project/` and `exports/` folders. Filenames below are a capture checklist, not existing assets. Keep all inputs together so the editor project can be reopened without missing media.

| Asset / suggested filename | How to obtain it | Required? |
| --- | --- | --- |
| `01-reddit-entry.mkv` | OBS capture of real Reddit post title, inline game, click into expanded mode | Yes |
| `02-choice.mkv` | Today's Goal, deliberate Threshold selection at 40%, its explanation held readable | Yes |
| `03-commit-forecast.mkv` | Successful real save, provisional Forecast and countdown; same test session as choice | Yes |
| `04-cascade-result.mkv` | Same account/post after its moderator test Reset; one complete replay and final personal outcome | Yes |
| `05-return-loop.mkv` | Actual Streak, result-comment button or real posted result, then today's picker | Yes; actual comment posting is optional |
| `06-harbour-plate.mkv` | 10 seconds of clean harbour at matching lighting, cursor parked outside the picture | Yes; can supply both opener and closing background |
| `harbour-reference.png` | Still exported from clean footage, or a screenshot of the same current scene | Only if Claude makes motion assets |
| `voice-take-01.wav` / `voice-take-02.wav` | Your separate mic/phone recording of the plain script | Yes; choose one primary take |
| `room-tone.wav` | Five seconds of the same quiet room without speech | Useful for seamless audio edits |
| `hook.mp4` and `end-card.mp4` | Claude's 4-second opening and 6-second closing, matching the current scene | Optional |
| `first-lantern-demo.srt` | Captions aligned after the narration edit; review every line and number | Yes, or equivalent captions burned into the video |
| `first-lantern-demo.mp4` | Final 1080p/30 H.264 + AAC export from Kdenlive | Yes |

Game sounds are already synthesized in `src/client/game/harborAudio.ts` and used by replay. Capture the actual playback through OBS when supported. Source code confirms the sound system exists; actual Reddit playback still needs a test recording. No music library, voice actor, separate SFX pack or new game feature is needed.

## 2. Divide the work

**You / psycocodes:** record screen clips, record the voice, assemble the edit, review/export, upload the public video and add its link to Devpost. Retain the final project and raw clips.

**Lunatic:** supply verified live URLs, check the uploaded version, prepare the isolated test post, ensure the account can Commit, advance only that test session's Reset, and help capture a genuine personal result. He also resolves any game-audio or result-rendering failure. Keep the judging post working.

**Claude when available:** create only the optional hook and closing motion from the current visual reference. Use [the self-contained brief](demo-claude-brief.md). Give Claude the still/plate and the exact reference names. Do not wait for Claude to begin gameplay recording.

**Astra, if available:** a quick review of title legibility, crop and colour consistency. UI changes during recording are a coordination decision: record a coherent uploaded version rather than mixing visibly different builds.

## 3. Ninety-minute production schedule

These are estimates, not a new deadline. Keep the existing 07:15 IST team hard stop and allow upload/processing time before it. If time is tighter, use the short path below.

| Elapsed | Work | Exit condition |
| --- | --- | --- |
| 0–10 min | Lunatic verifies Reddit session; you make a 10-second OBS audio/video test and rehearse the script | Correct window, readable game, playable file, known result path |
| 10–30 min | Record required gameplay clips, including the test Reset; Claude can work on motion independently | Complete choice → save → Forecast → same-session result sequence exists |
| 30–40 min | Pick result wording and record two voice takes | One clear narration take; actual percentage and outcome agree |
| 40–60 min | Build plain gameplay edit to 57 seconds in Kdenlive | Full video works even with no optional motion assets |
| 60–75 min | Mix sound, add captions and integrate Claude assets if ready | Voice clear; Cascade readable; captions correct |
| 75–90 min | Export, phone-size/muted review, public upload and Devpost link | Export under 60 sec; public video accessible; URL saved in submission |

Upload/transcoding can take longer than this estimate, so start a workable first export early. Do not spend the buffer on a second animation style.

## 4. Prepare the live game before pressing Record

1. Open the actual Reddit post, not localhost or `?mock`. Keep the browser context visible for the entry shot. Hide notifications, unrelated tabs and recording controls from the captured region.
2. Lunatic creates an isolated moderator test post for the full-loop section. Check account identity and game state once. Same account, post and submitted Threshold must lead to the personal outcome shown.
3. Pick Nighttime in the existing lighting control if it best communicates the lantern identity. Keep the setting stable across takes. Enable Sound explicitly before recording, then restart Replay where appropriate; turning on sound halfway through a replay may omit earlier cues.
4. Rehearse a 40% choice. If a different Threshold is used, update both script and visual fraction. A Pivotal result is a bonus, not a recording requirement.
5. Capture Commit and Forecast before Lunatic advances the test Reset. Reopen afterward for the result. Use the overlay **Test post · Reset advanced for demo** over the test demonstration. The normal daily Reset remains 00:00 UTC.
6. If only Townsfolk history is available, it can demonstrate the Crowd, but it is not the player's own historical result. Record a personal test result for the personal-outcome section or remove that claim from the voiceover.

## 5. Screen recording, step by step

Open OBS. Set the canvas/output to 1920×1080 and frame rate to 30 fps. Choose the hardware encoder if its test output is stable. Add a browser window-capture source where supported; otherwise use the session's supported display source and crop to the browser.

Frame the game large enough to read. A full-desktop 1080p recording with a tiny browser is poor source footage. Keep Reddit context in the opening, and use closer crops for the choice/result. Do not stretch the image or fake a phone frame around desktop footage.

Use MKV for capture. OBS recommends it for recoverability and can remux through File → Remux Recordings for editors needing MP4. [OBS recording guide](https://obsproject.com/kb/standard-recording-output-guide)

Mute the mic while capturing visuals; keep game audio separate from voiceover. If multitrack recording takes time to configure, record game audio with the screen and record narration independently afterward. Test the file, not just OBS's meters. If the desktop source captures a meeting or music app too, stop those sources first.

For each clip, settle the cursor, wait two seconds, do one deliberate action, then wait another two seconds. Capture the Cascade in a single take. Do not drag the slider back and forth to demonstrate all eleven values. Record one extra full replay for editing flexibility. A visibly smooth 30 fps capture is preferable to a stuttering 60 fps one.

## 6. Voice recording

Use your own voice: friendly, curious and unhurried. No trailer growl. Ask the first question as if asking one person. Give Commit a short beat. The last question is an invitation, not a shout.

Record in a quiet room, away from a fan or open window. Keep a steady microphone distance; place it slightly off the direct breath path. A phone voice recorder is fine if it sounds cleaner than the laptop mic. Prefer WAV/48 kHz if available; a clean native recording is more useful than spending time converting formats before capture.

Record five seconds of room tone, a complete take, a second take, then pickups of the first and last lines. Leave approximately one second between paragraphs. The voice file can be longer than 57 seconds because the editor removes the gaps. Do not rush to make the raw take fit; the target is the final edit.

Check the words “forty”, “Forecast”, “UTC” and “Pivotal”. Speak percent as a word and UTC as three letters. Record without game audio playing through speakers. Do not use aggressive noise reduction that makes the voice watery.

## 7. Claude's contribution: useful motion, bounded scope

Hand over a current harbour still/plate, this storyboard, exact First Lantern spelling and any current brand assets. Claude should deliver editable source plus locally rendered MP4 clips when possible; an HTML animation alone is not a ready video asset. If only HTML is feasible, it can be captured separately with OBS and trimmed, while the actual Reddit gameplay remains the majority of the demo.

Requested opening: quiet harbour, one warm lantern, a small light ripple or restrained camera move, and **Would you go first?**. It introduces the premise rather than depicting a fake gameplay result. Requested closing: same scene, First Lantern title and **Make your call on Reddit**.

Limit Claude work to these two assets. If no footage/reference is available, ask for matching typography and a simple lantern motif rather than an invented version of the game. Motion should be original, low complexity and visually continuous with the shipped harbour. The self-contained prompt specifies frame timing and delivery.

## 8. Edit in Kdenlive

1. Create a 1080p/30 project, save it under `project/`, and import all chosen media.
2. Arrange tracks: V1 real gameplay; V2 optional motion/crops; V3 labels and titles; captions above all. A1 narration; A2 game audio; A3 optional very quiet ambience. Track names are an organizational suggestion, not a required template.
3. Place the chosen voice paragraphs first using the storyboard markers: 0, 4, 9, 18, 25, 27, 36, 44, 51 and 57 seconds. Preserve space around the question and Cascade reveal. Fine-tune within the sections based on the actual read.
4. Lay matching gameplay beneath each sentence. Use the editor's transform/crop controls for a modest close-up of 40%, saved Forecast and final outcome. Keep the full scene, Wave counter and target visible during the Cascade.
5. Trim loading and pointer travel. Keep the causal order and confirmation visible. A time-jump label compresses the wait; a direct cut should not imply immediate production resolution.
6. Use cuts and at most a short dissolve at the time jump. The quiet moment before the Cascade outcome is more valuable than another transition effect.
7. Add only the essential labels: opener; Forecast ≠ final; test-Reset disclosure; labelled simulated Townsfolk; closing CTA. Do not stack title, full captions and another feature paragraph at once.
8. Add complete English captions after narration timing is stable. Keep them in one consistent band, over a high-contrast backing, with no overlap on controls or result text. In a 1080p export, 40–48 px is a starting size; test the rendered file at phone size.
9. Mix audio using the plan below. Watch the whole cut once before importing optional animations. Claude assets should replace the opening/closing slots, not extend the duration.
10. Render MP4-H264/AAC at 1080p/30. Kdenlive exposes full-project and selected-zone rendering; ensure you render the intended 57-second video, not an accidental longer timeline. [Kdenlive rendering manual](https://docs.kdenlive.org/en/exporting/render.html)

If the narration takes longer than expected, remove an optional explanation or shorten the share segment. Do not speed the voice or the real Cascade to chase a number. Keep the full export below one minute.

## 9. Sound design and mix

The audio arc is **quiet → small decision → gathering response → brief anticipation → resolution**. Use the game's sound identity, not an unrelated epic trailer track.

| Section | Sound | Mixing/edit instruction |
| --- | --- | --- |
| 0–4 sec | Tiny warm lantern click/chime, very quiet harbour texture | Optional editorial opener cue; let the spoken question dominate |
| 4–18 sec | Actual UI step sound when the selection changes | Keep subtle; no sound effect on every mouse move |
| 18–25 sec | Actual successful-save acknowledgement | Match the real confirmation, never the request start |
| 25–27 sec | Fade down ambience during the time jump | No alarm, fake ticking countdown or huge whoosh |
| 27–36 sec | Actual Wave chimes, small personal accent if present, final cue | Reduce narration early enough to hear the real held beat and ending |
| 36–51 sec | Real result tail then very low ambience | Spoken explanation stays clear; no extra victory sting over Fizzled |
| 51–57 sec | A single gentle brand chime, if available | Fade out after the final question; no audio beyond the export end |

The existing synthesis supplies wood-like clicks, soft pitched Waves, an ascending personal accent and different Tipped/Fizzled endings. Capture those rather than recreating the app's entire soundtrack. Optional opening/closing chimes can be derived from owned game audio or original synthesis, clearly serving editorial branding rather than a fake recorded event.

Start with narration peaks around -6 to -3 dBFS, with no clipping; game sound roughly 12–18 dB quieter than the voice while it is speaking. These are practical starting points, not a delivery standard. By ear, ease the game sound up slightly in the silent Cascade beat, then down for narration. Use short fades to avoid cut clicks. If a loudness meter is already available, around -16 LUFS integrated and true peak at or below -1 dBTP is a reasonable web-video mix target, not a contest requirement. Do not install tools solely to hit it.

Music is optional and the first audio layer to cut. Your voice, chimes and silence are enough. Test on laptop, headphones and phone: the question and rule must be intelligible everywhere. Also watch muted—the captions and footage should still explain the game.

## 10. Export, review and submit

Keep a first working export before decorative polish. Target 57 seconds, with a margin below 60. Confirm actual rendered duration rather than trusting the timeline. Check final frames, audio tail and unused media far to the right of the edit.

Before public upload, verify: First Lantern name, actual Threshold/fraction, readable conditional sentence, successful save, provisional Forecast, disclosed time jump, Townsfolk label, genuine result and no invented Pivotal badge. Ensure any comment action shown is user initiated. Avoid exposing unrelated private browser content in the frame.

Upload the MP4 publicly to YouTube or Vimeo. Title: **First Lantern — Would You Go First? | Reddit Daily Game Demo**. Description: one sentence about the daily game, the verified playable public Reddit post and the repo URL. Confirm public playback, wait for a readable processed rendition and paste the link into Devpost's Video demo link. The official requirements specify under-one-minute video and public hosting. [Hackathon rules](https://redditgameofday2026.devpost.com/rules)

## 11. Thirty-minute emergency path

- 0–10 minutes: capture real Reddit entry, choice/save/Forecast and full test result. Collect one harbour plate from the same footage.
- 10–15: record the voice once, then repeat only bad sentences.
- 15–25: simple cuts and readable captions. Reuse the plate with text for opener/closer. Skip custom animations, music and comment navigation.
- 25–30: export and review; start upload immediately. Platform processing may take extra time, so protect that buffer.

The minimum successful video is genuine gameplay, a comprehensible choice, a finished Cascade and a reason to return. Claude's assets should enhance an already working cut.
