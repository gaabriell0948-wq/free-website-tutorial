# Every prompt shown in the tutorial

**"Why Honey Never Spoils": a Zack D.–style 3D Short made with Claude + Blender**

Show these on screen, in order. Each prompt comes with a short **Why it's worded like this** note. That's the "down to the smallest things" part viewers came for. Everything in `[brackets]` is something the viewer swaps for their own topic.

Tools in the video:
- **Claude** (the claude.ai app or desktop app. The free plan works; a paid plan gives longer scripts per message.)
- **Blender 5.3** (free, blender.org)
- **Higgsfield** for the AI voice, music and sound effects (any TTS/SFX tool works)
- **CapCut** for the final edit

---

## STEP 1: Teach Claude the style (without copying it)

```text
I want to make faceless 3D animated YouTube Shorts in the general style of
channels like Zack D. Films. I do NOT want to copy his videos, characters or
scripts. I want my own topics and my own characters.

Break the style down into a checklist I can follow every time:
1. Hook: what happens in the first 2 seconds
2. Script structure and length (word count for a 45-55 second Short)
3. Narration tone and pacing
4. Visual look: lighting, colors, camera moves, how close the camera gets
5. How often the shot changes
6. Sound design
7. Captions
Keep each point short and practical.
```

**Why it's worded like this**
- "do NOT copy" is said up front so Claude steers you toward original work. That keeps you safe from copyright claims and from YouTube's "reused content" monetisation rejections.
- The numbered list forces a *checklist* answer instead of an essay. You'll paste this checklist into later prompts.

---

## STEP 2: Find a topic that works

```text
Give me 20 topic ideas for a 50-second 3D explainer Short in that style.
Rules:
- One single question per video, answerable in under 60 seconds
- Something everyone has seen in real life (food, body, home, everyday objects)
- It must have a clear "victim" or "hero" we can animate (a germ, a cell, an object)
- It must be scientifically true. No myths.
- Avoid anything gory or medical-advice-y
Rank them by how strong the hook is, and write the hook line for the top 5.
```

**Why:** "a clear victim or hero we can animate" is the secret sauce. These videos work because something small has a *story* (here, the poor little microbe). "Rank by hook" saves you from picking a boring one.

> We picked: **"Why doesn't honey ever go bad?"**

---

## STEP 3: Write the script

```text
Write the narration for a 50-second Short: "Why honey never goes bad."

Format rules:
- 120-135 words total
- First line is the hook and must create a "wait, what?" contrast in under 3 seconds
- Then: the simple reason -> the science (one concept per sentence) -> a
  "backup" twist -> a catch/warning -> a 3-5 word ending that loops back
- Calm, curious narrator. Short sentences. No "Did you know".
- Use "..." where the narrator should pause for drama
- Plain words a 12-year-old understands; name ONE science term and explain it
```

The script we used:

> Leave bread on the counter, and in about a week, it's covered in mold. But leave honey out... and it can stay good for years. Even centuries.
> That's because, to a bacterium, honey is a trap.
> Honey is about eighty percent sugar, and less than twenty percent water.
> So when a microbe lands on it, all that sugar starts pulling the water out of its body. This is called osmosis.
> The microbe shrivels up and dries out, before it ever gets the chance to multiply.
> And honey has backup. It's acidic, and an enzyme the bees add slowly makes tiny amounts of hydrogen peroxide.
> There's just one catch. If honey soaks up enough water from the air, the trap stops working, and it can spoil.
> So... keep the lid on.

**Why:** the five-part formula (hook → reason → science → twist → catch) is what keeps people watching to the end. "Use ..." matters because AI voices *actually pause* on ellipses.

---

## STEP 4: Fact-check it (never skip this)

```text
Fact-check every claim in this script, one line at a time.
For each: TRUE / NEEDS SOFTENING / FALSE, with a one-line reason.
If something is commonly repeated online but exaggerated, tell me
and suggest safer wording.

[paste script]
```

**Why:** viral fact channels get roasted in the comments for errors. Example: "3,000-year-old edible honey from the pyramids" is repeated everywhere, but it's shakier than people think, so our script says "can stay good for years. Even centuries." instead.

