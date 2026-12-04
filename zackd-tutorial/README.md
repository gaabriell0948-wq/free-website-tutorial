# Zack D.–style Short with Claude + Blender: tutorial kit

Everything behind the tutorial video *"I made a Zack D. Films–style Short with Claude"*.

| File | What it is |
|---|---|
| `TUTORIAL_SCRIPT.md` | The 12:27 tutorial: narration, on-screen directions, CapCut notes, YouTube description + chapters |
| `audio/tutorial_vo/` | Tutorial narration (AI voice): one MP3 per section in `capcut/`, plus `tutorial_narration_full.mp3` preview |
| `RESEARCH.md` | Competitor research: what the top "make Zack D videos" tutorials do, and our angle |
| `PROMPTS.md` | Every prompt shown in the tutorial, in order, with "why it's worded like this" notes |
| `blender/common.py` | Shared look: lighting, camera, materials, jar/microbe/bee builders |
| `blender/sc01…sc08_*.py` | One Blender script per shot |
| `audio/` | AI voiceover (Higgsfield "Holden"), word timings, music bed, 11 sound effects |
| `assemble.py` | Stitches frames + voice + music + SFX + captions into the final MP4 |
| `seo/` | Upload pack: thumbnails, title + description + tags (`YOUTUBE_SEO.md`), free prompt PDF, caption file |
| `tutorial_video/` | Builds the full 12-minute tutorial video (16:9): animated prompt windows, code, before/after renders, captions, music + SFX |
| `tutorial_video/assets/try1_*.png` | Real "TRY 1" renders of each bug (re-rendered with the bug put back) for the before/after section |
| `audio/tutorial_music_bed.mp3` | 3-minute lo-fi bed under the tutorial narration (Higgsfield, ElevenLabs Music) |

## Rebuild the Short

```bash
pip install bpy==5.3.0                     # Blender as a Python module (or use Blender's Scripting tab)
cd blender
RENDER_OUT=../renders python sc05_shrivel.py -- still 110   # one test frame
for s in sc0*.py; do RENDER_OUT=../renders python $s; done  # all frames (~1,200)
cd .. && python3 assemble.py renders honey_short.mp4
```

## Rebuild the tutorial video

```bash
ffmpeg -i output/why_honey_never_spoils.mp4 -vf fps=30,scale=518:920 -q:v 3 shortframes/s_%05d.jpg
cd tutorial_video
export RENDERS=../renders SHORTFRAMES=../shortframes   # word timings: audio/tutorial_vo/word_timings/
python3 build.py stills 30 300 600          # quick layout check
python3 build.py video ../output/tutorial.mp4   # ~20 min on 4 cores
```

Every pop-up is timed with `P(section, "spoken words")` in `timeline.py`, so it lands on the word that mentions it.
To drop in your own screen recording later, replace that moment's layer in `timeline.py` with a clip.
