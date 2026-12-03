"""Assemble the final honey Short: frames + voiceover + music + SFX + captions.

Usage:  python3 assemble.py <renders_dir> <output.mp4>

Steps
1. Voiceover: trim the silent lead-in and speed it up 10% (Short pacing).
2. Video: stitch each shot's PNG frames, upscale to 1080x1920, add light film grain.
3. Captions: 2-4 word chunks timed from the word-level alignment, burned in.
4. Audio: VO on top, music ducked under the voice, SFX placed on story beats.
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "audio")
RENDERS, OUT = sys.argv[1], sys.argv[2]
WORK = os.path.join(os.path.dirname(os.path.abspath(OUT)), "_work")
os.makedirs(WORK, exist_ok=True)

TRIM, SPEED = 1.2, 1.1          # seconds of lead silence to cut, tempo factor
SHOTS = ["sc01", "sc02", "sc03", "sc04", "sc05", "sc06", "sc07", "sc08"]


def t(x):
    """original voiceover time -> final timeline time"""
    return max(0.0, (x - TRIM) / SPEED)


def run(cmd):
    print("$", " ".join(cmd)[:160])
    subprocess.run(cmd, check=True)


# ---------------------------------------------------------------- 1. voiceover
vo = os.path.join(WORK, "vo.wav")
run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(TRIM), "-i", os.path.join(AUD, "voiceover.wav"),
     "-af", f"atempo={SPEED},highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5",
     "-ar", "48000", vo])

# ---------------------------------------------------------------- 2. video
parts = []
for s in SHOTS:
    p = os.path.join(WORK, f"{s}.mp4")
    run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "24", "-i", os.path.join(RENDERS, s, "f_%04d.png"),
         "-vf", "scale=1080:1920:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "medium", p])
    parts.append(p)
lst = os.path.join(WORK, "list.txt")
with open(lst, "w") as f:
    for p in parts:
        f.write(f"file '{p}'\n")
silent = os.path.join(WORK, "silent.mp4")
run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent])

# ---------------------------------------------------------------- 3. captions
words = []
for line in open(os.path.join(AUD, "voiceover_word_timings.txt")):
    a, b, w = line.split()
    if w.startswith("<"):
        continue
    words.append([float(a), float(b), w.split("(")[0]])
words[0][0] = 1.39          # aligner squeezed the first words into the lead silence
words[1][0] = max(words[1][0], 1.6)
DISPLAY = {"eighty": "80%", "twenty": "20%", "percent": None, "it's": "it's", "that's": "that's",
           "there's": "there's"}
chunks, cur = [], []
for i, (a, b, w) in enumerate(words):
    cur.append((a, b, w))
    gap = words[i + 1][0] - b if i + 1 < len(words) else 9
    if len(cur) >= 3 or gap > 0.18:
        chunks.append(cur)
        cur = []
if cur:
    chunks.append(cur)


def ass_time(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"


KEY = {"mold", "honey", "centuries", "trap", "sugar", "water", "osmosis", "shrivels",
       "multiply", "acidic", "peroxide", "spoil", "lid", "bacterium", "microbe"}
ass = os.path.join(WORK, "captions.ass")
with open(ass, "w") as f:
    f.write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Black,86,&H00FFFFFF,&H00FFFFFF,&H00101010,&H64000000,1,0,0,0,100,100,0,0,1,7,3,2,60,60,560,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""")
    for i, c in enumerate(chunks):
        st = t(c[0][0])
        en = t(chunks[i + 1][0][0]) if i + 1 < len(chunks) else t(c[-1][1]) + 1.0
        en = min(en, t(c[-1][1]) + 0.6)
        txt = []
        for _, _, w in c:
            d = DISPLAY.get(w, w)
            if d is None:
                continue
            d = d.upper()
            if w in KEY or w in ("eighty", "twenty"):
                d = r"{\c&H2FC6FF&}" + d + r"{\c&HFFFFFF&}"   # honey-gold highlight
            txt.append(d)
        pop = r"{\fscx80\fscy80\t(0,90,\fscx100\fscy100)}"      # little pop-in like Shorts captions
        f.write(f"Dialogue: 0,{ass_time(st)},{ass_time(en)},Cap,,0,0,0,,{pop}{' '.join(txt)}\n")

# ---------------------------------------------------------------- 4. audio mix
SFX = [  # (file, start seconds on final timeline, volume)
    ("sfx_mold", 0.6, 0.35), ("sfx_timelapse", 6.4, 0.5), ("sfx_whoosh", 8.7, 0.6),
    ("sfx_sting", 11.6, 0.45), ("sfx_plop", 19.0, 0.8), ("sfx_slurp", 21.0, 0.6),
    ("sfx_slurp", 24.2, 0.45), ("sfx_shrivel", 25.8, 0.6), ("sfx_shrivel", 27.6, 0.4),
    ("sfx_pop", 30.3, 0.8), ("sfx_bee", 34.4, 0.55), ("sfx_fizz", 37.0, 0.45),
    ("sfx_fizz", 38.6, 0.35), ("sfx_sting", 40.0, 0.35), ("sfx_mold", 45.6, 0.5),
    ("sfx_lid", 48.3, 0.9),
]
inputs = ["-i", vo, "-i", os.path.join(AUD, "music.mp3")]
fc = ["[1:a]volume=0.22,afade=t=out:st=49.6:d=1.2[mus]",
      "[0:a]asplit=2[vo][vokey]",
      "[mus][vokey]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck]"]
mix = ["[vo]", "[duck]"]
for i, (name, st, vol) in enumerate(SFX):
    inputs += ["-i", os.path.join(AUD, name + ".mp3")]
    k = i + 2
    ms = int(st * 1000)
    fc.append(f"[{k}:a]volume={vol},adelay={ms}|{ms}[s{i}]")
    mix.append(f"[s{i}]")
fc.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.95[aout]")
mixwav = os.path.join(WORK, "mix.wav")
run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc),
     "-map", "[aout]", "-t", "50.6", "-ar", "48000", mixwav])

# ---------------------------------------------------------------- 5. final
run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", mixwav,
     "-vf", f"noise=alls=4:allf=t,ass={ass}",
     "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p",
     "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT])
print("done ->", OUT)