---

## STEP 5: Turn the script into a shot list

```text
Turn this script into a shot list for a vertical 9:16 3D Short.
For each shot give me:
- shot number, start/end time (assume ~2.6 words per second)
- the exact narration line it covers
- what's on screen (simple objects only: I'm building this in Blender with code)
- camera move (push in, pan, swoop, orbit, handheld creep)
- the ONE moment in the shot that must land exactly on a word
Keep it to 8 shots or fewer. Reuse sets where you can to save work.
Give each shot a real-world "set" (kitchen counter) or a "micro world"
(we're shrunk down on the honey surface).
```

**Why:** "simple objects only" stops Claude from planning shots you can't build. "The ONE moment that must land on a word" is what makes the edit feel professional: mold grows on "mold", the bee appears on "bees".

Our 8 shots:

| # | Time | Line | Picture |
|---|---|---|---|
| 1 | 0.0–9.9 | Bread… mold… honey… centuries | Bread grows mold → pan to honey jar → time-lapse |
| 2 | 9.9–14.5 | to a bacterium, honey is a trap | Swoop down to a microbe drifting over a honey "landscape" |
| 3 | 14.5–18.9 | 80% sugar, <20% water | Orbit through sugar crystals; blue water drops light up |
| 4 | 18.9–25.3 | microbe lands… pulling the water out | Microbe lands with a plop; water droplets get sucked out |
| 5 | 25.3–32.5 | osmosis… shrivels… multiply | Close-up: it wrinkles, browns, tries to bud, fails |
| 6 | 32.5–40.9 | backup… acidic… bees… peroxide | Acid glow pulse, a bee flies through, fizzing bubbles |
| 7 | 40.9–48.5 | one catch… water from the air… spoil | Lid off, humid air drifts in, honey goes pale and moldy |
| 8 | 48.5–51.7 | So… keep the lid on | Lid drops in and twists shut |

---

## STEP 6: Make the voiceover (Higgsfield)

In Higgsfield → Audio → **Seed Audio 1.0**, voice **"Holden"** (calm male). Paste the script exactly, ellipses included. Cost: about 5 credits.

Tip to show on screen: listen to 3–4 voices first. You want "documentary calm", not "YouTube hype".

Then in the edit we **speed it to 110%** (`atempo=1.1`). The raw read is 55.6 s; at 1.1× it's 50.6 s and feels like a Short.

⚠️ **Real mistake we made (show this!):** a silence-detector said the first 1.4 s was silent, so we planned to trim it. That would have **cut the hook line** "Leave bread on the counter". The voice simply starts softly. Always *listen* to the first second yourself before trimming anything.

---

## STEP 7: Lock the timing to the real voice

Your shot list was a guess. Now fix it to the actual audio.

```text
Here are the word timestamps from my voiceover (in seconds).
I'm playing it at 1.1x speed, so final time = t / 1.1.
Update the shot list so every cut lands in a pause between sentences,
and give me the exact final-timeline second for each "must land" moment.

[paste timestamps: CapCut's auto-captions show them, or use any
 transcription tool with word timestamps]
```

**Why:** this is the step most tutorials skip, and it's why their animations feel "off". Timing is everything in this style.

---

## STEP 8: The "style bible" code (shared look for every shot)

```text
You are a Blender 5.3 Python expert. Write me a file called common.py that
every shot script will import, so all shots look like the same film.

It needs:
- new_scene(name, seconds): Cycles, CPU, 540x960 vertical (I upscale later),
  24 fps, 12-16 samples with denoising, AgX view transform, medium-high contrast
- a soft gradient world, area-light helper, camera helper with depth of field
  that aims at an empty I can animate
- materials: honey (amber, glowing, with volume), glass, water drops (blue),
  a cute translucent green bacterium with bumpy skin, wood counter, bread
- builders: honey jar (glass + honey + label + gold lid), a rod-shaped microbe
  with wiggly flagella, a cute stylised bee, rising bubbles, out-of-focus
  bokeh lights for macro backgrounds
- a render() function: `-- still 100` renders one test frame, no args renders
  the whole animation
Use only built-in Blender features. Comment the code for a beginner.
```

