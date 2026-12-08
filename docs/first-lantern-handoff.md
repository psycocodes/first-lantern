# First Lantern: rename and design handoff

The user chose **First Lantern**, replacing Tipping Point. GitHub has been renamed to https://github.com/psycocodes/first-lantern and this checkout's origin updated. README, PRD, Devpost draft, final UX report and AGENTS now use the new name. Historical research notes retain their original titles.

## Lunatic: app and Reddit integration

1. Replace visible branding in `src/server/index.ts`: daily post title, moderator test title, and error prefix. Review share text for First Lantern branding. Preserve the Threshold, Cascade, Tipped/Fizzled, scoring and Reset semantics.
2. Update menu labels in `devvit.json`. Investigate Devvit display-name settings separately from the registered app identifier. The GitHub rename does not rename the Devvit app. Preserve the installed app's identity until you verify a supported rename; a new identifier may target another app and installation.
3. Update `package.json` package name to `first-lantern` and matching root metadata in the lockfile as appropriate. You own those files.
4. Check existing public demo post titles and listing text, plus any scheduler-created posts. Retain the working installation, Redis data and test/demo access. Do not rename Redis keys, CSS classes or internal symbols for cosmetic consistency.
5. Upload and playtest per the existing workflow. Supply the verified app listing and public post URLs for Devpost; URLs need not contain first-lantern to be correct. Do not submit for App Review.
6. Follow the cue sheet and audio acceptance checks in `reports/final-ux-report.md`. Reframe the sonic story as one lantern becoming many: intimate wooden/lantern clicks, rising Wave energy and a warm final bell. Sound remains opt-in and silent play complete.

Done when the app's visible server-generated branding uses First Lantern, existing game data still works, and the real post passes inline/expanded checks. Report any retained technical identifier explicitly.

## Astra: UI direction and visible rename

You own the visual decisions. First Lantern gives you a clearer story: **one small light can bring the harbour together**. Use it to refine the existing direction; a complete redesign is optional, not required.

- Rename the mastheads in `src/client/screens/Splash.tsx` and `Game.tsx`, and document titles in `src/client/splash.html` and `game.html`. Search all player-visible copy for the old product name. A phrase such as “at the tipping point” can remain if it describes tension rather than the brand.
- Consider a single unlit/lit lantern for the mark. Keep it legible at inline size and avoid a detailed illustration in the wordmark.
- Let a selected flag or lantern communicate the player's condition; reserve the actual spread of lights for a resolved Cascade. A preview must not masquerade as today's live Joiners.
- At each Wave, light another group of windows or lanterns. First Lantern is an identity, not a promise that there is exactly one First Domino; a Wave can contain multiple Joiners.
- Tipped can reveal a connected warm harbour; Fizzled should settle into a quiet incomplete pattern, without mocking Holdouts. Personal score and collective success remain distinct.
- Prefer one warm light accent against the existing night scene, with readable text and clear controls. Avoid stacking glow effects that lower contrast. Keep reduced-motion equivalents and a visible final frame.
- If useful, a silent lamplighter can provide one contextual hint. Keep Commit reachable and preserve all core actions without a mascot.
- Coordinate the Sound off/on toggle and visual cue timing with Lunatic before editing shared files.

Suggested pitch: “Will you light the way, or wait for the crowd? Make your daily call, then return to watch the community’s choices cascade. One brave player can change the outcome.”

Done when the new title fits mobile inline, desktop inline and expanded, cold players understand the choice, and any new Cascade visuals match real Wave state. Keep the ten-second Commit goal and avoid blocking tutorials.

## Submission owner

Change the Devpost project name to First Lantern, replace the old name throughout the story, and use https://github.com/psycocodes/first-lantern as the source link. Update the thumbnail, gallery and video title/captions to match the final shipped UI. Use Lunatic's verified app listing and live post URLs; a repository rename alone does not change either. The original-game answer stays No, with N/A for the original-game URL.
