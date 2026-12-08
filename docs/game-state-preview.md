# First Lantern: state and sound review

Open `http://localhost:4173/game.html?mock&gallery` while the built client is served on port 4173. This is the actual React game with deterministic sample data, not a separate HTML design mockup. It never saves or posts to Reddit. Production API routes and scoring are unchanged.

The state room has 17 scenarios: first visit, choose today, saved Tipped forecast, saved Fizzled forecast, Reset approaching, opening the result, paused Wave, held beat, five personal scoring outcomes, no history, loading, connection failure, and save failure. Choose mobile, small mobile, or desktop; restart any scenario. Direct links use `game.html?mock&state=pivotal` (or any scenario ID in `src/client/mockStates.ts`).

## Result review

Start with **Open your result**: recorded Waves build to the held beat, then the final result. **Paused Wave** and **The held beat** let us inspect the animation without racing the timer. Resume continues the actual replay. Final outcomes are computed with the shared resolver:

- Pivotal Joiner: +25
- Tipped Joiner: +10
- Tipped Holdout: -5
- Fizzled Joiner: -10
- Fizzled Holdout: +5

The ending groups the verdict, Wave history, replay control, personal outcome and points. A single action moves to today’s Threshold. The countdown is visible on mobile. Shared margins, safe-area padding, larger controls, reserved status-message space and responsive console spacing reduce layout jumps.

## Sound direction and review

Use the sound audition buttons below the preview, or enable **Sound on** inside the game for synchronized playback. Keep one source on at a time. Sound is opt-in.

- Threshold: a short pitched wooden tick; endpoints have a light glass accent.
- Save: a three-note ascending lantern signature.
- Wave: wood attack plus glass/bell note; later Waves add a quiet offbeat answer.
- Your lantern: a higher three-note accent.
- Tipped: the save signature expands into an octave resolution.
- Fizzled: a short descending phrase, gentle rather than punitive.
- Existing shoreline ambience stays quiet; compression limits the layered peaks.

For animation decisions, compare the held beat before the tip mark, the personal lantern accent, and the final reveal with sound both on and off. Keep the harbor readable and the main action stable. Reduced-motion playback remains available through the operating-system preference.

## Verification and release

Typecheck, all 11 tests, and production build pass. Local browser checks cover commit, result-to-today, initial-error retry, and save-error retry. Representative states fit 320x568, 360x640, 1100x760 and 740x420 without document overflow. The gallery exposes all scenarios for manual visual and listening review. Audio cue buttons were exercised, but subjective loudness and timing still need a headphone/phone-speaker listen.

Live Reddit playtest remains outstanding: test inline and expanded, audio activation, pause/mute, and a real Reset before release. This local state room does not prove Reddit persistence or publication.
