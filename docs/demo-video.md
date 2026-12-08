# First Lantern: 57-second demo video

## Creative direction

Open on the tension: **“Everyone’s waiting for someone else. Would you go first?”** A quiet harbour, a small choice, then the Crowd responds. Show the payoff early enough that someone who watches only the first half understands why this is a game.

Use real footage of the game running inside Reddit. One calm, curious human narrator is enough. No presenter introduction, webcam, logo-only opening, character voice or technical stack narration. Let the harbour and the Cascade supply the personality.

Target 57 seconds including the end card. The official rules call for a video under one minute, functioning-device footage and a public upload. The Devpost form accepts YouTube or Vimeo. [Official requirements](https://redditgameofday2026.devpost.com/rules)

## Edit timeline and exact voiceover

Times are editorial targets. Record at a natural pace, then fit each phrase to its shot. Keep the final export under 60 seconds; do not speed up speech to force it in.

| Time | Exact narration | Footage / action | Editorial overlay |
| --- | --- | --- | --- |
| 00:00–00:04 | “Everyone’s waiting for someone else. Would you go first?” | Tight crop of the quiet real harbour. Start the game imagery immediately; show a little movement, not a black title screen. This can be a teaser from the same recorded session. | **Would you go first?** |
| 00:04–00:09 | “This is First Lantern, a daily crowd game inside Reddit.” | Cut wide enough to identify the real Reddit post and its First Lantern title. Click the inline CTA and show expanded mode opening. | **First Lantern · A daily crowd game** |
| 00:09–00:18 | “Each day, one Goal. Choose when you’ll join. Forty percent means: once four in ten others have.” | Show today's Goal, select Today’s call if necessary, then deliberately move the Threshold once to 40%. Hold the readable conditional sentence. Keep picker and Goal in frame. | **One Goal. Your condition.** |
| 00:18–00:25 | “Commit. Your Forecast shows what would happen now. The real outcome waits until Reset.” | Click Commit at 40%. Show server-confirmed saved state, Forecast and countdown. Allow the success state to remain legible. | **Forecast ≠ final result** |
| 00:25–00:27 | “At midnight UTC…” | A short time-jump card or subtle dissolve. If this is the moderator test, disclose it here and retain the test label during its result footage. | **After Reset · 00:00 UTC** / **Demo: Reset advanced in a test post** |
| 00:27–00:36 | “…the first players join. Their choices can bring others with them.” | Reopened result on the same test post and account. Run the complete Cascade without cuts inside it. Keep the Wave counter and target visible. Finish the sentence early and leave roughly 2 seconds to hear the chimes and see the held beat. | Small: **Crowd includes labelled simulated Townsfolk** |
| 00:36–00:44 | “Your choice can tip the balance. Come back to see whether you joined, held out, or were Pivotal.” | Hold the actual final state and personal outcome. This narration explains possible outcomes; crop toward the real result. Only feature `You tipped it` if it is genuinely present. | **Tipped** and, only if earned, **Pivotal** |
| 00:44–00:51 | “Share your result, keep your streak, and return for a new Goal tomorrow.” | Show the personal result and Streak. Either post the result once via the explicit action and show the real comment, or show the labelled Post result comment button without clicking. Return to Today’s call. | **Your call today. Your Cascade tomorrow.** |
| 00:51–00:57 | “First Lantern. Will you light the way, or wait for the crowd?” | Hold the harbour with today's picker, then a simple title/CTA over the same scene. | **FIRST LANTERN** / **Make your call on Reddit** / actual short community URL, once verified |

### Alternate result lines — select after rehearsal

The main line explains possible outcomes and can accompany either a Tipped or Fizzled result. To make the take more personal, replace the entire 36–44 second line with ONE of these only after checking the recorded result:

- Tipped, ordinary Joiner: “The Goal tipped. I joined in Wave [actual Wave]. Tomorrow, a new Goal brings a new choice.”
- Tipped, actual Pivotal badge: “The Goal tipped. Without my choice, it would have failed. That’s what makes a player Pivotal.”
- Fizzled, Holdout: “This time, the chain stopped short. I held out. Tomorrow, a new Goal brings another chance.”
- Fizzled, Joiner: “This time, the chain stopped short. I joined before it stopped. Tomorrow brings another chance.”

Read only the matching line, substituting the actual Wave number. Do not show a Pivotal badge as earned for an ordinary result.

Do not replace a Fizzled recording with a fabricated Tipped graphic. Do not claim the player was “domino number fourteen”: the data groups participants into simultaneous Waves, not a unique order within a Wave.

## Production roadmap

Follow [the production kit](demo-production-kit.md) for the asset list, recording order, editing steps and time budget. Give Claude [the motion brief](demo-claude-brief.md) for the optional opening and closing animation. This timeline and its matching `demo-voiceover.txt` remain the script source of truth.

## Narration performance

Record one person, conversationally, with quiet confidence. The first question should sound curious, not like a trailer announcer. Emphasize **you**, **others**, and **tomorrow**; give “Commit” its own little beat. Say UTC as letters. At 40%, say “forty percent”, not “four zero”.

Make two full takes and one pickup of the opener/closer. Leave a second of silence between lines for editing. Record the voiceover after the usable footage is known, especially the outcome line. Aim for approximately 140–150 spoken words per minute, with the planned pauses; do a timed read before final recording.

A headset or phone microphone in a quiet, soft-furnished room is sufficient. Keep the distance steady, avoid pointing the microphone directly into breath, and use headphones when monitoring game audio. Leave clean room tone at the start. Do not record narration over laptop-speaker playback of the game.

## Footage capture plan

### 1. Lunatic prepares the live recording session

- Supply the exact public demo post URL and confirm the uploaded version matches the visuals being recorded. Local `?mock` mode is for rehearsal; the submitted gameplay footage should demonstrate Reddit.
- Keep the public judging post available. Use **Create a First Lantern test post** for the accelerated full-loop recording; its server state is isolated from production.
- Use the same test account and post for Commit, Forecast and the resolved personal outcome. The moderator Resolve now action works on a test post, not the normal production post. Use it after recording the save/Forecast, then reopen the test post.
- Verify the UI actually offers Post result comment for that account. Yesterday's seeded Townsfolk-only history is not the account's personal result.
- Rehearse once to find the exact result and Wave duration. A 0% starter or Pivotal outcome is desirable only if genuine. Do not delay recording to chase a special badge; the normal Joiner/Holdout loop is enough.
- The script uses 40% because its meaning is easy to explain. If rehearsing another choice gives a clearer real result, update the percentage, fraction, on-screen choice and narration together.
- Set Harbor lighting to Nighttime once before recording if that best shows the lanterns. Keep lighting consistent across cuts. Enable Sound from its button if the current Reddit client supports it; do not assume audio starts automatically.

### 2. psycocodes records six clips

Record each clip with 2–3 seconds of stillness before and after the action. Capture full-resolution source footage; make close-ups during editing rather than repeatedly changing browser zoom.

1. **Reddit entry:** public post visible, then inline CTA → expanded game, approximately 10 seconds raw. Capture the title/context clearly enough to establish the platform.
2. **The choice:** today's Goal → one deliberate move to 40% → readable conditional explanation, approximately 12 seconds raw.
3. **The receipt:** Commit → successful save → Forecast → Reset countdown, approximately 12 seconds raw. Never cut before proof the save succeeded.
4. **The payoff:** after Lunatic advances the isolated test Reset, reopen → Last night if needed → entire replay → final result held for 3 seconds, approximately 15 seconds raw. Keep this sequence coherent with the prior test-session clips.
5. **The social/return loop:** actual outcome and Streak → Post result comment action or its visible button → today's Goal, approximately 12 seconds raw. Posting is optional for filming; if performed, tap once and wait for confirmation before showing the actual comment. Omit the post action if it fails.
6. **The closing plate:** quiet harbour or final picker, no cursor movement, 8 seconds raw. Also keep a clean quiet-harbour section for the opening question.

The opening Reddit-context clip can come from the public post while the accelerated demo uses the isolated test post. Keep **Test post · Reset advanced for demo** visible on the accelerated section; do not edit two different sessions into a claim that production Reset happened early.

### 3. OBS setup

Recommended production defaults for this video: 1920×1080 landscape, 30 fps, no webcam. Use the available hardware encoder if stable. Capture the browser window instead of the whole desktop where supported. If the window cannot be captured in the current Linux session, use the available display-capture source and crop the desktop out.

Set the real browser window so the expanded app is readable and important UI fits. Establish Reddit context in the wide shot, then use modest crops to emphasize the Threshold, Forecast and final result. Keep the full Cascade composition visible during the replay. If text is too small, improve the source framing rather than exporting a tiny full-desktop capture.

Create separate game-audio and narration tracks if practical; record clean visuals first and add the voice later. In OBS, mute the mic during visual capture. Check the audio meters and do a ten-second test recording before the actual takes. Disable desktop notifications and close unrelated tabs. Record actual app sound only when playback works; do not add fake success sounds over a failed action.

OBS recommends MKV recording and supports remuxing via File → Remux Recordings for MP4 workflows. [OBS recording guide](https://obsproject.com/kb/standard-recording-output-guide) · [OBS setup and test recording](https://obsproject.com/kb/quick-start-guide)

## Sound and edit treatment

Use the app's owned/generated sound cues as the identity: soft step, save acknowledgement, Wave chimes, final resolution. Keep the voice clearly above them; start the game audio about 12–18 dB below narration and adjust by listening on a phone speaker. This is an audition starting point, not a loudness standard. Avoid clipping and sudden changes in level.

Drop ambience under every line. Let the Wave chimes breathe for the short narration-free beat during the Cascade. No extra music is necessary. If music is added, use material the team has rights to and keep it secondary. The contest requires authorized material in the demo as well as the game. [Official rules](https://redditgameofday2026.devpost.com/rules)

Use straightforward cuts. Restrict editorial text to one short message at a time, separate from the full narration captions. Keep captions in a consistent lower band where they cannot obscure the picker, joined count or result. A 1080p export can use roughly 40–48 px caption text as a starting point; test at phone size. Let the first question and final title be larger.

Add accurate English captions after picture lock. The file `demo-voiceover.txt` is the narration text, not a timed subtitle track; generate/review subtitle timing against the actual take. Captions make the pitch understandable with sound off. Avoid decorative wipe transitions, stock crowd footage, terminal recordings and fast feature montages.

## Review before upload

Watch the exported file from beginning to end, once with sound and once muted:

- Total duration is 57–59 seconds, including every title and fade.
- Reddit is identifiable near the beginning, with actual running-game footage.
- A viewer can answer: what am I choosing, what does Commit do, what does Forecast mean, and why come back?
- The Threshold, fraction and narration match; Forecast is not called the final result.
- The accelerated Reset is disclosed. Human participants and simulated Townsfolk are not conflated.
- Result, personal points and Pivotal claims agree with the recorded game; the Cascade itself has no misleading jump cuts.
- Streak is described as participation, never as consecutive wins.
- Captions are readable at phone size and don't cover controls. The quiet beat still makes sense muted.
- Title and visible branding say First Lantern. End-card URL is real, not a placeholder.

Export H.264 video with AAC audio in MP4 at 1080p/30 as a practical delivery choice. Publicly upload to YouTube or Vimeo and paste the video URL into Devpost's Video demo link. Confirm public playback without being signed in. Suggested upload title: **First Lantern — Would You Go First? | Reddit Daily Game Demo**.

## If recording time runs short

Keep the opener, real Reddit entry, choice → save → Forecast, labelled test Reset, full Cascade and closing CTA. Drop the comment interaction, badge explanation, extra transitions and music first. If audio capture is unreliable, use the narrator plus accurate captions; avoid blocking the submission on sound polish.

## Handoff status

Script and capture plan are prepared from the checked-out build. Recording, voiceover, editing and uploading are still to do. No video or sound files have been recorded by this document. The final Reddit URL and the real recorded outcome determine the last production choices.
