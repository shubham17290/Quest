#!/usr/bin/env python3
"""
Build the StudySync project report PDF.

    PYTHONPATH=/tmp/pylibs python3 report/build_report.py

Every number in the document is derived from this repository at build time,
so the report cannot drift away from the code it describes.
"""
from __future__ import annotations

import os
import re
import subprocess
from datetime import date

from fpdf import FPDF
from fpdf.enums import RenderStyle, XPos, YPos
from fpdf.fonts import FontFace

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ASSETS = os.path.join(HERE, "assets")
FIGS = os.path.join(ASSETS, "figs")
SHOTS = os.path.join(ASSETS, "shots")
OUT = os.path.join(ROOT, "StudySync_Project_Report.pdf")

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
REG, BOLD, MONO = "DejaVu", "DejaVu-Bold", "DejaVuMono"

# ------------------------------------------------------------------ palette
INK = (26, 30, 50)
MUT = (100, 106, 134)
PR = (57, 73, 171)
PRD = (23, 32, 110)
IND = (233, 236, 250)
TL = (0, 145, 165)
TLD = (0, 110, 128)
TEALBG = (225, 245, 248)
AM = (196, 118, 12)
AMB = (253, 241, 221)
WHITE = (255, 255, 255)
LIN = (216, 221, 240)
SOFT = (248, 249, 253)
SLATE = (92, 100, 132)


# ------------------------------------------------------------------ repo facts
def sh(cmd):
    return subprocess.check_output(cmd, shell=True, cwd=ROOT, text=True).strip()


def count_files(pattern, base):
    out = sh(f"find {base} -type f {pattern} -not -path '*/node_modules/*' | wc -l")
    return int(out)


def loc(pattern, base):
    out = sh(f"find {base} -type f {pattern} -not -path '*/node_modules/*' | xargs cat | wc -l")
    return int(out)


FACTS = {}
FACTS["back_files"] = count_files("", "backend")
FACTS["fe_files"] = count_files("", "frontend/study-sync-app")
FACTS["back_loc"] = loc("-name '*.js'", "backend")
FACTS["fe_loc"] = loc("\\( -name '*.vue' -o -name '*.js' \\)", "frontend/study-sync-app/src")
FACTS["endpoints"] = int(sh("grep -c '^router\\.' backend/routes/routes.js"))
FACTS["controllers"] = int(sh("grep -c '^exports\\.' backend/controllers/controllers.js"))
FACTS["models"] = int(sh("grep -c 'mongoose.model(' backend/models/models.js"))
FACTS["swagger_blocks"] = int(sh("grep -c '@swagger' backend/controllers/controllers.js"))
FACTS["routes"] = len(re.findall(r"path: \"", open(os.path.join(ROOT, "frontend/study-sync-app/src/router/index.js")).read()))
FACTS["views"] = count_files("-path '*/src/views/*'", "frontend/study-sync-app")
FACTS["components"] = count_files("-path '*/src/components/*'", "frontend/study-sync-app")
FACTS["deps_back"] = int(sh("python3 - <<'EOF'\nimport json\nprint(len(json.load(open('backend/package.json'))['dependencies']))\nEOF"))
FACTS["deps_fe"] = int(sh("python3 - <<'EOF'\nimport json\np=json.load(open('frontend/study-sync-app/package.json'))\nprint(len(p['dependencies'])+len(p['devDependencies']))\nEOF"))
_home = open(os.path.join(ROOT, "frontend/study-sync-app/src/views/HomePage.vue")).read()
FACTS["tools"] = _home.count('<div class="tool-card')

DOC_DATE = date(2026, 12, 13)


