# Tipping Point: final UX report and Lunatic handoff

Prepared 9 December 2026. This consolidates the three existing research notes; it is a design recommendation, not a claim that these changes are implemented or tested on Reddit. Astra owns the visual treatment. Lunatic owns replay, server integration and the sound investigation below. PRD.md remains the authority for game rules.

## 1. The decision

Make one small action feel consequential: **choose when you would join, see what that choice means now, and return to watch what the Crowd actually did.**

The product has two payoffs: today's Commitment receipt and tomorrow's resolved Cascade. Both need a clear ending. More mechanics, a mandatory tutorial or a large mascot system would distract from this loop. The priority is comprehension → successful Commitment → believable Forecast → memorable Cascade → next Commitment.

### Research inputs

- [Daily loop and hooks](../research_notes/Daily%20game%20UX%20hook%20flows/daily_loop_and_hooks.md): delayed payoff, streaks, sharing and anticipation.
- [Onboarding and mascots](../research_notes/Daily%20game%20UX%20hook%20flows/onboarding_and_mascots.md): contextual learning, guide characters and explaining a Threshold.
- [Reddit and Devvit games](../research_notes/Daily%20game%20UX%20hook%20flows/reddit_devvit_games.md): community hooks, platform constraints and sharing.

Evidence is uneven. The notes include controlled studies, first-party product reports, interviews, snippets and conjecture. This report uses the stronger findings for direction and treats game-specific effects as hypotheses. It does not promise retention gains or repeat unverified winner/player-count claims.

## 2. What the research supports

**Teach through the action.** A study across three games and over 45,000 players found tutorial benefits depended on complexity; forced sequences did not improve engagement in those games. This supports a non-blocking explanation beside our unfamiliar choice, rather than a mandatory walkthrough. It does not establish that all help buttons are harmful. [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)

**Make abstract conditions visible.** Nicky Case's interactive work explains contagion through conditional language and visible changes in a crowd. Borrow the principle: the player changes a condition and immediately sees what it means. Its network model is not identical to our global Crowd resolver. [The Wisdom and/or Madness of Crowds](https://ncase.me/crowds/)

