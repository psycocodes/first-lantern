# First Lantern: Devpost submission

- App listing: https://developers.reddit.com/apps/firstlantern
- Subreddit: https://www.reddit.com/r/FirstLantern/
- Demo post: https://www.reddit.com/r/FirstLantern/comments/1ygcb1a/

**Tagline:** Pick how many others must join before you do. Brave picks start avalanches.

## Inspiration

Most crowd games on the internet ask you to guess what everyone else thinks. We wanted one where what everyone else *does* decides what happens to you. The idea came from Mark Granovetter's 1978 threshold model of collective behaviour: each person joins a riot, a trend, or a standing ovation only once enough others already have. Two crowds with nearly identical attitudes can end completely differently, depending on whether a few people are willing to go first. That felt like a good fit for a Reddit post, where everyone answers the same thing on the same day.

## What it does

Each day there is one Goal, such as "Light the lanterns on the hill". You set a secret Threshold from 0% to 100%: "I'll join only if at least X% of the others do."

At Reset (00:00 UTC) every Commitment resolves at once. Everyone at 0% joins. If that pushes the joined share past the next player's Threshold, they join too, and so on, Wave by Wave, until nobody else can. You come back the next day to watch the Cascade replay as falling dominoes, with a held beat before it lands on **Tipped** or **Fizzled**.

- Joiners score +10 if the Goal Tipped and −10 if it Fizzled. Holdouts score −5 or +5.
- If the Goal would have Fizzled without you, you were Pivotal and get +15.
- After you Commit you see a Forecast of how it would end if Reset happened now, so there's a payoff the same day. You can change your Threshold until Reset.
- About 40 Townsfolk, clearly labeled, join every Cascade so a quiet post still has a chain to watch. They're tuned to stall one Wave short on roughly half of days, so a single brave player can be the one who tips it.
- Streaks count consecutive days with a Commitment. One tap posts a spoiler-safe comment about your day, and nothing is posted without that tap.

## How we built it

- **Devvit Web** with a React 19 client built by Vite: an inline splash in the feed and an expanded view for the picker and the replay.
- A **Hono** server on Devvit with **Redis**: one hash of Commitments per day, the resolved Cascade written once behind a set-if-absent lock, per-user outcomes, and stats.
- The resolver in `src/shared/cascade.ts` is a pure function shared by the server and the client. It sorts the Thresholds, lets in everyone whose Threshold is met each Wave, records every Wave for the replay, and re-runs without each Joiner to detect who was Pivotal.
- Townsfolk Thresholds are generated from a date seed and never stored. A test script checks the tuning across 60 seeded days.
- A daily scheduler job resolves the day, and the first read after Reset also resolves lazily, so the game doesn't depend on the cron firing on time.
- The client has a mock mode (`?mock`), so the screens could be built in parallel with the server.

## Challenges we ran into

- **We pivoted halfway through the night.** We started on a balance-beam puzzle, decided it was too close to things that already exist, and switched to the threshold Cascade at about 02:20. Freezing a small shared types contract right after the pivot is what let two people keep working without stepping on each other.
- **A daily game whose result comes tomorrow** risks feeling like nothing happened today. The Forecast was our answer: you see a provisional outcome as soon as you Commit, without seeing anyone else's Threshold.
- **Small crowds.** A new subreddit has few players, and a Cascade of three people is not much to watch. Tuning the Townsfolk so they are interesting but don't decide the day for everyone took several passes.
- **Hiding information.** Showing the exact distribution of Thresholds would make the game trivial, so before Reset players only get the commitment count and a one-word Mood.

## Accomplishments that we're proud of

- The rules fit in one sentence, and the replay explains the rest without a tutorial.
- Your score depends on everyone else in the post, so the community is the game rather than a theme on top of it.
- Being Pivotal is a real, checkable fact: we re-run the Cascade without you to prove it.
- It runs unattended. Lazy resolution and seeded history mean a judge opening the post days later still sees a finished Cascade.

## What we learned

- Threshold models are surprisingly dramatic. Moving one player from 10% to 0% can flip a whole day from Fizzled to Tipped, and that is a lot more fun to watch than a bar chart.
- The waiting period in a daily game needs something in it. A partial, honest preview kept the waiting from feeling empty.
- Splitting work by directory, rather than by feature, avoided merge conflicts in a team of two working against a hard deadline.

## What's next for First Lantern

- Flair for First Dominoes and Pivotal players.
- Goals written by the community, with harder tip bars on weekends.
- A season view showing how a subreddit's Mood shifts over weeks.
- Opt-in credit for "who started it", naming the players in the first Wave.
