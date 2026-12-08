# AGENTS.md: Tipping Point

Read this before you touch the repo. It is the single source of truth for the hackathon rules, the game idea, who owns what, and the plan for the rest of the night.

## ⚠️ Deadline
**Submissions close Dec 8, 2026, 9:00pm EST = Dec 9, 07:30 IST. Hard internal stop: 07:15 IST.**
Judges score the **public demo post** at some point between Dec 9 and 17 (winners announced Dec 17), and nobody will be watching it. Whatever is live then must run on its own.

## Hackathon: Reddit's Game of the Day 2026
https://redditgameofday2026.devpost.com/

- **Challenge:** build a new **daily** game that runs on Reddit as an **Interactive Post**, made with **Devvit Web** (a web client plus a Devvit server with Redis). It must follow the [Devvit Rules](https://developers.reddit.com/docs/devvit_rules).
- **Submit on Devpost:**
  1. The app listing link on developers.reddit.com.
  2. The subreddit plus a **public post running the game**. This is what gets scored, so it must explain itself.
  3. Optional: the [feedback survey](https://forms.gle/dW45UgK6SctevE756), for a shot at a $200 Feedback award.
- **UPLOAD, DON'T PUBLISH.** Use `npx devvit upload` and playtest. Never submit the app for App Review.
- **Prizes:**
  - Best Daily Game: $15k. **This is our target.**
  - Honorable Mentions: 10 × $1k.
  - Feedback: 5 × $200.
  - Best Ported Daily Game: $6k, but it requires owning prior IP, so it doesn't apply to us.

### Judging pillars and what they mean for us
| Pillar | What it means for us |
|---|---|
| **Delightful UX** | A distinct look and theme; fun to discover; playable within 5 seconds with no wall of text |
| **Polish** | Close to publishable; no console errors; works inline **and** expanded |
| **Reddit-y** | Community-minded: the community beam, comment sharing, streaks, flair |
| **Daily Content** | A fresh puzzle every UTC day, with calibrated difficulty |
| Focused gameplay | The start screen shows only the name, the date, a one-line hook, your stats and a Play button |
| Clear end state | **One** result card: score, streak, community stat, a comment or join CTA |

### What gets penalized (check every PR against these)
- **AI slop:** viewport overflow or scrollbars, unstyled default components, a generic gradient look, low contrast. The UI must fit **every** viewport.
- **On-the-nose Reddit theming:** no karma, Snoo, or "subreddit" as the subject.
- **Common ideas:** trivia, platformers, space shooters, collaborative storytelling, clones.
- **Not running on Reddit:** the game cannot place.

## The game: Tipping Point
A **daily balance puzzle.** A beam sits on a fulcrum, and today's tray holds 5–7 weighted blocks (seeded by date). Drag blocks onto the beam and it **tilts live**. Place every block without tipping past the limit, and finish as close to level as possible.

- **Physics:** torque = Σ weight × position. Use a pure function, not a physics engine. Tilt is clamped, and if it passes `tipLimitDeg` the beam tips and the run fails.
- **Score:** final |tilt| in degrees (lower is better), plus a "never tipped" bonus. One attempt per day per user.
- **Onboarding:** the first drag teaches the game. The only hint is a pulsing first block.
- **Community hook:** every finisher's final tilt feeds the **community beam** ("Today the community leaned 1.4° left"), plus a histogram showing where you landed.
- **Spoiler-safe share:** an emoji placement pattern such as `⚖️ Day 12 · 0.3° · ▫▪▪│▪▫`, posted as a comment on one tap.
- **Retention:** a streak counter, and optional user flair such as "Level-headed 🔥5" for streaks of 3 or more.

### How to make it better (in priority order, only after the core works)
1. **Feel:** easing on the tilt, a wobble when a block lands, a satisfying "level!" moment, and a dramatic tip-over. Feel beats features.
2. **Difficulty curve:** easy on Mondays and hard on weekends (weight spread, a tighter tip limit, an off-centre fulcrum). Brute-force-check that every puzzle is solvable to under 1°.
3. **Variety in the pool:** occasional twist days (a fixed block already on the beam, a negative-weight "balloon", two fulcrums). This gives people a reason to come back.
4. **Community tension:** show the live community beam on the splash screen before you play. It builds intrigue without spoiling anything.
5. **Identity:** a single strong visual language (e.g. warm paper and ink, or brass and wood). A custom font for the numbers. No stock UI kit look.
6. **Accessibility:** tap-to-place as well as drag, visible focus, contrast ≥ 4.5:1, reduced-motion support.

## Workstream split
Two people: **Lunatic5202** (heavier side; works with Astra) and **psycocodes**.
Split by **directory ownership** so merges don't conflict. If you need to change a file you don't own, ask its owner.

### Lunatic5202: platform, game engine, content and Reddit loops (heavy)
**Owns:** `devvit.json`, `package.json` and lockfile, `src/server/**`, `src/shared/**`, `src/client/game/**`, `scripts/**`, `content/**`.
- **Iter 0:** scaffold from the [quickstart](https://developers.reddit.com/docs/quickstart) template, then `devvit login`, `upload`, the playtest subreddit and the first public post. Write and freeze `src/shared/types.ts`.
- **Iter 1:** `src/shared/physics.ts` (pure tilt math). The game scene in `src/client/game/`: beam rendering, drag and tap-to-place, live tilt, tip-over. `/api/init` and `/api/submit`, where the server **recomputes** the result and enforces one play per day.
- **Iter 2:** a pool of 14+ puzzles in `content/` and `scripts/solve.ts` (a brute-force solvability and difficulty check). Puzzles are chosen by date: `pool[dayIndex % pool.length]`.
- **Iter 3:** the Redis community aggregate and histogram, `/api/share` → `reddit.submitComment`, streaks, optional flair, the scheduler task `/internal/cron/daily-post` → `reddit.submitCustomPost`, and a "create today's post" mod menu item.
- **Iter 4:** the final demo post, an end-to-end test with a second account, and `devvit logs` showing no errors.

### psycocodes: app shell, screens, visual identity, submission
**Owns:** `src/client/` **except** `src/client/game/**`. That is the shell/App, `src/client/screens/**`, `src/client/styles/**`, `src/client/components/**`, `src/client/api.ts` (a typed fetch wrapper plus a **mock mode** so you aren't blocked on the server), and `README.md`.
- Splash screen (name, date, hook, stats, Play → `requestExpandedMode(event, 'game')`, called synchronously from the click), the "already played" state, the single result card (score, streak, community beam/histogram, Share and Join buttons).
- Visual identity, typography, colour tokens, responsive layout (360px inline, desktop inline, expanded), contrast and reduced motion.
- Devpost: the draft at 03:45, then screenshots or a GIF, the write-up and the final edit. The feedback survey.

### Shared contract (`src/shared/types.ts`, frozen at 02:30; only Lunatic edits it after that)
```ts
type Block = { id: string; weight: number };
type Puzzle = { day: number; dateISO: string; tray: Block[]; beamLength: number; tipLimitDeg: number };
type Placement = { blockId: string; pos: number };        // pos ∈ [-1, 1]
type Result = { tiltDeg: number; tipped: boolean; score: number; shareText: string };
type UserStats = { streak: number; best: number; played: number };
type CommunityStats = { finishers: number; meanTiltDeg: number; histogram: number[] };
type InitResponse = { puzzle: Puzzle; username: string | null; played: boolean; myResult?: Result; stats: UserStats; community: CommunityStats };
// GET  /api/init      → InitResponse
// POST /api/submit    { day, placements: Placement[] } → { result: Result; stats: UserStats; community: CommunityStats }
// GET  /api/community → CommunityStats
// POST /api/share     { day } → { commentId: string }
```
The game scene exports `<GameScene puzzle onSubmit(placements) />`, which is the seam between the two sides.

**Redis keys:** `played:{day}:{userId}` → Result JSON · `stats:{userId}` → hash(streak, best, played, lastDay) · `community:{day}` → hash(n, sumTilt) · `hist:{day}` → hash(bucket → count).

### Git
- Trunk-based on `main`, using short branches `lunatic/*` and `psyco/*`. Rebase and merge **every ~45 minutes**.
- Never force-push `main`. Only Lunatic touches `package.json` and `devvit.json`.

## Timeline (IST, Dec 9)
| Time | Checkpoint |
|---|---|
| 02:30 | Contract frozen, scaffold pushed |
| **03:15** | **Skeleton live as a public post on Reddit** |
| **03:45** | **Devpost draft submitted with real links** (edit it later) |
| 04:45 | Core loop working end to end on the real post |
| 05:45 | **Feature freeze.** Only polish and bug fixes after this |
| 06:30 | Final demo post; checked in 3 viewports; Devpost edited |
| 07:15 | **Hard stop** |

**Cut order if we're behind:** flair → scheduler (keep the manual menu item) → histogram (keep the mean) → comment share (keep copy-to-clipboard).
**Never cut:** the live public post, the date-seeded puzzle, one clean result card, fitting the viewport.

## Devvit Web workflow
- Node ≥ 24.18. Use `npx devvit login` and `npx devvit whoami`.
- `npm run dev` runs `devvit playtest` (with `vite build --watch`). It reinstalls on save and prints the playtest URL. Use `npx devvit logs` for server errors.
- `npx devvit upload` adds the app to the Apps directory, which gives the listing link. **Don't publish.**
- Server: `import { redis, reddit, context } from '@devvit/web/server'`. Scheduler endpoints must be `/internal/...`.
- Expanded mode needs `requestExpandedMode(event, entry)`, called synchronously from a trusted click.
- No outbound HTTP unless it's declared under `permissions.http`. Only post comments when the user taps.

## Rules for agents working here
- Stay inside your owner's directories (see above). Don't edit the shared contract unless you're working for Lunatic.
- Before you call something done, play it on the real playtest post at mobile inline size **and** in expanded mode.
- Choose the smallest change that ships. Polish beats features after 05:45.
