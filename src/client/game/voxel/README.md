# Lantern Coast miniature

The harbor is an orthographic Canvas 2D renderer. Its sandstone cottages, individually tiled roofs, bridge, lighthouse, skiffs and residents are modeled in TypeScript. The reference board informed the proportions and material palette. All geometry, textures, stamps, animation and sound cues are original to the project.

## Working on the harbor

- `volume.ts` projects world coordinates and rasterizes visible faces into a shared color and depth buffer. `models.ts` defines buildings, boats, props and articulated residents. `harbor.ts` places them on the terraces and bakes static light and contact shadows.
- `terrain.ts` defines the terrace outlines, heights and house plots. After moving a building, run `npm test` to check its complete foundation and clearance from neighboring houses.
- `dockwork.ts` animates the quay hoist, clothesline and gulls. The pilot skiff and its oars move together in `scene.ts`. [Watch the harbor walkthrough](../../../../reports/harbor-walkthrough/Walkthrough.md).
- `festivals.ts` paints each Goal's transformation. `scene.ts` combines the baked harbor with a bounded moving cast, water, reflected lights and the beacon. The celebration is gated by the supplied resolution. The scene never resolves a Cascade.
- `framing.ts` maps the eleven selectable positions to the same coordinates used by pointer input. The native range input remains the keyboard alternative.
- `CascadeScene.tsx` gets timing and exact cumulative counts from the recorded result. The 650 ms lead-in, 4.5 s of Waves, and additional 650 ms before a successful crossing produce a roughly 5–6 second replay. Reduced motion immediately shows the result and Wave list.
- `townTime.ts` chooses day from 07:00–16:59, sunset from 17:00–19:59 and night otherwise, in the player's local time. The selector can override this. Daily Reset still uses the server's UTC boundary.
- The expanded Sound button unlocks Web Audio. The picker detents, save acknowledgement, personal cue, Wave notes, ambient wash and both endings use synthesized oscillators or locally generated noise. Audio defaults to silent. The inline view creates no audio context.

## Typography

The playful UI uses Baloo 2 for headings, body and controls, and Pixelify Sans for prominent numbers. The Latin variable WOFF2 files are locally bundled from Fontsource packages `@fontsource-variable/baloo-2@5.3.1` and `@fontsource-variable/pixelify-sans@5.3.1`. Both copyright notices and SIL Open Font License 1.1 texts ship beside the production fonts.

[Baloo 2 source and license](https://github.com/google/fonts/tree/main/ofl/baloo2) · [Pixelify Sans source and license](https://github.com/google/fonts/tree/main/ofl/pixelifysans)

## Handoff

Astra/psycocodes owns submission materials and the player shell. The shell supplies the Goal and explicit presentation mode to Harbor. Public Forecasts use aggregate counts, outcome and the player's own result. The server removes the current Wave list and threshold histogram from the public response. Yesterday's recorded result contains the completed Cascade. The optional local `?mock` fixture contains synthetic thresholds.

Lunatic owns Reddit integration, including the live playtest and score-comment thread. Post creation attempts to open a stickied logbook. An explicit comment action checks its destination again and submits a player reply as that player. A different moderator-pinned discussion blocks sharing. Verify the install, sticky, user reply and audio on real Reddit clients after account authorization.
