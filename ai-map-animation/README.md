# ai-map-animation

A Remotion + React + TypeScript + D3-geo project that renders the 35-second
vertical map documentary **"Why Africa Is Much Bigger Than You Think"**
(1080 × 1920, 30 fps, 1,050 frames), built from the script and storyboard.

## Commands

```bash
npm install            # dependencies
npm run dev            # Remotion Studio preview (http://localhost:3000)
npm run render         # final MP4 → out/africa-true-size.mp4
npm run render:preview # fast half-resolution MP4 → out/preview.mp4
npm run still          # one PNG frame → out/still.png
node scripts/stills.mjs 30 600 1000   # several PNG frames → out/stills/
npm run typecheck      # TypeScript check
npm run data           # rebuild public/geo from data/raw (Natural Earth)
```

Two compositions are registered:

| Composition | Use |
|---|---|
| `AfricaTrueSize` | Final, clean export |
| `AfricaTrueSize-Preview` | Same film with safe zones, timecode, scene name and the voiceover line on screen |

## How it is built

- **One continuous camera.** `src/config/camera.ts` keyframes longitude,
  latitude, zoom, roll and the projection blend for the whole film. Zooms
  interpolate in log space, and a slight drift keeps the frame alive.
- **Projection change.** `src/lib/projection.ts` blends the raw Mercator and
  Equal Earth projections, so the map morphs from Mercator (scenes 1–8,
  distortion) into equal-area Equal Earth (scenes 9–10, true sizes).
- **True-size moves.** `src/lib/true-size.ts` rotates Russia, Canada and
  India on the sphere (not on the flat map) before drawing them in the
  equal-area projection, so they always cover their real area.
- **Live distortion.** Tissot circles, the 1,000 km squares and the stretch
  meter are drawn through the actual projection. Their growth is the real
  Mercator distortion, 1 / cos²(latitude), not an illustration.
- **Look.** Deep navy ocean, charcoal land with a soft drop shadow, a
  procedural hill-shade texture pinned to the map (it pans and zooms with
  the land), an atmosphere rim on the equal-area world, golden Africa
  (`#F2BE45`) and warm orange Russia (`#E86A2E`), thin 0.7 px borders.
  The 1569 section switches the map to a parchment palette.
- **Map styling over time.** `src/config/map-style.ts` sets highlight fills, glows,
  outline draw-on, dimming, sepia and glitch at every frame.
- **Reusable components** (`src/components`): `MapStage`, `BaseMap`,
  `HighlightShape`, `GeoLabel`, `GeoMarker`, `GeoParallel`, `Headline`,
  `Vignette`, `FilmGrain`, `PaperTexture`, `PreviewGuides`.
- **Scenes** (`src/overlays`): one file per storyboard scene, timed from
  `src/config/timeline.ts` (scene ranges and word-level voiceover cues).

## Data

- `data/raw/`: Natural Earth 1:50m and 1:110m Admin 0 countries (GeoJSON,
  public domain, <https://www.naturalearthdata.com>, via
  `nvkelso/natural-earth-vector`).
- `public/geo/`: the data the composition loads, built by
  `scripts/build-geodata.mjs`. Coordinates are rounded to 0.001°, which is finer than the
  source accuracy. There are also dissolved outlines for Africa, Russia, Canada and India
  (merged through a TopoJSON topology so they have no internal borders).

On-screen statistics come only from `src/config/stats.ts`, and every figure
there has its source next to it. Areas measured from the polygons are used
for geometry only.

## Audio

The project has no audio yet. To add the voiceover and sound effects, put the files
in `public/` and add `<Audio src={staticFile('voiceover.mp3')} />` in
`src/AfricaTrueSize.tsx`. `src/config/script.ts` holds the intended voiceover timing.

## Rendering in a container

`remotion.config.ts` uses a preinstalled Chrome Headless Shell at
`/opt/pw-browsers/chromium_headless_shell` if one exists. You can also set
`REMOTION_BROWSER`. Otherwise Remotion downloads its own browser.
