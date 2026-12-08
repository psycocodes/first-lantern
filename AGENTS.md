# AGENTS.md: Tipping Point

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

## The game: Tipping Point (crowd threshold cascade)
> **Pivot (02:23 IST):** the balance-beam puzzle is **dropped**. `src/shared/types.ts` still describes the beam, so Lunatic must rewrite it to the contract below.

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
  - Optional flair such as "First Domino".

### How to make it better (in priority order, only after the core works)
1. **The Cascade animation is the product.** Dominoes or people standing up one by one, building in pace, with a held beat before tip/fizzle. Feel beats features.
2. **Live tension before Reset:** show the commitment count and a coarse, spoiler-safe hint such as "the crowd is cautious today". Never show the exact distribution, or players can game it.
3. **Goal variety:** themed daily Goals with flavour text. Some Goals need a higher Tipped bar, which works as a difficulty curve.
4. **Your place in the chain:** "You were domino #14. 23 people stood because you did."
5. **Identity:** one strong visual language. No stock UI kit look.
6. **Accessibility:** the slider is keyboard and tap friendly, contrast ≥ 4.5:1, and reduced motion swaps the animation for a step list.

## Workstream split
Two people: **Lunatic5202** (heavier side; works with Astra) and **psycocodes**. Split is by **directory ownership**, so there are no merge conflicts. Ask the owner before you touch a file you don't own.

### Lunatic5202: platform, cascade engine, content, Reddit loops (heavy)
**Owns:** `devvit.json`, `package.json` and the lockfile, `src/server/**`, `src/shared/**`, `src/client/game/**`, `scripts/**`, `content/**`.
- **Now:** rewrite `src/shared/types.ts` to the contract below and re-freeze it by **02:50**. Get the skeleton post live.
- **Core:**
  - `src/shared/cascade.ts`: a pure resolver that returns the steps, plus a unit check.
  - `POST /api/commit`: one Commitment per user per day; it can be changed until Reset.
  - `GET /api/init`.
  - Resolve at Reset through the scheduler `/internal/cron/reset` (`0 0 * * *` UTC). **Also resolve lazily on the first read after Reset**, so the demo never depends on cron.
- **Cascade scene** in `src/client/game/`: `<CascadeScene resolution mine? />` replays the steps.
- **Content:** at least 14 Goals in `content/goals.ts`, picked by date (`goals[dayIndex % n]`).
- **Reddit loops:** `/api/share` → `reddit.submitComment`, streaks, optional flair, and a daily post through `reddit.submitCustomPost` on Reset.
- **Crowd seeding:** see the open grill question. The demo subreddit will have few players.

### psycocodes: app shell, screens, visual identity, submission
**Owns:** `src/client/` **except** `src/client/game/**`. That is the shell/App, `screens/`, `styles/`, `components/`, `api.ts` (a typed fetch with a **mock mode**), and `README.md`.
- **Splash screen:** today's Goal, the commitment count, your streak, and an entry to the Threshold picker. It opens expanded via `requestExpandedMode(event, 'game')`, which must be called synchronously from the click.
- **Threshold picker:** one slider or dial from 0 to 100%. Show copy that explains the gamble in a single line.
- **Result card** (one screen): it hosts `<CascadeScene>` for yesterday, your outcome and points, your streak, share, and "Commit to today's Goal".
- **Visual identity:** colour and type tokens, and a responsive layout at 360px inline, desktop inline, and expanded. Respect reduced motion.
- **Devpost:** draft by 03:45, then screenshots or a GIF, the write-up, and the final edit. Also fill in the feedback survey.

### Shared contract (`src/shared/types.ts`; Lunatic re-freezes it by 02:50 and is the only one who edits it after that)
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
- `stats:{userId}` → hash(streak, points, played, lastDay)

The server writes `resolved:{day}` exactly once. Guard it with a set-if-absent lock.

### Git
Work trunk-based on `main` with short `lunatic/*` and `psyco/*` branches, and merge **every ~45 min**. Never force-push `main`. Only Lunatic touches `package.json` and `devvit.json`.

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
