#!/usr/bin/env python3
"""
Generate the figures used by the StudySync project report.
Everything is drawn with Pillow so the PDF has crisp, self-contained art.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "figs")
os.makedirs(OUT, exist_ok=True)

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
REG = os.path.join(FONT_DIR, "DejaVuSans.ttf")
BOLD = os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf")
MONO = os.path.join(FONT_DIR, "DejaVuSansMono.ttf")

INK = (27, 31, 51)
MUTED = (104, 110, 138)
PRIMARY = (57, 73, 171)
PRIMARY_D = (23, 32, 110)
INDIGO_L = (233, 236, 250)
TEAL = (0, 145, 165)
TEAL_L = (225, 245, 248)
AMBER = (214, 130, 18)
AMBER_L = (253, 241, 221)
WHITE = (255, 255, 255)
LINE = (214, 219, 238)
BG = (255, 255, 255)
SLATE = (92, 100, 132)


def F(path, size):
    return ImageFont.truetype(path, size)


def tw(d, text, font):
    b = d.textbbox((0, 0), text, font=font)
    return b[2] - b[0], b[3] - b[1]


def text(d, xy, s, font, fill=INK, anchor="la"):
    d.text(xy, s, font=font, fill=fill, anchor=anchor)


def wrap(d, s, font, maxw):
    words, lines, cur = s.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if tw(d, t, font)[0] <= maxw:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def para(d, xy, s, font, maxw, fill=MUTED, lh=None):
    lh = lh or int(font.size * 1.34)
    x, y = xy
    for block in s.split("\n"):
        for ln in wrap(d, block, font, maxw):
            d.text((x, y), ln, font=font, fill=fill)
            y += lh
    return y


def rbox(d, box, r=18, fill=WHITE, outline=LINE, width=2):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def shadow(d, box, r=18, spread=7):
    x0, y0, x1, y1 = box
    d.rounded_rectangle((x0 + 3, y0 + spread, x1 + 3, y1 + spread), radius=r, fill=(230, 233, 245))


def arrow(d, p0, p1, color=PRIMARY, width=4, head=16, both=False, dash=None):
    x0, y0 = p0
    x1, y1 = p1
    ang = math.atan2(y1 - y0, x1 - x0)
    if dash:
        L = math.hypot(x1 - x0, y1 - y0)
        n = max(int(L // (dash * 2)), 1)
        for i in range(n + 1):
            a = i * 2 * dash
            b = min(a + dash, L)
            d.line([(x0 + (x1 - x0) * a / L, y0 + (y1 - y0) * a / L),
                    (x0 + (x1 - x0) * b / L, y0 + (y1 - y0) * b / L)],
                   fill=color, width=width)
    else:
        d.line([p0, p1], fill=color, width=width)

    def head_at(px, py, a):
        w = 0.42
        return [(px, py),
                (px - head * math.cos(a + w), py - head * math.sin(a + w)),
                (px - head * math.cos(a - w), py - head * math.sin(a - w))]

    d.polygon(head_at(x1, y1, ang), fill=color)
    if both:
        d.polygon(head_at(x0, y0, ang + math.pi), fill=color)


def canvas(w, h):
    im = Image.new("RGB", (w, h), BG)
    return im, ImageDraw.Draw(im)


def title_block(d, x, y, kicker, title, sub=None, color=PRIMARY):
    d.text((x, y), kicker.upper(), font=F(BOLD, 26), fill=color)
    d.text((x, y + 42), title, font=F(BOLD, 58), fill=INK)
    yy = y + 42 + 80
    if sub:
        f_sub = F(REG, 29)
        for ln in wrap(d, sub, f_sub, 1760):
            d.text((x, yy), ln, font=f_sub, fill=MUTED)
            yy += 40
    return yy + 10


def save(im, name):
    p = os.path.join(OUT, name)
    im.save(p, "PNG", optimize=True)
    print("wrote", p, im.size)


# =====================================================================
# FIG 1 — System architecture
# =====================================================================
def fig_architecture():
    W, H = 2200, 1500
    im, d = canvas(W, H)
    title_block(d, 90, 58, "Figure 1", "Layered system architecture",
                "Client, API, persistence and external-service layers of the StudySync platform.")

    # ---------------- client column
    cx0, cy0, cx1, cy1 = 90, 320, 610, 1330
    shadow(d, (cx0, cy0, cx1, cy1))
    rbox(d, (cx0, cy0, cx1, cy1), fill=(250, 251, 255), outline=(222, 227, 245))
    d.rounded_rectangle((cx0, cy0, cx1, cy0 + 74), radius=18, fill=PRIMARY)
    d.rectangle((cx0, cy0 + 42, cx1, cy0 + 74), fill=PRIMARY)
    text(d, (cx0 + 28, cy0 + 21), "CLIENT LAYER", F(BOLD, 27), WHITE)
    text(d, (cx0 + 28, cy0 + 100), "Vue 3 single-page app", F(BOLD, 33), INK)
    text(d, (cx0 + 28, cy0 + 148), "13 routes · 21 components", F(REG, 24), MUTED)

    items = [
        ("Vuetify 3", "Material UI shell, theming and responsive grid"),
        ("Vue Router 4", "Route table with requiresAuth guard"),
        ("Vuex 4", "Session token, profile and group state"),
        ("Axios client", "Base URL, 30 s timeout, JWT interceptor"),
        ("Local UI state", "Pomodoro, notes, flashcards, bookmarks"),
    ]
    yy = cy0 + 212
    for name, detail in items:
        rbox(d, (cx0 + 26, yy, cx1 - 26, yy + 146), r=14, fill=WHITE, outline=(224, 228, 246))
        text(d, (cx0 + 52, yy + 24), name, F(BOLD, 28), PRIMARY_D)
        para(d, (cx0 + 52, yy + 70), detail, F(REG, 24), cx1 - cx0 - 108, MUTED, 33)
        yy += 164

    # ---------------- API column
    ax0, ax1 = 740, 1500
    shadow(d, (ax0, 320, ax1, 1330))
    rbox(d, (ax0, 320, ax1, 1330), fill=WHITE, outline=(222, 227, 245))
    d.rounded_rectangle((ax0, 320, ax1, 394), radius=18, fill=PRIMARY_D)
    d.rectangle((ax0, 362, ax1, 394), fill=PRIMARY_D)
    text(d, (ax0 + 28, 341), "APPLICATION LAYER  ·  EXPRESS 4", F(BOLD, 26), WHITE)
    para(d, (ax0 + 28, 420), "src/server.js bootstraps CORS, body parsing, Swagger UI, the health probe and the /api router.",
         F(REG, 25), ax1 - ax0 - 56, MUTED, 34)

    layers = [
        ("Middleware", "CORS allow-list · body-parser · JWT verifier sets req.user", INDIGO_L, PRIMARY),
        ("Routing", "31 endpoints under /api across seven domains", TEAL_L, TEAL),
        ("Controllers", "31 thin handlers · ownership scoping · status codes", INDIGO_L, PRIMARY),
        ("Services", "Spotify token cache · Gemini rotation · OpenWeather", TEAL_L, TEAL),
        ("Models", "Mongoose ODM · 7 schemas · indexes & validation", INDIGO_L, PRIMARY),
    ]
    yy = 516
    for name, detail, bg, accent in layers:
        rbox(d, (ax0 + 28, yy, ax1 - 28, yy + 150), r=14, fill=bg, outline=(255, 255, 255))
        d.rounded_rectangle((ax0 + 28, yy, ax0 + 42, yy + 150), radius=7, fill=accent)
        text(d, (ax0 + 64, yy + 24), name, F(BOLD, 31), accent)
        para(d, (ax0 + 64, yy + 74), detail, F(REG, 25), ax1 - ax0 - 140, (58, 64, 92), 34)
        yy += 170

    # ---------------- right column
    rx0, rx1 = 1630, 2110
    shadow(d, (rx0, 320, rx1, 740))
    rbox(d, (rx0, 320, rx1, 740), fill=(250, 251, 255), outline=(222, 227, 245))
    d.rounded_rectangle((rx0, 320, rx1, 388), radius=18, fill=TEAL)
    d.rectangle((rx0, 356, rx1, 388), fill=TEAL)
    text(d, (rx0 + 26, 339), "PERSISTENCE", F(BOLD, 26), WHITE)
    text(d, (rx0 + 26, 410), "MongoDB Atlas", F(BOLD, 33), INK)
    for i, name in enumerate(["users", "groups", "studymaterials",
                              "quizzes", "studysessions", "goals", "events"]):
        col, row = i % 2, i // 2
        x = rx0 + 26 + col * 226
        y = 468 + row * 58
        if i == 6:
            x = rx0 + 26
        d.rounded_rectangle((x, y, x + 208, y + 42), radius=10, fill=WHITE, outline=(206, 214, 238))
        text(d, (x + 14, y + 9), name, F(MONO, 20), (52, 84, 120))
    text(d, (rx0 + 26, 700), "7 collections · Mongoose 8", F(REG, 23), MUTED)

    shadow(d, (rx0, 790, rx1, 1330))
    rbox(d, (rx0, 790, rx1, 1330), fill=(250, 251, 255), outline=(222, 227, 245))
    d.rounded_rectangle((rx0, 790, rx1, 858), radius=18, fill=AMBER)
    d.rectangle((rx0, 826, rx1, 858), fill=AMBER)
    text(d, (rx0 + 26, 809), "THIRD-PARTY APIS", F(BOLD, 26), WHITE)
    ext = [
        ("Spotify Web API", "Client-credentials token, cached for 1 h"),
        ("OpenWeather", "Current conditions + geocoded city lookup"),
        ("Google Gemini", "Chat with model discovery and failover"),
    ]
    yy = 886
    for name, detail in ext:
        rbox(d, (rx0 + 26, yy, rx1 - 26, yy + 122), r=12, fill=WHITE, outline=(236, 226, 208))
        text(d, (rx0 + 46, yy + 20), name, F(BOLD, 26), AMBER)
        para(d, (rx0 + 46, yy + 62), detail, F(REG, 23), rx1 - rx0 - 104, MUTED, 31)
        yy += 140

    # connectors
    arrow(d, (614, 760), (736, 760), PRIMARY, width=6, head=22, both=True)
    text(d, (675, 688), "HTTPS", F(BOLD, 21), PRIMARY, "ma")
    text(d, (675, 800), "REST + JWT", F(REG, 20), MUTED, "ma")

    arrow(d, (1504, 480), (1626, 480), TEAL, width=6, head=22, both=True)
    text(d, (1565, 440), "ODM", F(BOLD, 21), TEAL, "ma")

    arrow(d, (1504, 980), (1626, 980), AMBER, width=6, head=22, both=True)
    text(d, (1565, 940), "HTTPS", F(BOLD, 21), AMBER, "ma")

    # legend
    yy = 1410
    for i, (label, col) in enumerate([("Vue 3 client", PRIMARY), ("Express service", PRIMARY_D),
                                      ("Data store", TEAL), ("External API", AMBER)]):
        x = 90 + i * 340
        d.rounded_rectangle((x, yy, x + 24, yy + 24), radius=7, fill=col)
        text(d, (x + 38, yy - 1), label, F(REG, 24), MUTED)

    save(im, "fig_architecture.png")


# =====================================================================
# FIG 2 — Data model / ERD
# =====================================================================
def ent(d, x, y, w, name, fields, accent=PRIMARY, note=None, fh=40):
    hhead = 66
    h = hhead + fh * len(fields) + (50 if note else 20)
    shadow(d, (x, y, x + w, y + h), r=14, spread=5)
    rbox(d, (x, y, x + w, y + h), r=14, fill=WHITE, outline=(222, 227, 245))
    d.rounded_rectangle((x, y, x + w, y + hhead), radius=14, fill=accent)
    d.rectangle((x, y + hhead - 18, x + w, y + hhead), fill=accent)
    text(d, (x + 22, y + 16), name, F(BOLD, 28), WHITE)
    yy = y + hhead + 16
    for f in fields:
        if f.startswith("*"):
            d.rounded_rectangle((x + 16, yy + 3, x + 46, yy + 33), radius=8, fill=(255, 235, 212))
            text(d, (x + 21, yy + 7), "PK", F(BOLD, 16), (166, 94, 10))
            text(d, (x + 58, yy + 5), f.lstrip("*"), F(MONO, 20), (44, 50, 76))
        else:
            text(d, (x + 22, yy + 5), f, F(MONO, 20), (84, 90, 118))
        yy += fh
    if note:
        text(d, (x + 22, yy + 2), note, F(REG, 21), MUTED)
    return (x, y, x + w, y + h)


def fig_erd():
    W, H = 2200, 1900
    im, d = canvas(W, H)
    title_block(d, 90, 56, "Figure 3", "Entity–relationship model",
                "Seven Mongoose collections. Every study artefact is scoped to the owning user.")

    user = ent(d, 830, 300, 540, "User",
               ["*_id  ObjectId", "name  String", "email  String · unique", "password  String · hash",
                "avatar  String", "interests[] / courses[]", "availableTimes[]", "mood  String",
                "groups[]  → Group"], PRIMARY_D, fh=42)

    y2, y3 = 900, 1470
    m = ent(d, 90, y2, 500, "StudyMaterial",
            ["*_id", "userId → User", "title / description", "category", "content", "fileUrl",
             "tags[]", "createdAt / updatedAt"], PRIMARY, "CRUD, owner-scoped")
    q = ent(d, 650, y2, 500, "Quiz",
            ["*_id", "userId → User", "title / description", "questions[]", "  option · answer",
             "attempts[]", "  score · total", "createdAt"], PRIMARY, "Scored on the server")
    s = ent(d, 1210, y2, 500, "StudySession",
            ["*_id", "userId → User", "subject", "duration (minutes)", "date", "notes",
             "productivity 1–5"], PRIMARY, "Feeds the tracker")
    e = ent(d, 90, y3, 500, "Event",
            ["*_id", "userId → User", "title / description", "startDate / endDate",
             "category / color", "allDay", "reminders[]"], TEAL, "Planner blocks")
    g = ent(d, 650, y3, 500, "Goal",
            ["*_id", "userId → User", "title / description", "targetDate", "progress 0–100",
             "completed  Bool", "category"], PRIMARY, "Progress rings")
    grp = ent(d, 1210, y3, 500, "Group",
              ["*_id", "members[] → User", "course", "studySessions[]", "  date", "  musicMood"],
              TEAL, "Study-group matching")

    # ---- tree connectors
    CONN = (198, 204, 232)
    ubx, uby = 1100, user[3]          # bottom centre of the User card
    bus1 = 820
    d.line([(ubx, uby), (ubx, bus1)], fill=CONN, width=3)
    d.line([(340, bus1), (1460, bus1)], fill=CONN, width=3)
    for cx, label in [(340, "1 : N"), (900, "1 : N"), (1460, "1 : N")]:
        arrow(d, (cx, bus1), (cx, y2), CONN, width=3, head=14)
        d.text((cx + 16, bus1 + 14), label, font=F(BOLD, 19), fill=PRIMARY)

    # left rail feeding the second row of children
    rail_x, spine2 = 52, 1412
    d.line([(340, bus1), (rail_x, bus1), (rail_x, spine2), (1460, spine2)], fill=CONN, width=3)
    for cx in (340, 900, 1460):
        arrow(d, (cx, spine2), (cx, y3), CONN, width=3, head=14)

    # ---- many-to-many with Group
    d.line([(1370, 470), (1770, 470), (1770, 1650), (1712, 1650)],
           fill=TEAL, width=3)
    arrow(d, (1716, 1650), (1712, 1650), TEAL, width=3, head=14)
    d.text((1732, 900), "N : M", font=F(BOLD, 21), fill=TEAL)
    text(d, (1732, 932), "through", F(REG, 19), MUTED)
    text(d, (1732, 958), "members[]", F(REG, 19), MUTED)

    # ---- legend panel (top right, clear of the tree)
    lx, ly = 1800, 300
    shadow(d, (lx, ly, 2110, ly + 330), r=14, spread=5)
    rbox(d, (lx, ly, 2110, ly + 330), r=14, fill=(247, 251, 252), outline=(200, 228, 234))
    text(d, (lx + 24, ly + 22), "READ RULES", F(BOLD, 22), TEAL)
    rules = ["Every query filters on the", "userId taken from the JWT, so", "no user can read or delete",
             "another user's documents.", "", "Deletes use findOneAndDelete."]
    yy = ly + 68
    for r in rules:
        if r:
            text(d, (lx + 24, yy), r, F(REG, 20), (58, 78, 96))
        yy += 34

    save(im, "fig_erd.png")


# =====================================================================
# FIG 3 — Authenticated request lifecycle
# =====================================================================
def fig_request_flow():
    W, H = 2200, 1240
    im, d = canvas(W, H)
    title_block(d, 90, 56, "Figure 2", "Lifecycle of an authenticated request",
                "How a page load becomes a JWT-bearing call, a guarded controller and a rendered view.")

    d.rounded_rectangle((90, 320, 2110, 690), radius=22, fill=(249, 250, 255), outline=(228, 232, 247))
    d.rounded_rectangle((90, 740, 2110, 1110), radius=22, fill=(248, 252, 253), outline=(214, 236, 240))
    text(d, (120, 342), "BROWSER", F(BOLD, 24), PRIMARY)
    text(d, (120, 762), "SERVER", F(BOLD, 24), TEAL)

    def row(y, steps, accent, outline):
        xs = [140, 660, 1180, 1700]
        for x, (num, name, desc) in zip(xs, steps):
            rbox(d, (x, y, x + 380, y + 250), r=16, fill=WHITE, outline=outline)
            d.ellipse((x + 24, y + 26, x + 76, y + 78), fill=accent)
            d.text((x + 50, y + 52), num, font=F(BOLD, 24), fill=WHITE, anchor="mm")
            text(d, (x + 94, y + 34), name, F(BOLD, 28), INK)
            for i, ln in enumerate(desc.split("\n")):
                text(d, (x + 26, y + 104 + i * 36), ln, F(REG, 22), MUTED)
        for i in range(3):
            x0 = xs[i] + 382
            x1 = xs[i + 1] - 3
            arrow(d, (x0, y + 125), (x1, y + 125), accent, width=4, head=14)

    row(400, [("1", "Route match", "Vue Router resolves the path\nand reads meta.requiresAuth"),
              ("2", "Auth guard", "No token in Vuex, so it\nredirects to /login first"),
              ("3", "API call", "View calls api.get('/goals');\nthe interceptor attaches\nthe Bearer token"),
              ("4", "Wire", "axios sends an HTTPS request\nto VUE_APP_API_URL + /goals")], PRIMARY, (220, 226, 245))

    row(820, [("5", "CORS + parse", "cors(*) runs, then\nbody-parser builds req.body"),
              ("6", "authMiddleware", "Verifies the signature with\nJWT_SECRET and loads req.user,\nor returns 401"),
              ("7", "Controller", "Ownership-scoped query,\nvalidation and status codes"),
              ("8", "Mongoose", "Reads or writes the\nown-owned documents")], TEAL, (206, 232, 236))

    arrow(d, (1905, 654), (1905, 816), PRIMARY_D, width=6, head=18)
    text(d, (1868, 700), "HTTPS", F(BOLD, 21), PRIMARY_D, "rm")
    text(d, (1868, 730), "request", F(REG, 20), MUTED, "rm")

    arrow(d, (1960, 1074), (1960, 1150), (150, 156, 178), width=4, head=14)
    arrow(d, (1960, 1150), (330, 1150), (150, 156, 178), width=4, head=14)
    text(d, (330, 1172), "200 JSON → Vuex commit → reactive render", F(REG, 23), (104, 110, 134))
    text(d, (1160, 1172), "401 JSON → token cleared → redirect to /login", F(REG, 23), (104, 110, 134))

    save(im, "fig_request_flow.png")


# =====================================================================
# FIG 4 — Deployment topologies
# =====================================================================
def fig_deploy():
    W, H = 2200, 1460
    im, d = canvas(W, H)
    title_block(d, 90, 56, "Figure 12", "Deployment topologies",
                "One codebase, three supported runtimes: managed cloud, containers and a Kubernetes cluster.")

    def panel(x, y, w, h, tag, title, accent):
        shadow(d, (x, y, x + w, y + h), r=16, spread=6)
        rbox(d, (x, y, x + w, y + h), r=16, fill=WHITE, outline=(223, 228, 246))
        d.rounded_rectangle((x, y, x + w, y + 58), radius=16, fill=accent)
        d.rectangle((x, y + 38, x + w, y + 58), fill=accent)
        text(d, (x + 22, y + 16), tag, F(BOLD, 21), WHITE)
        text(d, (x + 22, y + 80), title, F(BOLD, 31), INK)
        return y + 136

    def node(x, y, w, label, sub, accent=PRIMARY, h=118):
        rbox(d, (x, y, x + w, y + h), r=12, fill=(250, 251, 255), outline=(215, 221, 241))
        d.rounded_rectangle((x, y, x + 9, y + h), radius=4, fill=accent)
        text(d, (x + 24, y + 16), label, F(BOLD, 24), INK)
        para(d, (x + 24, y + 52), sub, F(REG, 20), w - 48, MUTED, 27)

    # Panel A
    top = panel(90, 300, 1090, 640, "OPTION A · MANAGED CLOUD", "Vercel + MongoDB Atlas", PRIMARY)
    node(118, top + 2, 330, "GitHub", "push to main triggers the\nActions workflow", SLATE, 104)
    node(486, top + 2, 330, "GitHub Actions", "npm ci → vercel pull →\nbuild → prebuilt deploy", (70, 78, 120), 104)
    node(854, top + 2, 298, "Vercel", "static bundle plus a\nserverless function", (90, 98, 140), 104)
    arrow(d, (452, top + 54), (482, top + 54), (140, 146, 168), 3, 12)
    arrow(d, (820, top + 54), (850, top + 54), (140, 146, 168), 3, 12)

    node(118, top + 146, 480, "Vue SPA on Vercel CDN", "study-sync-app.vercel.app · global edge cache", PRIMARY, 110)
    node(632, top + 146, 520, "Express API on Render", "Node 18 serverless · /api router · Swagger UI", TEAL, 110)
    arrow(d, (602, top + 201), (628, top + 201), PRIMARY, 4, 14)

    node(118, top + 296, 480, "MongoDB Atlas", "3-node replica set · managed backups", (30, 118, 108), 118)
    node(632, top + 296, 520, "External APIs", "Spotify · OpenWeatherMap · Google Gemini", AMBER, 118)
    arrow(d, (892, top + 260), (892, top + 292), TEAL, 4, 14)
    arrow(d, (358, top + 260), (358, top + 292), (30, 118, 108), 4, 14)
    text(d, (118, top + 452), "Stateless API: all configuration arrives through environment variables.",
         F(REG, 21), MUTED)

    # Panel B
    top = panel(1210, 300, 900, 640, "OPTION B · DOCKER COMPOSE", "Single-host stack", TEAL)
    node(1238, top + 2, 844, "docker compose up --build", "build_app.sh wraps the whole stack in one command", TEAL, 96)
    node(1238, top + 118, 262, "frontend", "nginx:alpine\nport 8080 → 80", (30, 118, 108), 130)
    node(1530, top + 118, 262, "backend", "node:18\nport 5000", (30, 118, 108), 130)
    node(1822, top + 118, 260, "mongo", "mongo:latest\nport 27017", (30, 118, 108), 130)
    arrow(d, (1504, top + 183), (1526, top + 183), (30, 118, 108), 3, 12)
    arrow(d, (1796, top + 183), (1818, top + 183), (30, 118, 108), 3, 12)
    node(1238, top + 272, 844, "Persistent data", "the mongo-data volume survives container restarts and rebuilds", SLATE, 96)
    text(d, (1238, top + 396), "The frontend image is a two-stage build: Vue CLI compiles the bundle, nginx serves it.",
         F(REG, 21), MUTED)

    # Panel C
    top = panel(90, 990, 1090, 400, "OPTION C · KUBERNETES", "Declarative manifests", AMBER)
    node(118, top - 4, 500, "frontend Deployment", "frontend-deployment.yaml + Service", AMBER, 100)
    node(642, top - 4, 510, "backend Deployment", "backend-deployment.yaml + Service", AMBER, 100)
    node(118, top + 120, 1034, "configmap.yaml", "NODE_ENV, MONGO_URI and service discovery injected as environment variables", (150, 108, 40), 100)

    # Panel D
    top = panel(1210, 990, 900, 400, "DEVELOPMENT", "Local workflow", SLATE)
    node(1238, top - 4, 844, "npm run backend", "nodemon local-dev.js · :5000 · hot restart", SLATE, 100)
    node(1238, top + 120, 844, "npm run frontend", "vue-cli-service serve · :8081 · HMR", SLATE, 100)

    save(im, "fig_deploy.png")


# =====================================================================
# FIG 5 — Delivery timeline
# =====================================================================
def fig_timeline():
    W, H = 2200, 820
    im, d = canvas(W, H)
    title_block(d, 90, 50, "Figure 13", "Delivery timeline",
                "Six two-week phases from requirements to release candidate; DevOps work runs alongside features.")

    x0, x1 = 620, 2080
    y0 = 330
    weeks = 12
    step = (x1 - x0) / weeks
    for w in range(weeks + 1):
        x = x0 + w * step
        d.line([(x, y0 - 26), (x, y0 + 348)], fill=(233, 236, 248), width=2)
        d.text((x, y0 - 56), f"W{w}", font=F(BOLD, 19), fill=MUTED, anchor="ma")

    phases = [
        ("Requirements & scope", 0, 2, PRIMARY),
        ("Architecture & API design", 2, 2, (70, 86, 188)),
        ("Auth and study-tool core", 2, 4, TEAL),
        ("Feature modules & UI", 4, 4, (30, 118, 108)),
        ("AI, weather and music integrations", 6, 3, AMBER),
        ("Testing, deployment & documentation", 9, 3, SLATE),
    ]
    y = y0
    for name, start, dur, col in phases:
        text(d, (90, y + 15), name, F(REG, 24), INK)
        x = x0 + start * step + 5
        w = dur * step - 10
        d.rounded_rectangle((x, y, x + w, y + 50), radius=14, fill=col)
        d.text((x + w / 2, y + 25), f"{dur} weeks", font=F(BOLD, 18), fill=WHITE, anchor="mm")
        y += 60

    ms = [(2, "Architecture\nsign-off"), (6, "Feature\nfreeze"), (9, "Deploy to\nVercel"), (12, "v1.1\nrelease")]
    ybase = y + 34
    d.line([(x0, ybase), (x1, ybase)], fill=(206, 212, 234), width=3)
    for wk, label in ms:
        x = x0 + wk * step
        d.ellipse((x - 12, ybase - 12, x + 12, ybase + 12), fill=WHITE, outline=PRIMARY, width=4)
        for i, ln in enumerate(label.split("\n")):
            d.text((x, ybase + 26 + i * 28), ln, font=F(BOLD, 19), fill=PRIMARY_D, anchor="ma")

    save(im, "fig_timeline.png")


# =====================================================================
# FIG 6 — Feature coverage map
# =====================================================================
def fig_features():
    W, H = 2200, 1070
    im, d = canvas(W, H)
    title_block(d, 90, 56, "Figure 11", "Feature map and persistence strategy",
                "Which capabilities are stored server-side, which call external APIs, and which live in the browser.")

    groups = [
        ("Server-backed modules", PRIMARY,
         ["Study materials", "Quizzes + attempts", "Study sessions", "Goals", "Planner events",
          "Profile & search", "Study groups", "Auth & sessions"]),
        ("Server + external API", AMBER,
         ["AI study assistant", "Music recommendations", "Weather + city lookup"]),
        ("Client-side instruments", TEAL,
         ["Pomodoro timer", "To-do list", "Flashcards", "Scientific calculator",
          "Quick notes", "Daily motivation", "Study tips", "Bookmarks"]),
    ]
    widths = [760, 490, 700]
    x = 90
    for (title, col, items), w in zip(groups, widths):
        shadow(d, (x, 320, x + w, 930), r=16, spread=5)
        rbox(d, (x, 320, x + w, 930), r=16, fill=WHITE, outline=(224, 228, 246))
        d.rounded_rectangle((x, 320, x + w, 390), radius=16, fill=col)
        d.rectangle((x, 370, x + w, 390), fill=col)
        text(d, (x + 24, 338), title.upper(), F(BOLD, 22), WHITE)
        yy = 416
        for it in items:
            d.ellipse((x + 28, yy + 11, x + 42, yy + 25), fill=col)
            text(d, (x + 60, yy + 2), it, F(REG, 26), (42, 48, 72))
            yy += 64
        if title == "Server + external API":
            d.line([(x + 26, 620), (x + w - 26, 620)], fill=(236, 226, 208), width=2)
            para(d, (x + 26, 646),
                 "Keys stay on the server. The client only ever receives "
                 "normalised JSON such as track titles or a temperature.",
                 F(REG, 21), w - 52, MUTED, 30)
        x += w + 40

    d.rounded_rectangle((90, 966, 2110, 1028), radius=12, fill=INDIGO_L)
    text(d, (114, 983),
         "Server-backed modules survive a device switch; browser instruments stay instant but per-device by design.",
         font=F(REG, 24), fill=PRIMARY_D)

    save(im, "fig_features.png")


if __name__ == "__main__":
    fig_architecture()
    fig_erd()
    fig_request_flow()
    fig_deploy()
    fig_timeline()
    fig_features()
