"""Turn PROMPTS.md into a clean, viewer-facing PDF (the free download linked in the description).

python3 seo/make_prompts_pdf.py  ->  seo/Zack-D-Style-Shorts-with-Claude_All-Prompts.pdf
"""
import os, re
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Preformatted, Table, TableStyle,
                                PageBreak, KeepTogether, HRFlowable)

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
D = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("Sans", D + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("Sans-Bold", D + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Mono", D + "DejaVuSansMono.ttf"))
pdfmetrics.registerFontFamily("Sans", normal="Sans", bold="Sans-Bold", italic="Sans", boldItalic="Sans-Bold")

AMBER = colors.HexColor("#C77700")
INK = colors.HexColor("#1d1a17")
MUTED = colors.HexColor("#6b625a")
CODEBG = colors.HexColor("#f6f1ea")

st = {
    "title": ParagraphStyle("t", fontName="Sans-Bold", fontSize=26, leading=32, textColor=INK, spaceAfter=10),
    "sub": ParagraphStyle("s", fontName="Sans", fontSize=12.5, leading=18, textColor=MUTED, spaceAfter=14),
    "h2": ParagraphStyle("h2", fontName="Sans-Bold", fontSize=17, leading=22, textColor=AMBER, spaceBefore=6, spaceAfter=8, keepWithNext=1),
    "h3": ParagraphStyle("h3", fontName="Sans-Bold", fontSize=12.5, leading=17, textColor=INK, spaceBefore=8, spaceAfter=5, keepWithNext=1),
    "p": ParagraphStyle("p", fontName="Sans", fontSize=10.2, leading=15, textColor=INK, spaceAfter=6),
    "li": ParagraphStyle("li", fontName="Sans", fontSize=10.2, leading=15, textColor=INK, leftIndent=14, bulletIndent=3, spaceAfter=2),
    "quote": ParagraphStyle("q", fontName="Sans", fontSize=10.2, leading=15, textColor=INK, leftIndent=12,
                            borderPadding=(4, 6, 4, 8), backColor=colors.HexColor("#fbf6ee"), spaceAfter=8),
    "code": ParagraphStyle("c", fontName="Mono", fontSize=8.6, leading=12, textColor=INK),
    "cell": ParagraphStyle("cell", fontName="Sans", fontSize=8.4, leading=11.5, textColor=INK),
    "cellh": ParagraphStyle("cellh", fontName="Sans-Bold", fontSize=8.6, leading=11.5, textColor=colors.white),
}

# lines meant for the video maker, rewritten for viewers
REWRITE = [
    (r"^Show these on screen.*$", "Every prompt from the video, in order, each with a short <b>why it's worded like this</b> note. "
     "Anything in <font face='Mono'>[brackets]</font> is where you swap in your own topic. Copy, paste, and make it yours."),
    (r"^Tools in the video:", "Tools used:"),
    (r"Tip to show on screen: ", "Tip: "),
    (r" \(show this!\)", ""),
    (r" \(show this on screen, it's 20 seconds\)", ""),
    (r"^Our first renders were bad\. \*\*Show them\.\*\* This is the part that makes the tutorial feel real and human\.$",
     "My first renders were bad. This is how I fixed them."),
    (r"→ Lesson to say on camera: ", "→ Lesson: "),
    (r"Mixing rule to say on camera: ", "Mixing rule: "),
    (r" \(say this in the video\)", ""),
    (r" \(THE most important part of the video\)", " (the most important part)"),
    (r" \(each one is a great 10-second \"before/after\" in the edit\)", ""),
    (r"# Every prompt shown in the tutorial", "# Every prompt I used"),
]
EMOJI = {"⚠️": "Warning:", "✅": "[OK]", "❌": "[NO]", "🤔": "", "→": "→"}


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def inline(s):
    if "<b>" in s or "<font" in s:          # already-markup rewrite
        return s
    for k, v in EMOJI.items():
        s = s.replace(k, v)
    s = esc(s)
    s = re.sub(r"`([^`]+)`", r"<font face='Mono' size='9'>\1</font>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![*\w])\*([^*]+)\*(?!\w)", r"<i>\1</i>", s)
    return s


def build(md_path, out):
    lines = open(md_path, encoding="utf-8").read().splitlines()
    fixed = []
    for ln in lines:
        for pat, rep in REWRITE:
            ln = re.sub(pat, rep, ln)
        fixed.append(ln)
    story = []
    i = 0
    first_h2 = True
    while i < len(fixed):
        ln = fixed[i]
        if ln.startswith("```"):
            buf = []
            i += 1
            while i < len(fixed) and not fixed[i].startswith("```"):
                buf.append(fixed[i])
                i += 1
            pre = Preformatted("\n".join(buf), st["code"], maxLineLength=96, newLineChars="")
            t = Table([[pre]], colWidths=[170 * mm])
            t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), CODEBG), ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#e2d6c6")),
                                   ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                                   ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
            story += [t, Spacer(1, 8)]
        elif ln.startswith("|"):
            rows = []
            while i < len(fixed) and fixed[i].startswith("|"):
                cells = [c.strip() for c in fixed[i].strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            i -= 1
            data = [[Paragraph(inline(c), st["cellh"] if r == 0 else st["cell"]) for c in row] for r, row in enumerate(rows)]
            n = len(rows[0])
            widths = {3: [45 * mm, 70 * mm, 55 * mm], 4: [8 * mm, 18 * mm, 62 * mm, 82 * mm]}.get(n, [170 * mm / n] * n)
            t = Table(data, colWidths=widths, repeatRows=1)
            t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), INK), ("VALIGN", (0, 0), (-1, -1), "TOP"),
                                   ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#faf6f0")]),
                                   ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2d6c6"))]))
            story += [t, Spacer(1, 10)]
        elif ln.startswith("# "):
            story.append(Paragraph(inline(ln[2:]), st["title"]))
        elif ln.startswith("## "):
            if not first_h2:
                story.append(PageBreak()) if ln.startswith("## STEP 1") else None
            first_h2 = False
            story.append(KeepTogether([Spacer(1, 6), Paragraph(inline(ln[3:]), st["h2"])]))
        elif ln.startswith("### "):
            story.append(Paragraph(inline(ln[4:]), st["h3"]))
        elif ln.startswith("> "):
            story.append(Paragraph(inline(ln[2:]), st["quote"]))
        elif re.match(r"^\s*(- |\d+\. )", ln):
            m = re.match(r"^\s*(- |(\d+)\. )(.*)$", ln)
            bullet = "•" if m.group(1) == "- " else m.group(2) + "."
            story.append(Paragraph(inline(m.group(3)), st["li"], bulletText=bullet))
        elif ln.strip() == "---":
            story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2d6c6"), spaceBefore=6, spaceAfter=8))
        elif ln.strip():
            story.append(Paragraph(inline(ln), st["sub"] if i < 4 else st["p"]))
        i += 1

    def deco(c, doc):
        c.saveState()
        c.setFont("Sans", 8)
        c.setFillColor(MUTED)
        c.drawString(20 * mm, 12 * mm, "Zack D.-style 3D Shorts with Claude + Blender  ·  free prompt pack")
        c.drawRightString(190 * mm, 12 * mm, f"{doc.page}")
        c.restoreState()

    doc = SimpleDocTemplate(out, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm,
                            title="Every prompt: Zack D.-style 3D Shorts with Claude + Blender",
                            author="Free prompt pack", subject="Claude + Blender 3D Shorts tutorial prompts")
    doc.build(story, onFirstPage=deco, onLaterPages=deco)


if __name__ == "__main__":
    out = os.path.join(HERE, "Zack-D-Style-Shorts-with-Claude_All-Prompts.pdf")
    build(os.path.join(ROOT, "PROMPTS.md"), out)
    print(out)
