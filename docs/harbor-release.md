# Ship First Lantern

**Dec 9, 2026 · team submission target 07:15 IST · official close 07:30 IST** (Dec 8 at 18:00 Pacific). Lunatic owns the Reddit installation and the three live links. psycocodes owns the Devpost entry. [Hackathon schedule](https://redditgameofday2026.devpost.com/details/dates) · [Team handoff](https://github.com/psycocodes/first-lantern/blob/main/docs/first-lantern-handoff.md)

## 1. Put the build on Reddit

From the repository root, use the moderator account that owns or can upload to the registered Devvit app, `tipping-point`. Its player-facing name is **First Lantern**. The installed CLI is 0.15.7. Its `whoami` check reported that sign-in is pending. The team handoff and GitHub issue have no confirmed listing, subreddit or public post links. [GitHub handoff thread](https://github.com/psycocodes/first-lantern/issues/1)

```sh
npm ci
npm test
npm run test:types
npm run build
npx devvit login
npx devvit whoami
npx devvit upload
```

Open the app listing from the upload output in the developer account and save its URL. For a stable judging installation, replace both sample values below with the actual public showcase community you moderate and the exact version printed by upload. The event asks for a public test community with fewer than 200 members. Its upload-and-test route allows a private app version. [Official submission instructions](https://redditgameofday2026.devpost.com/) · [Official rules](https://redditgameofday2026.devpost.com/rules)

```sh
npx devvit install YOUR_SUBREDDIT tipping-point@YOUR_UPLOADED_VERSION
```

For rapid testing on a development subreddit, `npx devvit playtest YOUR_DEV_SUBREDDIT` watches for changes and reinstalls there. After the final upload, leave the judging community on the chosen version.

## 2. Verify the post a judge will open

1. First installation seeds three days of history and creates today's Goal. Open the new post titled **First Lantern · date · goal**. On an existing installation, the moderator menu item **Create today's First Lantern post** opens or creates the correct post for the day.
2. Copy the public subreddit URL and the ordinary Reddit post permalink. Open the permalink in a signed-out browser to check public access. Use a separate signed-in player account for a real commitment.
3. On that account, open the feed post on a phone, expand the game, set a threshold and commit. Check that the Forecast appears. Change the threshold and reload to confirm the saved value. Switch to **Last night** for the recorded Cascade. Listen after enabling sound, then mute it and confirm the result remains readable.
4. In a separate moderator test post, exercise **Resolve now (test)**. Check the outcome and the explicit result-comment action. Return to the regular daily post for the submission permalink. Verify the public post on desktop as well.
5. Give psycocodes the verified app listing, subreddit and post URLs, plus the installed version. Keep the free public demo accessible throughout judging. [Official testing requirements](https://redditgameofday2026.devpost.com/rules)

## 3. Submit on Devpost

Use **First Lantern** as the project title. In the team's English project description, explain that 0% joins first, higher thresholds wait for enough other players, and the crowd can tip the Goal in waves at the shared UTC reset. Describe the replay as lanterns spreading across the harbor. Replace the three placeholders in the Devpost draft with the verified URLs. The rules also call for a detailed root README explaining how to play. [Team draft](https://github.com/psycocodes/first-lantern/blob/main/docs/devpost.md) · [Root README](https://github.com/psycocodes/first-lantern/blob/main/README.md) · [Official rules](https://redditgameofday2026.devpost.com/rules)

Use the [game cover](media/first-lantern-cover.png) as the gallery cover. It shows the running game and its in-game logo. For the remaining screenshots, capture the release running in Reddit. For an optional video, record the real Reddit post, keep it under one minute and supply a public video link on a host listed in the rules, such as YouTube or Vimeo. The [48-second local walkthrough](media/first-lantern-gameplay.webm) demonstrates this build. At 0:14 the player adjusts the lantern, at 0:19 they commit, at 0:24 they edit, and at 0:29 the six-wave replay starts. Both historic crowds are demonstration fixtures resolved by the game. The public [source repository](https://github.com/psycocodes/first-lantern) is another optional field. Submit the entry, then reopen it and check its demo link. [Devpost entry page](https://redditgameofday2026.devpost.com/) · [Video requirements](https://redditgameofday2026.devpost.com/rules)
