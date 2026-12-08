# What makes Reddit Devvit daily games succeed (for Tipping Point)

Researched 2026-12-09 (around 03:10 IST). Evidence strength is tagged on each finding: **[High]** = official Reddit docs or terms; **[Med]** = official Devvit blog case studies, which are promotional; **[Low]** = community posts, search snippets, or anecdotes. Reddit.com pages couldn't be scraped directly. Their content was read through a Reddit post/comment API (scrapecreators), so the quotes are verbatim from post bodies and comments.

## Q1. Which Devvit games are most successful, and what UX/hook patterns do they share?

### Takeaway
The best-documented successes are Pixelary, BlockJam, and Honk/Flappy Goose. They share four patterns: a first screen that looks different on every post; one or two focused calls to action; async play that works with any number of players; and a "content flywheel" where playing creates posts or comments. BlockJam's daily cadence plus score comments made each puzzle post a gathering place. Hot & Cold's feed card carries a live community stat.

### Cited Findings
- **[Med] Distinctive first screen.** Pixelary's designer: "In a feed, user attention is fleeting. If your post looks the same every time, it risks being ignored as a repost… The first screen changes with every post… The more unique and intriguing the first screen, the more likely it is that users will stop scrolling and start playing." — [Devvit blog: Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Med] Focused calls to action.** "I narrowed the focus to just a few key actions: submitting drawings and commenting. This simplicity helps reduce decision fatigue." — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Med] Content flywheel.** "Posts on Reddit fade away from the feed after a few days… every interaction creates new content: drawing produces new posts and guessing generates comments, which boosts visibility across Reddit." — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Med] Build for N players.** Async play means "Players don't need to be online at the same time"; the more players, the better the game gets. — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Med] Usernames create accountability.** "By pairing usernames with their actions… Pixelary encourages accountability and helps reduce trolling." — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Med] Pixelary scale.** It began as a hackathon project and has more than 65,000 subscribers. Its source is open in the reddit/devvit repo. — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Med] BlockJam numbers.** More than 395 puzzles, over 2M puzzle starts, 1.72M solves, about 59k players since 2026-04-28. It began as an honorable mention in a Reddit hackathon. — [Devvit blog (BlockJam spotlight)](https://developers.reddit.com/docs/blog)
- **[Med] BlockJam's daily cadence plus score comments.** The creator committed "to two new levels every day at fixed times" and "encouraged Redditors to comment with their score under each puzzle, creating a competitive vibe." "The puzzle posts became gathering places. Players shared hints, screenshots, spoilers, and jokes… Leaderboard positions carried more meaning when the people behind them were also in the comments." — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] BlockJam per-puzzle stats as shared stories.** Puzzle #205: only 55% of 5,530 players solved it, against an 84% average; median 3:05; fastest 16s. The blog tells these community stats as a story. — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] Reddit isn't a binge platform.** "Reddit isn't a typical game platform where you play endless levels in one go… It's a social place that's already part of many people's daily routine." — BlockJam creator, [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] Fairness for competitive players.** In BlockJam only a player's first solve counts for the leaderboard; Zen mode unlocks after 24h. — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] Honk/Flappy Goose growth came from UGC.** "Once I added the level builder, things really took off… That fresh content kept pulling in new users through Reddit's feed algorithm." 300k+ subscribers. The creator's advice: "Embrace UGC", "Think mobile-first", "Launch early". — [Devvit blog (Honk spotlight)](https://developers.reddit.com/docs/blog)
- **[Med] The UGC message is repeated.** "Apps that lead to more posts are the ones that win." "Build tools, not just toys." — [Devvit blog, devvit tag](https://developers.reddit.com/docs/blog/tags/devvit)
- **[Low] Hot & Cold's feed card shows a live community stat.** The search snippet for r/HotAndCold reads "Hot and cold #489 · 56% of 1.1K players have succeeded · How to Play". This suggests, but doesn't confirm, that the feed card shows the puzzle number, solve rate, and player count. — [r/HotAndCold (search snippet)](https://www.reddit.com/r/HotAndCold/)
- **[Low] Not Devvit evidence:** the "Hot & Cold v5" post (friend leaderboards, streak bridge, notifications) links to the off-platform site hotandcold.app and scored 0. The "Hot or Cold #N" posts link to hotorcold.pages.dev. These look like off-platform clones posted into the sub, so they're excluded. — [r/HotAndCold v5 post](https://www.reddit.com/r/HotAndCold/comments/1ydug38/made_some_major_updates_v5_to_my_hot_cold_game/)
- **[Med, undated, predates the H2 2026 terms] Games earning Developer Funds payouts** in one month included daily or casual titles: Pocket Grids, Hexaword, Daily Guess, Word Strands, Ninigrams, Spotit, Binary Grid, Harvest Match, Quiz Planet, Find the Sniper, Duel Take. The list includes mod tools as well. The same post cites an older program: monetization from "500 qualified daily players" and up to "$167,500 per app". Don't present these apps as current earners. — [Devvit blog (Developer Funds payouts post)](https://developers.reddit.com/docs/blog)

### Inferences
- **A live community stat makes the feed card change every day.** Tipping Point's inline card should change daily and lead with a community number, for example "Day 12 · 214 committed · the crowd is cautious". Hot & Cold's "56% of 1.1K players" and BlockJam's solve-rate stories show this works. A static title-plus-Play card risks reading as a repost.
- **The Cascade replay of yesterday is Tipping Point's version of Pixelary's per-post drawing.** It is new visual content on the first screen every day. Show a frame or thumbnail of it inline, not only text.
- **Keep the actions to two:** commit a Threshold, and share or comment. That matches "clear and focused" CTAs.
- **The game is async and N-player by design.** That fits Pixelary's "build for N players" principle exactly. Townsfolk cover the low-N case.

### Gaps
- No primary-source data was fetched for **r/syllo, Pocket Grids (only its name in the funds list), r/ColorPuzzleGame, or Sword & Supper**, so their launch, first-run, and result screens aren't described here. Don't fill these in from memory.
- No player-count data for Hot & Cold beyond the one snippet.

## Q2. What did previous Reddit Devvit hackathon judges reward?

### Takeaway
Reddit's own explanation is the strongest evidence. "Reddit-y" is where most submissions fail. It rewards experiences where communities interact, create conversations, contribute over time, and come back to see what happened. A "hook" is whatever makes judges curious about the subreddit or afraid to miss tomorrow. Winners also have strong visual polish and an original take on daily play. Participants credibly allege that judging is shallow, which favours a first open that explains itself instantly.

### Cited Findings
- **[High: official admin statement] What "Reddit-y" means**, from a Reddit admin after the Games with a Hook hackathon: "The area that most submissions struggle on is the 'Reddit-y' category… experiences that encourage communities to interact with each other, create conversations, contribute over time, or make people want to come back and see what's happening tend to score well here. More traditional games with longer play sessions can absolutely be great experiences, but they often have a harder time demonstrating those community qualities… we try to evaluate the potential of an idea as well." — [u/Rarer_Air_Error (admin) in Games with a Hook Winners](https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/)
- **[High: official admin statement] What a hook is.** "The submissions that stood out were the ones that made judges curious enough to explore the rest of the subreddit or left them feeling like they'd miss something if they didn't come back. We were especially excited by concepts that felt like they could grow alongside a community beyond the daily components." — [same comment](https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/)
- **[High] The judging process** is "multi-round, with multiple judges". — [same comment](https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/)
- **[High] Daily Games Hackathon 2026 (with GameMaker) winners.** The winning games stood out for "ingenuity, unique concepts, delightful designs, and recurring gameplay mechanics."
  - Best Daily Game went to **BridgeDit**, a cosy 3D bridge-building puzzle with user-built levels. Judges were "blown away by the thoughtful user experience, original take on daily gameplay, ease AND intricacy, and the potential to build community through bridges."
  - Best UGC went to **Krawlings**, a virtual pet with a daily speedrun, leaderboards, and a level builder. Players post their pet and "Other users can treat it or even give it a cheeky eye-poke".
  - Best Mobile went to **SerpenTiles**, praised for "drag-and-drop gameplay and simple tapping".
  - Best GameMaker went to **Sneakle**.
  - Honorable mentions included Totalled, Spectrum 6, Quipit, and Just Meme It!.

  — [Announcing The Reddit Daily Games Hackathon Winners](https://www.reddit.com/r/Devvit/comments/1rffubl/announcing_the_reddit_daily_games_hackathon/)
- **[High] Games with a Hook winners (700+ entries).** Best App with a Hook: Sketchy Solutions. Best Use of Retention Mechanics: Dictionary Fills. Best UGC: TinTen. Best Use of Phaser: Cattack!. — [Games with a Hook Hackathon Winners](https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/)
- **[High] Fun and Games with Devvit Web winners.** Best Daily Game: Hexaword. Best UGC: Oneline, a draw-and-guess game. BlockJam was an honorable mention. Reddit said "The level of polish across the board was inspiring, and the scoring was razor-close." — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] Earlier hackathon winners**, per a participant's table:
  - Hack Reddit: Chook, a multiplayer game where Redditors feed a shared chicken.
  - Games & Puzzles: Emoji Charades, pixel_together, DailyDungeon.
  - Kiro Community Games: SoulThieves, blockrift.

  Chook's creator confirms the Chook win in Reddit's own blog. — [Everything wrong with the reddit games hackathons](https://www.reddit.com/r/Devvit/comments/1vrvai6/everything_wrong_with_the_reddit_games_hackathons/); [Devvit blog (Honk spotlight)](https://developers.reddit.com/docs/blog)
- **[Low, contested] Participants say judges favour flashy visuals and may not play entries.** One developer reports that player lists from 4 entries had no overlap, which they take to mean the judges didn't play. Another reports zero view-count change on a sub-1-minute submission video. A third says server telemetry showed a judge connected and left "without executing a single in-game action." Another commenter: "Catchy UI is all that these judges are looking for." A Reddit admin replied but didn't refute the specifics and pointed to more detailed criteria in later events. — [Everything wrong with the reddit games hackathons](https://www.reddit.com/r/Devvit/comments/1vrvai6/everything_wrong_with_the_reddit_games_hackathons/); [Games with a Hook thread](https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/)
- **[Low] Most winners didn't build large communities.** The same critique lists post-hackathon weekly visitors per winning sub, for example r/bridgedit 10, r/OnelineGame 42, r/chook 6, r/SoulThieves 1300. — [same post](https://www.reddit.com/r/Devvit/comments/1vrvai6/everything_wrong_with_the_reddit_games_hackathons/)

### Inferences
- **Lead the Devpost write-up with Reddit-y and hook.** The Reset delay ("come back tomorrow to see if it tipped") is exactly the admin's "feeling like they'd miss something if they didn't come back." The Cascade is literally the community interacting: nobody's outcome is decided without everyone else. Quote this framing in the Devpost text.
- **"Potential of an idea" is judged.** That means a small demo subreddit is OK if the write-up shows how the game grows with a community: more players, so more chance of being Pivotal, and "who started it" credit.
- **Assume a judge spends under 30 seconds.** Given the credible (if contested) reports of shallow judging, the public post must show a pre-resolved Cascade replay on first open with no setup. This matches the AGENTS.md "Never cut" list. Polish and visual identity carry more weight than depth.
- **Recent Best Daily winners have a strong visual signature.** BridgeDit was 3D and Hexaword is visually distinct. That supports the "one strong visual language" priority.

### Gaps
- Judges' names and scoring rubrics for earlier hackathons are not published, according to the critique post. The admin's comment mentions more detailed criteria in a "Scorespace Hackathon", which wasn't fetched.
- Devpost project pages for the winners (BridgeDit, Hexaword, Sketchy Solutions) weren't read, so their specific splash and result screens aren't described.

## Q3. Reddit's official guidance: launch screen, inline vs expanded, score comments, user actions, flair, leaderboards, Developer Funds/DQE

### Takeaway
The official rules shape the design directly:
- The inline view must load fast, respond only to taps, stay inside the post bounds, and never scroll. Scrolling inside inline webviews is prohibited for launch and featuring.
- Expanded mode is user-initiated only. Call `requestExpandedMode(event, entry)` synchronously from a trusted click.
- A score comment needs an explicit tap. It posts as the user, and it must be a reply to one stickied prompt comment unless the player adds their own message.
- Developer Funds count unique logged-in daily engagers in communities with at least 300 weekly active users.

### Cited Findings
- **[High] Inline mode:** "Your app loads directly within the post unit… Use case: Preview screens, game menus, leaderboards… Requirements: Only respond to taps and clicks, load quickly, and respect post boundaries." **Expanded mode:** "a larger modal (web) or full screen (mobile)… Trigger: User-initiated only (button click, gesture, etc.)" — [View Modes & Entry Points](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/view_modes_entry_points)
- **[High] requestExpandedMode** "Must be called synchronously from a trusted click event". It takes `(event, entry, options?)`; `entry` is a `devvit.json post.entrypoints` key, and `options.title` sets the expanded view's title. The docs pattern wraps the call in try/catch and falls back to starting the game inline if expanded mode fails. Use `getWebViewMode()` plus a `window` focus listener to detect a return to inline (for example to pause). There is also `exitExpandedMode(event)`. — [Launch screen customization](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/launch_screen_customization)
- **[High] Recommended devvit.json** has two entrypoints: `default` (`splash.html`, `height: "regular"`, `inline: true`) and `game` (`index.html`, `height: "tall"`). — [Splash migration](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/splash_migration)
- **[High] Featuring requirements**, which Reddit uses to decide what it promotes:
  - "A compelling first screen. Your game must have a custom first screen."
  - "Cross platform support… accessible and clean on both mobile and desktop."
  - "Self-explanatory design. Anyone should be able to click into your post and have the context needed to learn, play, or participate."
  - "Responsive design. All screens should be visible within fullscreen, mobile, and desktop. Avoid unnecessary scrolls. Scrolling within inline webviews is prohibited."
  - Updated in-app catalog assets.

  — [Feature guide](https://developers.reddit.com/docs/guides/launch/feature-guide)
- **[High] Launch checklist for games:** responsive cross-platform design, a custom launch/first screen, no inline scrolling, "a dedicated, non-test subreddit (e.g., r/Pixelary)", and "immediately understandable to new users". — [Launch guide](https://developers.reddit.com/docs/guides/launch/launch-guide)
- **[High] Mobile-first is official:**
  - Begin with the mobile layout.
  - "Consider thumb zones and reachability."
  - Touch targets easily tappable with spacing.
  - Contrast "in both themes".
  - Relative units.
  - "Verify both dark and light mode appearances."
  - "Mobile users are your primary audience."

  — [UI Simulator best practices](https://developers.reddit.com/docs/guides/tools/ui_simulator); also "A majority of Reddit's logged-in user base accesses the platform via mobile" — [Devvit blog, game tag](https://developers.reddit.com/docs/blog/tags/game)
- **[High] The score-comment rule.** The required pattern is:
  1. Comment only "after explicit manual action (e.g. from a button)".
  2. Comment "by the user (not the app account)".
  3. Post it "as a reply to a single stickied comment."

  Reason: this "avoids surprising the user, enables a reporting flow, and allows the user to easily delete their score comment," and it keeps "repetitive content with low discussion value out of the way." "If offering a way for the user to add a custom message… the comment can be posted as a top-level comment. This prioritizes human discussion." — [User Actions: Adding user actions to games](https://developers.reddit.com/docs/capabilities/server/userActions)
- **[High] Score-comment implementation.** Create the prompt once with `reddit.submitComment({ id: postId, text: 'Reply here with your score…', runAs: 'APP' })`, then `await comment.distinguish(true)`, which distinguishes and stickies it. Store `comment.id`. On the player's tap, post a `runAs: 'USER'` comment to the pinned comment's id, or to `postId` if the player typed a message. The `SUBMIT_COMMENT` permission is required. — [Best practices: Commenting game scores](https://developers.reddit.com/docs/guides/best-practices/game-score-comments)
- **[High] Daily Qualified Engager definition:** "a unique user that engages with your App during a specific day" who is "logged in", "in a community that has a minimum of 300 weekly active users", and in SFW/monetizable content. It is measured on a rolling 7-day average.
  - H2 2026 (Aug 1 to Dec 31, 2026) pays $4,000 one-time at Tier 1 = 5,000 DQE.
  - Recurring monthly payouts scale linearly above that, for example 10k DQE → $555.56/mo and 50k → $5,000/mo.
  - Install payouts: 50, 250, and 1,000 Qualified Installs → $500, $1,000, $2,000.
  - "Installs or members resulting from spam, bots, or other forms of inauthentic engagement… do not count."

  — [Reddit Developer Funds H2 2026 Terms](https://support.reddithelp.com/hc/en-us/articles/50860336905108-Reddit-Developer-Funds-H2-2026-Terms)
- **[High] Apps must "Enrich existing communities through new experiences"** and pass App Review to earn. — [same terms](https://support.reddithelp.com/hc/en-us/articles/50860336905108-Reddit-Developer-Funds-H2-2026-Terms)

### Inferences
- **Compliance flag for Lunatic (server and devvit.json owner).** AGENTS.md plans `/api/share → reddit.submitComment` for a spoiler-safe line such as `🁢 Day 12 · I held at 40% · it TIPPED at step 7`. That line is **score-only**, so by the official rule it must:
  - be posted with `runAs: 'USER'`, only on an explicit tap, which is already planned;
  - be a **reply to one stickied prompt comment** that the app posts with `runAs: 'APP'` and `distinguish(true)` when it creates each daily post, with that comment id stored in Redis, for example under `prompt:{day}` or keyed by post id;
  - have `SUBMIT_COMMENT` declared in permissions.

  Only if the player types their own message may it go top-level. Posting it top-level without a typed message breaks the documented rule. The current plan doesn't mention the pinned prompt.
  - **Gotcha:** the pinned prompt has to exist on every post that offers share, **including the hand-made demo post judges will see**. If it's created only in the Reset cron path, that post won't have one. Create it whenever any post is created, or lazily on the first share behind a set-if-absent lock, the same pattern as `resolved:{day}`.
- **Inline splash design.** It must fit `height: "regular"` with **no scroll**, respond to taps only, and load fast, so no heavy Cascade engine inline. Put one tap target ("Pick your Threshold") in the thumb zone, and call `requestExpandedMode(event, 'game')` synchronously, with an inline fallback in the catch block. A frozen frame or short loop of yesterday's Cascade is acceptable inline only if it's cheap.
- **Featuring's "self-explanatory" rule matches the judging penalty for posts that don't explain themselves.** The first screen needs a one-line rule ("Join only if X% of others do. Tonight it resolves.") with no separate tutorial screen.
- **Test both light and dark themes.** This is an explicit official check that's easy to miss.
- **For long-term DQE,** each daily post is a fresh feed item, and comment replies to the pinned prompt keep the thread alive. Posting the daily post on Reset (already planned through `submitCustomPost`) is the right mechanism.

### Gaps
- **The flair API** (`setUserFlair` or similar) and **leaderboard guidance** weren't fetched. No official doc on flair-as-reward patterns was retrieved.
- **The "intro to games" guide** (developers.reddit.com/docs/introduction/intro-games) wasn't read.
- **What counts as an "engagement"** for a DQE (a view, a tap, or a server call) is not defined in the terms. Only the user qualifiers are defined.
- **Exact pixel heights** of the `regular` and `tall` post heights weren't retrieved.

## Q4. How do successful Reddit games make comments part of the game?

### Takeaway
Comments work as the scoreboard and the social layer. The official pattern is an app-posted, stickied prompt that collects score-only replies, with top-level comments reserved for messages players write themselves. Successful games (BlockJam, Pixelary) treat each daily post's comment thread as a gathering place for hints, spoilers, jokes, and bug reports. The developer replies there and ships fixes the next day.

### Cited Findings
- **[High] The stickied prompt plus user-initiated replies** is the required pattern (see Q3 for the full rule). — [User Actions](https://developers.reddit.com/docs/capabilities/server/userActions); [Game score comments](https://developers.reddit.com/docs/guides/best-practices/game-score-comments)
- **[Med] BlockJam:** players were "encouraged… to comment with their score under each puzzle, creating a competitive vibe". Comments held "hints, screenshots, spoilers, and jokes". — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] Comments as the feedback channel.** "Someone would suggest something one day, and the next day there'd be a version in front of them with the thing they'd asked for." Zen mode, a level browser, accessibility support, and stats all came from comments. — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] In Pixelary, guessing produces comments**, which "boosts visibility across Reddit". — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)

### Inferences
- Point the pinned prompt at the result **after Reset**, for example "How did yesterday's Cascade go for you? Reply with your result line." **Don't invite Threshold replies before Reset.** Those would publish part of the distribution, which AGENTS.md forbids ("players can game it"). The planned share line is posted after resolution, so it's safe.
- After Reset, the new daily post's pinned prompt is a natural place for "It TIPPED at step 7. Who started it?" discussion.

### Gaps
- No source showed a Devvit game *reading* comments back into gameplay, such as comment-driven voting. Not researched.

## Q5. Reddit-native cultural hooks that are not on-the-nose (community identity, inside jokes, "who started it" credit)

### Takeaway
The documented hooks that feel native rather than themed are:
- shared daily artifacts that become stories, like BlockJam's "only 55% solved #205";
- consent-based usernames tied to actions, as in Pixelary;
- UGC that becomes feed posts, as in Honk and Krawlings;
- player-made in-jokes and memes the developer never planned.

None of them rely on karma, Snoo, or subreddit-as-subject.

### Cited Findings
- **[Med] Unplanned community culture.** "Players made waiting memes when a puzzle arrived late. Someone suggested singing 'BlockJam' to the tune of 'Roxanne'." — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[Med] Notable days become shared lore.** The puzzle numbers #205 (hard, 55% solve) and #348 (8,353 solvers, 99% solve) are referenced like events. — [Devvit blog](https://developers.reddit.com/docs/blog)
- **[High, official judging intent] Community interaction is the scoring axis.** "encourage communities to interact with each other, create conversations, contribute over time". — [admin comment](https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/)
- **[High] Krawlings won Best UGC partly through cheeky social interactions:** other users can "treat it or even give it a cheeky eye-poke". Chook was a shared chicken everyone feeds. Both are lightweight acts by one user that other users can see. — [Daily Games winners](https://www.reddit.com/r/Devvit/comments/1rffubl/announcing_the_reddit_daily_games_hackathon/); [Devvit blog (Honk/Chook)](https://developers.reddit.com/docs/blog)
- **[Med] Usernames attached to actions add accountability and meaning.** — [Inside Pixelary](https://developers.reddit.com/docs/blog/pixelary)
- **[Low] Some participants see shallow drawing, quiz, and puzzle apps as "safe concepts".** This suggests novelty in mechanics stands out. — [critique thread comment](https://www.reddit.com/r/Devvit/comments/1vrvai6/everything_wrong_with_the_reddit_games_hackathons/)

### Inferences
- **Make numbered days into lore.** "Day 12 TIPPED at step 7", "Day 15 fizzled one domino short". Show them on the result card and in the daily post title, the way BlockJam numbers its puzzles.
- **"First Domino" / "who started it" credit,** shown with consent, is the Pixelary username-with-action pattern applied to a cascade. It's the natural "I'll check if I started it" reason to come back.
- **Daily posts on Reset** keep feed freshness, which Reddit's own designer says matters. A Townsfolk-plus-players "mood" line ("the crowd is cautious") is a community-identity signal that doesn't spoil the result.

### Gaps
- No source specifically evaluated "who started it" or attribution mechanics in Devvit games. The inference comes by analogy from Pixelary and Krawlings.
- No official Reddit guidance on what counts as "on-the-nose Reddit theming" was found beyond the hackathon's own rules in AGENTS.md.
