#!/usr/bin/env python3
"""Synthesises the voiceover with Kokoro-82M (Apache-2.0, offline ONNX TTS).

Each line of the script is generated, trimmed, fitted into its storyboard
window and written to public/audio/vo/. A timing manifest is written to
public/audio/vo/timing.json and src/config/voiceover-timing.ts, so visual
cues (glitch on "lie", the Russia bar, Canada and India landing...) follow
the actual spoken words.

Setup (outside the project; the generated audio is committed):
  python3 -m venv .tts && .tts/bin/pip install kokoro-onnx soundfile
  download kokoro-v1.0.onnx and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Run:
  .tts/bin/python scripts/build-voiceover.py --models /path/to/model/dir [--voice af_heart]
"""
import argparse
import json
import pathlib
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/audio/vo"

# id, text spoken (numbers written as words), caption text, start (s),
# latest end (s). start=None: follows the previous line after `gap`.
# `words`: syllable positions of cue words, as (cue, index, total).
LINES = [
    dict(id="hook-a", say="Russia looks bigger than Africa.", start=0.20, end=1.95),
    dict(id="hook-b", say="That's a lie.", align_end=2.85, end=2.95, cues=[("hookLie", 3, 3.6)]),
    dict(id="numbers-a", say="Africa covers about thirty million square kilometres.", start=3.0, end=5.7,
         caption="Africa covers about 30 million square kilometres."),
    dict(id="numbers-b", say="Russia? About seventeen million.", start=5.85, end=7.95, cues=[("numbersRussia", 0, 9)],
         caption="Russia? About 17 million."),
    dict(id="question", say="So why does your map lie?", start=8.1, end=9.9),
    dict(id="mercator", say="Blame the Mercator map, drawn in fifteen sixty-nine for sailors.", start=9.95, end=13.3,
         caption="Blame the Mercator map, drawn in 1569 for sailors."),
    dict(id="stretch", say="To keep directions straight, it stretches land the farther it gets from the equator.",
         start=13.45, end=17.95),
    dict(id="africa", say="Africa sits on the equator, so it stretches far less.", start=18.1, end=20.95),
    dict(id="russia", say="Russia sits far north.", start=21.1, end=22.9),
    dict(id="sixty", say="At sixty degrees north, land is drawn four times too big.", start=23.15, end=26.8,
         cues=[("sixtyFour", 9, 13)]),
    dict(id="drop", say="Now drop Russia onto Africa.", start=27.3, end=29.9),
    dict(id="reveal-a", say="There's still room left over...", start=30.65, end=32.3),
    dict(id="reveal-b", say="for Canada and India combined.", start=None, gap=0.5, end=34.6,
         cues=[("canada", 1, 10), ("india", 5, 10), ("finalHeadline", 8, 10)]),
]
BASE_SPEED = 1.1  # brisk documentary pace for short-form video
MAX_SPEED = 1.18  # Kokoro speed-up that still sounds natural
MAX_TEMPO = 1.12  # extra pitch-preserving time-stretch (ffmpeg atempo)


def trim(x: np.ndarray, sr: int, thresh: float = 0.01, pad: float = 0.03) -> np.ndarray:
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * sr))
    b = min(len(x), idx[-1] + int(pad * sr))
    return x[a:b]


def stretch(x: np.ndarray, sr: int, tempo: float) -> np.ndarray:
    """Pitch-preserving time-stretch with ffmpeg's atempo filter."""
    with tempfile.TemporaryDirectory() as d:
        src, dst = pathlib.Path(d, "in.wav"), pathlib.Path(d, "out.wav")
        sf.write(src, x, sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-filter:a", f"atempo={tempo:.4f}", str(dst)], check=True)
        y, _ = sf.read(dst, dtype="float32")
        return y


def loudness(x: np.ndarray, sr: int, target: float = -16.0) -> np.ndarray:
    """Normalises a voice clip to `target` LUFS with a -1.5 dBTP ceiling."""
    with tempfile.TemporaryDirectory() as d:
        src, dst = pathlib.Path(d, "in.wav"), pathlib.Path(d, "out.wav")
        sf.write(src, x, sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-af",
                        f"loudnorm=I={target}:TP=-1.5:LRA=11", "-ar", str(sr), str(dst)], check=True)
        y, _ = sf.read(dst, dtype="float32")
        return y


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", required=True, help="folder with kokoro-v1.0.onnx and voices-v1.0.bin")
    ap.add_argument("--voice", default="af_heart")
    args = ap.parse_args()
    models = pathlib.Path(args.models)
    tts = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
    OUT.mkdir(parents=True, exist_ok=True)

    segments, cues = [], {}
    prev_end = 0.0
    for line in LINES:
        speed = BASE_SPEED
        while True:
            audio, sr = tts.create(line["say"], voice=args.voice, speed=speed, lang="en-us")
            audio = trim(np.asarray(audio, dtype=np.float32), sr)
            dur = len(audio) / sr
            if "align_end" in line:
                start = line["align_end"] - dur
            elif line.get("start") is None:
                start = prev_end + line.get("gap", 0.3)
            else:
                start = line["start"]
            room = line["end"] - start
            if dur <= room or speed >= MAX_SPEED:
                break
            speed = min(MAX_SPEED, speed * dur / room * 1.02)
        if dur > room:
            tempo = dur / room * 1.01
            if tempo > MAX_TEMPO:
                raise SystemExit(f"{line['id']}: needs {tempo:.2f}x, shorten the line or widen its window")
            audio = stretch(audio, sr, tempo)
            dur = len(audio) / sr
            speed *= tempo
        if start < prev_end + 0.08:
            raise SystemExit(f"{line['id']} overlaps the previous line")
        if start + dur > line["end"] + 0.05:
            raise SystemExit(f"{line['id']}: {dur:.2f}s does not fit ({room:.2f}s available)")
        # Gentle fades avoid clicks at the clip edges.
        fade = int(0.012 * sr)
        audio[:fade] *= np.linspace(0, 1, fade)
        audio[-fade:] *= np.linspace(1, 0, fade)
        sf.write(OUT / f"{line['id']}.wav", loudness(audio, sr), sr, subtype="PCM_16")
        end = start + dur
        for name, idx, total in line.get("cues", []):
            cues[name] = round(start + dur * idx / total, 3)
        segments.append(dict(id=line["id"], file=f"audio/vo/{line['id']}.wav", start=round(start, 3),
                             end=round(end, 3), speed=round(speed, 3),
                             text=line.get("caption", line["say"])))
        prev_end = end
        print(f"{line['id']:10s} {start:6.2f}–{end:6.2f}s  speed {speed:.2f}")

    manifest = dict(voice=args.voice, model="Kokoro-82M v1.0", segments=segments, cues=cues)
    (OUT / "timing.json").write_text(json.dumps(manifest, indent=2))
    ts = ROOT / "src/config/voiceover-timing.ts"
    ts.write_text(
        "// Generated by scripts/build-voiceover.py. Do not edit by hand.\n"
        f"export const VO_TIMING = {json.dumps(manifest, indent=2)} as const;\n"
    )
    print("wrote", OUT / "timing.json", "and", ts.relative_to(ROOT))


if __name__ == "__main__":
    main()
