"""Build the full 12-minute tutorial video.

  RENDERS=<dir with sc01..sc08 frames>  SHORTFRAMES=<dir of s_00001.jpg...>  WORDTIMES=<dir with 00.txt..12.txt>
  python3 build.py stills 10 95 300          # QA frames -> out/qa_<t>.png
  python3 build.py video <out.mp4>          # full render (4 processes) + audio mix

Short frames:  ffmpeg -i why_honey_never_spoils.mp4 -vf fps=30,scale=518:920 -q:v 3 s_%05d.jpg
"""
import os, subprocess, sys
from multiprocessing import Pool

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import timeline as TL
from engine import W, H, FPS, ROOT, SECTIONS
from PIL import Image

AUD = os.path.join(ROOT, "audio")


def frame(t):
    c = Image.new("RGB", (W, H))
    for l in TL.L:
        if l.start <= t < l.end:
            l.draw(c, t)
    return c


def render_chunk(args):
    k, f0, f1, out = args
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                          "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        p.stdin.write(frame(f / FPS).tobytes())
        if (f - f0) % 900 == 0:
            print(f"chunk {k}: {f - f0}/{f1 - f0}", flush=True)
    p.stdin.close()
    p.wait()
    return out


def mix_audio(out_wav):
    """narration sections at their start times + Short audio (cold open + reveal) + ducked music + SFX"""
    short = os.path.join(ROOT, "output", "why_honey_never_spoils.mp4")
    inputs, fc, mix = [], [], []
    n = 0
    for s in SECTIONS:
        inputs += ["-i", os.path.join(AUD, "tutorial_vo", "capcut", f"{s['id']}.mp3")]
        ms = int(s["starts_at"] * 1000)
        fc.append(f"[{n}:a]aresample=48000,adelay={ms}|{ms},apad[n{n}]")
        mix.append(f"[n{n}]")
        n += 1
    narr = "".join(mix) + f"amix=inputs={len(mix)}:normalize=0[narr]"
    fc.append(narr)
    fc.append("[narr]asplit=2[nar1][key]")
    # Short audio: first 4 s as the cold open, then all of it at the reveal
    inputs += ["-i", short]
    si = n; n += 1
    fc.append(f"[{si}:a]aresample=48000,asplit=2[sa][sb]")
    fc.append("[sa]atrim=0:4.0,afade=t=out:st=3.8:d=0.2,apad[sopen]")
    rv = int(TL.REVEAL * 1000)
    fc.append(f"[sb]adelay={rv}|{rv},apad[sreveal]")
    # music bed: looped, quiet, ducked under the voice, silent in the cold open and during the reveal
    inputs += ["-stream_loop", "-1", "-i", os.path.join(AUD, "tutorial_music_bed.mp3")]
    mi = n; n += 1
    r0, r1 = TL.REVEAL - 1.5, TL.REVEAL + TL.SHORT_LEN + 0.5
    env = (f"clip((t-4.0)/1.5,0,1)*(1-clip((t-{r0})/1.0,0,1)+clip((t-{r1})/1.5,0,1))"
           f"*(1-clip((t-{TL.END - 3.0})/3.0,0,1))")
    fc.append(f"[{mi}:a]aresample=48000,atrim=0:{TL.END + 1},volume=0.16,volume='{env}':eval=frame[mus0]")
    fc.append("[mus0][key]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=500[mus]")
    parts = ["[nar1]", "[sopen]", "[sreveal]", "[mus]"]
    for k, (name, at, vol) in enumerate(TL.SFX):
        inputs += ["-i", os.path.join(AUD, name + ".mp3")]
        ms = int(at * 1000)
        fc.append(f"[{n}:a]aresample=48000,volume={vol},adelay={ms}|{ms},apad[x{k}]")
        parts.append(f"[x{k}]")
        n += 1
    fc.append("".join(parts) + f"amix=inputs={len(parts)}:normalize=0,atrim=0:{TL.END},alimiter=limit=0.95[aout]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc),
                    "-map", "[aout]", "-ar", "48000", "-ac", "2", out_wav], check=True)


def main():
    mode = sys.argv[1]
    here = os.path.dirname(os.path.abspath(__file__))
    if mode == "stills":
        od = os.environ.get("QA", os.path.join(here, "out"))
        os.makedirs(od, exist_ok=True)
        for a in sys.argv[2:]:
            frame(float(a)).save(os.path.join(od, f"qa_{float(a):07.2f}.png"))
        return
    out = sys.argv[2]
    work = os.path.join(os.path.dirname(os.path.abspath(out)), "_tut_work")
    os.makedirs(work, exist_ok=True)
    total = int(TL.END * FPS)
    nch = 8
    jobs = [(k, total * k // nch, total * (k + 1) // nch, os.path.join(work, f"chunk{k}.mp4")) for k in range(nch)]
    todo = [j for j in jobs if not os.path.exists(j[3]) or os.environ.get("FORCE")]
    with Pool(4) as p:
        p.map(render_chunk, todo)
    lst = os.path.join(work, "list.txt")
    with open(lst, "w") as f:
        for j in jobs:
            f.write(f"file '{j[3]}'\n")
    silent = os.path.join(work, "silent.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
    wav = os.path.join(work, "mix.wav")
    mix_audio(wav)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", wav,
                    "-vf", "noise=alls=3:allf=t", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-movflags", "+faststart", out], check=True)
    print("done ->", out)


if __name__ == "__main__":
    main()
