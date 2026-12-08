# PRD: First Lantern (final, 02:35 IST Dec 9)

This document came out of a two-agent grilling: a designer and a skeptical judge. Terms follow `GLOSSARY.md`. Engineering ownership is in `AGENTS.md`, which Lunatic finalizes.

## One-liner
**"Pick how many others must join before you do. Brave picks start avalanches."**
A daily crowd game. Everyone secretly sets a Threshold for today's Goal. At Reset the Thresholds fall like dominoes, and the whole community watches whether the Goal Tipped or Fizzled.

## Why it can win
- **Reddit-y by construction.** Your outcome depends entirely on the community, and one brave player can start the avalanche. There's nothing on-the-nose about Reddit in it.
- **Novel.** It's Granovetter's threshold model, not "guess the average". Searches of Reddit and Devvit apps (02:28 IST) turned up no threshold or cascade game.
- **Daily by nature.** Each day's result is revealed at the next day's Reset, which builds in a reason to come back.

## Decisions (all settled)
| # | Decision | Answer |
|---|---|---|
| 1 | What a Goal is | Purely in-game and symbolic ("Light the lanterns on the hill"). Joining *is* the act. |
| 2 | When a Goal Tips | Joiners ≥ `tipBarPct` of all players. Defaults to 50; some Goals use 40–70 as a difficulty knob. |
| 3 | Threshold values | 0–100 in **steps of 10** (11 choices). |
| 4 | "X% of others" | Others = every player in today's Cascade (Townsfolk + real players), minus yourself. |
| 5 | Payoffs | Joiner **+10 Tipped / −10 Fizzled**. Holdout **−5 Tipped / +5 Fizzled**. |
| 6 | Pivotal bonus | **+15 and a "Tipped it" badge** for any real Joiner without whom the Goal would have Fizzled (a counterfactual re-run, which is cheap at N ≈ 50). |
| 7 | Empty crowd | A **seeded Crowd of ~40 Townsfolk**, clearly labeled, mixed in with real players. |
| 8 | Crowd shape | Date-seeded and bimodal: 2–4 starters at 0%, a cautious cluster at 40–70%, a few at 90–100%. It is **tuned so the Townsfolk alone stall one wave short of the tip bar on ~50% of days**, so real players can be pivotal. A script verifies this over 60 seeded days. |
| 9 | Changing your mind | Players can re-commit any number of times until Reset. |
| 10 | Visibility before Reset | Players see the commitment count, a mood word (cautious / bold / split), and, **after committing, a Forecast** ("If Reset were now: it would TIP"). This fixes the 24h payoff gap. |
| 11 | Reset | 00:00 UTC for everyone. A scheduler cron runs it, and the **first read after Reset also resolves lazily**, so the demo never depends on cron. A set-if-absent lock makes it resolve exactly once. |
| 12 | Seeded history | On install, and from the mod menu, resolve **3 past days** of Townsfolk-only Cascades. Judges see a Cascade on first open. |
| 13 | Streak | The number of consecutive UTC days with a Commitment, whatever the outcome. |
| 14 | Share | One tap posts a comment as the user: `🁢 Day 12 · held at 40% · Tipped at wave 7 · I was domino #3`. Never automatic. |
| 15 | Abuse posture | One Commitment per userId. No account-age gate. No real stakes, so alt accounts aren't worth it. |

## Player flow
1. **Inline post (in the feed):** today's Goal, a mini Cascade loop of yesterday's result, "N committed · mood: cautious", and one button: **"Set your threshold"**. Tapping it opens the expanded view.
2. **Expanded, first open:** yesterday's Cascade **auto-replays** (dominoes falling wave by wave, a held beat, then TIPPED or FIZZLED). The 0–100 picker and **Commit** sit underneath. Above the picker is a one-line rule. There's no tutorial screen.
3. **After Commit:** the Forecast plus your streak, then "Come back after Reset in 7h 12m". Share is available.
4. **Returning after Reset:** a single result card: the replay of the Cascade you were in, your outcome (Joiner or Holdout, wave #, points ±, the Pivotal badge), your streak, Share, and today's picker.

## Scope
**Must ship:**
- The picker and Commit.
- The resolver, with waves and pivotal detection.
- The Crowd seeding.
- Lazy and cron Reset.
- Seeded history.
- The Cascade replay animation.
- The Forecast.
- The single result card.
- Streak and points.
- A live public demo post.

**Should ship:**
- The comment share (`SUBMIT_COMMENT` as user).
- The mood word.
- A daily auto-post at Reset.

**Won't ship tonight:**
- Flair.
- Leaderboards.
- User-written Goals.
- A practice mode.

## Success checks (judge's-eye)
- A cold open shows a Cascade animating within 2s, with no text wall.
- Within 10s, a new player can Commit and see the Forecast.
- Nothing overflows at 360px inline, desktop inline, or expanded. There are no console errors.
- Across 60 simulated days, real players are pivotal on 35–65% of days, and the Goal Tips on 40–70% of days.

## Content
- At least 14 Goals in `content/goals.ts`: `{ title, flavor, tipBarPct }`, chosen by `goals[dayIndex % n]`.
- Tone is evocative and communal ("Raise the barn before the storm"). No Reddit in-jokes.

## Platform notes (Devvit Web)
- `devvit.json` needs `permissions.redis: true` and `permissions.reddit.asUser: ["SUBMIT_COMMENT"]` (for the user-posted share).
- The scheduler task `/internal/cron/reset` runs at `0 0 * * *`. The mod menu gets "Resolve now (test)" and "Seed history".
- The game opens with `requestExpandedMode(event, 'game')`, which must be called synchronously from the button's click.
- Upload, don't publish.
