# First Lantern

![First Lantern — a daily crowd threshold game inside a Reddit post](docs/media/first-lantern-banner.png)

**Pick how many others must join before you do. Brave picks start avalanches.**

**Play it on Reddit:** [r/FirstLantern demo post](https://www.reddit.com/r/FirstLantern/comments/1ygcb1a/) · [app listing](https://developers.reddit.com/apps/firstlantern)

A daily crowd game for Reddit, built on Devvit Web for Reddit's Game of the Day 2026. Everyone sets a secret Threshold for the day's Goal. At Reset the Thresholds fall like dominoes, and the whole post watches whether the Goal Tipped or Fizzled.

## Cascade

[![Watch the five-second Cascade animation](docs/media/result-animation-5s.webp)](docs/media/result-animation-5s.mp4)

## How to play

1. **Read today's Goal.** There is one per day, for example "Light the lanterns on the hill".
2. **Set your Threshold**, from 0% to 100% in steps of 10: "I'll join only if at least X% of the others do." Low is brave, high is safe. You can change it as often as you like until Reset.
3. **Commit, then check the Forecast.** It shows how the Cascade would end if Reset happened right now.
4. **Come back after Reset** to watch yesterday's Cascade replay wave by wave and see whether you were a Joiner or a Holdout.

## Screenshots

| First Lantern | Watch the Cascade |
|---|---|
| ![First Lantern inline splash showing today's goal, sunset harbor, and yesterday's Tipped summary](docs/media/gallery/01-splash.png) | ![The landscape Cascade replay with the harbor, lighthouse beam, and Tipped result](docs/media/gallery/03-cascade-result-desktop.png) |

## What makes it daily and community-driven

- **One Goal a day.** Every player in the post answers the same Goal, and some Goals need a bigger share of the Crowd before they Tip.
- **Reset at 00:00 UTC**, at the same moment for everyone. Nobody's outcome is known until every Commitment is in.
- **The Cascade is the community.** Everyone at 0% joins first. That can push the joined share past the next player's Threshold, and so on, until a Wave adds nobody. One brave player can start the chain.
- **Your Threshold is not the Goal's tip bar.** It decides when you join; the Goal's bar is the share of the whole Crowd that must join for a Tip. Choosing 0% makes you join immediately, but does not guarantee that the Goal Tips or that you earn points.
- **Townsfolk.** About 40 simulated members of the Crowd join every day's Cascade, so there is always something to watch even in a quiet post. They are labeled as Townsfolk everywhere they appear, and they are tuned to stall just short of the tip bar on roughly half of days, which leaves real players room to be Pivotal.
- **Forecast and Mood.** Before Reset you see the commitment count and a one-word Mood (cautious, bold, or split). After you Commit you also see the Forecast. Nobody ever sees the exact spread of Thresholds.
- **Pivotal bonus.** If the Goal would have Fizzled without you, you get +15 and the credit for tipping it.
- **Streaks.** Your Streak counts consecutive days with a Commitment, whatever the outcome.
- **Share.** One tap posts a spoiler-safe comment as you, such as `🁢 Day 12 · held at 40% · Tipped · joined at wave 3`. Nothing is ever posted without that tap.

## Scoring

| You were | Goal Tipped | Goal Fizzled |
|---|---|---|
| Joiner | +10 | −10 |
| Holdout | −5 | +5 |
| Pivotal Joiner | +10, plus +15 | n/a |

## Tech

- **Devvit Web**: an interactive post with an inline splash and an expanded game view.
- **React 19** client, built with Vite.
- **Hono** server on Devvit, with **Redis** for Commitments, resolved Cascades, outcomes, and stats.
- **Scheduler**: a daily cron at `0 0 * * *` resolves the day. The first read after Reset also resolves lazily, behind a set-if-absent lock, so each day resolves exactly once even if the cron is late.
- **Resolver**: `src/shared/cascade.ts` is a pure function (Granovetter's threshold model). It records every Wave for the replay and re-runs without each Joiner to find who was Pivotal.

## Development

Requires Node 24.18 or later.

```sh
npm install
npx devvit login
npm run dev       # devvit playtest: rebuilds on save and prints the playtest URL
npm test          # resolver and game tests
npm run upload    # devvit upload (do not publish)
```

Regenerate README media from a built client with `node docs/media/generate-media.mjs`.

Moderator menu items: create today's post, seed Cascade history, create a test post, and "Resolve now (test)".

## Team

- **psycocodes**: app shell, screens, visual identity, submission.
- **Lunatic5202**: platform, Cascade engine, content, and Reddit features.
