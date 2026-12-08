# AGENTS.md: First Lantern

**Brand rename:** The project is now First Lantern; GitHub is `psycocodes/first-lantern`. Before changing UI branding, Reddit metadata or audio, read `docs/first-lantern-handoff.md` for ownership and completion checks.

Read this before you touch the repo. It is the single source of truth for the hackathon rules, the game idea, who owns what, and the plan for the rest of the night. The domain vocabulary is defined in `GLOSSARY.md`, and you should use those terms.

## ⚠️ Deadline
**Submissions close Dec 8, 2026, 9:00pm EST = Dec 9, 07:30 IST. Our hard stop is 07:15 IST.**
Judges score the **public demo post** at some point between Dec 9 and 17 (winners on Dec 17), and nobody will be around to help. Whatever is live has to run on its own.

## Hackathon: Reddit's Game of the Day 2026
https://redditgameofday2026.devpost.com/

- **Challenge:** a new **daily** game that runs on Reddit as an **Interactive Post**, built with **Devvit Web** (a web client plus a Devvit server with Redis). It must follow the [Devvit Rules](https://developers.reddit.com/docs/devvit_rules).
- **What to submit on Devpost:**
  1. The app listing link on developers.reddit.com.
  2. The subreddit plus a **public post running the game**. This is what gets scored, so it must explain itself.
  3. Optionally, the [feedback survey](https://forms.gle/dW45UgK6SctevE756), which is eligible for a $200 Feedback award.
- **UPLOAD, DON'T PUBLISH.** Use `npx devvit upload` and playtest. Never submit for App Review.
- **Prizes:**
  - Best Daily Game: $15k. **This is our target.**
  - Honorable Mentions: 10 × $1k.
  - Feedback: 5 × $200.
  - Best Ported: $6k, but it needs prior IP we own, so it doesn't apply.

### Judging pillars and what each means for us
| Pillar | What it means for us |
|---|---|
| **Delightful UX** | Picking a Threshold takes one gesture; the Cascade animation is the show |
| **Polish** | Close to publishable, no console errors, works inline **and** expanded |
| **Reddit-y** | The game *is* the community: nobody's outcome is decided without everyone else |
| **Daily Content** | A new Goal every day; yesterday's Cascade becomes today's reveal |
| Focused gameplay | Start screen shows only today's Goal, the commitment count, your stats, and the picker |
| Clear end state | **One** result card: yesterday's Cascade, your outcome, streak, and a CTA to commit today |

### What gets penalized (check every PR against these)
- **AI slop:** viewport overflow or scrollbars, unstyled default components, a generic gradient look, low contrast. The UI must fit **every** viewport.
- **On-the-nose Reddit theming:** no karma, Snoo, or "subreddit" as the subject.
- **Common ideas:** trivia, platformers, space shooters, collaborative storytelling, clones, and plain "guess the average" crowd games. Before building, search r/GamesOnReddit for threshold or cascade games.
- **Not running on Reddit:** the game can't place.

## The game: First Lantern (crowd threshold cascade)
> **Pivot (02:23 IST):** First Lantern uses the crowd threshold Cascade. The shipped screen contract is in `src/shared/types.ts`.

Each day there is one **Goal**. Each player sets one **Threshold**: *"I'll join today's Goal only if at least X% of the others do."* At **Reset**, the community's Thresholds resolve like dominoes: everyone at 0% joins, which may push the joined share past the next player's Threshold, and so on until the chain stops. You watch the **Cascade** animate. It can end in a full pile-in (**Tipped**) or in almost nothing (**Fizzled**), and one low-Threshold player can start the chain.

> **The full spec and every settled decision are in `PRD.md`. If anything here disagrees with it, PRD.md wins.**

- **Resolution:** this is Granovetter's threshold model, as a pure function in `src/shared/cascade.ts`. Sort the Thresholds. In each Wave, let in every player whose Threshold ≤ joined/(N−1) × 100, and stop when a Wave adds nobody. Record every Wave for the replay. Pivotal means re-running the resolver without a given Joiner flips the result from Tipped to Fizzled.
- **Scoring:**
  - Joiner: +10 if Tipped, −10 if Fizzled.
  - Holdout: −5 if Tipped, +5 if Fizzled.
  - Pivotal: an extra +15.
- **Crowd:** about 40 date-seeded Townsfolk with a bimodal mix of Thresholds. Tune it so they stall one Wave short on about 50% of days, which leaves room for real players to be Pivotal.
- **The daily loop:** commit today → come back after Reset → watch yesterday's Cascade → see your outcome → commit to the new Goal. The game is played across Reset, and that delay is what brings people back.
- **Reddit-y hooks:**
  - A spoiler-safe comment such as `🁢 Day 12 · I held at 40% · it TIPPED at step 7`.
  - "Who started it" credit for the first domino. Show usernames only with the player's consent.
  - Streaks.
  - Flair is out of scope for this submission.

### How to make it better (in priority order, only after the core works)
1. **The Cascade animation is the product.** Dominoes or people standing up one by one, building in pace, with a held beat before tip/fizzle. Feel beats features.
2. **Live tension before Reset:** show the commitment count and a coarse, spoiler-safe hint such as "the crowd is cautious today". Never show the exact distribution, or players can game it.
3. **Goal variety:** themed daily Goals with flavour text. Some Goals need a higher Tipped bar, which works as a difficulty curve.
4. **Your place in the chain:** "You were domino #14. 23 people stood because you did."
5. **Identity:** one strong visual language. No stock UI kit look.
6. **Accessibility:** the slider is keyboard and tap friendly, contrast ≥ 4.5:1, and reduced motion swaps the animation for a step list.

## Workstream split

Lunatic5202 takes the larger engineering and release workload. psycocodes can build the player-facing shell in parallel. The API and replay component are already on `main`.

| Owner | Workstream and files | Status and next handoff | Done when |
| --- | --- | --- | --- |
| **Lunatic5202** | Game rules, daily Goals and crowd calibration. Owns `src/shared/**`, `content/**` and `scripts/**`. | Shared types shipped in `d68b8ff`. Resolver, pivotal scoring, 14 Goals and the 60-day calibration check shipped in `18aa693`. | The tests pass for waves, payouts and the agreed simulation targets. |
| **Lunatic5202** | Devvit, Redis and Reddit integration. Owns `devvit.json`, package files, build configuration and `src/server/**`. | Init, Commit, Forecast, share, daily and lazy Reset, history seeding, and moderator test controls are on `main`. Next handoff is the app listing, public subreddit and exact post permalink. Reddit account authorization is pending. | A second account can commit, edit and reopen the public post. A moderator test Reset produces one scored result. |
| **Lunatic5202** | Cascade replay. Owns `src/client/game/**`. | Named export `CascadeScene` is ready, including autoplay, pause, replay and the reduced-motion wave list. Verified in the merged screen locally on Dec 9. Reddit post verification is pending. | Yesterday’s Cascade is visible on the first open, and replay works in expanded mode. |
| **psycocodes** | Player experience. Owns `src/client/**` outside `src/client/game/**`, including the two HTML entrypoints, screens, API wrapper, components and styles. | Splash, picker, Forecast and result screen merged in `81890c2`. The integrated shell passed a local Commit → reload → edit check. Next, verify the live Reddit presentation. | At 360px inline, desktop inline and expanded, a player can understand the Goal, commit in steps of 10%, and see the Forecast. |
| **psycocodes** | Submission. Owns root `README.md`, Devpost draft, screenshots and final submission. | README and Devpost copy are on `main`. Insert the three verified Reddit links when Lunatic hands them over, then submit on Devpost. | The detailed README is on `main`, and the Devpost entry is submitted by the 07:15 IST team stop. |

### Handoff for the screens

1. Pull `main`. Import the API types from `src/shared/types.ts` and the named `CascadeScene` export from `src/client/game/CascadeScene.tsx`. Keep shell work on `psyco/*` and engine or deployment work on `lunatic/*`.
2. Fetch `GET /api/init` on open. `commitments` counts real players. `myThreshold === null` means the player has yet to commit. Zero is a valid Threshold. Render the replay with `resolution={yesterday.resolution}` and `mine={yesterday.mine}` when yesterday exists.
3. Send `POST /api/commit` with today's `day` and a `threshold` in steps of ten. Reuse this route for edits. Render the returned Forecast verdict and personal outcome. The full wave list and histogram become available at Reset.
4. Call `POST /api/share` only from the player's Share action. Use the result day when sharing a resolved outcome. Open expanded mode synchronously from the splash button click.
5. Lunatic verifies the integrated flow on Reddit and supplies the links. psycocodes verifies the final screens and submits the entry. The existing IST checkpoints below apply to both owners.

> **Screens are live on main (psycocodes, 81890c2):** `splash.html` → `src/client/splash.tsx` → `screens/Splash.tsx`; `game.html` → `src/client/game.tsx` → `screens/Game.tsx` (yesterday's `CascadeScene` + outcome, picker, Commit, Forecast, streak/points, Share). `src/client/game/preview.tsx` and `game/splash.tsx` are **no longer loaded**. The superseded scaffold entries have been removed. Mock mode: append `?mock`. QA asks (CascadeScene): pluralize "1 real players" (line ~63); give the Replay/Pause button a class (shell CSS targets `.tp-cascade button` meanwhile).

### Shared contract (shipped on main, owned by Lunatic5202)
```ts
type Goal = { day: number; dateISO: string; title: string; flavor: string; tipBarPct: number };
// Names match src/shared/types.ts as of 4a341b2 ("step" = a Wave). PRD additions are marked NEW.
type CascadeStep = { step: number; joined: number };               // cumulative Joiners after each Wave
type Resolution = { day: number; players: number; townsfolk: number /* NEW */; joined: number; tipBarPct: number /* NEW */;
                    tipped: boolean; steps: CascadeStep[]; thresholdHistogram: number[] /* 11 buckets: 0,10..100 */ };
type MyOutcome = { threshold: number; joined: boolean; joinStep: number | null; pivotal: boolean /* NEW */; delta: number };
type Mood = 'cautious' | 'bold' | 'split';
type UserStats = { streak: number; points: number; played: number };
type InitResponse = { today: Goal; myThreshold: number | null; commitments: number; mood: Mood /* NEW */; resetAtISO: string;
                      yesterday: { goal: Goal; resolution: Resolution; mine: MyOutcome | null } | null;
                      username: string | null; stats: UserStats };
// GET  /api/init     → InitResponse
// POST /api/commit   { day, threshold: 0|10|…|100 } → { commitments: number; stats, forecast: Resolution, mine: MyOutcome /* NEW */ }
// POST /api/share    { day } → { commentId: string }            // runAs USER, only on tap
type CascadeSceneProps = { resolution: Resolution; mine: MyOutcome | null; onDone?: () => void };
```
**Redis keys:**
- `commit:{day}` → hash(userId → threshold). Townsfolk are generated from the date seed and never stored.
- `resolved:{day}` → Resolution JSON
- `outcome:{day}:{userId}` → MyOutcome JSON
- `stats:{userId}` → participation and scoring receipt per UTC day, used to derive streak, points and days played.

The server writes `resolved:{day}` exactly once. Guard it with a set-if-absent lock.

### Git
Work trunk-based on `main` with short `lunatic/*` and `psyco/*` branches, and merge **every ~45 min**. Never force-push `main`. Only Lunatic touches `package.json` and `devvit.json`.

## Submission checklist (from the official Rules page, checked 02:47 IST)
| Requirement | Status | Owner |
|---|---|---|
| Built on Devvit Web (Interactive Post). React is one of the allowed web stacks | ✅ React + Hono + Redis on Devvit Web 0.15.7 | — |
| App listing link `developers.reddit.com/apps/{app-name}`, created by `devvit upload` | ⏳ waiting on Reddit login | Lunatic |
| Test subreddit that is **public with fewer than 200 members**, or one with [devvit-dev-bot](https://developers.reddit.com/apps/devvit-dev-bot) installed so admins can join | ⏳ | Lunatic |
| Link to a post running the game, in that subreddit | ⏳ seed history first so a Cascade shows on first open | Lunatic |
| **Detailed `README.md` in the repo root** that describes the game and how to play | ✅ `0a4ef4d` | psycocodes |
| Text description of features and functionality (Devpost form) | ✅ draft in `docs/devpost.md` | psycocodes |
| Optional: **demo video under 1 minute**, public on YouTube or Vimeo, showing the game running on Reddit. Judges may score from the text, images and video alone | ⏳ record after the post is live | psycocodes |
| Optional: public repo link | ✅ https://github.com/psycocodes/first-lantern is public | — |
| Optional: [feedback survey](https://docs.google.com/forms/d/e/1FAIpQLSf7h7l0ARiuzSEYYE0CNryT-4paovdUJRj96ifqNw8RK1Dr1g/viewform), one per person, with actionable SDK and docs comments | ⏳ both of us, in the buffer | both |
| A single team Representative submits on Devpost; all materials in English | ⏳ | psycocodes |
| Use original game art and sound. The December 9 playful UI brief authorizes locally bundled Baloo 2 and Pixelify Sans under SIL OFL 1.1. Include their notices. | Code-authored voxel models and synthesis, two licensed Latin font subsets, system fallbacks | both |
| Bonus Reddit features: comments ✅, streaks ✅, flair ✗ (cut), snoovatars ✗ | — | — |

## Timeline (IST, Dec 9)
| Time | Checkpoint |
|---|---|
| 02:50 | Pivot contract re-frozen |
| **03:15** | **Skeleton live as a public post on Reddit** |
| **03:45** | **Devpost draft submitted with real links** |
| 04:45 | Commit, then a manual resolve (mod menu "Resolve now" for testing), then the Cascade plays on the real post |
| 05:45 | **Feature freeze** |
| 06:30 | Final demo post, with a **pre-resolved yesterday** so judges see a Cascade straight away; 3 viewports checked; Devpost edited |
| 07:15 | **Hard stop** |

**Cut order if behind:** flair → comment share (fall back to copy-to-clipboard) → live tension hint → scheduler (keep lazy resolve plus the mod menu).
**Never cut:** the live public post, the Threshold picker, a Cascade replay judges can see on first open, one clean result card, fitting the viewport.

## Devvit Web workflow
- Node ≥ 24.18. Use `npx devvit login` and `npx devvit whoami`.
- `npm run dev` runs `devvit playtest` (with `vite build --watch`). It reinstalls on save and prints the playtest URL. Use `npx devvit logs` for server errors.
- `npx devvit upload` gives the listing link. **Don't publish.**
- Server: `import { redis, reddit, context } from '@devvit/web/server'`. Scheduler and menu endpoints must be `/internal/...`.
- No outbound HTTP unless it's declared under `permissions.http`. Only post comments when the user taps.

## Rules for agents working here
- Stay inside your owner's directories. Don't edit the shared contract unless you're working for Lunatic.
- Before calling something done, play it on the real playtest post at mobile inline size **and** in expanded mode.
- Take the smallest change that ships. After 05:45, polish beats features.