**Celebrate completion briefly.** Duolingo reports improved seven-day retention following a streak celebration change. That is evidence from its product, not an expected uplift for this game. Our application is a short acknowledgement after a successful save, with Streak tied to participation. [Duolingo's habit research](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)

**Let the shared outcome create conversation.** Reddit's own retrospective describes social dynamics emerging from simple trust decisions and also describes confusion from unexplained anticipation. Our return hook should name both the event and its time. [Reddit: Circle of Trust retrospective](https://redditinc.com/news/looking-back-at-r-circleoftrust)

**Characters should support, not interrupt.** Microsoft Research's Clippy analysis describes the disruptive mediator problem. A harbour character can supply warmth at natural pauses; it should never delay a slider, save or replay. There is no verified evidence here that a mascot raises casual-game retention. [Microsoft Research](https://www.microsoft.com/en-us/research/publication/intelligent-failures-clippy-memes-and-the-limits-of-digital-assistants/)

## 3. The complete player journey

### A. Feed / inline: understand the invitation

Show today's Goal, one sentence of context, the real Commitment count, and one large action. Suggested rule: **“Choose how many others must join before you do.”** Suggested CTA: **“Make your call →”**. For someone already committed: **“Open your 40% call →”**.

Yesterday's resolved scene can provide a lightweight moving example, clearly labelled as yesterday. It must not appear to be today's actual progress. Keep the inline card silent and avoid drag interactions or nested scrolling. Open expanded mode directly from the trusted click, as required by the platform entrypoint guidance. [Devvit view modes](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/view_modes_entry_points), [launch customization](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/launch_screen_customization)

### B. First expanded visit: act within ten seconds

Keep the Goal, Threshold choice and Commit action immediately understandable. Explain the concept adjacent to the picker:

- 0%: **“I'll go first.”**
- 40%: **“I'll join once at least 4 in 10 others have joined.”**
- 100%: **“Only after everyone else joins.”**

“4 in 10” expresses a proportion; it does not claim the Crowd has exactly ten members. If retaining the current headcount, label it **“With the Crowd so far…”**, because the denominator can change before Reset. Keep the headcount consistent with all Townsfolk plus real players, excluding the player.

A preview while dragging illustrates the selected condition only. It must not look like an actual Cascade or a live distribution. Use a flag or ghosted markers to distinguish it from resolved Joiners. Zero remains a valid saved Threshold; never use truthiness to detect a missing Commitment.

Do not make viewing yesterday a prerequisite to Commit. The PRD asks for an immediately visible replay on first open; Astra and Lunatic should make the replay visible without hiding or blocking today's picker. The current Today / Last night tabs are a useful structure, but an unseen tab alone does not satisfy that first-open requirement.

### C. Successful Commit: give today a real ending

Only after the server confirms the save, show:

> **Committed at 40%.** You can change your call until Reset.
> **Forecast · if Reset happened now: Tipped.** This can change as more people commit.
> **Cascade in 5h 12m. Come back to see whether you joined.**

Use the actual server-provided Reset time. “Tonight” and “Last night” can be flavour, but must not imply the player's local midnight; Reset is 00:00 UTC globally.

A short flag-settle or lantern response acknowledges the save. Update the Streak only from returned server stats and celebrate a new day once, not on every edit. Fizzled in a Forecast is a prediction of the collective outcome, not a save failure.

If the save fails, retain the chosen Threshold and show a retry action. If Reset overtook the request, refresh the current day and explain that the previous day has closed. Do not pretend the old Commitment succeeded. A returning committed player should see their stored choice and current Forecast without having to submit again.

### D. Returning after Reset: the Cascade is the show

A player with an unseen personal result should encounter yesterday's replay prominently, followed by one result card. Do not invent permanent “seen result” storage if that would delay shipping; use the available day/outcome state and keep navigation explicit.

Structure the replay as: quiet setup → first Wave → accumulating Waves → held beat → final Tipped/Fizzled state. Keep the final frame visible. Give Pause, Resume and Replay clear states. During the player's Wave, briefly mark **“You joined here”**. A reduced-motion version provides the Wave list and final result without forcing animation.

The result card contains the Goal/day, collective outcome, final joined count and tip target, personal Joiner/Holdout outcome, signed points, a Pivotal badge when true, Streak, an explicit Share action and **“Make today's call →”**.

For seeded history without a personal outcome, say **“Yesterday's Crowd”**, not “Your result”. State the Townsfolk count separately from real players. Do not describe Townsfolk-only history as previous human participation.

### E. Return to today's choice

After the replay, the strongest next action is today's Commitment. Share is secondary. The daily loop should end in a saved choice and a clear next payoff, not an endless replay or a demand to recruit friends.

## 4. Tutorial and mascot recommendation

Ship contextual copy first. Optional enhancement: one silent harbour lamplighter, already part of the setting, reacts to the selection and the confirmed result. Use existing art if Astra has it; do not create a new character production dependency.

Suggested lines, one at a time:

- First choice: “Go first, or wait for the others?”
- After save: “Your call is in. The Crowd decides at Reset.”
- Fizzled result: “The chain stopped here. A new Goal is ready.”

No blocking speech bubbles, compulsory name choice, voiceover, repeated explanations or guilt about a broken Streak. An optional concise rules disclosure remains reasonable if cold players need scoring explained. The research does not justify banning help altogether.

## 5. Community hooks and honest information

Use the Commitment count and coarse Mood for anticipation. Keep the exact pre-Reset histogram and Wave list private. The current server already strips those fields from Forecast responses; the earlier research warning that the full histogram is returned is therefore stale. Personal Forecast fields and repeated edits can still reveal additional information; Lunatic should assess this trade-off without silently changing the agreed editing rules or API contract.

Share resolved results, for example:

> Tipping Point · Day 12 · Held at 40% · Tipped · Joined in Wave 3 · +10 pts

Add Pivotal only when the resolver says so. Avoid a fabricated sequential “domino #14”: the API records Waves, and multiple Joiners can join simultaneously. “23 people stood because you did” and “two more would have tipped it” require separate counterfactual evidence; the joined-count gap alone does not establish them.

The original notes disagree about pre-Reset sharing. Conservative recommendation: make yesterday's resolved result the default share. Do not encourage posting today's Forecast or exact Thresholds as the core loop, because that weakens the secret-choice premise. Any change to existing share availability should be coordinated with the UI owner.

Reddit requires explicit player choice and user-account posting; generic score shares belong under a pinned prompt, with top-level sharing allowed when the player adds their own message. The inspected `/api/share` currently targets `postId` directly, so Lunatic should verify and correct this routing before release. Ensure the demo post also has the pinned prompt. Label the action **“Post result comment”**, or disclose the destination before the action, so “Share” does not unexpectedly publish. [Commenting game scores](https://developers.reddit.com/docs/guides/best-practices/game-score-comments), [User Actions](https://developers.reddit.com/docs/capabilities/server/userActions)

## 6. Lunatic handoff: sound design

### Brief

**Make the harbour sound as if a small decision is gathering a community.** Start intimate, build momentum with the Waves, and resolve warmly or quietly. Sound reinforces the visible state; every action and result remains understandable when muted.

This is a proposed sound direction and engineering checklist, not a verified Devvit audio implementation. Lunatic must choose synthesis versus owned recordings, verify playback in the real Reddit webview, and coordinate the toggle placement and visual timing with Astra. No third-party asset or package is required by this report.

### Cue sheet — starting values for audition, not fixed specifications

| Event | Sound direction | Timing / trigger | Guardrail |
| --- | --- | --- | --- |
| Threshold step | Soft wooden detent | 25–50 ms; only when the selected ten-point value changes | Optional and quiet; throttle rapid scrubbing, never sound per pointer event |
| Commit confirmed | Wooden peg settling, then tiny warm bell | 180–300 ms, after a successful API response | Never on request start, error or duplicate rendering |
| First Wave | Single dry lantern/wood click | 60–100 ms on the first actual Wave | The chain begins audibly without a loud sting |
| Later Wave | Slightly brighter related note with a soft cluster texture | 80–160 ms per Wave | One cue per Wave; no audio node per Townsfolk |
| Player joins | A distinct small two-note response | Under 220 ms, on `mine.joinStep` | Once per replay; omit when `mine` is null or player is a Holdout |
| Final held beat | Silence / let the last note decay | Approximately the final 630 ms pause already in replay | Do not spoil the result with a rising win sting |
| Tipped | Warm resolved chord / harbour bell | 400–700 ms at final reveal | Celebrate collective success, not necessarily a personal points win |
| Fizzled | Soft unresolved pair, settling wood | 250–450 ms at final reveal | Gentle closure; no buzzer or shame cue |
| Pivotal badge | Optional tiny harmonic sparkle | After result is legible, not over the Tipped cue | Stretch only; must not suggest a bonus for a non-Pivotal player |
| Error | Prefer visible status only | On error response | Avoid alarming sound for network failure |

Start with a small pentatonic palette and soft wooden transients. Avoid harsh square-wave beeps, sub-bass rumbles, long reverb and loud layered effects. These are creative preferences for this harbour, not findings from the three studies. Audition on a phone speaker and headphones. Keep Commit quieter than the final reveal. Protect the master output from clipping when personal and Wave cues coincide.

### Timing and state integration

`src/client/game/CascadeScene.tsx` already advances Waves using roughly `max(280, 530 - wave * 35)` ms and holds 630 ms before the ending. Preserve that timing initially. Trigger cues from the same replay state transitions, not a second sequence of independent timers; the visible Wave and audible Wave must stay together.

Use stable event identities such as replay-session + day + Wave, and a separate final-result event, to prevent duplicate playback from rerenders. Restarting Replay should reset cue eligibility. Pause must cancel queued future cues; Resume continues from the current replay state without replaying previous Waves. Switching day, leaving expanded view, hiding the page and unmounting must stop or suspend audio and clear scheduled work. Never emit a burst of missed cues when returning to the app.

For reduced motion, show the static/list result. Do not play an entire rapid Cascade automatically to compensate. A sound-enabled, explicitly requested replay may use a restrained final cue if that behaviour is made clear.

### Controls and platform questions Lunatic must settle

1. Default to silent. Provide an accessible **“Sound off / Sound on”** button with visible state and `aria-pressed`. One toggle is enough for this build; no settings modal needed.
2. Treat audio activation as local to the expanded game. Do not assume the inline button's interaction unlocks another webview's audio. Attempt audio activation directly from the expanded Sound button and handle rejection without blocking play.
3. Investigate whether a small Web Audio synthesizer works reliably under the installed SDK and actual Reddit iOS/Android/desktop containers. If using `AudioContext`, handle suspended/interrupted contexts and resume failure. These browser concerns are implementation checks here, not a claim that Devvit forbids sound.
4. If recordings are more reliable, use short owned local files, record provenance and test actual decoding/support in Reddit. Avoid external audio fetches and avoid introducing CDN permissions for this feature.
5. Preference persistence is cosmetic: wrap storage access in error handling and allow session-only operation. A saved “on” preference must not force playback before the current webview permits it.
6. No background music, feed autoplay, continuous ocean loop or voice narration in the minimum slice. Consider ambience only after all core interactions pass real-post QA.
7. When audio is unavailable, remain silently playable. Sound load or playback failure must never block Commit, Forecast or replay completion.

### Smallest shippable audio slice

Implement the mute toggle plus Commit confirmation, one changing Wave cue and the two endings. Add the personal Joiner cue only if the core slice passes. Cut slider ticks, Pivotal sparkle and ambience first. If the webview is unreliable or time is tight, ship the sound-off experience and preserve the live public demo.

### Required sound acceptance checks

- Fresh inline and expanded opens are silent; Sound on works from its own tap or keyboard activation.
- Commit sounds only after success; failed save and repeat renders do not celebrate.
- Replay, Pause, Resume and repeated Replay produce no duplicate or stale cues.
- Changing tabs, closing expanded mode, hiding the app and reopening do not leave sound playing or produce catch-up bursts.
- Both Tipped and Fizzled endings match the visible result; the personal cue matches the actual Joiner Wave.
- Mute stops ongoing output promptly and prevents further cues; storage denial still permits play.
- Test phone speakers, headphones, reduced motion and a fully muted session. Text alone explains every result.
- Verify on the real playtest post in mobile inline and expanded mode, plus desktop; record which Reddit clients were actually tested. Do not call localhost-only audio complete.

Lunatic's completion handoff should name: chosen audio method, asset ownership if applicable, cue timing changes, tested Reddit clients, known restrictions and the exact live post used. Astra supplies the toggle and visual event positions; Lunatic supplies the audio implementation and lifecycle behaviour. Agree ownership of any shared shell file before editing it.

## 7. Implementation order and stop conditions

| Priority | Owner / coordination | Deliverable | Done when |
| --- | --- | --- | --- |
| P0 | Astra + Lunatic | Clear conditional picker, saved receipt, provisional Forecast and Reset payoff | A cold player can explain their choice and Commit within 10 seconds |
| P0 | Lunatic | Visible seeded-history replay and personal result, with honest labels | Fresh post shows a Cascade; returning player can find their own outcome |
| P0 | Lunatic + Astra | Share destination/consent and failure handling | Explicit action posts to the intended pinned thread; no automatic posting |
| P0 | Both | Real-post viewport check | Mobile inline, desktop inline and expanded fit; no blocking errors |
| P1 | Lunatic, toggle coordinated with Astra | Minimal sound slice | All sound acceptance checks pass; silent play remains complete |
| P1 | Astra | Brief save/Streak feedback and one contextual line | Edits do not fake another day's progress or hide the picker |
| P2 | Both | Optional lamplighter reaction / personal audio flourish | Adds clarity or character without delaying core completion |

Do not add streak repair, a practice mode, leaderboards, new scoring, detailed pre-Reset reveals or a large tutorial system for this handoff. Some source notes propose them; they exceed the settled PRD. Follow the existing hard stop and upload/playtest workflow; this report does not authorize publishing or App Review.

## 8. Validation script and evidence limits

Use one new player and one returning player if available. Ask without coaching:

1. “What are you choosing?” Expected: how many others must join before I do, not a prediction or a vote on success.
2. “Did dragging save it?” Expected: no; Commit saves, and confirmation shows success.
3. “Has today's game finished?” Expected: no; Forecast can change until Reset.
4. “When should you return, and what will you see?” Expected: after the named Reset, to see the Cascade and personal outcome.
5. “Are these all human players?” Expected: no; labelled Townsfolk are included.
6. “What will this Share button do?” Expected: post the disclosed result comment only after an explicit action.

Record misunderstandings and fix the first point of confusion. Do not infer usability from attractive screenshots alone. The ten-second Commit and two-second visible-Cascade goals come from our PRD, not a universal research threshold. No retention uplift, mascot benefit or audio engagement improvement has been measured for Tipping Point. This handoff is complete as documentation; live implementation and Reddit validation remain with the named owners.
