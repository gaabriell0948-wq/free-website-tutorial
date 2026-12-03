"""Tiny motion-graphics engine for the long tutorial (1920x1080, 30 fps).

Every on-screen element is a Layer with an absolute start/end time. Layers fade
and slide in, are drawn in order, and the frame is piped straight to ffmpeg.
"""
import difflib, json, math, os, re
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 30
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ASSETS = os.path.join(HERE, "assets")
RENDERS = os.environ.get("RENDERS", "")          # dir with sc01..sc08/f_0001.png (540x960, 24 fps)
SHORTFRAMES = os.environ.get("SHORTFRAMES", "")  # final Short as 30 fps jpgs, 518x920
WORDTIMES = os.environ.get("WORDTIMES", os.path.join(ROOT, "audio", "tutorial_vo", "word_timings"))

# ---------------------------------------------------------------- palette
BG = (21, 18, 15)
PANEL = (34, 29, 25)
PANEL2 = (44, 38, 33)
EDGE = (64, 55, 47)
TXT = (244, 239, 232)
MUTED = (168, 156, 143)
AMBER = (255, 177, 59)
RED = (255, 90, 78)
GREEN = (79, 209, 139)
BLUE = (124, 196, 255)

FD = "/usr/share/fonts/opentype/inter/"


@lru_cache(None)
def font(name, size):
    if name == "mono":
        return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", size)
    if name == "monob":
        return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", size)
    return ImageFont.truetype(FD + name + ".otf", size)


def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def tw(f, s):
    return f.getlength(s)


def wrap(text, f, width):
    out = []
    for para in text.split("\n"):
        line = ""
        for w in para.split(" "):
            cand = (line + " " + w) if line else w
            if tw(f, cand) <= width:
                line = cand
            else:
                if line:
                    out.append(line)
                line = w
        out.append(line)
    return out


