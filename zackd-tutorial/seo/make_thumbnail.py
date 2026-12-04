"""YouTube thumbnails (1280x720).

python3 seo/make_thumbnail.py <hero_landscape.png> <try1.png> <final.png>
  hero   = a 16:9 Blender render of the shriveling microbe (blender/sc05_shrivel.py at 1920x1080, frame 80-130)
  try1   = a broken first render, final = the fixed render (for the B version)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1280, 720
F = "/usr/share/fonts/opentype/inter/"
AMBER = (255, 184, 48)
RED = (255, 72, 60)
GREEN = (70, 220, 130)

# ---- edit the words here
MAIN_TOP, MAIN_BIG, MAIN_TAG = "CLAUDE", "MADE THIS", "0 3D SKILLS"
B_TITLE = "CLAUDE + BLENDER"


def font(name, size):
    return ImageFont.truetype(F + name + ".otf", size)


def cover(im, w, h, focus=(0.5, 0.5)):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - w) * focus[0])
    y = int((im.height - h) * focus[1])
    return im.crop((x, y, x + w, y + h))


def outlined(d, xy, text, f, fill, stroke=10, shadow=8):
    x, y = xy
    d.text((x + shadow, y + shadow), text, font=f, fill=(0, 0, 0, 170), stroke_width=stroke, stroke_fill=(0, 0, 0, 170))
    d.text((x, y), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=(12, 8, 4))


def pill(d, x, y, text, f, bg, fg=(15, 10, 5)):
    w = d.textlength(text, font=f)
    d.rounded_rectangle((x, y, x + w + 44, y + f.size + 30), 18, fill=bg, outline=(12, 8, 4), width=5)
    d.text((x + 22, y + 11), text, font=f, fill=fg)


def main_thumb(hero, out):
    src = Image.open(hero).convert("RGB")
    z = 1.08                                  # slight zoom, then slide the microbe into the left half
    src = src.resize((round(W * z), round(H * z)), Image.LANCZOS)
    im = Image.new("RGB", (W, H), (16, 10, 4))
    im.paste(src, (-280, -(src.height - H) // 2))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.25)).enhance(1.08)
    # darken the right side for the text
    grad = Image.new("L", (W, 1))
    for x in range(W):
        grad.putpixel((x, 0), int(max(0, min(1, (x - 500) / 480)) * 255))
    grad = grad.resize((W, H))
    im = Image.composite(Image.new("RGB", (W, H), (16, 10, 4)), im, grad)
    d = ImageDraw.Draw(im, "RGBA")
    x = 630
    room = W - x - 40
    s1, s2 = 150, 118
    while ImageDraw.Draw(im).textlength(MAIN_TOP, font=font("InterDisplay-Black", s1)) > room:
        s1 -= 2
    while ImageDraw.Draw(im).textlength(MAIN_BIG, font=font("InterDisplay-Black", s2)) > room:
        s2 -= 2
    f1 = font("InterDisplay-Black", s1)
    f2 = font("InterDisplay-Black", s2)
    outlined(d, (x, 120), MAIN_TOP, f1, (255, 255, 255))
    outlined(d, (x, 290), MAIN_BIG, f2, AMBER)
    pill(d, x + 4, 470, MAIN_TAG, font("Inter-Black", 52), RED, (255, 255, 255))
    im.save(out, optimize=True)


def b_thumb(try1, final, out):
    im = Image.new("RGB", (W, H), (20, 14, 8))
    a = cover(Image.open(try1).convert("RGB"), 560, 600, focus=(0.5, 0.55))
    b = cover(Image.open(final).convert("RGB"), 560, 600, focus=(0.5, 0.55))
    a = ImageEnhance.Color(a).enhance(0.6)
    m = Image.new("L", (560, 600), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, 559, 599), 30, fill=255)
    im.paste(a, (50, 95), m)
    im.paste(b, (670, 95), m)
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle((50, 95, 609, 694), 30, outline=RED, width=10)
    d.rounded_rectangle((670, 95, 1229, 694), 30, outline=GREEN, width=10)
    f = font("InterDisplay-Black", 96)
    outlined(d, (78, 540), "TRY 1", f, RED, stroke=9)
    outlined(d, (930, 540), "FINAL", f, GREEN, stroke=9)
    ft = font("InterDisplay-Black", 70)
    tw = d.textlength(B_TITLE, font=ft)
    outlined(d, ((W - tw) / 2, 4), B_TITLE, ft, (255, 255, 255), stroke=8, shadow=5)
    # arrow
    d.polygon([(600, 330), (680, 390), (600, 450)], fill=AMBER, outline=(12, 8, 4))
    im.save(out, optimize=True)


if __name__ == "__main__":
    hero, try1, final = sys.argv[1:4]
    main_thumb(hero, os.path.join(HERE, "thumbnail.png"))
    b_thumb(try1, final, os.path.join(HERE, "thumbnail_b.png"))
    print("saved thumbnail.png + thumbnail_b.png")