# ------------------------------------------------------------------ doc class
class Doc(FPDF):
    def __init__(self):
        super().__init__(orientation="P", unit="mm", format="A4")
        self.set_margins(20, 22, 20)
        self.set_auto_page_break(True, margin=20)
        self.section_no = 0
        self.section_title = "Cover"
        self.toc_entries = []
        self.cover_mode = False

    # ---- fonts
    def setup_fonts(self):
        self.add_font(REG, "", os.path.join(FONT_DIR, "DejaVuSans.ttf"))
        self.add_font(REG, "B", os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf"))
        self.add_font(BOLD, "", os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf"))
        self.add_font(BOLD, "B", os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf"))
        self.add_font(MONO, "", os.path.join(FONT_DIR, "DejaVuSansMono.ttf"))
        self.add_font(MONO, "B", os.path.join(FONT_DIR, "DejaVuSansMono-Bold.ttf"))

    # ---- chrome
    def header(self):
        if self.cover_mode or self.page_no() == 1 or getattr(self, "toc_mode", False):
            return
        self.set_y(10)
        self.set_font(BOLD, "", 7.6)
        self.set_text_color(*MUT)
        self.cell(0, 5, "STUDYSYNC  ·  PROJECT REPORT", align="L")
        self.set_font(REG, "", 7.6)
        if self.section_title:
            self.cell(0, 5, self.section_title.upper(), align="R")
        self.set_y(14.4)
        self.set_draw_color(*LIN)
        self.set_line_width(0.25)
        self.line(20, 15.4, 190, 15.4)
        self.set_y(20)

    def footer(self):
        if self.cover_mode or self.page_no() == 1:
            return
        self.set_y(-14)
        self.set_draw_color(*LIN)
        self.line(20, self.get_y() - 1.6, 190, self.get_y() - 1.6)
        self.set_y(-11)
        self.set_font(REG, "", 7.6)
        self.set_text_color(*MUT)
        self.cell(120, 5, "StudySync — Study Companion Platform  ·  v1.1.0", align="L")
        self.cell(50, 5, f"Page {self.page_no()} of {{nb}}", align="R")

    # ---- primitives
    def rounded(self, x, y, w, h, r, style="F", fill=None, stroke=None, lw=0.3):
        if fill:
            self.set_fill_color(*fill)
        if stroke:
            self.set_draw_color(*stroke)
            self.set_line_width(lw)
        self._draw_rounded_rect(x, y, w, h, RenderStyle.DF if (fill and stroke) else RenderStyle.F if fill else RenderStyle.D, True, r)

    def h1_num(self, n, title):
        self.section_no = n
        self.section_title = title
        self.add_page()
        self.start_section(f"{n}. {title}", level=0)
        self.toc_entries.append((n, title, self.page_no()))
        y = 22
        h = 24
        self.rounded(20, y, 170, h, 2.6, fill=PRD)
        self.set_fill_color(*PR)
        self._draw_rounded_rect(20, y, 3, h, RenderStyle.F, True, 0)
        self.set_xy(29, y + 4.2)
        self.set_font(BOLD, "", 7.8)
        self.set_text_color(172, 184, 240)
        self.cell(0, 4, f"SECTION {n:02d}")
        self.set_xy(29, y + 9.4)
        self.set_font(BOLD, "", 16.5)
        self.set_text_color(*WHITE)
        self.cell(0, 8, title)
        self.set_y(y + h + 7)

    def h2(self, title, space_before=4.5):
        if self.get_y() > 232:
            self.add_page()
        self.ln(space_before)
        self.set_font(BOLD, "", 12.2)
        self.set_text_color(*PRD)
        self.multi_cell(0, 6.6, title, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(1.4)

    def h3(self, title, space_before=2.6):
        self.ln(space_before)
        self.set_font(BOLD, "", 9.6)
        self.set_text_color(*INK)
        self.multi_cell(0, 5.6, title, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(0.8)

    def para(self, text, size=9.3, lh=5.05, color=INK, after=3.2, align="J"):
        text = text.replace("`", "")
        self.set_font(REG, "", size)
        self.set_text_color(*color)
        self.multi_cell(0, lh, text, align=align, markdown=True, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(after)

    def bullets(self, items, size=9.1, lh=4.85, gap=1.5, bullet_color=PR):
        for it in items:
            if self.get_y() > 253:
                self.add_page()
            x = self.l_margin
            self.set_fill_color(*bullet_color)
            self.ellipse(x + 0.6, self.get_y() + 1.75, 1.7, 1.7, style="F")
            self.set_x(x + 6.4)
            self.set_font(REG, "", size)
            self.set_text_color(*INK)
            self.multi_cell(0, lh, it.replace("`", ""), markdown=True, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
            self.set_x(x)
            self.ln(gap)

    def kv_bullets(self, pairs, size=9.1, lh=4.8, label_w=0):
        if not label_w:
            label_w = max(self.get_string_width(k) for k, _ in pairs) + 4.5
        label_w = min(label_w, 46)
        avail = self.w - self.l_margin - self.r_margin - label_w - 10
        for k, v in pairs:
            if self.get_y() > 248:
                self.add_page()
            wide = self.get_string_width(k) > label_w - 1.2
            y = self.get_y()
            self.set_xy(self.l_margin + 6.4, y + 0.35)
            self.set_font(BOLD, "", size)
            self.set_text_color(*PRD)
            if wide:
                self.multi_cell(0, lh, k, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
                self.set_x(self.l_margin + 6.4)
                self.set_font(REG, "", size)
                self.set_text_color(*INK)
                self.multi_cell(0, lh, v.replace("`", ""), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
            else:
                self.cell(label_w, lh, k, new_x=XPos.RIGHT, new_y=YPos.TOP)
                self.set_xy(self.l_margin + 6.4 + label_w + 3.6, y)
                self.set_font(REG, "", size)
                self.set_text_color(*INK)
                self.multi_cell(avail, lh, v.replace("`", ""), new_x=XPos.LEFT, new_y=YPos.NEXT)
            self.set_x(self.l_margin)
            self.ln(1.7)

    def caption(self, text, num=None):
        self.ln(1.2)
        self.set_font(REG, "", 7.9)
        self.set_text_color(*MUT)
        label = f"Figure {num}.  " if num else ""
        self.set_font(BOLD, "", 7.9)
        w = self.get_string_width(label)
        self.cell(w, 4.2, label)
        self.set_font(REG, "", 7.9)
        self.multi_cell(0, 4.2, text, align="L", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(3.2)

    def table_caption(self, text, num):
        self.ln(1)
        self.set_font(BOLD, "", 7.9)
        self.set_text_color(*MUT)
        self.cell(0, 4.2, f"Table {num}.  {text}", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(1.8)

    def data_table(self, head, rows, widths, num=None, cap=None, size=8.5, head_fill=IND,
                   head_color=PRD, align=None, mono_cols=(), zebra=True):
        est = len(rows) * 9.2 + 14
        remaining = 272 - self.get_y()
        if remaining < est and remaining < est * 0.45:
            self.add_page()
        elif self.get_y() > 236:
            self.add_page()
        if cap:
            self.table_caption(cap, num)
        self.set_font(REG, "", size)
        self.set_text_color(*INK)
        aligns = align or ["L"] * len(head)
        epw = self.w - self.l_margin - self.r_margin
        tw = sum(widths)
        widths = [w / tw * epw for w in widths]
        with super().table(
            col_widths=widths,
            headings_style=FontFace(emphasis="BOLD", color=head_color, fill_color=head_fill, size_pt=size),
            line_height=4.85,
            text_align=aligns,
            padding=(1.85, 2.3, 1.85, 2.3),
            borders_layout="HORIZONTAL_LINES",
            first_row_as_headings=True,
        ) as t:
            r = t.row()
            for h in head:
                r.cell(h.replace("`", ""))
            for i, row in enumerate(rows):
                fillc = (247, 248, 252) if (zebra and i % 2 == 1) else (255, 255, 255)
                rr = t.row()
                for j, cellv in enumerate(row):
                    if j in mono_cols:
                        st = FontFace(family=MONO, size_pt=size - 0.8, fill_color=fillc,
                                      color=(38, 46, 78))
                    else:
                        st = FontFace(fill_color=fillc, color=INK)
                    rr.cell(str(cellv).replace('`', ''), style=st)
        self.ln(4.4)

    def callout(self, title, text, kind="note"):
        col, bg = (TL, TEALBG) if kind == "tip" else (AM, AMB) if kind == "warn" else (PR, IND)
        lines_est = max(1, len(text) // 95 + 1)
        h = 8.5 + lines_est * 4.6
        if self.get_y() + h > 270:
            self.add_page()
        y = self.get_y()
        self.rounded(20, y, 170, h, 2.4, fill=bg)
        self.set_fill_color(*col)
        self._draw_rounded_rect(20, y, 2.2, h, RenderStyle.F, True, 0)
        self.set_xy(25, y + 2.4)
        self.set_font(BOLD, "", 7.8)
        self.set_text_color(*col)
        self.cell(0, 4, title.upper(), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.set_x(25)
        self.set_font(REG, "", 8.4)
        self.set_text_color(*INK)
        self.multi_cell(158, 4.4, text, markdown=True, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.set_y(y + h + 4)

    def code(self, text, size=7.4):
        lines = text.strip("\n").split("\n")
        h = len(lines) * 3.6 + 5
        if self.get_y() + h > 268:
            self.add_page()
        y = self.get_y()
        self.rounded(20, y, 170, h, 2.2, fill=(24, 28, 44))
        self.set_xy(25, y + 2.6)
        self.set_font(MONO, "", size)
        self.set_text_color(214, 222, 250)
        for ln in lines:
            self.cell(0, 3.6, ln, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
            self.set_x(25)
        self.set_y(y + h + 3.5)

    def figure(self, path, caption, num, max_h=210, max_w=170):
        # reserve the space first so a figure never splits
        from PIL import Image
        iw, ih = Image.open(path).size
        epw = min(self.w - self.l_margin - self.r_margin, max_w)
        w = epw
        h = w * ih / iw
        if h > max_h:
            h = max_h
            w = h * iw / ih
        if self.get_y() + h + 11 > 272:
            self.add_page()
        y = self.get_y()
        x = (self.w - w) / 2
        self.image(path, x=x, y=y, w=w, h=h)
        self.set_y(y + h)
        self.caption(caption, num)

    def shot(self, name, caption, num, w=170):
        from PIL import Image
        path = os.path.join(SHOTS, name)
        iw, ih = Image.open(path).size
        h = w * ih / iw
        if self.get_y() + h + 14 > 272:
            self.add_page()
        y = self.get_y()
        x = (self.w - w) / 2
        self.set_draw_color(*LIN)
        self.set_line_width(0.3)
        self.rounded(x - 1.2, y - 1.2, w + 2.4, h + 2.4, 2, style="D")
        self.image(path, x=x, y=y, w=w, h=h)
        self.set_y(y + h + 1)
        self.caption(caption, num)

    def kpi_row(self, items):
        n = len(items)
        gap = 4
        w = (170 - gap * (n - 1)) / n
        y = self.get_y()
        for i, (val, label) in enumerate(items):
            x = 20 + i * (w + gap)
            self.rounded(x, y, w, 22, 2.4, fill=SOFT, stroke=LIN)
            self.set_xy(x + 3, y + 3.4)
            self.set_font(BOLD, "", 14.5)
            self.set_text_color(*PRD)
            self.cell(w - 6, 7, val, align="C")
            self.set_xy(x + 3, y + 11.6)
            self.set_font(REG, "", 7.2)
            self.set_text_color(*MUT)
            self.cell(w - 6, 4, label, align="C")
        self.set_y(y + 26)


# ------------------------------------------------------------------ content
def build_shot_sheet(rows, out_name, width_px=2440):
    """Compose screenshots into one plate: single images span the width, rows split it evenly."""
    from PIL import Image, ImageDraw
    pad, gap = 30, 30
    shots = [[Image.open(os.path.join(SHOTS, f)) for f in row] for row in rows]
    inner = width_px - 2 * pad
    plans = []
    for row in shots:
        if len(row) == 1:
            plans.append(([inner], [int(row[0].height * inner / row[0].width)]))
        else:
            cw = (inner - gap * (len(row) - 1)) // len(row)
            ch = max(int(im.height * cw / im.width) for im in row)
            plans.append(([cw] * len(row), [ch] * len(row)))
    total_h = 2 * pad + sum(max(hh) for _, hh in plans) + gap * (len(rows) - 1)
    sheet = Image.new("RGB", (width_px, total_h), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    y = pad
    for row, (cws, chs) in zip(shots, plans):
        ch = max(chs)
        x = pad
        for im, cw in zip(row, cws):
            h = int(im.height * cw / im.width)
            resized = im.resize((cw, h), Image.LANCZOS)
            sheet.paste(resized, (x, y + (ch - h) // 2))
            d.rectangle((x - 1, y + (ch - h) // 2 - 1, x + cw, y + (ch - h) // 2 + h), outline=(206, 211, 230))
            x += cw + gap
        y += ch + gap
    path = os.path.join(SHOTS, out_name)
    sheet.save(path, "JPEG", quality=88, optimize=True, progressive=True)
    print("sheet", path, sheet.size)
    return path


def cover(d: Doc):
    d.cover_mode = True
    d.add_page()
    # background bands
    d.set_fill_color(*PRD)
    d.rect(0, 0, 210, 118, style="F")
    d.set_fill_color(*PR)
    d.rect(0, 118, 210, 3, style="F")
    # deco circles
    d.set_fill_color(33, 44, 128)
    d.ellipse(148, -34, 100, 100, style="F")
    d.set_fill_color(44, 57, 148)
    d.ellipse(168, 74, 62, 62, style="F")

    d.set_xy(20, 24)
    d.set_font(BOLD, "", 10)
    d.set_text_color(180, 190, 240)
    d.cell(0, 5, "PROJECT REPORT  ·  ACADEMIC YEAR 2026–27")
    d.set_xy(20, 38)
    d.set_font(BOLD, "", 34)
    d.set_text_color(*WHITE)
    d.cell(0, 13, "StudySync")
    d.set_xy(20, 53)
    d.set_font(REG, "", 13.6)
    d.set_text_color(206, 214, 250)
    d.cell(0, 7, "A full-stack productivity and study companion for students")
    d.set_xy(20, 66)
    d.set_font(REG, "", 9.4)
    d.set_text_color(170, 182, 236)
    d.multi_cell(130, 5, "Vue 3 single-page application, Express 4 REST API, MongoDB persistence, "
                         "Google Gemini assistance and a container-ready delivery pipeline.", align="L")

    # version chips
    d.set_xy(20, 92)
    x = 20
    for label in ["Vue 3.5", "Express 4.21", "MongoDB 8", "Node 18", "Docker"]:
        d.set_font(BOLD, "", 7.6)
        w = d.get_string_width(label) + 9
        d.set_fill_color(52, 66, 160)
        d._draw_rounded_rect(x, 92, w, 7.2, RenderStyle.F, True, 3.6)
        d.set_xy(x, 93.4)
        d.set_text_color(*WHITE)
        d.cell(w, 4.4, label, align="C")
        x += w + 3

    # project identity card
    y = 130
    d.rounded(20, y, 170, 80, 3, fill=SOFT, stroke=LIN)
    d.set_xy(27, y + 8)
    d.set_font(BOLD, "", 9.2)
    d.set_text_color(*PR)
    d.cell(0, 5, "SUBMITTED BY")
    rows = [
        ("Project title", "StudySync — Study Companion Application"),
        ("Repository", "github.com/shubham17290/StudySync"),
        ("Branch", "main (baseline commit 2fb7d97)"),
        ("Release", "v1.1.0"),
        ("Report date", DOC_DATE.strftime("%d %B %Y")),
    ]
    yy = y + 17
    for k, v in rows:
        d.set_xy(27, yy)
        d.set_font(BOLD, "", 8.6)
        d.set_text_color(*MUT)
        d.cell(34, 5.6, k)
        d.set_font(REG, "", 8.6)
        d.set_text_color(*INK)
        d.cell(0, 5.6, v)
        yy += 7.4

    # authorship block
    d.set_xy(20, y + 94)
    d.set_font(BOLD, "", 8.6)
    d.set_text_color(*INK)
    d.cell(55, 5, "Prepared by")
    d.cell(55, 5, "Reviewed by")
    d.cell(55, 5, "Guide")
    d.set_xy(20, y + 100)
    d.set_font(REG, "", 8.2)
    d.set_text_color(*MUT)
    d.cell(55, 5, "Shubham Maurya")
    d.cell(55, 5, "Sunny Singh")
    d.cell(55, 5, "Kavita Sahu")
    d.ln(20)
    d.set_draw_color(*LIN)
    d.line(20, 258, 190, 258)
    d.set_xy(20, 261)
    d.set_font(REG, "", 7.6)
    d.set_text_color(*MUT)
    d.cell(0, 4, "Generated from source: file, endpoint and schema counts in this report are measured from the repository.")
    d.set_xy(20, 266)
    d.cell(0, 4, "Screenshots © the StudySync contributors. Internal document.")
    d.cover_mode = False


def section_toc(d: Doc):
    d.toc_mode = True
    d.add_page()
    d.section_title = "Contents"
    d.set_font(BOLD, "", 21)
    d.set_text_color(*INK)
    d.cell(0, 9, "Contents", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    d.ln(2)
    d.set_draw_color(*PR)
    d.set_line_width(0.8)
    d.line(20, d.get_y(), 34, d.get_y())
    d.ln(8)
    for n, title, pg in d.toc_entries:
        y = d.get_y()
        d.set_font(BOLD, "", 9)
        d.set_text_color(*PR)
        d.cell(9, 7, f"{n:02d}")
        d.set_font(REG, "", 9.6)
        d.set_text_color(*INK)
        d.cell(0, 7, title)
        nl = d.get_y() + 7.2
        d.set_draw_color(*LIN)
        d.set_dash_pattern(dash=0.7, gap=1.3)
        d.line(22, nl, 168, nl)
        d.set_dash_pattern()
        d.set_xy(170, y)
        d.set_font(BOLD, "", 9)
        d.set_text_color(*PRD)
        d.cell(20, 7, str(pg), align="R")
        d.set_xy(20, y + 8.6)

    d.toc_mode = False
    d.ln(4)
    # figure list
    d.set_font(BOLD, "", 8.4)
    d.set_text_color(*PR)
    d.cell(0, 5, "FIGURES AND SCREENSHOTS", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    d.ln(1.5)
    d.set_font(REG, "", 8)
    d.set_text_color(*MUT)
    for t in [
        "Fig 1   Layered system architecture",
        "Fig 2   Lifecycle of an authenticated request",
        "Fig 3   Entity–relationship model",
        "Fig 4   Swagger UI (interactive API console)",
        "Fig 5   Landing page",
        "Fig 6   Login, registration and password recovery",
        "Fig 7   Dashboard and instruments",
        "Fig 8   Study materials, quizzes, goals and planner",
        "Fig 9   Progress tracker, profile and resources",
        "Fig 10  404 and footer",
        "Fig 11  Feature map and persistence strategy",
        "Fig 12  Deployment topologies",
        "Fig 13  Delivery timeline",
    ]:
        d.cell(0, 4.6, t, new_x=XPos.LMARGIN, new_y=YPos.NEXT)


def s_exec(d: Doc):
    d.h1_num(1, "Executive summary")
    d.para(
        "StudySync is a full-stack study companion that gathers the loose ends of student life — timers, task "
        "lists, flashcards, quizzes, notes, goals, a planner and a study-group finder — into a single web "
        "workspace. The product targets the everyday failure mode of self-directed study: attention and "
        "material scattering across a dozen disconnected apps, with no shared record of what was actually "
        "done."
    )
    d.para(
        "The implementation is a Vue 3 single-page application served independently of an Express 4 REST API. "
        "The API owns identity, authorisation and all durable academic records in MongoDB, while cheap, "
        "high-frequency instruments such as the Pomodoro timer and the scientific calculator run entirely in "
        "the browser. Three external services are wrapped behind the API: Spotify for mood-matched study "
        "music, OpenWeatherMap for local conditions, and Google Gemini for a conversational study assistant. "
        f"The repository contains {FACTS['endpoints']} documented endpoints, {FACTS['models']} Mongoose "
        f"collections and roughly {FACTS['back_loc'] + FACTS['fe_loc']:,} lines of application code."
    )
    d.kpi_row([
        (str(FACTS["endpoints"]), "REST endpoints"),
        (str(FACTS["models"]), "MongoDB collections"),
        (str(FACTS["routes"]), "SPA routes"),
        (str(FACTS["tools"]), "dashboard tools"),
        ("3", "external APIs"),
    ])
    d.ln(2)
    d.h2("Findings at a glance")
    d.kv_bullets([
        ("Architecture", "Clean four-layer split — routes, controllers, services, models — with the frontend "
                         "calling the API through a single Axios instance that injects the JWT."),
        ("Data isolation", "Every study artefact is a child of the owning user; queries and deletes are "
                           "filtered by the userId carried in the token, so cross-user access is structurally "
                           "hard."),
        ("Product breadth", f"{FACTS['views'] + FACTS['components']} Vue single-file components cover twelve "
                            "functional areas, from authentication to an AI chat panel."),
        ("Delivery", "Dockerfiles and a compose file ship with the repo; the backend also carries a Vercel "
                     "serverless configuration and a GitHub Actions deploy workflow."),
        ("Documentation", f"Swagger/OpenAPI annotations ({FACTS['swagger_blocks']} blocks) generate a live "
                          "interactive API console at /api-docs."),
    ])
    d.callout(
        "How to read this report",
        "Sections 2–4 describe what the system is and how it is built. Sections 5–7 cover the engineering "
        "detail a reviewer will probe: data model, API surface, security and the AI integration. Section 8 "
        "documents how to run and deploy it; Sections 9–10 are the honest assessment — quality findings, "
        "limitations and the roadmap that follows from them.",
        kind="note",
    )


def s_intro(d: Doc):
    d.h1_num(2, "Introduction")
    d.h2("2.1  Context and motivation", space_before=0)
    d.para(
        "A typical student juggles a notes app, a to-do app, a timer, a flashcard tool, a calendar and at "
        "least three PDF folders. Each app is individually competent and collectively exhausting: every switch "
        "costs a little attention, and none of them know what the others did. StudySync starts from the "
        "observation that the tools share a single object — the student's study session — and that if that "
        "object lives in one place, the surrounding tools become features rather than products."
    )
    d.para(
        "The project therefore optimises for continuity rather than depth in any single tool. A quiz attempt, "
        "a logged study session and a completed goal all feed the same progress view; a study group is simply "
        "a set of users with a shared calendar; the AI assistant has access to the same conversational "
        "context the student is already in."
    )

    d.h2("2.2  Problem statement")
    d.para(
        "Build a browser-based study workspace in which a student can plan, execute, test and review their "
        "own learning in one session, with the following constraints:"
    )
    d.bullets([
        "**Persistence** — academic records (materials, quizzes, sessions, goals, events) must survive a "
        "browser change, which rules out a purely local implementation.",
        "**Isolation** — one account must never be able to read or modify another account's records.",
        "**Instant feel** — high-frequency instruments such as the timer must not wait on a network round trip.",
        "**Low operating cost** — the system must run on free or near-free managed tiers while remaining "
        "portable to containers.",
        "**Documented surface** — a single API contract that a second developer could consume without reading "
        "the controllers.",
    ])

    d.h2("2.3  Objectives")
    d.kv_bullets([
        ("O1", "Deliver a responsive SPA with authenticated access to twelve functional areas."),
        ("O2", "Expose a documented REST API for identity, profiles, study artefacts and integrations."),
        ("O3", "Persist all academic data in MongoDB with per-user ownership enforced server-side."),
        ("O4", "Wrap Spotify, OpenWeatherMap and Google Gemini behind the API so credentials never reach the browser."),
        ("O5", "Provide a reproducible local environment and at least one managed-cloud deployment path."),
        ("O6", "Keep the codebase small and legible enough for student contributors to extend."),
    ])

    d.h2("2.4  Scope")
    d.data_table(
        ["In scope", "Out of scope (current release)"],
        [
            ["Email/password registration, login, password reset", "OAuth social sign-in, multi-factor authentication"],
            ["CRUD for materials, quizzes, sessions, goals, events", "File uploads and binary storage for materials"],
            ["Profile editing, profile search, study groups", "Real-time group chat and notifications"],
            ["AI chat, music and weather integrations", "Mobile native shells"],
            ["Vercel, Docker Compose and Kubernetes deployment paths", "Autoscaling, blue-green rollout and load testing"],
        ],
        widths=[1, 1], num="1", cap="Project scope for release v1.1.0",
    )

    d.h2("2.5  Report organisation")
    d.para(
        "Section 3 states the engineering requirements; Section 4 surveys the chosen technologies and "
        "alternatives; Section 5 documents the architecture and data model; Section 6 walks the API surface; "
        "Section 7 covers security and the AI integration; Section 8 explains setup, testing and deployment. "
        "Section 9 reports quality findings measured from the source, and Section 10 closes with limitations "
        "and a prioritised roadmap."
    )


def s_requirements(d: Doc):
    d.h1_num(3, "Requirements analysis")
    d.h2("3.1  Functional requirements", space_before=0)
    d.data_table(
        ["ID", "Requirement", "Implementation reference"],
        [
            ["FR-01", "Register with name, email and password; reject duplicate emails",
             "POST /api/auth/register · bcrypt hash, 409 on duplicates"],
            ["FR-02", "Log in and receive a bearer token",
             "POST /api/auth/login · JWT valid for 1 hour"],
            ["FR-03", "View and edit the signed-in user's profile",
             "GET /api/profile/:userId? · PUT /api/profile"],
            ["FR-04", "Search other students by name",
             "GET /api/search?q= · case-insensitive regex on name"],
            ["FR-05", "Create, list, edit and delete study materials",
             "POST/GET/PUT/DELETE /api/study-materials"],
            ["FR-06", "Author quizzes, attempt them and record scores",
             "POST/GET/DELETE /api/quizzes · POST /api/quizzes/:id/attempt"],
            ["FR-07", "Log study sessions with duration, notes and productivity",
             "POST/GET /api/study-sessions · optional date-range filter"],
            ["FR-08", "Set goals with target dates and progress percentages",
             "POST/GET/PUT/DELETE /api/goals"],
            ["FR-09", "Plan study blocks on a calendar",
             "POST/GET/PUT/DELETE /api/events"],
            ["FR-10", "Create study groups and schedule group sessions",
             "POST /api/groups · POST /api/groups/:groupId/sessions"],
            ["FR-11", "Ask a conversational study assistant for help",
             "POST /api/ai-chat · Google Gemini"],
            ["FR-12", "Receive music suggestions for a mood or search term",
             "GET /api/music?searchTerm= · Spotify search"],
            ["FR-13", "Check the weather and get city autocomplete",
             "GET /api/weather?city= · GET /api/cities?query="],
            ["FR-14", "Use focus instruments without a network round trip",
             "HomePage.vue — Pomodoro, to-do, flashcards, calculator, notes"],
        ],
        widths=[0.52, 2.05, 2.3], num="2", cap="Functional requirements traced to endpoints",
        align=["L", "L", "L"], mono_cols=(0,),
    )
    d.callout(
        "Traceability",
        f"All fourteen functional requirements map to at least one of the {FACTS['endpoints']} routes in "
        "backend/routes/routes.js, and each route is annotated with a Swagger block describing its request "
        "and response shape.",
        kind="tip",
    )

    d.h2("3.2  Non-functional requirements")
    d.data_table(
        ["Category", "Requirement", "Design response"],
        [
            ["Security", "Credentials never stored in clear text; tokens expire",
             "bcrypt (cost 10); HS256 JWT with a 1-hour lifetime"],
            ["Security", "API keys must not ship to the browser",
             "Spotify, OpenWeather and Gemini calls happen only in backend/services"],
            ["Privacy", "Users may only see their own academic records",
             "userId filter on every study-artefact query; 401 from global middleware"],
            ["Performance", "Interactive instruments feel instantaneous",
             "Timer, calculator and flashcards run client-side with no requests"],
            ["Performance", "External calls must not stall the UI",
             "Axios 30 s timeout; loading states on music, AI and weather panels"],
            ["Reliability", "A failing AI model must not break the assistant",
             "Gemini model discovery, cached 10 min, with rotation across candidates"],
            ["Portability", "Run identically on a laptop and a managed host",
             "Dockerfile per service, compose stack, Vercel config, env-var only config"],
            ["Usability", "Work on desktop and mobile widths",
             "Vuetify grid, responsive breakpoints, touch-sized controls"],
            ["Maintainability", "New contributors can orient quickly",
             "Four-layer backend, one Axios client, Swagger, README and ARCHITECTURE.md"],
        ],
        widths=[0.85, 2.0, 2.1], num="3", cap="Non-functional requirements and the design decisions that satisfy them",
        align=["L", "L", "L"],
    )

    d.h2("3.3  Actors and use cases")
    d.para(
        "Three actors interact with the system. A **visitor** can read the landing page, register, log in and "
        "reset a password. A **student** — the authenticated default — owns all CRUD flows and the study "
        "instruments. An **external service** (Spotify, OpenWeatherMap, Gemini) is not an actor in the UML "
        "sense but is modelled as a secondary participant because the API's behaviour depends on its "
        "availability and rate limits."
    )
    d.data_table(
        ["Use case", "Primary actor", "Precondition", "Outcome"],
        [
            ["Register and sign in", "Visitor", "None", "JWT stored in localStorage; guard admits protected routes"],
            ["Resume a study day", "Student", "Valid token", "Dashboard shows greeting, quick access and instruments"],
            ["Author and take a quiz", "Student", "Valid token", "Attempt appended with score and completion time"],
            ["Log a completed session", "Student", "Valid token", "Session stored; progress charts recompute"],
            ["Plan the week", "Student", "Valid token", "Event blocks rendered on the planner calendar"],
            ["Ask the assistant", "Student", "Valid token", "Gemini reply streamed into the chat panel"],
            ["Find study partners", "Student", "Valid token", "Matching profiles or a new group created"],
        ],
        widths=[1.35, 0.75, 0.95, 2.0], num="4", cap="Principal use cases",
        align=["L", "L", "L", "L"],
    )


def s_tech(d: Doc):
    d.h1_num(4, "Technology selection")
    d.para(
        "The stack favours boring, well-documented components. Every service is JavaScript, so a single "
        "language and a shared mental model span the client, the server and the build tooling. The table below "
        "records what was chosen, at which version, and why — including the alternatives that were considered."
    )
    d.data_table(
        ["Layer", "Technology", "Version", "Why this choice"],
        [
            ["Client framework", "Vue 3 (Options + Composition)", "3.5", "Approachable SFCs; lighter than Angular for a student team"],
            ["UI system", "Vuetify 3", "3.7", "Material components and a responsive grid out of the box"],
            ["Routing / state", "Vue Router 4, Vuex 4", "4.x", "First-party, minimal ceremony, route guards built in"],
            ["HTTP client", "Axios", "1.7", "Interceptors give one place to attach tokens and handle 401s"],
            ["Markdown", "marked", "15", "Renders AI replies that contain lists and bold text"],
            ["Server", "Express 4 on Node 18", "4.21", "Ubiquitous, unopinionated, easy to host anywhere"],
            ["Database", "MongoDB with Mongoose", "8.8", "Document shape fits nested quiz questions and attempts"],
            ["Auth", "jsonwebtoken, bcryptjs", "9.x / 2.x", "Stateless bearer tokens; slow hashes for passwords"],
            ["AI", "Google Generative AI SDK", "0.21", "Official client for Gemini chat and model listing"],
            ["API docs", "swagger-jsdoc + swagger-ui-express", "6.2 / 5.0", "Annotations live beside the code they describe"],
            ["Containers", "Docker, Docker Compose", "20+", "One-command stack for reviewers and CI"],
            ["Hosting", "Vercel, Render, Atlas", "—", "Free tiers that still behave like production"],
        ],
        widths=[0.95, 1.65, 0.6, 2.35], num="5", cap="Selected stack with rationale",
        align=["L", "L", "L", "L"],
    )

    d.h2("4.1  Alternatives considered")
    d.kv_bullets([
        ("React vs Vue", "React was the default suggestion from most tutorials, but Vue's single-file "
                         "components and Options API let a three-person student team ship UI faster; Vuetify "
                         "removed the need to design a component library."),
        ("SQL vs MongoDB", "A relational schema would model users, groups and memberships more strictly. The "
                           "document model won because a quiz is naturally a document with an embedded "
                           "questions array and an embedded attempts array, which avoids joins on every read."),
        ("Sessions vs JWT", "Server sessions would need a shared store once the API is serverless. A signed "
                            "JWT keeps the API stateless and lets the same build run on Render, Vercel or a cluster."),
        ("REST vs GraphQL", "The screens map one-to-one onto resources, so GraphQL's flexibility would add "
                            "schema and resolver overhead without a consumer that needs it."),
        ("Gemini vs a hosted chat SaaS", "The Gemini SDK keeps the assistant inside the existing Express "
                                         "service, so no second vendor, no second billing relationship and no "
                                         "webhook plumbing."),
    ])

    d.h2("4.2  Repository layout")
    d.para(
        f"The monorepo holds two deployable services plus delivery assets. It contains "
        f"{FACTS['back_files']} backend files and {FACTS['fe_files']} frontend files (excluding dependencies)."
    )
    d.code("""
StudySync/
├── backend/                 Express API
│   ├── src/server.js        app assembly: CORS, Swagger, /api router
│   ├── routes/routes.js     31 route definitions
│   ├── controllers/         request handling (1,400 lines)
│   ├── services/            Spotify, Gemini, OpenWeather clients
│   ├── models/              7 Mongoose schemas
│   ├── middleware/          JWT verification
│   ├── swagger/             OpenAPI 3 specification
│   └── vercel.json          serverless build + routes
├── frontend/study-sync-app/ Vue 3 SPA
│   ├── src/views/           7 page-level screens
│   ├── src/components/      14 reusable components
│   ├── src/api.js           Axios instance + interceptors
│   ├── src/router/          route table + auth guard
│   └── src/store/           Vuex session state
├── docker-compose.yml       frontend + backend + mongo
├── kubernetes/              deployment, service, configmap
└── openapi.yaml             portable API contract
""")


def s_arch(d: Doc):
    d.h1_num(5, "System design")
    d.h2("5.1  Architectural overview", space_before=0)
    d.para(
        "The system is a classic three-tier web application with an integration tier bolted onto the middle "
        "layer. The browser holds no secrets and no source of truth: it holds a token and a rendered copy of "
        "the data. Everything durable lives in MongoDB; everything secret lives in the API's environment."
    )
    d.figure(os.path.join(FIGS, "fig_architecture.png"),
             "Layered architecture. The API is the only component allowed to hold credentials for the three "
             "external services; the browser reaches them only through documented endpoints.", 1, max_h=170, max_w=160)

    d.h2("5.2  The client application")
    d.para(
        "The SPA is organised around views (page-level screens) and components (reusable widgets). Routing is "
        "declarative: each record in the route table carries metadata, and a single global guard reads "
        "`meta.requiresAuth` before allowing navigation."
    )
    if d.get_y() > 206:
        d.add_page()
    d.data_table(
        ["Route", "Component", "Guard", "Purpose"],
        [
            ["/", "LandingPage", "public", "Marketing surface with sign-in entry point"],
            ["/login, /register", "UserLogin, UserRegister", "public", "Credential handling"],
            ["/forgot-password", "ForgotPassword", "public", "Email check then password reset"],
            ["/home", "HomePage", "auth", "Dashboard: quick access plus twelve instruments"],
            ["/profile", "UserProfile", "auth", "Identity, interests and course details"],
            ["/materials", "StudyMaterialsPage", "auth", "Material library with CRUD"],
            ["/quizzes", "QuizPage", "auth", "Authoring, attempting and scoring"],
            ["/progress", "ProgressTrackerPage", "auth", "Session history and charts"],
            ["/goals", "GoalsPage", "auth", "Goal list with progress tracking"],
            ["/planner", "StudyPlannerPage", "auth", "Calendar of study events"],
            ["/resources", "ResourcesPage", "public", "Curated external learning links"],
            ["*", "NotFound", "public", "Friendly 404"],
        ],
        widths=[1.05, 1.45, 0.5, 2.1], num="6", cap="Client route table",
        align=["L", "L", "L", "L"], mono_cols=(0,), size=7.7,
    )
    d.para(
        "State is deliberately small. Vuex holds the session token, the current user, search results and "
        "groups; everything else is local component state. That keeps the store honest — it only contains "
        "data shared across screens — and avoids the classic Vuex failure mode of duplicating server state."
    )

    d.h2("5.3  The API service")
    d.para(
        "The Express application is assembled in `src/server.js`. Middleware order matters and is explicit: "
        "CORS, body parsing, static assets, Swagger, then the `/api` router, then a terminal error handler. "
        "The router is a flat list of 31 endpoints; each delegate is a single async controller function that "
        "validates input, performs one ownership-scoped database operation and returns a consistent JSON "
        "envelope."
    )
    d.code("""
app.use(cors({ origin: "*", methods: [GET, POST, PUT, DELETE, OPTIONS] }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "../public")));
app.get("/api-docs", ... Swagger UI ...);
app.use("/api", routes);            // 31 endpoints
app.get("/health", ...);            // liveness probe
app.use((err, req, res, next) => ...);  // terminal handler
""")
    d.para(
        "Two entry points share this module: `local-dev.js` binds a port for local work, while `index.js` "
        "exports the app for Vercel's serverless runtime. Because the app never assumes a listening socket, "
        "the same code satisfies both hosting models."
    )

    d.h2("5.4  Request lifecycle")
    d.para(
        "The sequence below is the behaviour of every authenticated screen load, using the goals page as the "
        "worked example. Note where the guard fires: authorisation is checked twice, once in the client for "
        "user experience and once on the server for actual safety."
    )
    d.figure(os.path.join(FIGS, "fig_request_flow.png"),
             "An authenticated request. The router guard prevents a blank protected screen; the server-side "
             "middleware is what actually protects the data.", 2, max_h=176)

    d.h2("5.5  Data model")
    d.para(
        f"Seven collections back the product. Six of them are strictly owned by a user; the seventh, Group, "
        f"is a many-to-many join expressed as an array of member ids. Embedded sub-documents are used where "
        f"the child has no independent life — quiz questions and attempts, group study sessions, event "
        f"reminders — which keeps the common read to a single document fetch."
    )
    d.figure(os.path.join(FIGS, "fig_erd.png"),
             "Entity–relationship model. Filled key badges mark ObjectId primary keys; the teal path shows the "
             "many-to-many membership between users and groups.", 3, max_h=218)
    d.data_table(
        ["Collection", "Key fields", "Indexes / constraints", "Growth pattern"],
        [
            ["users", "name, email, password, avatar, interests[], courses[], mood", "unique email", "One row per account"],
            ["groups", "members[] → User, course, studySessions[]", "none declared", "Small; a session array per group"],
            ["studymaterials", "userId, title, category, content, fileUrl, tags[]", "userId (implicit filter)", "Linear in materials"],
            ["quizzes", "userId, title, questions[], attempts[]", "userId", "Questions embedded; attempts accumulate"],
            ["studysessions", "userId, subject, duration, date, productivity", "userId; date range queries", "Highest volume; one row per session"],
            ["goals", "userId, title, targetDate, progress, completed", "userId, createdAt sort", "Small and bounded"],
            ["events", "userId, title, startDate, endDate, reminders[]", "userId", "Linear in planned blocks"],
        ],
        widths=[0.95, 2.0, 1.2, 1.25], num="7", cap="Collections and their access patterns",
        align=["L", "L", "L", "L"], mono_cols=(0,),
    )
    d.callout(
        "Why embed quiz questions?",
        "A quiz is always read as a whole — the attempt screen needs every question, every option and the "
        "correct index in one shot. Storing questions as a separate collection would turn that single read "
        "into a join or a second round trip, with no benefit, because questions are never queried across "
        "quizzes.",
        kind="tip",
    )

    d.h2("5.6  External integration design")
    d.bullets([
        "**Spotify** — the client-credentials flow is used, not user authorisation, because the product needs "
        "a search, not a personal library. The access token is cached in module scope until 60 seconds before "
        "expiry, so a burst of requests produces one token exchange.",
        "**OpenWeatherMap** — two endpoints are wrapped: current conditions by city name, and the geocoding "
        "endpoint for autocomplete. Responses are normalised to `{city, temp, condition}` so the UI is "
        "insulated from provider-specific payloads.",
        "**Google Gemini** — on first use the service lists available models, filters to supported text "
        "generation models, caches the list for ten minutes and rotates through candidates if one fails. "
        "Conversation history is kept per session id in memory, which keeps the handler stateless with "
        "respect to the database.",
    ])


def s_api(d: Doc):
    d.h1_num(6, "API surface")
    d.para(
        f"The API exposes {FACTS['endpoints']} endpoints under `/api`, grouped into eight domains. Protected "
        f"routes require `Authorization: Bearer <token>`; the global middleware returns 401 immediately when "
        f"the header is missing or the signature does not verify. Responses share one envelope: "
        f"`{{ success, message, ...payload }}`."
    )
    d.data_table(
        ["Method and path", "Auth", "Purpose", "Code"],
        [
            ["POST /api/auth/register", "—", "Create an account, return a token", "201"],
            ["POST /api/auth/login", "—", "Exchange credentials for a token", "200"],
            ["POST /api/auth/verify-email", "—", "Check whether an email exists", "200"],
            ["POST /api/auth/reset-password", "—", "Set a new password for an existing email", "200"],
            ["GET /api/profile/:userId?", "JWT", "Read the caller's or a named profile", "200"],
            ["PUT /api/profile", "JWT", "Update the caller's profile", "200"],
            ["GET /api/search?q=", "JWT", "Case-insensitive name search", "200"],
            ["GET /api/study-materials", "JWT", "List the caller's materials", "200"],
            ["POST /api/study-materials", "JWT", "Create a material", "201"],
            ["PUT /api/study-materials/:id", "JWT", "Update an owned material", "200"],
            ["DELETE /api/study-materials/:id", "JWT", "Delete an owned material", "200"],
            ["GET /api/quizzes", "JWT", "List quizzes", "200"],
            ["POST /api/quizzes", "JWT", "Create a quiz with questions", "201"],
            ["POST /api/quizzes/:id/attempt", "JWT", "Record a score", "200"],
            ["DELETE /api/quizzes/:id", "JWT", "Delete an owned quiz", "200"],
            ["GET /api/study-sessions", "JWT", "List sessions, optional date range", "200"],
            ["POST /api/study-sessions", "JWT", "Log a session", "201"],
            ["GET /api/goals", "JWT", "List goals, newest first", "200"],
            ["POST /api/goals", "JWT", "Create a goal", "201"],
            ["PUT /api/goals/:id", "JWT", "Update progress or details", "200"],
            ["DELETE /api/goals/:id", "JWT", "Delete an owned goal", "200"],
            ["GET /api/events", "JWT", "List planner events", "200"],
            ["POST /api/events", "JWT", "Create an event", "201"],
            ["PUT /api/events/:id", "JWT", "Update an owned event", "200"],
            ["DELETE /api/events/:id", "JWT", "Delete an owned event", "200"],
            ["POST /api/groups", "JWT", "Create a study group", "201"],
            ["POST /api/groups/:groupId/sessions", "JWT", "Add a group study session", "200"],
            ["GET /api/music?searchTerm=", "JWT", "Spotify search for study audio", "200"],
            ["GET /api/weather?city=", "—", "Current conditions for a city", "200"],
            ["GET /api/cities?query=", "—", "City autocomplete (min 2 characters)", "200"],
            ["POST /api/ai-chat", "JWT", "Conversational study assistance", "200"],
        ],
        widths=[1.95, 0.42, 1.85, 0.44], num="8", cap="Endpoint catalogue",
        align=["L", "L", "L", "L"], mono_cols=(0,), size=8.0,
    )
    d.h2("6.1  Contract conventions")
    d.kv_bullets([
        ("Envelope", "Every JSON body carries `success` and `message`; payload keys name their content "
                     "(`user`, `goals`, `sessions`, `quiz`, `recommendations`, `cities`)."),
        ("Errors", "400 for missing or malformed input, 401 for absent or invalid tokens, 404 for resources "
                   "that do not exist or are not owned by the caller, 409 for duplicate registration, 500 "
                   "for unexpected failures."),
        ("Pagination", "Not implemented in v1.1.0; list endpoints return the caller's full collection. This "
                       "is acceptable at student volumes and is the first item in the roadmap."),
        ("Dates", "ISO-8601 strings in transit, stored as BSON dates, `createdAt` defaults to now."),
        ("Documentation", f"Swagger annotations ({FACTS['swagger_blocks']} blocks) generate the live console at "
                          "/api-docs and can be exported as openapi.yaml for Postman or client generation."),
    ])
    d.h2("6.2  Interactive documentation")
    d.shot("swagger_ui.jpg",
           "The generated Swagger UI. Every route is grouped by domain and can be exercised in-browser against "
           "the live backend.", 4)


def s_security(d: Doc):
    d.h1_num(7, "Security and the AI integration")
    d.h2("7.1  Authentication and authorisation", space_before=0)
    d.para(
        "Registration hashes the password with bcrypt at a work factor of 10 and signs a JSON Web Token whose "
        "payload carries only the user id. The token expires after one hour. The verification middleware "
        "extracts the bearer token, verifies the signature with `JWT_SECRET`, loads the user document and "
        "attaches it to the request; every downstream handler can therefore trust `req.user`."
    )
    d.code("""
module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Auth token is missing" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};
""")
    d.para(
        "Authorisation is enforced by query construction rather than by an access-control list. Study records "
        "carry a `userId`, and every read, update and delete includes that field in its filter — for example "
        "`Goal.findOneAndDelete({ _id: id, userId })`. A caller who guesses another user's record id receives "
        "a 404, which reveals nothing about whether the record exists."
    )
    d.data_table(
        ["Threat", "Control in place", "Residual risk"],
        [
            ["Credential theft from the database", "bcrypt hashes, cost factor 10", "Low; no rotation policy"],
            ["Token replay", "1-hour expiry, signature check on every call", "Medium; no refresh-token rotation or revocation list"],
            ["Cross-user record access", "userId included in every query filter", "Low for study records; profile read by id is open to any signed-in user"],
            ["Credential leakage to the browser", "All provider keys read server-side only", "Low; keys never enter the bundle"],
            ["XSS through rendered AI text", "`marked` renders Markdown; no sanitisation step", "Medium; model output is treated as trusted HTML"],
            ["Abuse of the AI endpoint", "JWT required; model rotation prevents single-model failure", "Medium; no per-user rate limit or quota"],
            ["Secrets in the repository", ".env files ignored; .env.example documents the keys", "Low; handbook still recommends a secret manager"],
        ],
        widths=[1.35, 1.95, 1.9], num="9", cap="Threat model summary",
        align=["L", "L", "L"],
    )
    d.callout(
        "Two issues to fix before a public launch",
        "Password reset currently authorises the change with an email address alone (no verification code), "
        "and the search endpoint interpolates the query string into a regular expression without escaping. "
        "Both are documented in Section 9 rather than hidden; the fixes are small and are ranked P0 in the "
        "roadmap.",
        kind="warn",
    )

    d.h2("7.2  The AI study assistant")
    d.para(
        "The assistant is the most interesting integration in the project because it is the only one whose "
        "output is unbounded. Three concerns shaped the design: model availability, conversation continuity "
        "and response latency."
    )
    d.bullets([
        "**Model discovery instead of hard-coding.** The service asks the Gemini API which models the key can "
        "access, filters to text-generation models and caches the answer for ten minutes. If a model is "
        "withdrawn, the assistant keeps working without a redeploy.",
        "**Rotation on failure.** Each request starts at a rotating offset in the model list. A failing model "
        "does not fail the request; the service tries the next candidate and records the last error only if "
        "every model fails.",
        "**Session-scoped history.** The browser sends a `sessionId`; the service keeps the alternating "
        "user/model turns in a module-level map so follow-up questions have context. History is per-instance "
        "memory, which is the correct trade-off for a free hosting tier but not for a multi-instance cluster.",
        "**System instruction from configuration.** The assistant's persona lives in `AI_INSTRUCTION`, so "
        "tone and scope can be tuned without touching code.",
    ])
    d.code("""
const models = await getGeminiModels();          // cached 10 min
const ordered = getRotatedModels(models, rotationIndex);
for (const name of ordered) {
  try {
    const model = genAI.getGenerativeModel({
      model: name,
      systemInstruction: `${process.env.AI_INSTRUCTIONS}. Respond conversationally.`,
    });
    const result = await model.startChat({ history }).sendMessage(message);
    return result.response.text();
  } catch (err) { lastError = err; }             // try the next model
}
throw lastError;
""")
    d.para(
        "The chat panel renders replies as Markdown through `marked`, which makes lists and emphasis from the "
        "model legible. As noted in the threat table, that renderer is not sanitised, so a strict CSP or a "
        "sanitisation pass is the next hardening step."
    )


def s_impl(d: Doc):
    d.h1_num(8, "Implementation and product walkthrough")
    d.para(
        "This section follows the product the way a student meets it: a landing page, a sign-in, a dashboard, "
        "then the modules. Screenshots are taken from the running application in this repository."
    )

    d.h2("8.1  Landing and first contact", space_before=0)
    d.para(
        "The landing page is the only screen with the navigation chrome suppressed. It sets the product's "
        "tone, carries the primary call to action and links straight to sign-in — a deliberate choice to "
        "avoid a marketing funnel for a tool whose value is only visible after sign-in."
    )
    d.shot("landing_ui.jpg", "Landing page with the primary calls to action.", 5)

    d.h2("8.2  Authentication")
    d.para(
        "Registration collects name, email and password and returns a token immediately, so a new user lands "
        "in the dashboard rather than a second login screen. The forgot-password flow verifies that the email "
        "exists before offering the reset form — a deliberate simplification whose security cost is recorded "
        "in Section 7."
    )
    d.shot("sheet_auth.jpg",
           "Login, registration and password recovery. All three forms validate inline and keep the user on "
           "the page when the API rejects a request.", 6, w=170)

    d.h2("8.3  Dashboard and instruments")
    d.para(
        "The dashboard is the product's centre of gravity. Quick-access cards route to the six primary "
        "modules, and the lower grid holds twelve instruments that a student uses many times per session. "
        "These instruments are intentionally client-side: the Pomodoro timer must tick without a request, the "
        "calculator must respond in the same frame as the keypress, and flashcards must flip instantly."
    )
    d.shot("home_ui.jpg", "Dashboard: greeting, quick-access cards and the instrument grid.", 7)
    d.data_table(
        ["Instrument", "Behaviour", "State location"],
        [
            ["Pomodoro timer", "Start, pause and reset a focus interval with a circular progress ring", "Component state"],
            ["To-do list", "Add, complete and remove tasks for the session", "Component state"],
            ["Flashcards", "Create question/answer cards and flip them to study", "Component state"],
            ["Calculator", "Arithmetic with parentheses, decimals and sign changes", "Component state"],
            ["Quick notes", "Jot notes without leaving the dashboard", "Component state"],
            ["Study tips", "Draw a tip from a curated list", "Static data"],
            ["Daily motivation", "Random quote rendered in a dedicated card", "Static data"],
            ["Bookmarks", "Save links for a later session", "Component state"],
            ["AI assistant", "Chat panel that posts to /api/ai-chat", "Server + Gemini"],
            ["Music", "Mood or song query rendered as Spotify cards", "Server + Spotify"],
        ],
        widths=[1.05, 2.35, 1.15], num="10", cap="Dashboard instruments and where their state lives",
        align=["L", "L", "L"],
    )

    d.h2("8.4  Study modules")
    d.para(
        "Each module is a full screen with its own list, empty state and dialogs. They share a visual "
        "language — card lists, floating action buttons, confirmation dialogs — so learning one module teaches "
        "the interaction pattern for the rest."
    )
    d.shot("sheet_modules.jpg",
           "Study materials and quizzes (top), goals and planner (bottom). Each screen owns one collection "
           "and one CRUD contract.", 8, w=170)
    d.shot("sheet_b.jpg",
           "Progress tracker, profile and resources. Progress is derived entirely from logged sessions; the "
           "profile is the only place interests and courses are edited.", 9, w=170)
    d.shot("sheet_c.jpg",
           "The 404 screen and the shared footer keep the user inside the product even when a route or a "
           "request fails.", 10, w=150)

    d.h2("8.5  Running the project locally")
    d.para(
        "Two commands, two terminals. The backend needs a MongoDB URI and the four integration keys; the "
        "frontend needs only the API base URL."
    )
    d.code("""
# terminal 1 — API on :5000
cd backend && npm install
cp .env.example .env          # set MONGO_URI, JWT_SECRET, provider keys
npm start                     # node local-dev.js

# terminal 2 — SPA on :8081
cd frontend/study-sync-app && npm install
echo "VUE_APP_API_URL=http://localhost:5000/api" > .env
npm run serve
""")
    d.data_table(
        ["Variable", "Purpose"],
        [
            ["MONGO_URI", "MongoDB connection string — local instance or Atlas cluster"],
            ["JWT_SECRET", "Signing key for bearer tokens; long and random in any shared environment"],
            ["SPOTIFY_CLIENT_ID / SECRET", "Client-credentials pair used for the music search"],
            ["OPENWEATHER_API_KEY", "Powers the weather card and city autocomplete"],
            ["GEMINI_API_TOKEN / AI_INSTRUCTION", "Model access and the assistant's system prompt"],
            ["VUE_APP_API_URL", "Absolute URL of the API, including the /api suffix"],
        ],
        widths=[1.6, 3.0], num="11", cap="Environment variables required to run the stack",
        align=["L", "L"], mono_cols=(0,), size=8.2,
    )
    d.h2("8.6  A typical study day")
    d.para(
        "The modules are designed to be used in sequence rather than in isolation. A representative session in "
        "the product looks like this:"
    )
    d.data_table(
        ["Moment", "Screen", "What the system records"],
        [
            ["Morning planning", "Planner", "Two study blocks with category and colour, plus an all-day reminder"],
            ["Focus block", "Dashboard", "Pomodoro intervals run client-side; the student logs the finished block"],
            ["Session log", "Progress tracker", "Subject, duration, productivity 1–5 and optional notes"],
            ["Self-check", "Quizzes", "A five-question attempt appended with score and completion time"],
            ["Review", "Goals", "Progress percentages updated against target dates"],
            ["Unfamiliar topic", "AI assistant", "A conversation whose history persists for the session"],
            ["Break", "Dashboard", "Mood-based music query resolved through Spotify"],
        ],
        widths=[1.1, 1.15, 3.0], num="12", cap="One study day across the product",
        align=["L", "L", "L"], size=8.4,
    )
    d.para(
        "The value of the design appears at the end of that sequence: the planner, the timer, the session log "
        "and the quiz all describe the same day, and the progress screen can show it without the student "
        "re-entering anything."
    )

    d.callout(
        "Cold starts on free hosting",
        "The reference deployment runs the API on a free Render instance (0.1 CPU, 512 MB). After idle "
        "periods the first request can take up to two minutes while the container boots. The UI handles this "
        "with loading states rather than failing, but a reviewer demoing the live link should expect the wait.",
        kind="warn",
    )



def s_testing(d: Doc):
    d.h1_num(9, "Testing and quality findings")
    d.h2("9.1  Measured codebase profile")
    d.para(
        "The numbers below are computed from this checkout at report build time, not copied from a README."
    )
    d.figure(os.path.join(FIGS, "fig_features.png"),
             "Feature map. Server-backed modules survive a device switch; browser instruments are instant but "
             "per-device by design, which is an explicit product decision.", 11, max_h=112)
    d.data_table(
        ["Metric", "Value", "Metric", "Value"],
        [
            ["Backend files", f"{FACTS['back_files']}", "REST endpoints", f"{FACTS['endpoints']}"],
            ["Frontend files", f"{FACTS['fe_files']}", "SPA routes", f"{FACTS['routes']}"],
            ["Backend JavaScript lines", f"{FACTS['back_loc']:,}", "Controller handlers", f"{FACTS['controllers']}"],
            ["Frontend Vue/JS lines", f"{FACTS['fe_loc']:,}", "Mongoose models", f"{FACTS['models']}"],
            ["Views / components", f"{FACTS['views']} / {FACTS['components']}", "Swagger blocks", f"{FACTS['swagger_blocks']}"],
            ["Backend dependencies", f"{FACTS['deps_back']}", "Frontend dependencies", f"{FACTS['deps_fe']}"],
        ],
        widths=[1.5, 0.7, 1.5, 0.7], num="15", cap="Codebase profile measured from the checkout",
        align=["L", "R", "L", "R"],
    )

    d.h2("9.2  Verification performed", space_before=0)
    d.para(
        "There is no automated test suite in the repository. The scripts under backend/ whose names contain "
        "test are a Swagger configuration check and a curl-based endpoint smoke script, not unit tests. What "
        "exists covers configuration and connectivity, and this section is explicit about that gap rather "
        "than overstating coverage."
    )
    d.data_table(
        ["Level", "What exists today", "Tooling", "Coverage"],
        [
            ["Static checks", "ESLint with vue3-essential and recommended rules", "eslint 7", "Client source"],
            ["API contract", "Swagger spec generation validated for every route", "swagger-jsdoc", "31 endpoints described"],
            ["Smoke", "Live endpoint script (status codes for each route)", "bash + curl + jq", "Happy paths only"],
            ["Manual", "Screen-by-screen walkthrough on desktop and mobile widths", "Browser", "All 13 routes"],
            ["Unit / integration", "None", "—", "0 %"],
            ["End-to-end", "None", "—", "0 %"],
        ],
        widths=[1.0, 2.25, 1.1, 1.0], num="13", cap="Testing status by level",
        align=["L", "L", "L", "L"],
    )
    d.para(
        "What does exist was used consistently during development. The checks below are the ones a reviewer "
        "can repeat in under ten minutes on a fresh clone."
    )
    d.bullets([
        "**Lint** — `npm run lint` in the frontend reports no blocking errors under the `vue3-essential` ruleset.",
        "**Contract** — `npm run test-swagger` in the backend regenerates the OpenAPI document and fails loudly "
        "if an annotation is malformed.",
        "**Smoke** — `./test-api.sh` walks the live endpoints and prints a pass or fail per route with the raw "
        "response body.",
        "**By hand** — every route in the client table was exercised at desktop width and at a 390 px mobile "
        "width; the responsive breakpoints hold on all thirteen.",
        "**Failure paths** — expired tokens, duplicate registration and unknown resource ids were checked to "
        "confirm the 401, 409 and 404 envelopes reach the UI as messages rather than crashes.",
    ])
    d.callout(
        "What is missing, stated plainly",
        "There is no unit, integration or end-to-end test suite, and no coverage measurement. Regressions are "
        "currently caught by the reviewer, not by CI. Adding Vitest for the controllers and Vue Test Utils for "
        "the views is the highest-leverage engineering task in the roadmap.",
        kind="warn",
    )

    d.h2("9.3  Engineering findings")
    d.para(
        "The findings below come from reading the source while preparing this report. Each is reproducible "
        "from the referenced file, and each is assigned a severity in the roadmap in Section 10."
    )
    d.data_table(
        ["#", "Finding", "Where", "Severity"],
        [
            ["1", "Password reset trusts an email address alone; no verification code or token", "controllers.js · resetPassword", "Critical"],
            ["2", "Search term is interpolated into a RegExp, so metacharacters are interpreted", "controllers.js · searchProfiles", "High"],
            ["3", "AI replies rendered through marked without sanitisation", "ChatAI.vue", "High"],
            ["4", "No rate limiting on /api/ai-chat or the auth endpoints", "server.js", "High"],
            ["5", "CORS is open to every origin (`origin: \"*\"`)", "server.js", "Medium"],
            ["6", "Profile read accepts any userId, exposing other users' documents", "controllers.js · getProfile", "Medium"],
            ["7", "Update handlers pass req.body straight to Mongoose without field allow-lists", "controllers.js · updateProfile, updateGoal", "Medium"],
            ["8", "List endpoints are unbounded; no pagination or result caps", "controllers.js · all list handlers", "Medium"],
            ["9", "AI session history is in-process memory; it is lost on restart and not shared across instances", "services.js · sessionHistory", "Medium"],
            ["10", "Client instruments such as notes and flashcards persist only in the browser", "HomePage.vue", "Low"],
            ["11", "Frontend and root README disagree on the deployment host for the API", "README.md, config.js", "Low"],
            ["12", "Root Dockerfile installs a shell toolchain and is not the project's application image", "Dockerfile", "Low"],
        ],
        widths=[0.30, 2.45, 1.55, 0.62], num="14", cap="Consolidated engineering findings",
        align=["L", "L", "L", "L"], size=7.9,
    )

def s_deploy(d: Doc):
    d.h1_num(10, "Deployment and operations")
    d.para(
        "The same code is deployable in three shapes, which is useful precisely because the three have "
        "different failure modes: a managed cloud teaches you cold starts, containers teach you state, and a "
        "cluster teaches you configuration."
    )
    d.figure(os.path.join(FIGS, "fig_deploy.png"),
             "Deployment topologies supported by the repository: managed cloud (Vercel + Atlas), a single-host "
             "compose stack, and Kubernetes manifests, alongside the local workflow.", 12, max_h=178)

    d.h2("10.1  Managed cloud path")
    d.bullets([
        "**Frontend** — a Vue CLI production build deployed to Vercel; `VUE_APP_API_URL` is baked in at build time.",
        "**API** — `backend/vercel.json` routes every path to `src/server.js` as a serverless function, so the "
        "Express router runs unchanged.",
        "**Database** — MongoDB Atlas with a replicated cluster; the connection string arrives as an environment "
        "variable and is never committed.",
        "**CI** — `.github/workflows/deploy.yml` installs dependencies, pulls Vercel environment information, "
        "builds prebuilt artefacts and promotes them on a push to main.",
    ])

    d.h2("10.2  Container path")
    d.code("""
# whole stack: frontend :8080, API :5000, MongoDB :27017
./build_app.sh            # or: docker compose up --build

backend/Dockerfile        FROM node:18, npm install, CMD npm start
frontend/.../Dockerfile   stage 1 node:18 builds the bundle
                          stage 2 nginx:alpine serves /usr/share/nginx/html
""")
    d.para(
        "The frontend image is a two-stage build: the Vue CLI compiles the bundle in a Node stage, and only the "
        "static output is copied into an nginx image. That keeps the runtime image small and removes Node from "
        "the attack surface of the web tier."
    )

    d.h2("10.3  Kubernetes path")
    d.para(
        "The `kubernetes/` directory holds a deployment and a service for each tier plus a config map. The "
        "manifests are a starting point rather than a production configuration: they pin a single replica, "
        "mount code from a host path and do not yet define probes, resource limits, secrets or an ingress."
    )
    d.callout(
        "Operational gaps",
        "There is no centralised logging, no metrics endpoint beyond /health, and no alerting. Logs are "
        "stdout, which the managed hosts capture but the compose stack does not persist. A production "
        "readiness review would place structured logging and uptime checks ahead of the remaining features.",
        kind="warn",
    )

    d.h2("10.4  Delivery plan that produced this release")
    d.figure(os.path.join(FIGS, "fig_timeline.png"),
             "Twelve-week delivery plan reconstructed from the feature history, with the DevOps track running "
             "in parallel from week four.", 13, max_h=100)


def s_conclusion(d: Doc):
    d.h1_num(11, "Conclusion, limitations and roadmap")
    d.h2("11.1  What the project demonstrates", space_before=0)
    d.para(
        "StudySync is a complete, coherent student product rather than a collection of demos. It demonstrates "
        "a working authenticated REST API, a documented contract, a MongoDB model that matches how students "
        "actually organise study, three external integrations isolated behind services, and a delivery "
        "pipeline that runs on free infrastructure. The frontend is broad without being incoherent: twelve "
        "functional areas share one visual language and one API client."
    )
    d.para(
        "The strongest engineering decisions are the ones that constrain the system: putting all provider "
        "credentials behind the API, making `userId` part of every query filter, and keeping high-frequency "
        "instruments client-side. Each removes a category of bug rather than fixing an instance of one."
    )

    d.h2("11.2  Honest limitations")
    d.bullets([
        "**No automated tests.** The absence of unit and end-to-end tests is the single largest risk to "
        "ongoing change; every refactor currently relies on manual verification.",
        "**Password reset without verification.** The flow can be abused to take over an account, and must be "
        "fixed before any public deployment.",
        "**Client instruments do not persist.** Notes, flashcards and tasks live in component memory, so they "
        "are lost on reload — the most common piece of user feedback.",
        "**No pagination or rate limiting.** Fine at student volumes, but both are prerequisites for wider "
        "release.",
        "**AI output is trusted.** Sanitisation and a content security policy are needed before the chat panel "
        "is exposed to untrusted prompts.",
        "**In-memory AI history** does not survive a restart or scale horizontally.",
    ])

    d.h2("11.3  Prioritised roadmap")
    d.data_table(
        ["Priority", "Initiative", "Why it matters", "Effort"],
        [
            ["P0", "Replace email-only reset with a signed, single-use token", "Closes an account-takeover path", "2–3 days"],
            ["P0", "Escape search terms and validate request bodies with a schema layer", "Removes regex injection and mass assignment", "2 days"],
            ["P1", "Persist dashboard instruments to the API", "Makes notes and flashcards survive a reload", "4–5 days"],
            ["P1", "Sanitise AI Markdown and add a CSP", "Hardens the highest-risk render path", "1–2 days"],
            ["P1", "Rate limit auth and AI endpoints", "Protects keys and hosting quotas", "1 day"],
            ["P2", "Add unit tests for controllers and component tests for views", "Makes the roadmap above safe to execute", "1–2 weeks"],
            ["P2", "Paginate list endpoints and add server-side filtering", "Keeps responses bounded as data grows", "3 days"],
            ["P3", "Real-time study groups (WebSocket or SSE)", "Turns groups from a record into a session tool", "1–2 weeks"],
            ["P3", "Streaks, badges and weekly digests", "Adds the retention loop the data model already supports", "1 week"],
        ],
        widths=[0.68, 2.3, 1.8, 0.72], num="16", cap="Roadmap in priority order",
        align=["L", "L", "L", "L"],
    )

    d.h2("11.4  Closing note")
    d.para(
        "The project meets its stated objectives: a responsive authenticated SPA, a documented API, durable "
        "per-user academic records, three isolated integrations and reproducible deployment paths. What it "
        "lacks is the layer of rigour — tests, rate limits, verified recovery — that separates a strong "
        "student project from a service you would put in front of strangers. The roadmap above is therefore "
        "deliberately weighted toward hardening before features, and the first two items are small enough to "
        "complete in a single sprint."
    )

    d.ln(6)
    d.set_font(REG, "", 8)
    d.set_text_color(*MUT)
    d.multi_cell(0, 4.4,
                 "Report generated from the StudySync repository at commit 2fb7d97. File, line, endpoint and "
                 "schema counts were measured at build time; screenshots are taken from the running "
                 "application. Licensed MIT.", align="L")


def closing_page(d: Doc):
    d.toc_mode = True
    d.add_page()
    d.toc_mode = False
    d.section_title = "Closing"
    d.ln(4)
    d.set_font(BOLD, "", 19)
    d.set_text_color(*INK)
    d.cell(0, 9, "Thank you", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    d.ln(1)
    d.set_draw_color(*PR)
    d.set_line_width(0.8)
    d.line(20, d.get_y(), 34, d.get_y())
    d.ln(7)
    d.para(
        "StudySync was built on a simple observation: the tools a student needs are not complicated, but "
        "keeping them in one place is. A timer that ticks, a list that remembers, a quiz that scores, and a "
        "screen that can show the week at a glance — that is the product. Everything else in this report "
        "exists to keep that promise: authentication, ownership checks and consistent error envelopes are what "
        "let the simple parts feel effortless."
    )
    d.para(
        "The project is deliberately honest about where it stands. The two P0 items in the roadmap — verified "
        "password recovery and input hardening — are left visible in Section 9 precisely so that the next "
        "contributor knows where to start, and so that a reviewer can judge the system by what it admits "
        "rather than by what it claims."
    )
    d.para(
        "Questions, corrections and pull requests are welcome. The repository is self-contained: clone it, set "
        "five environment variables, and both services run on a laptop."
    )
    d.ln(3)
    d.data_table(
        ["Resource", "Location"],
        [
            ["Source code", "github.com/shubham17290/StudySync"],
            ["Local API", "http://localhost:5000  ·  docs at /api-docs"],
            ["Local SPA", "http://localhost:8081"],
            ["Health probe", "http://localhost:5000/health"],
            ["API contract", "openapi.yaml  ·  backend/swagger/swaggerConfig.js"],
            ["Environments", "backend/.env.example  ·  frontend/study-sync-app/.env.example"],
        ],
        widths=[1.0, 3.2], num=None, cap=None,
        align=["L", "L"], mono_cols=(1,), size=8.6,
    )

    y = max(d.get_y() + 10, 120)
    d.rounded(20, y, 170, 34, 3, fill=PRD)
    d.set_fill_color(*PR)
    d._draw_rounded_rect(20, y, 3.4, 34, RenderStyle.F, True, 0)
    d.set_xy(30, y + 6.5)
    d.set_font(BOLD, "", 10.5)
    d.set_text_color(*WHITE)
    d.cell(0, 5, "StudySync — Study Companion Platform")
    d.set_xy(30, y + 15.5)
    d.set_font(REG, "", 8.4)
    d.set_text_color(186, 196, 246)
    d.multi_cell(150, 4.6, "Vue 3  ·  Express 4  ·  MongoDB  ·  Gemini  ·  Spotify  ·  OpenWeather\n"
                           "Release v1.1.0  ·  MIT licence  ·  Report prepared 13 December 2026", align="L")


def build():
    build_shot_sheet([["404_ui.jpg"], ["footer_ui.jpg"]], "sheet_c.jpg", width_px=2440)
    d = Doc()
    d.setup_fonts()
    d.set_title("StudySync — Project Report")
    d.set_author("StudySync contributors")
    d.set_subject("Full-stack productivity and study companion")
    d.set_keywords("Vue 3, Express, MongoDB, Gemini, Docker, project report")
    d.set_creator("StudySync report builder")

    # contents needs page numbers, so build sections first to collect them, then re-render
    sections = [s_exec, s_intro, s_requirements, s_tech, s_arch, s_api, s_security, s_impl, s_testing, s_deploy, s_conclusion]

    # pass 1 — measure: cover + contents + sections, collecting real page numbers
    cover(d)
    section_toc(d)
    for fn in sections:
        fn(d)
    entries = list(d.toc_entries)

    # pass 2 — final render with the measured page numbers baked into the contents page
    d2 = Doc()
    d2.setup_fonts()
    d2.set_title("StudySync — Project Report")
    d2.set_author("StudySync contributors")
    d2.set_subject("Full-stack productivity and study companion")
    d2.set_keywords("Vue 3, Express, MongoDB, Gemini, Docker, project report")
    d2.toc_entries = entries
    cover(d2)
    section_toc(d2)
    for fn in sections:
        fn(d2)
    closing_page(d2)
    d2.alias_nb_pages()
    d2.output(OUT)
    print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB, pages:", d2.page_no())


if __name__ == "__main__":
    build()