**Why:** this one prompt is why the Short looks *consistent*. Every later prompt says "use common.py".

---

## STEP 9: One prompt per shot

Template:

```text
Using common.py, write sc0[N]_[name].py for this shot:

Shot [N] ([start]-[end] s, [length] s long)
Narration: "[line]"
On screen: [description]
Camera: [move]
Timing (seconds from the start of this shot): [event] at [x]s, [event] at [y]s

Rules: vertical 9:16 framing, keep the subject in the middle 60% of the frame
(captions go at the bottom), use sec(t) for all keyframe times.
```

Real example (Shot 5, the emotional one):

```text
Using common.py, write sc05_shrivel.py:

Shot 5 (7.2 s long)
Narration: "This is called osmosis. The microbe shrivels up and dries out,
before it ever gets the chance to multiply."
On screen: close-up of our green microbe stuck on the honey surface. The last
water droplets leave its body. It shrinks, flattens, wrinkles more and more,
its color drains from bright green to dull brown, and its little hairs slow
down and droop. On "multiply" it tries to bud a baby cell, which swells and
then collapses before it can split off.
Camera: slow creep in with a tiny handheld wobble.
Timing: shrivel 1.6 to 5.0 s, bud grows 5.4 to 6.1 s, collapses by 6.7 s.
```

**Why:** giving Claude *feelings* ("its little hairs slow down and droop") gets you animation with emotion, not just objects moving.

### How to run a script in Blender (show this on screen, it's 20 seconds)
1. Open Blender → top tabs → **Scripting**
2. **Open** → pick `sc05_shrivel.py` (keep `common.py` in the same folder)
3. Click **▶ Run Script**
4. Press **F12** for a test frame, or **Render → Render Animation** for the full shot

---

## STEP 10: Fixing what goes wrong (THE most important part of the video)

Our first renders were bad. **Show them.** This is the part that makes the tutorial feel real and human.

The fix prompt pattern: **screenshot + what you expected + what you see.**

```text
[attach screenshot of the render]
This is frame 100 of shot 4. I expected to see the green microbe sitting on
the honey, but only its hairs are visible, scattered around. The body is gone.
In shot 6 the bodies show up, but the hairs float away from them.
What's wrong? Don't guess. Write me a tiny debug script that prints where the
body's mesh actually is.
```

**What it actually was:** `transform_apply(scale=True)` in Blender **also applies location by default**, so every microbe body got moved to double its position, off-screen. One-word fix: `transform_apply(location=False, rotation=False, scale=True)`.
→ Lesson to say on camera: *"Ask Claude to debug, not guess. Make it prove where the bug is."*

Our other real fixes (each one is a great 10-second "before/after" in the edit):

| Problem in the render | Prompt we sent | Fix |
|---|---|---|
| Honey looked dark brown, like cola | "The honey looks like cola. Make it glow golden, like light shining through real honey." | Lighter amber, thinner volume |
| Honey inside the jar looked BLACK from above | "Why is the honey black when we look down into the jar?" | The glass jar was casting a full shadow. Glass shouldn't cast shadows here, so turn its shadow off (`visible_shadow = False`) |
| Big white rectangle reflected in the honey | "There's a white rectangle reflected on the honey floor. Remove it but keep the shiny look." | Hide the light's reflection (`visible_glossy = False`) |
| Background dots looked like snow, not dreamy bokeh | "Make the background lights blurry and dreamy like a real macro lens." | f-stop 0.6, fewer and dimmer lights |
| Sugar cubes looked grey | "The sugar looks grey and dirty. Make it bright white and crystal-like." | Whiter, slight glow, less transmission |
| Narration hook almost deleted | "Is there really 1.2 s of silence at the start? Check the loudness of each 0.3 s." | No: the voice starts at 0.0 s. Stopped trimming, made shot 1 1.1 s longer |
| Water being 'pulled out' was invisible | "I can't see the water leaving the microbe, and that's the whole point of the shot." | Drops start just outside the skin, slide onto the honey and soak in |
| Wide shot cut off the bread | "In the last frame the bread is cut off on the left. Fit both objects in a 9:16 frame." | Moved objects closer, pulled the camera back |
| Mold looked like pebbles | "The mold looks like rocks. Make it flatter, fuzzier, more spots." | 160 tiny flat sheen spots instead of 70 balls |

