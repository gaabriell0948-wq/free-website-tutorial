"""Everything that appears on screen, timed to the narration (word-level).

P(section, "spoken words") returns the absolute second those words start, so
every pop-up lands on the word that mentions it.
"""
import os
from engine import *

A = ASSETS
R = RENDERS


def rp(shot, frame):
    return os.path.join(R, shot, f"f_{frame:04d}.png")


L = [Background(0, 1e9)]
SFX = []          # (file, abs time, volume)


def add(*layers):
    L.extend(layers)


def V(i):
    """visual start of section i (cut a beat before the voice)"""
    return 0.0 if i == 0 else S0(i) - 0.45


REVEAL = SEND(11) + 1.0           # the full Short plays here, no narration
SHORT_LEN = 51.7
END = SEND(12) + 3.5


def header(i, kicker, title, tag, dur=2.4):
    add(Header(V(i), V(i) + dur, kicker=kicker, title=title))
    add(Tag(V(i) + dur, V(i + 1) if i < 12 else END, text=tag))
    SFX.append(("sfx_whoosh", V(i) + 0.05, 0.25))
    return V(i) + dur


# =========================================================== 00 cold open
add(VClip(0.0, 4.0, src="short", t0=0.0, bg=True, fade=0))
t_ani = P(0, "and i didn't")
add(VClip(4.0, P(0, "every shot"), src="sc05", t0=1.2, speed=0.5, bg=True, fade=0))
add(Text(P(0, "claude did"), P(0, "every shot"), lines=[("Animated by Claude.", "InterDisplay-Black", 92, TXT)],
         pos=(W // 2, 150)))
t_es = P(0, "every shot")
add(Code(t_es, P(0, "in this video"), path=os.path.join(ROOT, "blender", "sc05_shrivel.py"),
         title="sc05_shrivel.py  (written by Claude)", box=(120, 118, 1180, 930), speed=55))
add(VClip(t_es, P(0, "in this video"), src="sc06", t0=1.0, cx=1480, h=800, label="Blender render"))
add(Text(P(0, "i've never done"), P(0, "in this video"),
         lines=[("0 hours of 3D experience", "InterDisplay-Black", 58, AMBER)], pos=(660, 990 - 990 + 60)))
t_iv = P(0, "in this video")
add(VClip(t_iv, P(0, "every prompt"), src="short", t0=4.0, cx=W // 2, label="The Short we're making"))
t_ep = P(0, "every prompt")
add(Text(t_ep, P(0, "and no"), lines=[("Every prompt.", "InterDisplay-Black", 140, TXT),
                                         ("Every setting.", "InterDisplay-Black", 140, TXT),
                                         ("Every mistake.", "InterDisplay-Black", 140, RED)],
         pos=(W // 2, 470)))
SFX.append(("sfx_whoosh", t_ep - 0.15, 0.45))
t_no = P(0, "and no")
add(Checklist(t_no, V(1), title="", pos=(560, 300), isize=60, gap=110,
              items=[("No paid course", P(0, "there's no paid"), "x"),
                     ("Everything is free", P(0, "everything is free"), "check"),
                     ("All prompts in the description", P(0, "it's all in"), "check")]))

# =========================================================== 01 why it works
add(Tag(V(1), V(2), text="Why these videos work"))
add(Stat(V(1) + 0.2, P(1, "billion with"), value=29.9, fmt="{:.1f}M", label="subscribers", pos=(W // 2 - 420, 290),
         count=1.6))
add(Stat(P(1, "and over eighty"), P(1, "and every single"), value=84.6, fmt="{:.1f}B", label="views", pos=(W // 2 + 420, 290),
         count=1.4, color=TXT))
add(Text(P(1, "billion with"), P(1, "and every single"), lines=[("Billion. With a B.", "InterDisplay-Black", 80, AMBER)],
         pos=(W // 2, 300)))
t_r = P(1, "and every single")
add(Checklist(t_r, P(1, "now i'm not"), title="The recipe", pos=(420, 150),
              items=[("One question", P(1, "one question"), "num"),
                     ("A hook in the first 2 seconds", P(1, "a hook in"), "num"),
                     ("Glossy 3D animation", P(1, "glossy"), "num"),
                     ("A calm narrator", P(1, "a calm narrator"), "num"),
                     ("A tiny character you feel sorry for", P(1, "and a tiny"), "num"),
                     ("Under 60 seconds", P(1, "under sixty"), "num")]))
add(VClip(P(1, "and a tiny"), P(1, "now i'm not"), src="sc05", t0=2.0, speed=0.7, cx=1530, h=760))
t_c = P(1, "now i'm not")
add(Checklist(t_c, V(2), title="Copy the STYLE. Not the videos.", pos=(380, 260), tsize=70,
              items=[("His videos, scripts, characters", P(1, "i'm not going"), "x"),
                     ("Demonetized for reused content", P(1, "that's the fastest"), "x"),
                     ("The style + your own original story", P(1, "we're going to"), "check")]))

# =========================================================== 02 what you need
add(Tag(V(2), V(3), text="What you need"))
TOOLS = [("Claude", "writing + all the code", "free plan works", P(2, "claude for")),
         ("Blender", "3D, runs Claude's code", "100% free", P(2, "blender which")),
         ("Higgsfield", "voice, music, sound effects", "~18 credits total", P(2, "higgsfield for")),
         ("CapCut", "the edit", "free", P(2, "and capcut"))]


def tools_fn(canvas, t, a):
    d = ImageDraw.Draw(canvas, "RGBA")
    for k, (name, what, cost, at) in enumerate(TOOLS):
        cx = 260 + (k % 2) * 720
        cy = 150 + (k // 2) * 370
        on = t >= at
        kk = ease((t - at) / 0.3) if on else 0
        col = AMBER if on else EDGE
        rrect(d, (cx, cy, cx + 680, cy + 330), 28, fill=PANEL + (int(255 * a),), outline=col + (int(255 * a),),
              width=3 if on else 2)
        d.text((cx + 50, cy + 60), name, font=font("InterDisplay-Black", 84), fill=(TXT if on else MUTED) + (int(255 * a),))
        d.text((cx + 52, cy + 175), what, font=font("Inter-Medium", 36), fill=MUTED + (int(255 * a * max(0.35, kk)),))
        if on:
            d.text((cx + 52, cy + 240), cost, font=font("Inter-Bold", 34), fill=GREEN + (int(255 * a * kk),))


add(Custom(V(2) + 0.1, P(2, "that's it"), fn=tools_fn))
add(Checklist(P(2, "that's it"), V(3), title="That's it.", pos=(560, 260), isize=58, gap=100,
              items=[("No plugins", P(2, "no plugins"), "x"), ("No terminal", P(2, "no terminal"), "x"),
                     ("No coding skills", P(2, "no coding"), "x"),
                     ("Copy + paste = you can do this", P(2, "if you can"), "check")]))

# =========================================================== prompts (from PROMPTS.md)
PR1 = """I want to make faceless 3D animated YouTube Shorts in the general style of channels like Zack D. Films. I do NOT want to copy his videos, characters or scripts. I want my own topics and my own characters.

Break the style down into a checklist I can follow every time:
1. Hook: what happens in the first 2 seconds
2. Script structure and length (word count for a 45-55 second Short)
3. Narration tone and pacing
4. Visual look: lighting, colors, camera moves, how close the camera gets
5. How often the shot changes
6. Sound design
7. Captions
Keep each point short and practical."""

AN1 = """STYLE CHECKLIST
1. Hook: a surprising contrast in the first 2 s. Picture first, words second.
2. Script: 110-140 words. Hook > reason > science > twist > ending.
3. Narration: calm, curious, never hype. Short sentences, real pauses.
4. Look: glossy 3D, soft warm light, shallow depth of field, very close camera.
5. Shots: a new angle every 3-6 seconds.
6. Sound: soft music bed + small, satisfying effects on every action.
7. Captions: big bold words, 2-3 at a time, key words highlighted."""

PR2 = """Give me 20 topic ideas for a 50-second 3D explainer Short in that style.
Rules:
- One single question per video, answerable in under 60 seconds
- Something everyone has seen in real life (food, body, home, everyday objects)
- It must have a clear "victim" or "hero" we can animate (a germ, a cell, an object)
- It must be scientifically true. No myths.
- Avoid anything gory or medical-advice-y
Rank them by how strong the hook is, and write the hook line for the top 5."""

AN2 = """TOP 5 BY HOOK STRENGTH
#1  Why doesn't honey ever go bad?
     "Leave bread out and it molds in a week. Leave honey out... for years."
#2  Why do onions make you cry?
#3  What happens to the gum you swallow?
#4  Why does your stomach growl?
#5  Why do bubbles always come out round?"""

PR3 = """Write the narration for a 50-second Short: "Why honey never goes bad."

Format rules:
- 120-135 words total
- First line is the hook and must create a "wait, what?" contrast in under 3 seconds
- Then: the simple reason -> the science (one concept per sentence) -> a "backup" twist -> a catch/warning -> a 3-5 word ending that loops back
- Calm, curious narrator. Short sentences. No "Did you know".
- Use "..." where the narrator should pause for drama
- Plain words a 12-year-old understands; name ONE science term and explain it"""

PR4 = """Fact-check every claim in this script, one line at a time.
For each: TRUE / NEEDS SOFTENING / FALSE, with a one-line reason.
If something is commonly repeated online but exaggerated, tell me and suggest safer wording.

[paste script]"""

AN4 = """TRUE   Bread usually molds within about a week at room temperature.
TRUE   Honey is roughly 80% sugar and under 20% water.
TRUE   High sugar pulls water out of microbes (osmosis).
TRUE   Honey is acidic; an enzyme from bees makes small amounts of hydrogen peroxide.
NEEDS SOFTENING   "3,000-year-old honey from Egyptian tombs that's still edible."
   Widely repeated, but the evidence is thin. Safer: "it can stay good for years. Even centuries."
TRUE   Honey that absorbs enough water can ferment and spoil."""

SCRIPT = """HOOK      Leave bread on the counter, and in about a week, it's covered in mold.
HOOK      But leave honey out... and it can stay good for years. Even centuries.
REASON    That's because, to a bacterium, honey is a trap.
SCIENCE   Honey is about eighty percent sugar, and less than twenty percent water.
SCIENCE   So when a microbe lands on it, all that sugar starts pulling the water out of its body. This is called osmosis.
SCIENCE   The microbe shrivels up and dries out, before it ever gets the chance to multiply.
TWIST     And honey has backup. It's acidic, and an enzyme the bees add slowly makes tiny amounts of hydrogen peroxide.
CATCH     There's just one catch. If honey soaks up enough water from the air, the trap stops working, and it can spoil.
ENDING    So... keep the lid on."""

PR5 = """Turn this script into a shot list for a vertical 9:16 3D Short.
For each shot give me:
- shot number, start/end time (assume ~2.6 words per second)
- the exact narration line it covers
- what's on screen (simple objects only: I'm building this in Blender with code)
- camera move (push in, pan, swoop, orbit, handheld creep)
- the ONE moment in the shot that must land exactly on a word
Keep it to 8 shots or fewer. Reuse sets where you can to save work.
Give each shot a real-world "set" (kitchen counter) or a "micro world" (we're shrunk down on the honey surface)."""

PR7 = """Here are the word timestamps from my voiceover (in seconds).
I'm playing it at 1.1x speed, so final time = t / 1.1.
Update the shot list so every cut lands in a pause between sentences, and give me the exact final-timeline second for each "must land" moment.

[paste timestamps: CapCut's auto-captions show them, or use any transcription tool with word timestamps]"""

PR8 = """You are a Blender 5.3 Python expert. Write me a file called common.py that every shot script will import, so all shots look like the same film.

It needs:
- new_scene(name, seconds): Cycles, CPU, 540x960 vertical (I upscale later), 24 fps, 12-16 samples with denoising, AgX view transform, medium-high contrast
- a soft gradient world, area-light helper, camera helper with depth of field that aims at an empty I can animate
- materials: honey (amber, glowing, with volume), glass, water drops (blue), a cute translucent green bacterium with bumpy skin, wood counter, bread
- builders: honey jar (glass + honey + label + gold lid), a rod-shaped microbe with wiggly flagella, a cute stylised bee, rising bubbles, out-of-focus bokeh lights for macro backgrounds
- a render() function: `-- still 100` renders one test frame, no args renders the whole animation
Use only built-in Blender features. Comment the code for a beginner."""

PR9 = """Using common.py, write sc05_shrivel.py:

Shot 5 (7.2 s long)
Narration: "This is called osmosis. The microbe shrivels up and dries out, before it ever gets the chance to multiply."
On screen: close-up of our green microbe stuck on the honey surface. The last water droplets leave its body. It shrinks, flattens, wrinkles more and more, its color drains from bright green to dull brown, and its little hairs slow down and droop. On "multiply" it tries to bud a baby cell, which swells and then collapses before it can split off.
Camera: slow creep in with a tiny handheld wobble.
Timing: shrivel 1.6 to 5.0 s, bud grows 5.4 to 6.1 s, collapses by 6.7 s."""

PR10 = """[attach screenshot of the render]
This is frame 100 of shot 4. I expected to see the green microbe sitting on the honey, but only its hairs are visible, scattered around. The body is gone.
In shot 6 the bodies show up, but the hairs float away from them.
What's wrong? Don't guess. Write me a tiny debug script that prints where the body's mesh actually is."""

PR11 = """Here is my final shot list with timings. List every sound effect a pro sound designer would add, with the exact second it starts and how loud it should be compared to the voice (quiet / medium / loud).
Then write a 1-line prompt for each sound for an AI sound-effect generator.
Keep it subtle: the voice is the star."""

ANS_NOTE = "Claude's answer (shortened)"

# =========================================================== 03 step 1
h = header(3, "Step 1", "Teach Claude the style", "Step 1 · Teach Claude the style")
t_ans = P(3, "i'm going to paste")
add(Window(h, t_ans, title="New chat", kind="prompt", text=PR1, type_dur=9.0,
           highlights=[("I do NOT want to copy his videos, characters or scripts.", P(3, "do not copy"), RED),
                       ("Break the style down into a checklist", P(3, "so i ask"), AMBER)]))
add(Window(t_ans, V(4), title="New chat", kind="answer", text=AN1, type_dur=3.0, note=ANS_NOTE,
           colors={"STYLE": AMBER}, highlights=[("STYLE CHECKLIST", P(3, "style bible"), AMBER)]))

# =========================================================== 04 step 2
h = header(4, "Step 2", "Pick a topic", "Step 2 · Pick a topic")
t_dw = P(4, "that's what makes")
add(Window(h, t_dw, title="Same chat", kind="prompt", text=PR2, type_dur=7.0,
           highlights=[("- One single question per video", P(4, "one question"), AMBER),
                       ("Something everyone has seen in real life", P(4, "something everyone"), AMBER),
                       ('It must have a clear "victim" or "hero" we can animate', P(4, "it needs a"), RED)]))
t_rank = P(4, "claude ranked")
add(VClip(t_dw, t_rank, src="sc04", t0=0.6, speed=0.8, cx=W // 2 + 400, h=860, label="the victim"))
add(Text(t_dw, t_rank, lines=[("You don't care", "InterDisplay-Black", 76, TXT), ("about osmosis.", "InterDisplay-Black", 76, TXT),
                             ("You care about", "InterDisplay-Black", 76, AMBER), ("this little guy.", "InterDisplay-Black", 76, AMBER)],
         pos=(620, 480)))
add(Window(t_rank, V(5), title="Same chat", kind="answer", text=AN2, type_dur=2.0, note=ANS_NOTE, size=40,
           colors={"TOP": AMBER},
           highlights=[("#1  Why doesn't honey ever go bad?", P(4, "number one"), GREEN)]))

# =========================================================== 05 step 3
h = header(5, "Step 3", "The script (and the fact-check)", "Step 3 · Script + fact-check")
t_fc = P(5, "then before i")
add(Window(h, t_fc, title="New chat", kind="prompt", text=PR3, type_dur=8.0,
           highlights=[("the simple reason -> the science (one concept per sentence) -> a \"backup\" twist -> a catch/warning -> a 3-5 word ending that loops back",
                        P(5, "mine is"), AMBER),
                       ("120-135 words total", P(5, "i also told"), GREEN),
                       ('Use "..." where the narrator should pause for drama', P(5, "and use three"), BLUE)]))
t_mk = P(5, "every line gets")
add(Window(t_fc, t_mk, title="Same chat", kind="prompt", text=PR4, type_dur=3.5,
           highlights=[("TRUE / NEEDS SOFTENING / FALSE", P(5, "every line"), AMBER)]))
t_si = P(5, "so instead my")
add(Window(t_mk, t_si, title="Same chat", kind="answer", text=AN4, type_dur=2.2, note=ANS_NOTE, size=30,
           colors={"TRUE": GREEN, "NEEDS": AMBER, "   Widely": AMBER},
           highlights=[('NEEDS SOFTENING   "3,000-year-old honey from Egyptian tombs that\'s still edible."',
                        P(5, "you've probably"), AMBER)]))
SFX.append(("sfx_pop", P(5, "you've probably"), 0.7))
add(Window(t_si, V(6), title="script_final.txt", kind="answer", text=SCRIPT, type_dur=1.5, size=28,
           note="the script we used",
           colors={"HOOK": AMBER, "REASON": BLUE, "SCIENCE": GREEN, "TWIST": (220, 140, 255), "CATCH": RED,
                   "ENDING": AMBER},
           highlights=[("it can stay good for years. Even centuries.", P(5, "years even"), GREEN)]))

# =========================================================== 06 shot list
h = header(6, "Step 4", "The shot list", "Step 4 · Shot list")
t_fav = P(6, "that last part")
add(Window(h, t_fav, title="Same chat", kind="prompt", text=PR5, type_dur=6.0,
           highlights=[("the ONE moment in the shot that must land exactly on a word", P(6, "and the one"), AMBER)]))
t_bee = P(6, "the bee flies")
add(VClip(t_fav, t_bee, src="sc01", t0=1.0, speed=1.0, cx=W // 2 + 380, h=880))
add(Text(P(6, "the mold appears"), t_bee, lines=[('Mold appears on "mold"', "InterDisplay-Black", 64, AMBER)], pos=(620, 480)))
t_tiny = P(6, "it's tiny")
add(VClip(t_bee, P(6, "and i told"), src="sc06", t0=2.4, speed=1.0, cx=W // 2 + 380, h=880))
add(Text(t_bee, P(6, "and i told"), lines=[('Bee flies in on "bees"', "InterDisplay-Black", 64, AMBER),
                                          ("Tiny, but it feels pro.", "Inter-SemiBold", 44, TXT)], pos=(620, 480)))
t_simple = P(6, "and i told")
add(Window(t_simple, P(6, "eight shots"), title="Same chat", kind="prompt", text=PR5, type_dur=0.01,
           highlights=[("simple objects only: I'm building this in Blender with code", t_simple + 0.4, RED)]))
SHOTS = [("sc01", 120, "1  Bread vs honey"), ("sc02", 60, "2  The trap"), ("sc03", 60, "3  Sugar + water"),
         ("sc04", 110, "4  The landing"), ("sc05", 110, "5  Osmosis"), ("sc06", 125, "6  Backup"),
         ("sc07", 160, "7  The catch"), ("sc08", 60, "8  Lid on")]


def shots_fn(canvas, t, a):
    t0 = P(6, "eight shots")
    for k, (s, fr, name) in enumerate(SHOTS):
        at = t0 + k * 0.18
        if t < at:
            continue
        kk = ease((t - at) / 0.3) * a
        im = render_frame(s, fr).resize((207, 368))
        x = 110 + k * 216 + 12
        y = 230 + int((1 - kk) * 30)
        m = corner_mask(207, 368, 16).point(lambda v: int(v * kk))
        canvas.paste(im, (x, y), m)
        d = ImageDraw.Draw(canvas, "RGBA")
        f = font("Inter-Bold", 21)
        d.text((x + 4, y + 380), name, font=f, fill=TXT + (int(255 * kk),))
    d = ImageDraw.Draw(canvas, "RGBA")
    ft = font("InterDisplay-Black", 64)
    if t >= P(6, "the kitchen counter"):
        d.text((110 + 12, 700), "Kitchen counter", font=ft, fill=AMBER + (int(255 * a),))
    if t >= P(6, "and the microscopic"):
        d.text((1000, 700), "Micro world on the honey", font=ft, fill=GREEN + (int(255 * a),))


add(Custom(P(6, "eight shots"), V(7), fn=shots_fn))

# =========================================================== 07 voice
h = header(7, "Step 5", "The voice (and my first mistake)", "Step 5 · Voice")
t_tip = P(7, "tip listen")
add(Checklist(h, t_tip, title="Higgsfield → Audio", pos=(380, 210),
              items=[("Model: Seed Audio", P(7, "seed audio"), "num"),
                     ('Voice: "Holden"', P(7, "voice called"), "num"),
                     ("Calm. Documentary. Not hype.", P(7, "calm documentary"), "num"),
                     ("Paste the script, dots included", P(7, "not hype", end=True), "num")]))
t_sp = P(7, "then i sped")
add(Text(t_tip, t_sp, lines=[("Listen to 3–4 voices", "InterDisplay-Black", 96, TXT),
                            ("before you pick.", "InterDisplay-Black", 96, TXT),
                            ("The voice is half the vibe.", "Inter-SemiBold", 52, AMBER)], pos=(W // 2, 450)))
t_mis = P(7, "and here's my")
add(Stat(t_sp, P(7, "the raw read"), value=110, fmt="{:.0f}%", label="voice speed", pos=(W // 2, 260)))
add(Text(P(7, "the raw read"), t_mis, lines=[("55.6 s  →  50.6 s", "InterDisplay-Black", 130, AMBER),
                                            ("raw read  →  sped up to 1.1×", "Inter-SemiBold", 46, TXT)], pos=(W // 2, 450)))
VO_WAVE = None


def wave_fn(canvas, t, a):
    global VO_WAVE
    if VO_WAVE is None:
        import wave, array
        w = wave.open(os.path.join(ROOT, "audio", "voiceover.wav"))
        n = int(w.getframerate() * 4.0)
        ch = w.getnchannels()
        raw = array.array("h", w.readframes(n))
        mono = raw[::ch]
        step = len(mono) // 700
        VO_WAVE = [max(abs(v) for v in mono[i * step:(i + 1) * step]) / 32768 for i in range(700)]
    d = ImageDraw.Draw(canvas, "RGBA")
    x0, y0, x1, y1 = 160, 200, 1760, 720
    rrect(d, (x0, y0, x1, y1), 24, fill=PANEL + (int(255 * a),), outline=EDGE + (int(255 * a),), width=2)
    d.text((x0 + 40, y0 + 28), "voiceover.wav  ·  first 4 seconds", font=font("Inter-SemiBold", 28), fill=MUTED + (int(255 * a),))
    cy = (y0 + y1) // 2 + 20
    pxs = (x1 - x0 - 80) / 4.0
    red_on = t >= P(7, "it said the")
    if red_on:
        k = ease((t - P(7, "it said the")) / 0.4)
        rrect(d, (x0 + 40, y0 + 80, x0 + 40 + pxs * 1.4 * k, y1 - 30), 10, fill=RED + (int(70 * a),), outline=RED + (int(255 * a),), width=3)
        d.text((x0 + 60, y0 + 96), '"silence"?', font=font("InterDisplay-Black", 46), fill=RED + (int(255 * a),))
    for i, v in enumerate(VO_WAVE):
        x = x0 + 40 + i * (x1 - x0 - 80) / 700
        hh = max(2, (v ** 0.6) * 190)
        d.line((x, cy - hh, x, cy + hh), fill=(AMBER if x - x0 - 40 > pxs * 1.4 else (255, 210, 160)) + (int(255 * a),), width=2)
    for s in range(5):
        x = x0 + 40 + s * pxs
        d.text((x - 10, y1 - 30 - 6), f"{s}s", font=font("Inter-Medium", 22), fill=MUTED + (int(255 * a),))
    if t >= P(7, "was the narrator"):
        k = ease((t - P(7, "was the narrator")) / 0.3)
        f = font("Inter-Black", 66)
        s = "LEAVE BREAD ON THE COUNTER"
        d.text((W / 2 - tw(f, s) / 2 + 3, y1 + 40 + 4), s, font=f, fill=(0, 0, 0, int(160 * a * k)))
        d.text((W / 2 - tw(f, s) / 2, y1 + 40), s, font=f, fill=TXT + (int(255 * a * k),))
    if t >= P(7, "my hook"):
        k = ease((t - P(7, "my hook")) / 0.25)
        f = font("InterDisplay-Black", 60)
        s = "← my hook!"
        d.text((x0 + 60 + pxs * 1.4, y0 + 92), s, font=f, fill=RED + (int(255 * a * k),))


t_al = P(7, "so always listen")
add(Custom(t_mis, t_al, fn=wave_fn))
SFX.append(("sfx_sting", P(7, "my hook"), 0.4))
t_once = P(7, "once the voice")
add(Text(t_al, t_once, lines=[("Always listen to the", "InterDisplay-Black", 96, TXT),
                             ("first second yourself.", "InterDisplay-Black", 96, TXT),
                             ("Don't trust the waveform.", "Inter-SemiBold", 52, RED)], pos=(W // 2, 450)))
add(Window(t_once, V(8), title="Same chat", kind="prompt", text=PR7, type_dur=5.0,
           highlights=[("every cut lands in a pause", P(7, "so every cut"), AMBER),
                       ("CapCut's auto-captions show them", P(7, "capcut's"), GREEN)]))

# =========================================================== 08 blender
h = header(8, "Step 6", "Building it in Blender", "Step 6 · Blender")
t_first = P(8, "first i asked")
add(Text(h, t_first, lines=[("0 menus clicked.", "InterDisplay-Black", 110, TXT),
                           ("Claude writes Python → Blender runs it.", "Inter-SemiBold", 52, AMBER)], pos=(W // 2, 460)))
t_every = P(8, "every shot uses")
add(Window(t_first, t_every, title="New chat", kind="prompt", text=PR8, type_dur=7.5,
           highlights=[("common.py", t_first + 0.6, AMBER),
                       ("materials: honey (amber, glowing, with volume), glass, water drops (blue), a cute translucent green bacterium with bumpy skin, wood counter, bread",
                        P(8, "the lighting the"), GREEN),
                       ("builders: honey jar (glass + honey + label + gold lid), a rod-shaped microbe with wiggly flagella, a cute stylised bee",
                        P(8, "the honey jar"), BLUE)]))
t_then = P(8, "then one prompt")
add(Code(t_every, t_then, path=os.path.join(ROOT, "blender", "common.py"), title="common.py  ·  the look of the whole film",
         box=(120, 118, 1120, 930), speed=120))
add(Custom(t_every, t_then, fn=lambda c, t, a: [
    c.paste(render_frame(s, fr).resize((207, 368)), (1180 + (k % 3) * 222, 150 + (k // 3) * 390),
            corner_mask(207, 368, 16).point(lambda v: int(v * a)))
    for k, (s, fr, _) in enumerate(SHOTS[:6])]))
t_feel = P(8, "i'm describing")
add(Window(t_then, t_feel, title="New chat", kind="prompt", text=PR9, type_dur=6.0,
           highlights=[('"make the microbe shrink"' if False else "It shrinks, flattens, wrinkles more and more", P(8, "make the microbe"), MUTED),
                       ("its color drains from bright green to dull brown, and its little hairs slow down and droop",
                        P(8, "i say its"), AMBER)]))
t_run = P(8, "running it is")
add(VClip(t_feel, t_run, src="sc05", t0=1.4, speed=0.75, cx=W // 2 + 380, h=880, label="shot 5"))
add(Text(t_feel, t_run, lines=[("Describe a feeling.", "InterDisplay-Black", 80, TXT),
                              ("Claude turns it", "InterDisplay-Black", 80, TXT),
                              ("into animation.", "InterDisplay-Black", 80, AMBER)], pos=(620, 470)))
t_fair = P(8, "fair warning")
add(Checklist(t_run, t_fair, title="Running it in Blender", pos=(340, 180),
              items=[("Open Blender", P(8, "open blender"), "num"),
                     ("Click the Scripting tab", P(8, "click the scripting"), "num"),
                     ("Open  sc05_shrivel.py", P(8, "open the file"), "num"),
                     ("Press ▶ Run Script", P(8, "and press run"), "num"),
                     ("F12 = test frame", P(8, "press f twelve"), "num"),
                     ("Render → Render Animation", P(8, "when you're happy"), "num")]))


def render_fn(canvas, t, a):
    d = ImageDraw.Draw(canvas, "RGBA")
    t0 = P(8, "fair warning")
    k = min(1.0, (t - t0) / max(1.0, V(9) - t0 - 1.2))
    x0, y0, x1 = 300, 640, 1620
    rrect(d, (x0, y0, x1, y0 + 46), 23, fill=PANEL + (int(255 * a),), outline=EDGE + (int(255 * a),), width=2)
    rrect(d, (x0 + 4, y0 + 4, x0 + 4 + (x1 - x0 - 8) * k, y0 + 42), 19, fill=AMBER + (int(255 * a),))
    frames = int(1332 * k)
    hrs = 3 * k
    f = font("Inter-Bold", 36)
    d.text((x0, y0 - 70), f"Rendering  {frames} / 1332 frames", font=f, fill=TXT + (int(255 * a),))
    s = f"{int(hrs)}h {int(hrs * 60) % 60:02d}m"
    d.text((x1 - tw(f, s), y0 - 70), s, font=f, fill=AMBER + (int(255 * a),))
    fr = render_frame("sc07", max(1, int(182 * k)))
    im = fr.resize((207, 368))
    canvas.paste(im, (W // 2 - 103, 180), corner_mask(207, 368, 16).point(lambda v: int(v * a)))
    if t > P(8, "a gaming"):
        d.text((x0, y0 + 90), "A gaming GPU would be way faster.", font=font("Inter-SemiBold", 44), fill=MUTED + (int(255 * a),))


add(Custom(t_fair, V(9), fn=render_fn))

# =========================================================== 09 mistakes
h = header(9, "Step 7", "Everything that went wrong", "Step 7 · Fixing mistakes")
t_one = P(9, "mistake number one")
add(Checklist(P(9, "give claude three"), t_one, title="Don't say \"it looks wrong\". Give Claude:", pos=(300, 220), tsize=60,
              items=[("A screenshot", P(9, "a screenshot"), "num"), ("What you expected", P(9, "what you expected"), "num"),
                     ("What you actually see", P(9, "and what you"), "num")]))
add(Text(h, P(9, "give claude three"), lines=[("My first renders", "InterDisplay-Black", 110, TXT),
                                             ("were bad.", "InterDisplay-Black", 110, RED)], pos=(W // 2, 450)))


def ba(start, end, before, after, t_after, title, cap_b="TRY 1", cap_a="FIXED"):
    add(Text(start, end, lines=[(title, "InterDisplay-Black", 56, TXT)], pos=(W // 2, 135), shadow=True))
    add(Image_(start + 0.1, end, path=before, h=620, pos=(W // 2 - 300, 520), label=(cap_b, RED)))
    add(Image_(t_after, end, path=after, h=620, pos=(W // 2 + 300, 520), label=(cap_a, GREEN)))


t_inst = P(9, "instead of letting")
ba(t_one, t_inst, os.path.join(A, "try1_no_body.png"), rp("sc04", 100), P(9, "kind of horrifying"),
   "Mistake 1: the microbe had no body")
t_found = P(9, "and it found")
add(Window(t_inst, t_found, title="New chat  ·  screenshot attached", kind="prompt", text=PR10, type_dur=4.0,
           highlights=[("Don't guess. Write me a tiny debug script", P(9, "i asked it"), AMBER)]))
t_two = P(9, "mistake two")


def diff_fn(canvas, t, a):
    d = ImageDraw.Draw(canvas, "RGBA")
    x0, y0 = 200, 230
    rrect(d, (x0, y0, W - 200, y0 + 480), 24, fill=(24, 21, 19, int(255 * a)), outline=EDGE + (int(255 * a),), width=2)
    f = font("mono", 34)
    d.text((x0 + 40, y0 + 40), "# common.py", font=f, fill=(128, 160, 110, int(255 * a)))
    rrect(d, (x0 + 30, y0 + 110, W - 230, y0 + 180), 10, fill=RED + (int(45 * a),))
    d.text((x0 + 40, y0 + 122), "- bpy.ops.object.transform_apply(scale=True)", font=f, fill=RED + (int(255 * a),))
    if t > P(9, "one line fixed"):
        k = ease((t - P(9, "one line fixed")) / 0.3)
        rrect(d, (x0 + 30, y0 + 200, W - 230, y0 + 270), 10, fill=GREEN + (int(45 * a * k),))
        d.text((x0 + 40, y0 + 212), "+ bpy.ops.object.transform_apply(location=False,", font=f, fill=GREEN + (int(255 * a * k),))
        d.text((x0 + 40, y0 + 262), "                                 rotation=False, scale=True)", font=f, fill=GREEN + (int(255 * a * k),))
    fs = font("Inter-SemiBold", 40)
    if t > P(9, "was also secretly"):
        d.text((x0 + 40, y0 + 360), "It also moved the body to double its position → off screen.", font=fs, fill=TXT + (int(255 * a),))


add(Custom(t_found, t_two, fn=diff_fn))
t_three = P(9, "three a big")
ba(t_two, t_three, os.path.join(A, "try1_black_honey.png"), rp("sc01", 150), P(9, "and it glows") - 0.6,
   "Mistake 2: the honey looked black")
t_then = P(9, "and then a")
ba(t_three, t_then, os.path.join(A, "try1_white_rectangle.png"), rp("sc02", 100), P(9, "hidden"),
   "Mistake 3: a white rectangle on the honey")
MONT = [("Honey like cola", "try1_cola_honey.png", rp("sc01", 150), P(9, "honey that looked")),
        ("Background like snow", "try1_snow_bokeh.png", rp("sc02", 100), P(9, "background lights")),
        ("Grey sugar", "try1_grey_sugar.png", rp("sc03", 85), P(9, "grey sugar")),
        ("Mold like little rocks", "try1_pebble_mold.png", rp("sc01", 60), P(9, "mold that looked")),
        ("Invisible water drops → now they slide out", None, rp("sc04", 110), P(9, "and water drops"))]
t_every = P(9, "every one of")
for k, (title, b, aft, at) in enumerate(MONT):
    nxt = MONT[k + 1][3] if k + 1 < len(MONT) else t_every
    if b:
        ba(at, nxt, os.path.join(A, b), aft, at + (nxt - at) * 0.5, title)
    else:
        add(Text(at, nxt, lines=[(title, "InterDisplay-Black", 56, TXT)], pos=(W // 2, 135)))
        add(Image_(at + 0.1, nxt, path=aft, h=620, pos=(W // 2, 520), label=("FIXED", GREEN)))
t_ser = P(9, "seriously")
add(Text(t_every, t_ser, lines=[("1–2 prompts", "InterDisplay-Black", 150, AMBER), ("to fix each one", "InterDisplay-Black", 80, TXT)],
         pos=(W // 2, 450)))
add(Text(t_ser, V(10), lines=[("The real skill isn't the", "InterDisplay-Black", 84, TXT),
                             ("perfect first prompt.", "InterDisplay-Black", 84, TXT),
                             ("It's describing what's wrong.", "InterDisplay-Black", 84, AMBER)], pos=(W // 2, 450)))

# =========================================================== 10 sound
add(Tag(V(10), V(11), text="Step 8 · Sound design"))
t_ask = P(10, "i asked claude")
add(Text(V(10), t_ask, lines=[("STEP 8", "Inter-Bold", 40, AMBER), ("Sound is the", "InterDisplay-Black", 110, TXT),
                             ("secret weapon.", "InterDisplay-Black", 110, TXT)], pos=(W // 2, 450)))
SFX.append(("sfx_whoosh", V(10) + 0.05, 0.25))
t_gave = P(10, "it gave me")
add(Window(t_ask, t_gave, title="Same chat", kind="prompt", text=PR11, type_dur=4.0,
           highlights=[("the exact second it starts", t_ask + 4.2, AMBER)]))
t_gen = P(10, "then i generated")
add(Checklist(t_gave, t_gen, title="11 sound effects, exact timings", pos=(300, 160), isize=44, gap=92,
              items=[("20.1 s   squishy plop  (it lands)", P(10, "a squishy"), "dot"),
                     ("22.1 s   little slurp  (water pulled out)", P(10, "a little slurp"), "dot"),
                     ("26.9 s   dry crackle  (it shrivels)", P(10, "a dry crackle"), "dot"),
                     ("35.5 s   bee buzzing past", P(10, "a bee buzzing"), "dot"),
                     ("49.4 s   satisfying lid click", P(10, "and a satisfying"), "dot")]))
for nm, ph in [("sfx_plop", "a squishy"), ("sfx_slurp", "a little slurp"), ("sfx_shrivel", "a dry crackle"),
               ("sfx_bee", "a bee buzzing"), ("sfx_lid", "and a satisfying")]:
    SFX.append((nm, P(10, ph) + 0.15, 0.35))
t_mus = P(10, "and a soft")
add(Text(t_gen, t_mus, lines=[("Higgsfield  →  Mirelo SFX", "InterDisplay-Black", 90, TXT),
                             ("≈ 0.5 credits per sound", "Inter-SemiBold", 56, GREEN)], pos=(W // 2, 450)))


def duck_fn(canvas, t, a):
    d = ImageDraw.Draw(canvas, "RGBA")
    x0, x1, y0 = 200, 1720, 260
    rrect(d, (x0 - 40, y0 - 90, x1 + 40, y0 + 520), 24, fill=PANEL + (int(255 * a),), outline=EDGE + (int(255 * a),), width=2)
    f = font("Inter-Bold", 34)
    d.text((x0, y0 - 60), "Voice", font=f, fill=TXT + (int(255 * a),))
    d.text((x0, y0 + 200), "Music (ducked under the voice)", font=f, fill=AMBER + (int(255 * a),))
    talk = [(0.05, 0.3), (0.38, 0.62), (0.7, 0.92)]
    prog = min(1, (t - t_mus) / 4.0)
    for i in range(300):
        u = i / 300
        if u > prog:
            break
        x = x0 + u * (x1 - x0)
        on = any(a_ <= u <= b_ for a_, b_ in talk)
        hv = (30 + 50 * abs(math.sin(i * 0.9)) * abs(math.sin(i * 0.23))) if on else 2
        d.line((x, y0 + 80 - hv, x, y0 + 80 + hv), fill=BLUE + (int(255 * a),), width=3)
        lvl = 24 if on else 90
        d.line((x, y0 + 380 - lvl, x, y0 + 380 + lvl), fill=AMBER + (int(160 * a),), width=3)


add(Custom(t_mus, V(11), fn=duck_fn))
add(Text(P(10, "the voice is always"), V(11), lines=[("The voice is always the star.", "InterDisplay-Black", 64, TXT)],
         pos=(W // 2, 940 - 60)))

# =========================================================== 11 capcut
h = header(11, "Step 9", "Editing in CapCut", "Step 9 · CapCut", dur=2.0)
t_grain = P(11, "and one little")
add(Checklist(h, t_grain, title="", pos=(300, 140), isize=44, gap=100,
              items=[("New project, vertical 9:16", P(11, "start a new"), "num"),
                     ("Drop in the 8 shots, in order", P(11, "drop in"), "num"),
                     ("Voice on top, speed 1.1×", P(11, "put the voice"), "num"),
                     ("Line up each cut with the pauses", P(11, "line up"), "num"),
                     ("Music + SFX on their own tracks", P(11, "music and sound"), "num"),
                     ("Auto captions, big bold, 2–3 words, key words in gold", P(11, "then auto"), "num")]))


def grain_fn(canvas, t, a):
    im = render_frame("sc05", 60)
    clean = im.resize((390, 693))
    import random
    rnd = random.Random(int(t * 30))
    noisy = clean.copy()
    px = noisy.load()
    for _ in range(9000):
        x, y = rnd.randrange(390), rnd.randrange(693)
        r, g, b = px[x, y]
        n = rnd.randint(-28, 28)
        px[x, y] = (max(0, min(255, r + n)), max(0, min(255, g + n)), max(0, min(255, b + n)))
    m = corner_mask(390, 693, 20).point(lambda v: int(v * a))
    canvas.paste(clean, (W // 2 - 430, 150), m)
    canvas.paste(noisy, (W // 2 + 40, 150), m)
    d = ImageDraw.Draw(canvas, "RGBA")
    f = font("Inter-Black", 40)
    d.text((W // 2 - 430 + 195 - tw(f, "NO GRAIN") / 2, 860), "NO GRAIN", font=f, fill=MUTED + (int(255 * a),))
    d.text((W // 2 + 40 + 195 - tw(f, "+ FILM GRAIN") / 2, 860), "+ FILM GRAIN", font=f, fill=AMBER + (int(255 * a),))


t_exp = P(11, "export in")
add(Custom(t_grain, t_exp, fn=grain_fn))
add(Text(t_exp, REVEAL - 0.2, lines=[("Export: 1080×1920", "InterDisplay-Black", 110, TXT), ("Done.", "InterDisplay-Black", 110, GREEN)],
         pos=(W // 2, 450)))

# =========================================================== reveal: the whole Short
add(VClip(REVEAL, REVEAL + SHORT_LEN, src="short", t0=0.0, bg=True, fade=0.3, h=1000))
add(Text(REVEAL - 0.2, REVEAL + 3.0, lines=[("The finished Short", "Inter-Bold", 34, AMBER)], pos=(260, 60)))

# =========================================================== 12 outro
add(Tag(V(12), END, text="Wrap-up"))
t_is = P(12, "is it exactly")
add(Checklist(V(12) + 0.3, t_is, title="The whole thing", pos=(380, 220), isize=56, gap=104,
              items=[("A few hours of prompting", P(12, "a few hours"), "check"),
                     ("~3 hours of rendering", P(12, "about three hours"), "check"),
                     ("0 3D skills", P(12, "and zero"), "check")]))
t_but = P(12, "but this is")
add(Text(t_is, t_but, lines=[("Exactly like Zack D.? No.", "InterDisplay-Black", 90, TXT),
                            ("Years of real animation experience shows.", "Inter-SemiBold", 48, MUTED)], pos=(W // 2, 450)))
t_ep2 = P(12, "every prompt i")
add(Text(t_but, t_ep2, lines=[("Real. Original.", "InterDisplay-Black", 110, TXT), ("Postable.", "InterDisplay-Black", 110, GREEN),
                             ("Next one is faster: the style file is done.", "Inter-SemiBold", 46, MUTED)], pos=(W // 2, 450)))
t_tag = P(12, "if you make")
add(Text(t_ep2, t_tag, lines=[("Every prompt  →  description", "InterDisplay-Black", 96, AMBER), ("100% free", "InterDisplay-Black", 96, TXT)],
         pos=(W // 2, 450)))
t_lid = P(12, "and keep")
add(Text(t_tag, t_lid, lines=[("Made one? Tag me.", "InterDisplay-Black", 110, TXT),
                             ("I genuinely want to see it.", "Inter-SemiBold", 52, AMBER)], pos=(W // 2, 450)))
add(VClip(t_lid - 0.2, END, src="sc08", t0=0.6, speed=1.0, bg=True, h=1000, fade=0.25))
SFX.append(("sfx_lid", t_lid + 1.0, 0.6))
add(Text(END - 2.6, END, lines=[("Thanks for watching", "InterDisplay-Black", 64, TXT)], pos=(370, 500)))
add(Text(END - 2.6, END, lines=[("Subscribe for the next one", "Inter-SemiBold", 40, AMBER)], pos=(370, 580)))

# =========================================================== captions (narration only)
CHUNKS = []
for i in range(13):
    CHUNKS += caption_chunks(i)
L.append(Captions(CHUNKS))
