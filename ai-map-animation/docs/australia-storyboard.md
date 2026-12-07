# Why Most Australians Live Near the Coast — narration and storyboard

35 s · 1080 × 1920 · 30 fps · composition `AustraliaCoast` (preview with guides:
`AustraliaCoast-Preview`). Map projection: Equal Earth throughout (equal-area, so
the size of the coastal strip and of the interior is shown truthfully).

## Narration (85 words)

| Time (s) | Voiceover |
|---|---|
| 0.25–3.5 | Australia. 7.7 million square kilometres. |
| 3.7–4.9 | But look where people live. |
| 5.2–8.5 | Sydney. Melbourne. Brisbane. Perth. Adelaide. |
| 8.7–11.4 | Australia's five biggest cities, all on the coast. |
| 11.7–15.1 | Together, the capital cities hold about two in three Australians. |
| 16.0–18.6 | Now trace a strip 50 kilometres in from the sea. |
| 19.1–23.7 | About 85% of Australians live inside it, on just 11% of the land. |
| 24.6–27.8 | 70% of the continent is arid or semi-arid. |
| 28.1–30.5 | Remote areas hold just 2% of people. |
| 31.0–34.1 | Australia is huge. Australians live on its edge. |

Generated with Kokoro-82M (`af_heart`), like the Africa film:
`scripts/build-voiceover.py --script australia`. Timing lives in
`src/australia/voiceover-timing.ts` and drives every visual cue.

## Storyboard

| # | Time | Picture | Text on screen | Sound |
|---|---|---|---|---|
| 1 Hook | 0–3.7 s | Fade up on the Indian Ocean and South-East Asia; the camera glides south-east and settles on Australia while its coastline draws on in ochre, state borders fading in. | Kicker "AUSTRALIA · LAND AREA", headline counter **7.7M km²** | sub hit, slow whoosh, stamp on the number |
| 2 Night | 3.7–11.6 s | The land drops into night. Each city ignites as it is named: a warm glow sized by population (area ∝ people), with a label and an odometer. Hobart, Darwin and Canberra light up after. | SYDNEY 5.56M · MELBOURNE 5.35M · BRISBANE 2.78M · PERTH 2.38M · ADELAIDE 1.47M; then kicker "ALL FIVE ON THE COAST" | swell, a pop + chime per city |
| 3 Capitals | 11.6–15.9 s | Map holds; a split bar fills at the top: capital cities vs everyone else. | **68%** "of Australians live in the 8 capital cities" · 18.4M of 27.2M | ticks, thunk |
| 4 Strip | 15.9–24.4 s | A golden 50 km strip runs around the whole coastline (measured, not drawn by eye). The camera pushes in on the south-east to show a 50 km scale bar, then pulls back. The interior dims. | **85%** of people · **11%** of the land; "ABS, 2001" | riser under the trace, thunks on each number |
| 5 Interior | 24.4–30.8 s | The interior warms to desert red with a slow heat shimmer; city lights stay on. | **70%** arid or semi-arid · **2%** live in remote areas | wind, low swell |
| 6 Close | 30.8–35 s | Slow pull back: the lit rim against the dark interior. | "AUSTRALIANS LIVE ON THE EDGE" (letter reveal); source line | boom on the headline |

## Facts and sources

| Claim | Figure | Source |
|---|---|---|
| Area of Australia | 7,688,287 km² | Geoscience Australia, *Area of Australia – States and Territories* (ga.gov.au) |
| Population, 30 June 2024 | 27.2 million | ABS, *National, state and territory population, June 2024* |
| Greater capital city populations, 30 June 2024 | Sydney 5,557,233 · Melbourne 5,350,705 · Brisbane 2,780,063 · Perth 2,384,371 · Adelaide 1,469,163 · Canberra 473,855 · Hobart 254,930 · Darwin 152,489 · total 18,422,809 | ABS, *Regional population, 2023–24* (released 27 March 2025) |
| Capital cities' share | 18,422,809 / 27.2M ≈ 68% ("about two in three") | derived from the two ABS releases above |
| Share within 50 km of the coast | 84.7% (2001) | ABS, *Year Book Australia 2004*, "How many people live in Australia's coastal areas?" — the most recent national ABS figure for this measure; shown on screen as "≈85% · ABS, 2001" |
| Land within 50 km of the coast | 11.1% (856,128 of 7,706,068 km²) | measured in this project: `scripts/build-australia-geodata.mjs` (Natural Earth 1:50m coastline, 1 km raster in Australian Albers, exact distance transform). Output in `public/geo/australia/coast-stats.json` |
| Arid or semi-arid | about 70% of the continent | ABS, *Year Book Australia 2006* (some ABS editions say "two-thirds") |
| Remote and very remote population | 2.0% (1.2% remote + 0.8% very remote, 30 June 2021) | AIHW, *Rural and remote health* |

Notes on accuracy:

- The 85% figure dates from 2001. Since then, growth has been concentrated in the
  coastal capitals (the capitals took 86% of net overseas migration in 2023–24,
  Centre for Population), so the share is unlikely to have fallen, but the film
  labels it with its year rather than presenting it as current.
- City glows use ABS Greater Capital City Statistical Area populations; circle
  area is proportional to population. City points are at the city centres.
- Canberra is the only capital more than 50 km from the sea (about 113 km by the
  measurement above). It is lit but not called coastal.