---

## STEP 11: Sound design

```text
Here is my final shot list with timings. List every sound effect a pro
sound designer would add, with the exact second it starts and how loud it
should be compared to the voice (quiet / medium / loud).
Then write a 1-line prompt for each sound for an AI sound-effect generator.
Keep it subtle: the voice is the star.
```

The SFX prompts we used (Higgsfield → Mirelo SFX, about 0.5 credits each):

| Sound | Prompt | At |
|---|---|---|
| Mold | soft squelchy mold growing, small organic pops and gurgles | 1.7 s |
| Time-lapse | fast time-lapse ticking clock whoosh, time passing quickly | 7.5 s |
| Swoop | soft airy cinematic whoosh, fast camera swoop downward | 9.8 s |
| Trap sting | low ominous soft swell, suspense sting, subtle | 12.7 s |
| Landing | small wet squishy plop, tiny creature landing in thick sticky honey | 20.1 s |
| Water out | tiny water droplets being sucked out, gentle wet slurping and dripping, cartoon microscopic | 22.1 s |
| Shrivel | something slowly shriveling and drying up, crinkling dry leaf crackle, deflating squeak | 26.9 s |
| Bud pop | tiny soft bubble pop, cute | 31.4 s |
| Bee | single honeybee buzzing flying past from left to right, doppler fly-by | 35.5 s |
| Fizz | fine fizzing bubbles, soft carbonation hiss, close up | 38.1 s |
| Lid | metal jar lid placed on glass jar and twisted shut, satisfying click | 49.4 s |

Music (ElevenLabs Music v2.5, instrumental, 52 s, about 7.5 credits):

```text
Soft curious documentary underscore for a short science explainer: gentle
pizzicato strings, warm marimba, light glockenspiel sparkles, slow steady
pulse around 90 bpm, playful but calm, slightly mysterious in the middle,
warm resolving ending. Low in the mix, no drum hits, no vocals.
```

Mixing rule to say on camera: **music at about 20% volume and "ducked" (pushed down automatically) whenever the narrator talks.** In CapCut: select the music → Volume ~20, and turn on ducking if your CapCut version has it. Otherwise just lower the music a bit more under the busiest lines.

---

## STEP 12: Edit in CapCut

1. New project → **9:16**.
2. Drag in the 8 rendered shot clips in order (or the PNG sequences exported to video).
3. Drop the voiceover on the audio track → **Speed 1.1×** → trim the silence at the start.
4. Line up each cut with the pauses (use the timing table from Step 7).
5. Add music + SFX on extra audio tracks at the times above.
6. **Captions → Auto captions** → style: heavy bold font (e.g. Inter Black / "The Bold Font"), white with black outline, 2–3 words per line, highlight key words in honey-gold, placed in the lower third (above the YouTube UI).
7. **Effects → Film grain** at about 10%. A tiny bit of grain makes 3D look less "computer clean".
8. Export **1080×1920, 30 fps, high bitrate**.

---

## STEP 13: Title, description, hashtags

```text
Write 10 YouTube Shorts titles for this video, under 45 characters, in the
style "Why Honey Never Spoils 🤔". No clickbait lies.
Then a 2-sentence description and 5 hashtags.
```

We used: **"Why Honey Never Spoils 🤔"**

---

## Copyright safety checklist (say this in the video)
- ✅ Original topic, original script, original characters
- ✅ Copy the *style* (3D look, pacing, hook structure), never the content
- ❌ Don't re-animate his videos, reuse his scripts, or use his name or thumbnails
- ❌ Don't title it "Zack D Films" anything. Title it by topic.