def rrect(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


# ---------------------------------------------------------------- timing
SECTIONS = json.load(open(os.path.join(ROOT, "audio", "tutorial_vo", "sections.json")))


def _words(i):
    out = []
    for line in open(os.path.join(WORDTIMES, f"{i:02d}.txt")):
        a, b, w = line.split()
        if w.startswith("<"):
            continue
        out.append((float(a), float(b), w.split("(")[0]))
    return out


WT = {}


def words(i):
    if i not in WT:
        WT[i] = _words(i)
    return WT[i]


def P(i, phrase, n=1, end=False):
    """absolute time when `phrase` (lowercase, as spoken) starts in section i"""
    ws = words(i)
    toks = phrase.lower().split()
    hits = 0
    for k in range(len(ws) - len(toks) + 1):
        if all(ws[k + j][2] == toks[j] for j in range(len(toks))):
            hits += 1
            if hits == n:
                base = SECTIONS[i]["starts_at"]
                return base + (ws[k + len(toks) - 1][1] if end else ws[k][0])
    raise KeyError(f"section {i}: phrase not found: {phrase!r}")


def S0(i):
    return SECTIONS[i]["starts_at"]


def SEND(i):
    return SECTIONS[i]["starts_at"] + SECTIONS[i]["seconds"]


NUMS = {"3d": "three d", "f12": "f twelve", "1.1": "one point one", "9:16": "nine by sixteen"}


def caption_chunks(i):
    """(start, end, text) caption chunks for a section, from script tokens + word timings."""
    text = SECTIONS[i]["text"].replace("–", " ").replace("—", " ")
    toks = text.split()
    norm = []        # spoken sub-words for each token
    for t in toks:
        k = re.sub(r"[^a-z0-9'.:]", "", t.lower()).strip(".")
        k = NUMS.get(k, k)
        subs = [s for s in re.split(r"[-\s]", k.replace(".", " ")) if s]
        norm.append(subs or [""])
    flat, owner = [], []
    for ti, subs in enumerate(norm):
        for s in subs:
            flat.append(s)
            owner.append(ti)
    ws = words(i)
    sm = difflib.SequenceMatcher(None, flat, [w[2] for w in ws], autojunk=False)
    times = [None] * len(flat)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = ws[blk.b + k][:2]
    known = [k for k, v in enumerate(times) if v]
    for k in range(len(flat)):
        if times[k] is None:
            p = max([q for q in known if q < k], default=None)
            n = min([q for q in known if q > k], default=None)
            a = times[p][1] if p is not None else 0.0
            b = times[n][0] if n is not None else a + 0.4
            times[k] = (a, b)
    tok_t = {}
    for k, ti in enumerate(owner):
        a, b = times[k]
        if ti not in tok_t:
            tok_t[ti] = [a, b]
        tok_t[ti][1] = b
    base = S0(i)
    chunks, cur = [], []
    for ti, t in enumerate(toks):
        cur.append(ti)
        brk = t.endswith((".", "?", "!", ",", ":", "...")) or len(cur) >= 7
        if brk and (len(cur) >= 2 or t.endswith((".", "?", "!", "..."))):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    out = []
    for c in chunks:
        a = tok_t[c[0]][0] + base
        b = tok_t[c[-1]][1] + base
        txt = " ".join(toks[x] for x in c).rstrip(",")
        out.append([a, b, txt])
    for k in range(len(out) - 1):     # hold each chunk until the next one (if the gap is short)
        if out[k + 1][0] - out[k][1] < 0.7:
            out[k][1] = out[k + 1][0]
        else:
            out[k][1] += 0.35
    out[-1][1] += 0.5
    return out


# ---------------------------------------------------------------- frames
@lru_cache(maxsize=64)
def render_frame(shot, idx):
    d = os.path.join(RENDERS, shot)
    n = len([f for f in os.listdir(d) if f.endswith(".png")])
    idx = max(1, min(n, idx))
    return Image.open(os.path.join(d, f"f_{idx:04d}.png")).convert("RGB").resize((518, 920), Image.LANCZOS)


def shot_len(shot):
    return len([f for f in os.listdir(os.path.join(RENDERS, shot)) if f.endswith(".png")])


@lru_cache(maxsize=16)
def short_frame(idx):
    n = len(os.listdir(SHORTFRAMES))
    idx = max(1, min(n, idx))
    return Image.open(os.path.join(SHORTFRAMES, f"s_{idx:05d}.jpg")).convert("RGB")


@lru_cache(maxsize=32)
def still(path, h=920):
    im = Image.open(path).convert("RGB")
    w = round(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS)


@lru_cache(maxsize=8)
def corner_mask(w, h, r):
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    return m


def blurred_bg(im, dark=0.38):
    small = im.resize((48, round(48 * im.height / im.width)))
    ch = round(48 * H / W)
    y = (small.height - ch) // 2
    small = small.crop((0, y, 48, y + ch)).filter(ImageFilter.GaussianBlur(2))
    big = small.resize((W, H), Image.BILINEAR)
    return Image.eval(big, lambda v: int(v * dark))


# ---------------------------------------------------------------- layers
class Layer:
    fade = 0.22
    slide = 26
    full = False

    def __init__(self, start, end, **kw):
        self.start, self.end = start, end
        self.__dict__.update(kw)
        self._img = None

    def static(self):
        """return (RGBA image, (x, y)) for static layers"""
        raise NotImplementedError

    def draw(self, canvas, t):
        if self._img is None:
            self._img = self.static()
        img, (x, y) = self._img
        k = ease((t - self.start) / self.fade) if self.fade else 1.0
        out = 1.0
        if self.end - t < self.fade:
            out = max(0.0, (self.end - t) / self.fade)
        a = k * out
        dy = int((1 - k) * self.slide)
        if a >= 0.999:
            canvas.paste(img, (x, y + dy), img)
        elif a > 0.01:
            al = img.getchannel("A").point(lambda v: int(v * a))
            canvas.paste(img, (x, y + dy), al)


class Background(Layer):
    """warm dark backdrop with a soft vignette"""
    fade = 0
    full = True

    def draw(self, canvas, t):
        if self._img is None:
            g = Image.new("L", (W // 8, H // 8), 0)
            d = ImageDraw.Draw(g)
            for r in range(60, 0, -1):
                d.ellipse((W // 16 - r * 3.2, H // 16 - r * 2.0, W // 16 + r * 3.2, H // 16 + r * 2.0),
                          fill=int(28 * (1 - r / 60)))
            g = g.resize((W, H), Image.BILINEAR)
            base = Image.new("RGB", (W, H), BG)
            lift = Image.new("RGB", (W, H), (60, 48, 36))
            self._img = Image.composite(lift, base, g.point(lambda v: v * 3))
        canvas.paste(self._img, (0, 0))


class Text(Layer):
    """free text block. lines: list of (text, fontname, size, color); align center/left"""
    def static(self):
        pad = 10
        lines = self.lines
        hs = [font(f, s).getbbox("Hg")[3] + getattr(self, "gap", 18) for _, f, s, _ in lines]
        wd = max(tw(font(f, s), txt) for txt, f, s, _ in lines) + pad * 2
        img = Image.new("RGBA", (int(wd), sum(hs) + pad * 2), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        y = pad
        for (txt, f, s, c), h in zip(lines, hs):
            fw = tw(font(f, s), txt)
            x = (wd - fw) / 2 if getattr(self, "align", "center") == "center" else pad
            if getattr(self, "shadow", True):
                d.text((x + 2, y + 3), txt, font=font(f, s), fill=(0, 0, 0, 150))
            d.text((x, y), txt, font=font(f, s), fill=c)
            y += h
        cx, cy = getattr(self, "pos", (W // 2, H // 2 - 40))
        if getattr(self, "align", "center") == "center":
            return img, (int(cx - img.width / 2), int(cy - img.height / 2))
        return img, (int(cx), int(cy))


class Tag(Layer):
    """chapter tag, top-left"""
    fade = 0.3
    slide = 0

    def static(self):
        f = font("Inter-Bold", 26)
        label = self.text.upper()
        wd = int(tw(f, label)) + 64
        img = Image.new("RGBA", (wd, 52), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        rrect(d, (0, 0, wd - 1, 51), 26, fill=(34, 29, 25, 230), outline=EDGE, width=2)
        d.ellipse((20, 20, 32, 32), fill=AMBER)
        d.text((44, 11), label, font=f, fill=TXT)
        return img, (56, 40)


class Header(Layer):
    """big section opener: 'STEP 3' + title"""
    def static(self):
        img = Image.new("RGBA", (W, 420), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        k = font("Inter-Bold", 40)
        f = font("InterDisplay-Black", 112)
        kick = self.kicker.upper()
        d.text(((W - tw(k, kick)) / 2, 60), kick, font=k, fill=AMBER)
        lines = wrap(self.title, f, 1600)
        y = 130
        for ln in lines:
            d.text(((W - tw(f, ln)) / 2 + 3, y + 5), ln, font=f, fill=(0, 0, 0, 160))
            d.text(((W - tw(f, ln)) / 2, y), ln, font=f, fill=TXT)
            y += 128
        return img, (0, 260 - 64 * (len(lines) - 1))


class Window(Layer):
    """generic app-window panel: prompt being typed, or an answer streaming in.

    kind='prompt' types the text; kind='answer' streams lines.
    highlights: list of (substring, abs_time, color)
    """
    box = (170, 118, 1750, 930)

    def draw(self, canvas, t):
        x0, y0, x1, y1 = getattr(self, "box", Window.box)
        k = ease((t - self.start) / 0.25)
        out = 1.0 if self.end - t > 0.22 else max(0.0, (self.end - t) / 0.22)
        a = k * out
        if a <= 0.01:
            return
        if self._img is None:
            self._img = self._layout(x1 - x0, y1 - y0)
        layer = self._frame(t, x1 - x0, y1 - y0)
        dy = int((1 - k) * 30)
        if a >= 0.999:
            canvas.paste(layer, (x0, y0 + dy), layer)
        else:
            canvas.paste(layer, (x0, y0 + dy), layer.getchannel("A").point(lambda v: int(v * a)))

    def _layout(self, w, h):
        self.f = font(getattr(self, "fontname", "Inter-Medium"), getattr(self, "size", 31))
        self.lh = int(getattr(self, "size", 31) * 1.42)
        lines = wrap(self.text, self.f, w - 140)
        self.lines = lines
        self.chars = sum(len(l) for l in lines)
        # character offset where each highlight substring lives, mapped to line positions
        flat = "\n".join(lines)
        self.hl = []
        for sub, at, col in getattr(self, "highlights", []):
            i = flat.find(sub)
            if i < 0:
                i = flat.replace("\n", " ").find(sub)
            if i < 0:
                raise KeyError(f"highlight not found: {sub!r}")
            self.hl.append((i, i + len(sub), at, col))
        frame = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(frame)
        rrect(d, (8, 12, w - 1, h - 1), 22, fill=(0, 0, 0, 110))
        rrect(d, (0, 0, w - 9, h - 13), 22, fill=PANEL + (255,), outline=EDGE, width=2)
        rrect(d, (0, 0, w - 9, 64), 22, fill=PANEL2 + (255,))
        d.rectangle((2, 40, w - 11, 64), fill=PANEL2)
        d.line((0, 64, w - 9, 64), fill=EDGE, width=2)
        for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
            d.ellipse((24 + i * 30, 23, 42 + i * 30, 41), fill=c)
        hf = font("Inter-SemiBold", 24)
        title = self.title
        d.text(((w - tw(hf, title)) / 2, 18), title, font=hf, fill=MUTED)
        if getattr(self, "kind", "prompt") == "prompt":
            badge = "YOU"
            col = AMBER
        else:
            badge = "CLAUDE"
            col = BLUE
        bf = font("Inter-Bold", 20)
        rrect(d, (60, 92, 72 + tw(bf, badge) + 14, 124), 8, fill=col + (40,), outline=col, width=2)
        d.text((73, 96), badge, font=bf, fill=col)
        if getattr(self, "note", ""):
            nf = font("Inter-Medium", 21)
            d.text((w - 40 - tw(nf, self.note), 97), self.note, font=nf, fill=MUTED)
        return frame

    def _frame(self, t, w, h):
        img = self._img.copy()
        d = ImageDraw.Draw(img)
        kind = getattr(self, "kind", "prompt")
        tdur = getattr(self, "type_dur", None)
        if tdur is None:
            tdur = min(7.0, max(1.5, self.chars / 75))
        prog = (t - self.start - 0.3) / tdur
        shown = int(self.chars * max(0.0, min(1.0, prog)))
        top, left = 150, 70
        view = h - top - 40
        nvis_lines = max(1, view // self.lh)
        # how many lines are (partly) visible so far
        cnt, cur_line = 0, 0
        for li, ln in enumerate(self.lines):
            if cnt + len(ln) >= shown:
                cur_line = li
                break
            cnt += len(ln)
        else:
            cur_line = len(self.lines) - 1
        scroll = max(0, cur_line - nvis_lines + 2) if prog < 1 else max(0, cur_line - nvis_lines + 1)
        scroll = min(scroll, max(0, len(self.lines) - nvis_lines))
        # highlights first (behind text)
        pos = 0
        line_start = []
        for ln in self.lines:
            line_start.append(pos)
            pos += len(ln) + 1
        for a0, a1, at, col in self.hl:
            if t < at:
                continue
            kk = ease((t - at) / 0.35)
            for li, ln in enumerate(self.lines):
                ls = line_start[li]
                s, e = max(a0, ls), min(a1, ls + len(ln))
                if s >= e:
                    continue
                vy = top + (li - scroll) * self.lh
                if vy < top - 5 or vy > h - 60:
                    continue
                xs = left + tw(self.f, ln[:s - ls])
                xe = left + tw(self.f, ln[:e - ls])
                xe = xs + (xe - xs) * kk
                rrect(d, (xs - 6, vy - 4, xe + 6, vy + self.lh - 8), 8, fill=col + (70,))
                d.line((xs - 4, vy + self.lh - 9, xe + 4, vy + self.lh - 9), fill=col, width=3)
        # text
        cnt = 0
        for li, ln in enumerate(self.lines):
            vy = top + (li - scroll) * self.lh
            vis = ln if kind == "answer" else ln[:max(0, shown - cnt)]
            if kind == "answer":
                if li > (len(self.lines) * max(0.0, min(1.0, prog))):
                    break
            cnt += len(ln)
            if top - 5 <= vy <= h - 60 and vis:
                col = TXT
                for pref, c in getattr(self, "colors", {}).items():
                    if ln.startswith(pref):
                        col = c
                d.text((left, vy), vis, font=self.f, fill=col)
            if kind == "prompt" and cnt >= shown and prog < 1:
                cx = left + tw(self.f, vis) + 3
                if top - 5 <= vy <= h - 60 and int(t * 2.5) % 2 == 0 or prog < 1:
                    d.rectangle((cx, vy + 4, cx + 3, vy + self.lh - 12), fill=AMBER)
                break
        if kind == "prompt" and prog >= 1 and int(t * 2) % 2 == 0:
            ln = self.lines[-1]
            vy = top + (len(self.lines) - 1 - scroll) * self.lh
            cx = left + tw(self.f, ln) + 3
            if vy <= h - 60:
                d.rectangle((cx, vy + 4, cx + 3, vy + self.lh - 12), fill=AMBER)
        return img


class VClip(Layer):
    """a vertical 9:16 clip (Blender renders or the final Short) in a rounded frame.
    src: 'sc05' etc (24 fps renders) or 'short' (30 fps final). t0 = source start sec."""
    fade = 0.2

    def frame_at(self, t):
        st = self.t0 + (t - self.start) * getattr(self, "speed", 1.0)
        if self.src == "short":
            return short_frame(int(st * 30) + 1)
        if self.src.endswith(".png"):
            return still(self.src)
        n = shot_len(self.src)
        idx = int(st * 24) + 1
        if getattr(self, "loop", False):
            idx = (idx - 1) % n + 1
        return render_frame(self.src, idx)

    def draw(self, canvas, t):
        im = self.frame_at(t)
        h = getattr(self, "h", 920)
        if im.height != h:
            im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        if getattr(self, "bg", False):
            canvas.paste(blurred_bg(im), (0, 0))
        cx = getattr(self, "cx", W // 2)
        cy = getattr(self, "cy", H // 2)
        x, y = int(cx - im.width / 2), int(cy - im.height / 2)
        k = ease((t - self.start) / self.fade) if self.fade else 1
        if self.end - t < self.fade:
            k = min(k, max(0, (self.end - t) / self.fade))
        m = corner_mask(im.width, im.height, 26)
        if k < 0.999:
            m = m.point(lambda v: int(v * k))
        sh = Image.new("RGBA", (im.width + 40, im.height + 40), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle((20, 26, im.width + 20, im.height + 26), 30, fill=(0, 0, 0, int(120 * k)))
        canvas.paste(sh, (x - 20, y - 20), sh)
        canvas.paste(im, (x, y), m)
        lab = getattr(self, "label", None)
        if lab:
            text, col = lab if isinstance(lab, tuple) else (lab, AMBER)
            f = font("Inter-Black", 30)
            wd = int(tw(f, text)) + 40
            b = Image.new("RGBA", (wd, 56), (0, 0, 0, 0))
            dd = ImageDraw.Draw(b)
            rrect(dd, (0, 0, wd - 1, 55), 14, fill=col + (255,))
            dd.text((20, 9), text, font=f, fill=(20, 16, 12))
            canvas.paste(b, (int(cx - wd / 2), y + 24), b.getchannel("A").point(lambda v: int(v * k)))


class Checklist(Layer):
    """title + items that pop in at their own times"""
    def draw(self, canvas, t):
        if t < self.start:
            return
        d = ImageDraw.Draw(canvas, "RGBA")
        x0, y0 = getattr(self, "pos", (300, 200))
        a = ease((t - self.start) / 0.25)
        if self.end - t < 0.22:
            a = min(a, max(0, (self.end - t) / 0.22))
        ft = font("InterDisplay-Black", getattr(self, "tsize", 64))
        if self.title:
            d.text((x0, y0), self.title, font=ft, fill=AMBER + (int(255 * a),))
        fi = font("Inter-SemiBold", getattr(self, "isize", 46))
        gap = getattr(self, "gap", 84)
        yy = y0 + (getattr(self, "tsize", 64) + 50 if self.title else 0)
        for i, it in enumerate(self.items):
            txt, at = it[0], it[1]
            mark = it[2] if len(it) > 2 else "check"
            if t < at:
                continue
            k = ease((t - at) / 0.3) * a
            y = yy + i * gap + int((1 - ease((t - at) / 0.3)) * 18)
            col = {"check": GREEN, "x": RED, "dot": AMBER, "num": AMBER}[mark]
            rrect(d, (x0, y + 4, x0 + 50, y + 54), 12, fill=col + (int(60 * k),), outline=col + (int(255 * k),), width=3)
            if mark == "check":
                d.line((x0 + 13, y + 30, x0 + 22, y + 40, x0 + 38, y + 18), fill=col + (int(255 * k),), width=5)
            elif mark == "x":
                d.line((x0 + 15, y + 18, x0 + 35, y + 40), fill=col + (int(255 * k),), width=5)
                d.line((x0 + 35, y + 18, x0 + 15, y + 40), fill=col + (int(255 * k),), width=5)
            elif mark == "num":
                nf = font("Inter-Black", 30)
                s = str(i + 1)
                d.text((x0 + 25 - tw(nf, s) / 2, y + 10), s, font=nf, fill=col + (int(255 * k),))
            else:
                d.ellipse((x0 + 17, y + 21, x0 + 33, y + 37), fill=col + (int(255 * k),))
            d.text((x0 + 76, y + 2), txt, font=fi, fill=TXT + (int(255 * k),))


class Stat(Layer):
    """big number + label, counts up"""
    def draw(self, canvas, t):
        if t < self.start:
            return
        a = ease((t - self.start) / 0.25)
        if self.end - t < 0.22:
            a = min(a, max(0, (self.end - t) / 0.22))
        d = ImageDraw.Draw(canvas, "RGBA")
        k = ease((t - self.start) / getattr(self, "count", 1.2))
        val = self.value * k
        s = self.fmt.format(val)
        f = font("InterDisplay-Black", getattr(self, "size", 190))
        cx, cy = self.pos
        d.text((cx - tw(f, s) / 2 + 4, cy + 6), s, font=f, fill=(0, 0, 0, int(140 * a)))
        d.text((cx - tw(f, s) / 2, cy), s, font=f, fill=getattr(self, "color", AMBER) + (int(255 * a),))
        lf = font("Inter-SemiBold", 44)
        d.text((cx - tw(lf, self.label) / 2, cy + getattr(self, "size", 190) * 1.12), self.label, font=lf,
               fill=TXT + (int(255 * a),))


class Image_(Layer):
    """still picture in a rounded frame with optional label"""
    def static(self):
        h = getattr(self, "h", 760)
        im = still(self.path, h)
        if getattr(self, "crop", None):
            im = im.crop(self.crop)
        img = Image.new("RGBA", (im.width + 40, im.height + 120), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        rrect(d, (16, 26, im.width + 24, im.height + 34), 26, fill=(0, 0, 0, 120))
        img.paste(im, (20, 20), corner_mask(im.width, im.height, 22))
        lab = getattr(self, "label", None)
        if lab:
            text, col = lab
            f = font("Inter-Black", 34)
            wd = int(tw(f, text)) + 44
            x = (img.width - wd) // 2
            rrect(d, (x, im.height + 50, x + wd, im.height + 112), 16, fill=col)
            d.text((x + 22, im.height + 60), text, font=f, fill=(20, 16, 12))
        cx, cy = self.pos
        return img, (int(cx - img.width / 2), int(cy - (im.height + 20) / 2))


class Code(Layer):
    """code file scrolling in a dark editor panel"""
    def draw(self, canvas, t):
        if self._img is None:
            src = open(self.path).read().splitlines()[getattr(self, "first", 0):]
            f = font("mono", 24)
            lh = 34
            pan = Image.new("RGB", (1580, len(src) * lh + 400), (24, 21, 19))
            d = ImageDraw.Draw(pan)
            kw = re.compile(r"\b(def|import|from|return|for|in|if|else|elif|with|as|class|not|and|or|None|True|False)\b")
            for i, ln in enumerate(src):
                y = 20 + i * lh
                d.text((20, y), f"{i + 1 + getattr(self, 'first', 0):4d}", font=f, fill=(95, 86, 78))
                x = 110
                if ln.strip().startswith("#") or ln.strip().startswith('"""'):
                    d.text((x, y), ln, font=f, fill=(128, 160, 110))
                    continue
                pos = 0
                for m in kw.finditer(ln):
                    seg = ln[pos:m.start()]
                    d.text((x, y), seg, font=f, fill=TXT)
                    x += tw(f, seg)
                    d.text((x, y), m.group(0), font=f, fill=(255, 140, 110))
                    x += tw(f, m.group(0))
                    pos = m.end()
                seg = ln[pos:]
                if "#" in seg:
                    a, b = seg.split("#", 1)
                    d.text((x, y), a, font=f, fill=TXT)
                    x += tw(f, a)
                    d.text((x, y), "#" + b, font=f, fill=(128, 160, 110))
                else:
                    d.text((x, y), seg, font=f, fill=TXT)
            self._img = pan
            self.lh = lh
        x0, y0, x1, y1 = getattr(self, "box", (170, 118, 1750, 930))
        a = ease((t - self.start) / 0.25)
        if self.end - t < 0.22:
            a = min(a, max(0, (self.end - t) / 0.22))
        panel = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
        d = ImageDraw.Draw(panel)
        rrect(d, (0, 0, x1 - x0 - 1, y1 - y0 - 1), 22, fill=(24, 21, 19, 255), outline=EDGE, width=2)
        rrect(d, (0, 0, x1 - x0 - 1, 60), 22, fill=PANEL2)
        d.rectangle((2, 40, x1 - x0 - 3, 60), fill=PANEL2)
        hf = font("Inter-SemiBold", 24)
        d.text(((x1 - x0 - tw(hf, self.title)) / 2, 16), self.title, font=hf, fill=MUTED)
        for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
            d.ellipse((24 + i * 30, 21, 42 + i * 30, 39), fill=c)
        speed = getattr(self, "speed", 60)          # px per second
        off = int(max(0, t - self.start - 0.8) * speed)
        off = min(off, max(0, self._img.height - (y1 - y0 - 70)))
        crop = self._img.crop((0, off, min(self._img.width, x1 - x0 - 4), off + (y1 - y0 - 70)))
        panel.paste(crop, (2, 64), corner_mask(crop.width, crop.height, 18))
        if a < 0.999:
            panel.putalpha(panel.getchannel("A").point(lambda v: int(v * a)))
        canvas.paste(panel, (x0, y0 + int((1 - a) * 20)), panel)


class Custom(Layer):
    """draw with a function fn(canvas, t, alpha)"""
    def draw(self, canvas, t):
        a = ease((t - self.start) / 0.25)
        if self.end - t < 0.22:
            a = min(a, max(0, (self.end - t) / 0.22))
        self.fn(canvas, t, a)


class Captions(Layer):
    fade = 0
    full = True

    def __init__(self, chunks):
        super().__init__(0, 1e9)
        self.chunks = chunks
        self.cache = {}

    def draw(self, canvas, t):
        for a, b, txt in self.chunks:
            if a <= t < b:
                if txt not in self.cache:
                    f = font("Inter-SemiBold", 40)
                    lines = wrap(txt, f, 1500)
                    wd = int(max(tw(f, l) for l in lines)) + 56
                    hh = 58 * len(lines) + 20
                    img = Image.new("RGBA", (wd, hh), (0, 0, 0, 0))
                    d = ImageDraw.Draw(img)
                    rrect(d, (0, 0, wd - 1, hh - 1), 16, fill=(10, 8, 6, 185))
                    for i, l in enumerate(lines):
                        d.text(((wd - tw(f, l)) / 2, 10 + i * 58), l, font=f, fill=(255, 255, 255))
                    self.cache[txt] = img
                img = self.cache[txt]
                canvas.paste(img, ((W - img.width) // 2, H - 44 - img.height), img)
                return
