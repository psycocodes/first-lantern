# Claude handoff: First Lantern demo motion assets

Copy the prompt below into Claude when it is available. Attach a still or clean capture from the current harbour, not an old mockup. This is an optional motion-assets task; the main game UI is being handled by other collaborators.

---

We are making a 57-second demo for **First Lantern**, a daily crowd game running inside Reddit. Players set a Threshold: “I'll join only if at least X% of others have joined.” At daily Reset the choices resolve in Waves. A Crowd can reach its target (Tipped) or stop short (Fizzled). Clearly labelled simulated Townsfolk are part of the Crowd. The main video will be real screen capture of the Reddit game.

Create two short editorial motion assets using the attached current harbour reference. Match its existing shapes, palette, warmth and typography. Keep the rendering style consistent with that reference; do not reinterpret it as a photorealistic scene. You own only the motion assets in a separate media working folder. You are not alone in the project; preserve other agents' work and do not change game source, package files or build config.

## Asset A: four-second opener

- 1920×1080, 30 fps, exactly 4 seconds (120 frames).
- 0–0.6s: the existing harbour visible immediately, slightly darkened only enough to support readable text. No black logo intro.
- 0.6–1.4s: one stylized lantern warms up, or use a restrained light pulse over a suitable light in the supplied reference. It is a metaphorical editorial hook, not a claim about recorded game state. No fake player count, score or success stamp.
- 1.0–3.6s: clear question: **Would you go first?** Keep the phrase on screen long enough to read. Use a simple fade or settle, no letter-by-letter scramble.
- 3.6–4.0s: hold a clean frame suitable for a cut to the real Reddit post. A very small camera push is acceptable; keep the composition calm.
- Narration over it: “Everyone’s waiting for someone else. Would you go first?” Leave enough visual space for it to feel like one question, not a feature montage.

## Asset B: six-second closer

- 1920×1080, 30 fps, exactly 6 seconds (180 frames).
- Reuse the same harbour treatment so the film feels continuous.
- Main title: **First Lantern**.
- Secondary text: **Make your call on Reddit**.
- Leave an optional line for the verified community URL; leave it out if none is supplied. Do not invent a subreddit or app slug.
- Settle the title within the first second, hold it readable for most of the clip, then use a short ending fade. No extra feature list.

## Delivery

Prefer directly usable H.264 MP4 clips without audio, named `hook.mp4` and `end-card.mp4`, plus the editable source and a still PNG of each. Full-frame opaque output is easiest to edit; transparent video is unnecessary. Use current provided/authorized assets or original vector/CSS work. If fonts are bundled, retain their notices.

If your environment cannot render video, deliver a self-contained local HTML animation and precise instructions for deterministic playback and OBS capture. State honestly that it is HTML/source, not a rendered MP4. Avoid unnecessary external services or dependency installation. The capture should play once, hold its last frame, and expose an explicit restart control outside the captured 1920×1080 region. An operator must be able to capture a full take without interacting over the artwork.

Do not generate gameplay, a fabricated Pivotal badge, extra human participants or a different game UI. Real Commit/Forecast/Cascade footage will be edited separately. No new mascot, complex 3D production, stock footage or social-media-specific vertical layout for this pass.

Timebox a first usable version to 20 minutes. A clean harbour plate, readable text and one warm light motion is sufficient. Return exact output paths and any capture limitations. Do not delegate this task further.

---

If Claude needs a reference, the recorder supplies `harbour-reference.png` or `06-harbour-plate.mkv` from the footage checklist in `demo-production-kit.md`. The exact timed gameplay storyboard is in `demo-video.md`. Capture the real footage in parallel; never block the main edit on this optional animation.
