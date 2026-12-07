# ai-map-animation

A Remotion + React + TypeScript + D3-geo project that renders the 35-second
vertical map documentary **"Why Africa Is Much Bigger Than You Think"**
(1080 × 1920, 30 fps, 1,050 frames), built from the script and storyboard.

## Commands

```bash
npm install            # dependencies
npm run dev            # Remotion Studio preview (http://localhost:3000)
npm run render         # final MP4 with mastered sound → out/africa-true-size.mp4
npm run render:preview # half-resolution MP4 with sound → out/preview.mp4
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
| `Soundtrack-Only` | Audio only on a black frame, for fast mix checks |

## How it is built

- **One continuous camera.** `src/config/camera.ts` keyframes longitude,
  latitude, zoom, roll and the projection blend for the whole film. Keys are
  joined by a monotone cubic spline, so the camera flows through each key
  without stopping or overshooting. Zooms interpolate in log space, and a
  slight drift keeps the frame alive.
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
  Coastal shelf glow, ocean grain, Natural Earth lakes and major rivers.
  Highlight borders get an inner rim light, and a bright head travels along
  each border as it is drawn on. The 1569 section switches to a parchment palette.
- **Typography and numbers.** `Headline` (stamp, rise, or letter-by-letter
  mask reveal), `Kicker` (accent rule plus a small tracked-caps label) and
  `Odometer` (rolling digits). Scene 2 outlines the 13.3M km² by which
  Africa exceeds Russia, and scene 10 shows Canada and India filling exactly that gap.
- **Map styling over time.** `src/config/map-style.ts` sets highlight fills, glows,
  outline draw-on, dimming, sepia and glitch at every frame.
- **Reusable components** (`src/components`): `MapStage`, `BaseMap`,
  `HighlightShape`, `GeoLabel`, `GeoMarker`, `GeoParallel`, `Headline`,
  `Kicker`, `Odometer`, `Vignette`, `FilmGrain`, `PaperTexture`,
  `OpeningReveal`, `PreviewGuides`.
- **Scenes** (`src/overlays`): one file per storyboard scene, timed from
  `src/config/timeline.ts` (scene ranges and word-level voiceover cues).

## Data

- `data/raw/`: Natural Earth 1:50m and 1:110m Admin 0 countries, plus 1:50m
  lakes and rivers (GeoJSON,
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

The soundtrack is built in Remotion from the same cue constants as the visuals
(`src/audio/Soundtrack.tsx`), so sound and picture stay locked together.

- **Voiceover:** `public/audio/vo/*.wav`, synthesised offline with
  [Kokoro-82M](https://github.com/thewh1teagle/kokoro-onnx) (Apache-2.0),
  voice `af_heart` at 1.1× pace, each line normalised to -16 LUFS.
  `scripts/build-voiceover.py` fits every line into its storyboard window
  and writes `src/config/voiceover-timing.ts`. Word cues ("lie", "Russia?",
  "four", "Canada", "India", "combined") drive the matching visual beats.
- **Music bed and sound effects:** `public/audio/sfx/*.wav`, synthesised by
  `scripts/build-sfx.mjs` (deterministic DSP, no samples, no licences).
  The bed ducks under the voice, cuts to silence before the projection
  change, and goes silent for the beat before "for Canada and India".
- **Mastering:** `scripts/master-audio.mjs` runs a peak limiter and a two-pass
  EBU R128 loudness pass on every render. The result is -14 LUFS integrated
  with a -1.5 dBTP ceiling, the usual target for TikTok, Reels and Shorts.

```bash
npm run render:audio   # soundtrack only, mastered → out/soundtrack.wav (~20 s)
npm run sfx            # rebuild the music bed and effects
# Rebuild the voiceover (needs kokoro-onnx + soundfile and the two model
# files from the kokoro-onnx GitHub release "model-files-v1.0"):
python3 scripts/build-voiceover.py --models /path/to/kokoro --voice af_heart
```

To use a human voiceover instead, replace the WAVs in `public/audio/vo/` and update
the start and end times in `src/config/voiceover-timing.ts` to match.

## Rendering in a container

`remotion.config.ts` uses a preinstalled Chrome Headless Shell at
`/opt/pw-browsers/chromium_headless_shell` if one exists. You can also set
`REMOTION_BROWSER`. Otherwise Remotion downloads its own browser.
