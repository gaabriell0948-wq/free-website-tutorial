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

## Rebuild the Short

```bash
pip install bpy==5.3.0                     # Blender as a Python module (or use Blender's Scripting tab)
cd blender
RENDER_OUT=../renders python sc05_shrivel.py -- still 110   # one test frame
for s in sc0*.py; do RENDER_OUT=../renders python $s; done  # all frames (~1,200)
cd .. && python3 assemble.py renders honey_short.mp4
```
