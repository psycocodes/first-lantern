# Onboarding, tutorials and guide characters for a cold 10-second start (Tipping Point)

Researched 2026-12-09 (about 03:10 IST). 16 search/fetch calls. Evidence strength is marked as **[strong]** (controlled study, large N), **[medium]** (practitioner research, small-N usability study, primary designer statement), or **[weak]** (blog, social post, teardown).

## Q1. What onboarding patterns do the best daily and casual games use?

### Takeaway
The best-evidenced pattern is to let the player act right away and learn by experimenting, with any instruction tied to the moment it is needed. Upfront tutorials and help buttons did not help simple, discoverable games and sometimes hurt them. Duolingo-style "gradual engagement" (do the core action before any setup or signup) is the main commercial example. I could not verify per-game teardowns for Mini Metro, Threes, Reigns, Townscaper, Alto or Among Us in this pass (see Gaps).

### Cited Findings
- In a 45,000+ player A/B study of 8 tutorial designs across 3 games, tutorials raised play time by up to 29% only in the most complex, unconventional game (Foldit). They had "surprisingly negligible effect" in the two simpler, genre-typical games (Refraction, Hello Worlds). **[strong]** — [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- The same study concludes that "players seem to learn more from experimentation than from reading text". It recommends designing early levels "to maximize a player's ability to experiment and discover game mechanics". **[strong]** — [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- Context-sensitive instructions, given just as they were needed, beat an upfront manual in Foldit (+40% levels, +16% time). They had no positive effect in the simpler games. In Hello Worlds, the return rate was about 2% lower with context-sensitive tutorials than with context-insensitive ones. The paper also reports 3.5% fewer returns with context-sensitive tutorials than with no tutorials, but the excerpt I fetched doesn't name the game. **[strong]** — [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- Blocking or forced-step tutorials ("restricting player freedom") improved engagement in none of the three games. **[strong]** — [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- An on-demand help button *reduced* progress by 12% and play time by 15% in Refraction, and returns by about 3% in Hello Worlds. Only 31% of Refraction players who had the button ever used it. **[strong]** — [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- Duolingo uses "gradual engagement": it postpones registration and lets new users start a lesson first. **[weak/medium]** — [GoodUX (Appcues)](https://goodux.appcues.com/blog/duolingo-user-onboarding). A social post claims that "lets you take a whole lesson before you even sign up" lifted daily users by 20%. That figure is uncorroborated. **[weak]** — [Instagram post](https://www.instagram.com/p/DfxwQi7GWLy/)
- Duolingo's onboarding uses the mascot with micro-animations to set tone and keep a long flow engaging. **[weak]** — [Anurag Bose teardown](https://www.anuragbose.in/the-lab/onboarding-duolingo); [GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)
- Wordle's creator framed the game around simplicity and "things that transparently don't want anything from you": one puzzle a day, no ads, no app. **[medium, primary designer interview]** — [TechCrunch interview with Josh Wardle](https://techcrunch.com/2022/01/12/josh-wardle-interview-wordle/)
- Monument Valley was designed "to be accessible to everyone, not just gamers", drawing on ustwo's UX and user-testing practice. **[medium]** — [PocketGamer.biz, making of Monument Valley](https://www.pocketgamer.biz/stairway-to-heaven-the-making-of-monument-valley/)
- "Learning by doing" is a deliberate design choice: other instruction is withheld and level design carries the teaching. **[weak, educator explainer]** — [NerdyTeachers game design: onboarding methods](https://nerdyteachers.com/PICO-8/Game_Design/106)

### Inferences
- Tipping Point is closer to Foldit than to Refraction on *concept* novelty (a threshold that depends on others is unconventional), but it is trivially simple on *interaction* (one slider, one button). The CHI result suggests no tutorial for the interaction, plus a just-in-time, non-blocking explanation of the *concept* placed right at the slider. Don't add a help button, a multi-step tour, or a blocking walkthrough.
- The cold judge's first 10 seconds should *be* the core action. In the planned flow (AGENTS.md), the inline splash is a tap target that calls `requestExpandedMode`, and the picker sits behind it. So the first gesture is the expand tap, not a drag. Make that tap carry the rule: the splash CTA can be the conditional sentence itself ("I'll light my lantern if 3 in 10 do →"), with yesterday's replay as the inline hook. Inside expanded mode, the slider should be the first thing shown, and dragging it should change something visible right away (see Q4). That is our version of "gradual engagement".
- Because yesterday's Cascade is pre-resolved, the replay can work as the empty state and the demo in one. A judge who watches dominoes fall before choosing learns the mechanic by watching, which is cheaper than any text.

### Gaps
- I found no primary-source teardowns in this pass for Mini Metro, Threes, Reigns, Townscaper, Alto, Among Us, NYT Connections, Heardle or Bandle onboarding, so these notes make no claims about them.
- I could not fetch Wordle's actual "How to play" modal text (it has worked example rows that show green, yellow and grey tiles). The pattern is widely known, but this pass did not source it.

## Q2. What is the evidence on tutorial length vs. retention?

### Takeaway
The strongest evidence (CHI 2012, N > 45k) and NN/g's controlled usability study agree: for simple products, tutorials don't improve success or retention, and they can make the product *feel* harder. Instruction pays off only for genuinely complex or unconventional mechanics, and then it works best in context.

### Cited Findings
- NN/g between-subjects study (N = 70) of deck-of-cards app tutorials: task success was 91% with the tutorial vs 94% for those who skipped it, with no significant difference in completion time. Participants who read the tutorial rated the tasks as **significantly more difficult**. **[medium]** — [NN/g, Mobile Tutorials: Wasted Effort or Efficiency Boost?](https://www.nngroup.com/articles/mobile-tutorials/)
- NN/g: a tutorial "may shift users' perception and make them think the app is more complicated than it really is". The same effect was seen with coach marks and instructional overlays. **[medium]** — [NN/g, Mobile Tutorials](https://www.nngroup.com/articles/mobile-tutorials/)
- NN/g recommends to "avoid creating app onboarding whenever possible" and to spend the effort on usability instead. Even for complex apps it is "often more effective to … [show] tips in context", because people won't remember information they aren't sure they will need. **[medium]** — [NN/g, Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)
- NN/g characterizes upfront tutorials as "disruptive, often skipped, and easily forgotten" and contrasts them with contextual help. **[medium]** — [NN/g, Onboarding Tutorials vs. Contextual Help](https://www.nngroup.com/articles/onboarding-tutorials/)
- Tutorials raised play time by up to 29% and progress by up to 75% only in the complex game. They had negligible effect in simpler games, and help-on-demand was harmful in one. **[strong]** — [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- A 2019 GDC session covered UX research methods for D1→D100 live-game retention, including player diaries. I saw only the title and snippet and did not review its content. — [GDC 2019 via YouTube](https://www.youtube.com/watch?v=WGRpglQ87XE)

### Inferences
- Rule of thumb for this build: **zero screens before the first interaction, and at most one line of rules text visible at a time.** Anything longer should be in the Cascade animation itself.
- The "tutorials make it feel harder" effect matters here because the hackathon rewards "fun without instructions". A "How to play" modal on first load is likely to *lower* the judges' perceived ease.

### Gaps
- I found no public GameAnalytics, Mixpanel or Amplitude dataset that ties tutorial *length* (seconds or steps) to D1 retention for casual web games in this pass. Commonly quoted industry figures (for example "X% drop per tutorial step") could not be sourced, so don't cite them.

## Q3. When do mascots or guide characters help (Duo, Clippy, Ida, Isabelle/Tom Nook), and what are the risks?

### Takeaway
Embodied guide characters give a small but real benefit for learning and affect. Their failure mode is well documented (Clippy): an agent that *interrupts* to offer help the user didn't ask for, especially when it isn't socially aware. A character works when it carries identity and tone and appears only at natural pauses, never as a gate.

### Cited Findings
- A meta-analysis (Schroeder, Adesope & Gilbert) found pedagogical agents have a "small and significant impact on learning". The "persona effect" (Lester et al.) refers to the affective benefit of an animated agent. **[strong, meta-analysis]** — [Tao et al. 2022 review citing Schroeder et al.](https://zhouyunlab.github.io/assets/documents/18.pdf); [Schroeder, Adesope & Gilbert, meta-analytic review](http://debdavis.pbworks.com/w/file/fetch/96898947/schroeder%20adesope%20gilbert%20--%20how%20effective%20are%20pedagogical%20agents.pdf)
- A 2025 meta-analysis of 24 studies found pedagogical agents "only slightly reduced the cognitive load". **[strong]** — [Li et al. 2025, Frontiers in Psychology](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1635465/full)
- Microsoft Research analysis of Clippy: it "lacks interpersonal intelligence" and "serves as a disruptive mediator between its user and the world". **[medium]** — [Microsoft Research, "Intelligent Failures: Clippy Memes and the Limits of Digital Assistants"](https://www.microsoft.com/en-us/research/publication/intelligent-failures-clippy-memes-and-the-limits-of-digital-assistants/)
- Clippy "stopped users to ask them if they needed help", and early focus groups already disliked it. **[medium, snippet only; I could not fetch the full article]** — [The Atlantic, "Even Early Focus Groups Hated Clippy"](https://www.theatlantic.com/technology/archive/2015/06/clippy-the-microsoft-office-assistant-is-the-patriarchys-fault/396653/)
- An interview source says "the reason he wasn't liked was the functionality; what the programmers had him do". That is, the behavior failed, not the character art. Microsoft later had Clippy joke that Office XP "works so easily that [it's made] Office Assistants like me useless". **[medium, snippet]** — [The New Stack, Lessons from Microsoft's failed virtual assistant](https://thenewstack.io/humanity-vs-clippy-lessons-from-microsofts-failed-virtual-assistant/)
- Duolingo treats Duo as "the most important visual aspect of our brand". Its supporting cast was built from Duo's geometric shape language so they feel like one world, and the work took about 1.5 years. **[medium, primary design blog]** — [Duolingo blog, "Building character"](https://blog.duolingo.com/building-character/)
- In onboarding, Duo greets the user and personalizes the flow (goal setting), described as "a friendly, guilt-tripping owl". **[weak]** — [GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)
- Monument Valley's protagonist Ida is a "silent princess" whom the player guides through the architecture, so the character has no dialogue. **[weak, video description]** — [YouTube playthrough description](https://www.youtube.com/watch?v=0N7ZzHiAGw0)

### Inferences
- **Use a guide character, but make it a Townsfolk rather than an assistant.** One named pixel figure (for example a harbour lamplighter or ferryman) who is *already one of the ~40 labelled Townsfolk* can say the one-line hint in a speech bubble. That gives identity and Reddit-y warmth, keeps it inside the fiction (no "helper UI"), and avoids the Clippy pattern.
- Anti-Clippy rules, derived from the failure evidence:
  1. Never interrupt or block. The bubble sits beside the slider, and the slider works while it is shown.
  2. Say each line once per context (first visit, first drag, after commit). Detect a first-timer from server state, which `InitResponse` already gives for free: `myThreshold === null && stats.played === 0`. Storage in the Devvit webview, especially inside the Reddit app, may not persist, so use localStorage (with try/catch) only for cosmetic per-hint dismissals.
  3. React to what the player did ("You'd stand once 12 of 40 do"), not to what they might want.
  4. Never ask "Need help?" and never show a help button (CHI 2012 found help buttons harmful in a simple game).
- Ida shows that a silent character can still teach. If time is short, the Townsfolk sprites standing up one by one *are* the guide, and no speech bubble is needed.
- Avoid on-the-nose Reddit mascots (the AGENTS.md penalty: no Snoo or karma). A harbour-town character fits the pixel identity.

### Gaps
- I did not source Animal Crossing (Isabelle, Tom Nook) design commentary in this pass. Any claim about how Nintendo paces their dialogue is unverified.
- I could not fetch the Stanford thesis "Why People Hate the Paperclip" (Swartz) because of a proxy error. Its specific findings (for example on the agent's social attributions) are unconfirmed here. — [Swartz, Stanford](https://xenon.stanford.edu/~lswartz/paperclip/paperclip.doc)
- I found no quantitative data on mascot impact on D1 retention in casual games.

## Q4. How do you explain an abstract social or probabilistic choice (a slider whose meaning depends on others)?

### Takeaway
The best precedent is Nicky Case's explorable "The Wisdom and/or Madness of Crowds". It teaches threshold contagion by stating the threshold in plain conditional language ("only if 25% or more of their friends do so, too"), then letting you *watch* it spread in a small network before scaling up. Turn the percentage into a concrete headcount and a live preview.

### Cited Findings
- Case's explorable states thresholds as conditionals tied to people: "the majority of their friends (50% threshold) are binge-drinkers", and "people are willing to volunteer, but only if 25% or more of their friends do so, too". It then shows that changing the threshold changes whether the behaviour spreads. **[medium, primary artefact]** — [ncase.me/crowds](https://ncase.me/crowds/)
- The explorable defers the abstraction ("Let's put aside the 'threshold' thing for now") and introduces "threshold" only after you have seen contagion happen. That is progressive disclosure of the *term*. **[medium]** — [ncase.me/crowds](https://ncase.me/crowds/)
- The explorable's core message: crowds turn to wisdom or madness "not by people being fundamentally good or fundamentally bad" but through the network structure and the thresholds. **[medium]** — [ncase.me/crowds](https://ncase.me/crowds/)

### Inferences
- **Translate % into people with an "X in 10" frame:** at 30%, show "I'll join once **3 in 10** neighbours do". Thresholds come in steps of 10, so this is exact for any crowd size. A raw headcount such as "12 of 40" would mislead: the resolver uses joined/(N−1), and N (Townsfolk plus every player who commits before Reset) is unknown at commit time, so "12 of 40" is true only if N stays at 41. If a headcount is shown anyway, label it "of today's crowd so far". Counting people is easier to picture than a percentage.
- **Live preview of the gamble (spoiler-safe):** while dragging, show a row of 10 tiny pixel Townsfolk, with the first k = threshold/10 standing faded as "you'd need this share standing". This uses no real distribution, so nothing about the crowd leaks.
- **Worked example as the empty state:** yesterday's pre-resolved Cascade is a worked example. Caption each Wave with one line ("Wave 3: 9 people at ≤20% stood up") so the replay itself teaches the rule.
- **Name the trade-off, not the maths:** low = brave and risky (you may stand alone), high = safe but you may never stand. Put the two ends on the slider: "0% · I'll go first" … "100% · only if everyone does".
- Introduce the words "Threshold" and "Cascade" *after* first use, the way Case does. On the first screen, use the conditional sentence, not the glossary term.

### Gaps
- I found no empirical A/B evidence comparing percentage vs. headcount framing for threshold sliders. The headcount recommendation rests on inference (concrete counts are easier to picture) and is not tested here.

## Q5. What microcopy patterns work for one-line rules?

### Takeaway
I found no citable microcopy study in this pass, so the recommendations below are drafts that follow the cited principles: in context, conditional and person-based framing (Case), no upfront text, and one line at a time (NN/g, CHI 2012).

### Cited Findings
- Thresholds read naturally as "I'll do X only if N% of others do too", the conditional form used in [ncase.me/crowds](https://ncase.me/crowds/). This also matches the project's own rule sentence in AGENTS.md.
- Contextual tips beat upfront explanations because users don't retain information they aren't sure they'll need. — [NN/g, Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)

### Inferences (draft copy, not evidence)
- Slider header (live): **"I'll light my lantern once 3 in 10 neighbours do."** (Goal verb from today's Goal; "X in 10" is exact for any N, see Q4.)
- Ends: **"0 in 10 — I start it"** / **"10 in 10 — only if everyone does"**.
- Stakes line, which appears on the first drag: **"Go low and you might stand alone. Go high and it might never reach you."**
- CTA: **"Commit · resolves at midnight UTC"**, so the delay is stated at the moment of action.
- After commit, the guide Townsfolk says: **"Come back after Reset to see if the harbour lit up."**
- Result card headline: **"TIPPED at Wave 7. You were domino #14."** / **"FIZZLED at Wave 3. 2 more would have done it."**
- Rules for all copy: one sentence, a concrete number of people, the verb taken from the Goal, and never the words "algorithm", "Granovetter" or "probability" on screen.

### Gaps
- I found no sourced data on how many words a first-time player reads in a casual game's first 10 seconds. Practitioner rules ("one line", "under 7 words") are folk wisdom, so treat them as such.
