#!/usr/bin/env python3
"""Generate brand-styled placeholder images at the original site dimensions.

Run from the project root:  python3 scripts/generate-placeholders.py
Outputs to public/assets/. Replace these from the admin once the real
artwork exists.
"""
from PIL import Image, ImageDraw, ImageFont
import math
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "assets")
NARROW = "/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf"
REGULAR = "/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Regular.ttf"

INK = (16, 28, 73)       # #101c49
BLUE = (21, 152, 232)    # #1598e8
YELLOW = (255, 217, 40)  # #ffd928
TEAL = (32, 178, 170)
CREAM = (255, 254, 249)  # #fffef9
PAPER = (234, 245, 253)  # #eaf5fd


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(size, top, bottom, angle=135):
    w, h = size
    img = Image.new("RGB", size)
    px = img.load()
    rad = math.radians(angle)
    dx, dy = math.cos(rad), math.sin(rad)
    span = abs(dx) * w + abs(dy) * h
    for y in range(h):
        for x in range(w):
            t = max(0.0, min(1.0, (x * dx + y * dy) / span))
            px[x, y] = lerp(top, bottom, t)
    return img


def sparkle(d, cx, cy, r, color):
    pts = []
    for i in range(8):
        ang = math.pi / 4 * i
        rr = r if i % 2 == 0 else r * 0.28
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=color)


def fit_font(draw, text, path, max_size, max_width):
    size = max_size
    while size > 8:
        f = ImageFont.truetype(path, size)
        if draw.textlength(text, font=f) <= max_width:
            return f
        size -= 2
    return ImageFont.truetype(path, 8)


def make(name, size, palette, kicker, title, lines, footer):
    w, h = size
    top, bottom = palette
    img = gradient(size, top, bottom)
    d = ImageDraw.Draw(img)

    # decorative ring + sparkles
    ring_r = int(min(w, h) * 0.34)
    cx, cy = w * 0.82, h * 0.18
    d.ellipse([cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r], outline=(255, 255, 255), width=max(2, w // 300))
    for (sx, sy, sr, col) in [
        (w * 0.12, h * 0.14, min(w, h) * 0.035, YELLOW),
        (w * 0.9, h * 0.62, min(w, h) * 0.022, CREAM),
        (w * 0.08, h * 0.72, min(w, h) * 0.018, CREAM),
    ]:
        sparkle(d, sx, sy, sr, col)

    pad = int(w * 0.09)
    y = int(h * 0.16)

    f_kicker = ImageFont.truetype(NARROW, max(14, int(w * 0.035)))
    d.text((pad, y), kicker, font=f_kicker, fill=YELLOW)
    y += int(w * 0.07)

    f_title = fit_font(d, title, NARROW, int(w * 0.16), w - pad * 2)
    d.text((pad, y), title, font=f_title, fill=CREAM)
    y += int(w * 0.19)

    f_body = ImageFont.truetype(REGULAR, max(13, int(w * 0.04)))
    for line in lines:
        d.text((pad, y), line, font=f_body, fill=(255, 255, 255, 230))
        y += int(w * 0.06)

    # footer pill
    f_foot = ImageFont.truetype(NARROW, max(12, int(w * 0.028)))
    pill = f_foot.getbbox(footer)
    pw, ph = pill[2] - pill[0] + int(w * 0.06), pill[3] - pill[1] + int(w * 0.045)
    px, py = pad, h - pad - ph
    d.rounded_rectangle([px, py, px + pw, py + ph], radius=ph // 2, fill=CREAM)
    d.text((px + int(w * 0.03), py + ph * 0.18), footer, font=f_foot, fill=INK)

    # dimensions top-right
    f_dim = ImageFont.truetype(REGULAR, max(12, int(w * 0.03)))
    dim = f"{w} x {h}"
    dw = d.textlength(dim, font=f_dim)
    d.text((w - pad - dw, pad * 0.55), dim, font=f_dim, fill=(255, 255, 255))

    path = os.path.join(OUT, name)
    img.save(path, quality=88, optimize=True)
    print("wrote", path)


BLUE_PAL = (BLUE, INK)
YELLOW_PAL = (YELLOW, (214, 143, 0))
TEAL_PAL = (TEAL, INK)
INK_PAL = (INK, BLUE)

make("fyf-main.jpg", (720, 892), BLUE_PAL, "HERO IMAGE", "FYF 4.0",
     ["Fresh, Young & Fervent.", "Placeholder artwork.", "Replace from Admin > Hero."],
     "PLACEHOLDER")
make("og-image.jpg", (1200, 630), INK_PAL, "OPEN GRAPH", "FYF 4.0",
     ["Social share preview.", "Replace from Admin > SEO."],
     "PLACEHOLDER")
flyers = [
    ("find-your-people.jpg", "01", "Find your people.", YELLOW_PAL),
    ("work-with-direction.jpg", "02", "Dream big. Move with purpose.", BLUE_PAL),
    ("faith-and-grades.jpg", "03", "Grow in every part of life.", TEAL_PAL),
    ("fyf-campus.jpg", "04", "Choose your circle well.", INK_PAL),
    ("fyf-growth.jpg", "05", "Go in with direction.", BLUE_PAL),
]
for i, (name, num, cap, pal) in enumerate(flyers):
    make(name, (1024, 1280), pal, f"FLYER {num}", "FYF 4.0",
         [cap, "Placeholder artwork.", "Replace from Admin > Gallery."],
         "PLACEHOLDER")

with open(os.path.join(OUT, "..", "favicon.svg"), "w") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            '<rect width="64" height="64" rx="14" fill="#101c49"/>'
            '<path d="M32 12l5.4 14.6L52 32l-14.6 5.4L32 52l-5.4-14.6L12 32l14.6-5.4z" fill="#ffd928"/>'
            '</svg>')
print("wrote favicon.svg")
