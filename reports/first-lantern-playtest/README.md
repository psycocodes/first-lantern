# First Lantern playtest

[Watch the local gameplay recording](playthrough.webm) · [Compare the two renderers](before-after.png) · [Daytime picker](day.png) · [Pivotal result](tipped.png)

The recording shows a six-wave bell-tower Cascade from a constructed historical crowd. The game's resolver calculated the Pivotal result and 25 points. The session then submitted a 0% commitment to the local game store. Reddit hosting and on-device audio still need verification after Devvit login.

## What passed

- `npm test` passed eight tests, including the resolver, saved commitments, projected face depth, camera framing and replay crossing.
- `npm run test:types` and `npm run build` passed.
- Four additional local Devvit SDK integration checks passed. The score-comment test simulated Reddit listings and submission. It checked explicit consent, a reply to the stickied logbook as the player, repeat shares, and the presence of an unrelated moderator sticky.
- Edge browser checks covered first and returning players, all 14 landmark endings, successful and failed Forecasts, a Holdout, a Pivotal player, zero and 10,040 participants, replay controls, reduced motion, simulated tab suspension and vertical touch scrolling.
- The 320, 360, 390, 768, 880 and 1024 CSS-pixel viewport checks passed. All three lighting overrides survived reload. Both licensed fonts loaded from the build. A denied browser-storage write allowed continued play.

## Performance

At 390 × 740, in a 2.4-second preview sample, full canvas timer callbacks measured 1.5 ms median and 3.2 ms p95, versus 0.3 ms and 0.9 ms on the previous pixel harbor. With Chromium four-times CPU throttling the voxel renderer measured 5.4 ms median and 6.8 ms p95. Both renderers made zero layout reads in those loops and issued zero steady-state canvas draws during the 850 ms reduced-motion and simulated hidden-tab samples. The timings exclude GPU presentation and Reddit host costs.

## Submission handoff

First Lantern is the visible title. The Devvit identifier remains `tipping-point` so installation and Redis identity remain intact. Use this local clip to review the submission sequence. The real-post URL, post title, listing, stickied reply, inline-to-expanded transition and phone-speaker mix still need a signed-in Reddit playtest.

See the [renderer and asset notes](../../src/client/game/voxel/README.md), [brand handoff](../../docs/first-lantern-handoff.md), and [UX and sound handoff](../final-ux-report.md).
