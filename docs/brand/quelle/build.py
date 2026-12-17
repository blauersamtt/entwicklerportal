"""Baut alle Marken-Dateien von Gildwerk in den Ordner brand/ (SVG, PNG über Edge headless, ICO, Brandbook).

    python -I build.py            # alles
    python -I build.py --no-png   # nur SVG und Brandbook (schnell; vorhandene PNG bleiben)

Nur Python-Standardbibliothek plus Microsoft Edge (für PNG). Nichts wird heruntergeladen.
"""
import os
import shutil
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import geo  # noqa: E402
import render  # noqa: E402
from geo import f, MINT, MINT_D, MINT_DD, INK, PAPER, TEXT_D, TEXT_L  # noqa: E402

# Ausgabe: neben den Quellen in brand/ – liegen die Quellen in <brand>/quelle/ (so im Repo), dann direkt in <brand>/.
OUT = os.path.dirname(HERE) if os.path.basename(HERE) == "quelle" else os.path.join(HERE, "brand")
NO_PNG = "--no-png" in sys.argv

# Farben je Fassung: Bildmarke oben, Schichten, Punkt, Schrift, Unterzeile, Deckkraft der Schichten
VARIANTS = {
    "dark": dict(top=MINT, layer=MINT, word=TEXT_D, tag=MINT, op=(0.7, 0.4), bg=INK),
    "light": dict(top=MINT_D, layer=MINT_D, word=TEXT_L, tag=MINT_DD, op=(0.7, 0.4), bg="#ffffff"),
    "white": dict(top="#ffffff", layer="#ffffff", word="#ffffff", tag="#ffffff", op=(1, 1), bg=INK),
    "black": dict(top="#000000", layer="#000000", word="#000000", tag="#000000", op=(1, 1), bg="#ffffff"),
}
MB = 5.0           # sichtbarer Rand der Bildmarke im 96er-Raster (Strich 6, runde Ecken)
MV = 86.0          # sichtbare Grösse der Bildmarke
TAG = "AGENTIC GAME DEVELOPMENT"
HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n'
CREDIT = "<!-- Gildwerk – Agentic Game Development · Marke v1.0 · made with ♥ by zerokool.ch -->\n"


def svg(w, h, body, title="Gildwerk", extra=""):
    return (HEAD + CREDIT + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" width="%s" height="%s"%s role="img" aria-label="%s">'
            '<title>%s</title>%s</svg>\n') % (f(w), f(h), f(w), f(h), extra, title, title, body)


def mark(v, x=0.0, y=0.0, size=MV):
    """Bildmarke so platziert, dass ihr sichtbarer Rand bei (x, y) liegt und size breit ist."""
    s = size / MV
    c = VARIANTS[v] if isinstance(v, str) else v
    return '<g transform="translate(%s %s) scale(%s) translate(%s %s)">%s</g>' % (
        f(x), f(y), f(s), f(-MB), f(-MB), geo.mark_svg_body(c["top"], c["layer"], c["layer"], c["op"][0], c["op"][1]))


WORD_W = geo.word_paths("GILDWERK")[1]


def wordmark(v, x, y, cap=40.0):
    return geo.word_group("GILDWERK", VARIANTS[v]["word"], 6.0, 9.0, x, y, cap / 40.0)[0]


def tagline(v, x, y, width, cap=10.0, sw=8.0):
    sc = cap / 40.0
    return geo.word_group(TAG, VARIANTS[v]["tag"], sw, 0, x, y, sc, width=width / sc)[0]


# ---------------------------------------------------------------- Kombinationen
def lockup_h(v, tag=False):
    gap = 26.0
    if not tag:
        body = mark(v, 0, 0) + wordmark(v, MV + gap, MV / 2 - 20)
        return MV + gap + WORD_W, MV, body
    yw = MV / 2 - 29.5
    body = mark(v, 0, 0) + wordmark(v, MV + gap, yw) + tagline(v, MV + gap, yw + 49, WORD_W)
    return MV + gap + WORD_W, MV, body


def lockup_s(v, tag=False):
    ms = 120.0
    w = WORD_W
    body = mark(v, (w - ms) / 2, 0, ms) + wordmark(v, 0, ms + 24)
    h = ms + 24 + 40
    if tag:
        body += tagline(v, 0, h + 13, w)
        h += 13 + 10
    return w, h, body


# ---------------------------------------------------------------- Symbole
def mark32(c, op=(0.7, 0.4)):
    return geo.mark32_body(c, op[0], op[1])


def favicon_svg():
    """Favicon: vereinfachte 32er-Fassung, Mint; bei hellem System-Design dunkleres Grün."""
    body = ('<style>.gwfav{color:%s}@media (prefers-color-scheme: light){.gwfav{color:%s}}</style>'
            '<g class="gwfav">%s</g>') % (MINT, MINT_D, mark32("currentColor"))
    return svg(32, 32, body, "Gildwerk")


def app_icon(kind="dark", size=512, maskable=False, rounded=True):
    """App-Symbol: abgerundetes Quadrat (Radius 22.5 %), Bildmarke zentriert.
    maskable: randlos, Bildmarke im sicheren Kreis (40 % Radius)."""
    s = 512.0
    if kind == "mint":
        bg = '<rect width="512" height="512"%s fill="%s"/>' % ("" if not rounded or maskable else ' rx="115"', MINT)
        c = dict(top=INK, layer=INK, op=(0.62, 0.34))
    else:
        bg = ('<defs><linearGradient id="gwbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2125"/>'
              '<stop offset="1" stop-color="#111214"/></linearGradient></defs>'
              '<rect width="512" height="512"%s fill="url(#gwbg)"/>') % ("" if not rounded or maskable else ' rx="115"')
        if rounded and not maskable:
            bg += '<rect x="1" y="1" width="510" height="510" rx="114" fill="none" stroke="#ffffff" stroke-opacity=".07" stroke-width="2"/>'
        c = dict(top=MINT, layer=MINT, op=(0.7, 0.4))
    ms = 236.0 if maskable else 300.0
    body = bg + mark(c, (s - ms) / 2, (s - ms) / 2, ms)
    return svg(512, 512, body, "Gildwerk").replace('width="512" height="512" role', 'width="%d" height="%d" role' % (size, size))


# ---------------------------------------------------------------- Bildsprache
def iso_stack(cx, top_y, a, n, color, stroke, ops, dot=True, labels=None, label_color=None, font=None, gap_k=1.0, label_size=None):
    """Gestaltungselement: n isometrische Schichten (2:1), deckend, oberste mit Punkt."""
    h = a / 2
    out = ['<g fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="%s">' % f(stroke)]
    k = h * gap_k
    for i in range(n - 1, 0, -1):
        cy = top_y + i * k
        L, T, R, B = (cx - a, cy), (cx, cy - h), (cx + a, cy), (cx, cy + h)
        full = (a * a + h * h) ** 0.5
        ux, uy = a / full, -h / full
        # Arm endet vor der Schicht darüber (gleiche Regel wie in der Bildmarke, skaliert)
        cut = geo.arm_len(stroke, stroke / 2)
        # Kreuzung mit der Schicht darüber: bei gap_k = 1 auf halber Kante
        keep = full * (k / (2 * h)) - cut
        if keep > 0:
            a1 = (L[0] + ux * keep, L[1] + uy * keep)
            a2 = (R[0] - ux * keep, R[1] + uy * keep)
            pts = [a1, L, B, R, a2]
        else:
            pts = [L, B, R]
        out.append('<polyline points="%s" stroke="%s" opacity="%s"/>' % (geo.pts(pts), color, f(ops[i])))
        if labels and i < len(labels) and labels[i]:
            out.append('<text x="%s" y="%s" fill="%s" stroke="none" font-family="%s" font-size="%s" opacity="%s">%s</text>' % (
                f(cx + a + 26), f(cy + (label_size or stroke * 3.2) * 0.35), label_color, font, f(label_size or stroke * 3.2), f(min(1, ops[i] + 0.25)), labels[i]))
    out.append('<polygon points="%s" stroke="%s"/>' % (geo.pts([(cx - a, top_y), (cx, top_y - h), (cx + a, top_y), (cx, top_y + h)]), color))
    out.append("</g>")
    if dot:
        out.append('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (f(cx), f(top_y), f(stroke), color))
    if labels and labels[0]:
        out.append('<text x="%s" y="%s" fill="%s" font-family="%s" font-size="%s">%s</text>' % (
            f(cx + a + 26), f(top_y + (label_size or stroke * 3.2) * 0.35), label_color, font, f(label_size or stroke * 3.2), labels[0]))
    return "".join(out)


def dot_grid(w, h, step=18, color="#ffffff", op=0.05, pid="gwdots"):
    return ('<defs><pattern id="%s" width="%s" height="%s" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="%s" fill-opacity="%s"/></pattern></defs>'
            '<rect width="%s" height="%s" fill="url(#%s)"/>') % (pid, step, step, color, op, w, h, pid)


def iso_grid(x0, y0, w, h, step, color, op):
    """Feines 2:1-Raster (Linien mit Steigung ±1/2)."""
    out = ['<g stroke="%s" stroke-opacity="%s" stroke-width="1">' % (color, op)]
    n = int((w + 2 * h) / step) + 2
    for i in range(-n, n):
        x = x0 + i * step
        out.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(x), f(y0), f(x + 2 * h), f(y0 + h)))
        out.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(x), f(y0 + h), f(x + 2 * h), f(y0)))
    out.append("</g>")
    return ('<g><clipPath id="gwisoclip"><rect x="%s" y="%s" width="%s" height="%s"/></clipPath><g clip-path="url(#gwisoclip)">%s</g></g>'
            % (f(x0), f(y0), f(w), f(h), "".join(out)))


SANS = "'Segoe UI Variable Display','Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif"
MONO = "'Cascadia Mono','JetBrains Mono',ui-monospace,Consolas,monospace"


def heart(x, y, s, color="#e0245e"):
    return ('<path transform="translate(%s %s) scale(%s)" fill="%s" d="M8 14.5 1.6 8.1A3.9 3.9 0 0 1 7.1 2.6L8 3.5l.9-.9a3.9 3.9 0 0 1 5.5 5.5z"/>'
            % (f(x), f(y), f(s / 16.0), color))


def og_image(lang="de"):
    W, H = 1200, 630
    claim = {"de": ("Wo Team und Agenten", "gemeinsam Spiele bauen."), "en": ("Where teams and agents", "build games together.")}[lang]
    sub = {"de": "Selbst gehostet · Open Source · DE / EN", "en": "Self-hosted · open source · DE / EN"}[lang]
    labels = {"de": ["// idee", "// build", "// test", "// release"], "en": ["// idea", "// build", "// test", "// release"]}[lang]
    body = ['<rect width="%d" height="%d" fill="%s"/>' % (W, H, INK), dot_grid(W, H),
            '<radialGradient id="gwglow" cx="0.78" cy="0.42" r="0.55"><stop offset="0" stop-color="%s" stop-opacity=".16"/>'
            '<stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient><rect width="%d" height="%d" fill="url(#gwglow)"/>' % (MINT, MINT, W, H),
            iso_stack(860, 190, 135, 4, MINT, 10, [1, 0.7, 0.45, 0.25], True, labels, "#a8aeb7", MONO, label_size=24)]
    w, h, lk = lockup_h("dark")
    sc = 0.78
    body.append('<g transform="translate(80 92) scale(%s)">%s</g>' % (sc, lk))
    body.append('<text x="80" y="300" font-family="%s" font-size="54" font-weight="600" fill="%s" letter-spacing="-1">%s</text>' % (SANS, TEXT_D, claim[0]))
    body.append('<text x="80" y="366" font-family="%s" font-size="54" font-weight="600" fill="%s" letter-spacing="-1">%s</text>' % (SANS, MINT, claim[1]))
    body.append('<text x="80" y="430" font-family="%s" font-size="19" fill="#a8aeb7">%s</text>' % (MONO, sub))
    body.append('<line x1="80" y1="520" x2="1120" y2="520" stroke="#2d3035" stroke-width="2"/>')
    body.append('<text x="80" y="566" font-family="%s" font-size="20" fill="#a8aeb7">made with</text>' % SANS)
    body.append(heart(176, 550, 20))
    body.append('<text x="202" y="566" font-family="%s" font-size="20" fill="#a8aeb7">by zerokool.ch</text>' % SANS)
    body.append('<text x="1120" y="566" text-anchor="end" font-family="%s" font-size="20" fill="%s">&gt;_ gildwerk</text>' % (MONO, MINT))
    return svg(W, H, "".join(body), "Gildwerk – Agentic Game Development")


def gh_banner(theme="dark", W=1280, H=320):
    v = VARIANTS[theme]
    bg = INK if theme == "dark" else "#f6f8fa"
    body = ['<rect width="%d" height="%d" fill="%s"/>' % (W, H, bg),
            dot_grid(W, H, 18, "#ffffff" if theme == "dark" else "#000000", 0.05 if theme == "dark" else 0.05),
            iso_stack(1080, 92, 96, 4, v["top"], 7, [1, 0.7, 0.45, 0.25], True)]
    w, h, lk = lockup_h(theme, tag=True)
    sc = 1.15
    body.append('<g transform="translate(90 %s) scale(%s)">%s</g>' % (f((H - h * sc) / 2), sc, lk))
    return svg(W, H, "".join(body), "Gildwerk – Agentic Game Development")


def gh_social(W=1280, H=640):
    body = ['<rect width="%d" height="%d" fill="%s"/>' % (W, H, INK), dot_grid(W, H),
            '<radialGradient id="gwglow2" cx="0.5" cy="0.36" r="0.5"><stop offset="0" stop-color="%s" stop-opacity=".14"/>'
            '<stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient><rect width="%d" height="%d" fill="url(#gwglow2)"/>' % (MINT, MINT, W, H)]
    w, h, lk = lockup_s("dark", tag=True)
    sc = 1.45
    body.append('<g transform="translate(%s 120) scale(%s)">%s</g>' % (f((W - w * sc) / 2), sc, lk))
    body.append('<text x="%d" y="520" text-anchor="middle" font-family="%s" font-size="22" fill="#a8aeb7">%s</text>' % (
        W // 2, MONO, "self-hosted · open source · agents + humans"))
    body.append('<text x="%d" y="580" text-anchor="middle" font-family="%s" font-size="19" fill="#777e88">made with <tspan fill="#e0245e">♥</tspan> by zerokool.ch</text>' % (W // 2, SANS))
    return svg(W, H, "".join(body), "Gildwerk – Agentic Game Development")


def card_front():
    # Visitenkarte 85 × 55 mm (ohne Beschnitt). Einheiten = 1/10 mm.
    W, H = 850, 550
    w, h, lk = lockup_s("dark", tag=True)
    body = ['<rect width="%d" height="%d" fill="%s"/>' % (W, H, INK), dot_grid(W, H, 24, "#ffffff", 0.05, "gwdotsc")]
    sc = 1.3
    body.append('<g transform="translate(%s %s) scale(%s)">%s</g>' % (f((W - w * sc) / 2), f((H - h * sc) / 2), sc, lk))
    return svg(W, H, "".join(body), "Gildwerk Visitenkarte vorne").replace('width="850" height="550"', 'width="85mm" height="55mm"', 1)


def card_back():
    W, H = 850, 550
    body = ['<rect width="%d" height="%d" fill="#fcfdfe"/>' % (W, H),
            '<g transform="translate(60 60) scale(.62)">%s</g>' % lockup_h("light")[2],
            '<text x="60" y="300" font-family="%s" font-size="38" font-weight="600" fill="%s">Vorname Nachname</text>' % (SANS, TEXT_L),
            '<text x="60" y="345" font-family="%s" font-size="22" fill="%s" letter-spacing="1">PROJEKTLEITUNG</text>' % (MONO, MINT_DD),
            '<line x1="60" y1="400" x2="790" y2="400" stroke="#e3e6ea" stroke-width="2"/>',
            '<text x="60" y="455" font-family="%s" font-size="24" fill="#4d535b">zerokool.ch</text>' % SANS,
            '<text x="790" y="455" text-anchor="end" font-family="%s" font-size="22" fill="%s">&gt;_ gildwerk</text>' % (MONO, MINT_D),
            iso_stack(735, 120, 42, 3, MINT_D, 4, [1, 0.6, 0.3], True)]
    return svg(W, H, "".join(body), "Gildwerk Visitenkarte hinten").replace('width="850" height="550"', 'width="85mm" height="55mm"', 1)


def slide():
    W, H = 1920, 1080
    body = ['<rect width="%d" height="%d" fill="%s"/>' % (W, H, INK), dot_grid(W, H, 24, "#ffffff", 0.045, "gwdotss"),
            iso_stack(1440, 430, 230, 4, MINT, 14, [1, 0.7, 0.45, 0.25], True),
            '<g transform="translate(140 120) scale(.9)">%s</g>' % lockup_h("dark")[2],
            '<text x="140" y="470" font-family="%s" font-size="34" fill="%s" letter-spacing="2">// KAPITEL 01</text>' % (MONO, MINT),
            '<text x="140" y="580" font-family="%s" font-size="96" font-weight="600" fill="%s" letter-spacing="-2">Titel der Folie</text>' % (SANS, TEXT_D),
            '<text x="140" y="660" font-family="%s" font-size="40" fill="#a8aeb7">Untertitel in einer Zeile, ruhig und klar.</text>' % SANS,
            '<line x1="140" y1="940" x2="1780" y2="940" stroke="#2d3035" stroke-width="2"/>',
            '<text x="140" y="990" font-family="%s" font-size="26" fill="#777e88">Gildwerk – Agentic Game Development</text>' % SANS,
            '<text x="1780" y="990" text-anchor="end" font-family="%s" font-size="26" fill="#777e88">made with <tspan fill="#e0245e">♥</tspan> by zerokool.ch</text>' % SANS]
    return svg(W, H, "".join(body), "Gildwerk Präsentation")


# ---------------------------------------------------------------- ICO
def write_ico(path, pngs):
    """ICO mit eingebetteten PNG (ab Windows Vista üblich), nur Standardbibliothek."""
    datas = [open(p, "rb").read() for p in pngs]
    head = struct.pack("<HHH", 0, 1, len(datas))
    off = 6 + 16 * len(datas)
    entries = b""
    for d in datas:
        w, h = struct.unpack(">II", d[16:24])
        entries += struct.pack("<BBBBHHII", w % 256, h % 256, 0, 0, 1, 32, len(d), off)
        off += len(d)
    with open(path, "wb") as fh:
        fh.write(head + entries + b"".join(datas))


# ---------------------------------------------------------------- Schreiben
def write(rel, text):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    return p


def png(rel_svg, rel_png, w, h, bg="transparent"):
    if NO_PNG:
        return
    src = open(os.path.join(OUT, rel_svg), encoding="utf-8").read()
    src = src.split("?>", 1)[-1]
    p = os.path.join(OUT, rel_png)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    render.svg_to_png(src, p, w, h, transparent=(bg == "transparent"), bg=bg)
    got = render.png_size(p)
    assert got == (w, h), (rel_png, got)
    print("  png", rel_png, w, h)


def main():
    if os.path.isdir(OUT) and not NO_PNG:
        for sub in ("logo", "icons", "social", "vorlagen"):
            shutil.rmtree(os.path.join(OUT, sub), ignore_errors=True)
    os.makedirs(OUT, exist_ok=True)
    titles = {"dark": "auf dunkel", "light": "auf hell", "white": "einfarbig weiss", "black": "einfarbig schwarz"}
    # Bildmarke
    for v in VARIANTS:
        write("logo/gildwerk-bildmarke-%s.svg" % v, svg(MV, MV, mark(v), "Gildwerk Bildmarke (%s)" % titles[v]))
        write("logo/gildwerk-wortmarke-%s.svg" % v, svg(WORD_W, 40, wordmark(v, 0, 0), "Gildwerk Wortmarke (%s)" % titles[v]))
        for tag in (False, True):
            sfx = "-unterzeile" if tag else ""
            w, h, b = lockup_h(v, tag)
            write("logo/gildwerk-horizontal%s-%s.svg" % (sfx, v), svg(w, h, b, "Gildwerk Logo horizontal (%s)" % titles[v]))
            w, h, b = lockup_s(v, tag)
            write("logo/gildwerk-gestapelt%s-%s.svg" % (sfx, v), svg(w, h, b, "Gildwerk Logo gestapelt (%s)" % titles[v]))
    write("logo/gildwerk-bildmarke-currentcolor.svg",
          svg(MV, MV, mark(dict(top="currentColor", layer="currentColor", op=(0.7, 0.4))), "Gildwerk Bildmarke (Farbe aus CSS: color)"))
    # Raster-Fassungen
    write("icons/gildwerk-16.svg", svg(16, 16, geo.mark16_body(MINT), "Gildwerk 16 px").replace('role="img"', 'shape-rendering="crispEdges" role="img"'))
    write("icons/gildwerk-16-hell.svg", svg(16, 16, geo.mark16_body(MINT_D), "Gildwerk 16 px auf hell"))
    write("icons/gildwerk-32.svg", svg(32, 32, mark32(MINT), "Gildwerk 32 px"))
    write("icons/gildwerk-32-hell.svg", svg(32, 32, mark32(MINT_D), "Gildwerk 32 px auf hell"))
    write("icons/favicon.svg", favicon_svg())
    write("icons/app-icon.svg", app_icon("dark"))
    write("icons/app-icon-mint.svg", app_icon("mint"))
    write("icons/app-icon-maskable.svg", app_icon("dark", maskable=True))
    write("icons/app-icon-randlos.svg", app_icon("dark", rounded=False))
    # Social und Vorlagen
    write("social/og-image-de.svg", og_image("de"))
    write("social/og-image-en.svg", og_image("en"))
    write("social/github-banner-dark.svg", gh_banner("dark"))
    write("social/github-banner-light.svg", gh_banner("light"))
    write("social/github-social-preview.svg", gh_social())
    write("vorlagen/visitenkarte-vorne.svg", card_front())
    write("vorlagen/visitenkarte-hinten.svg", card_back())
    write("vorlagen/praesentation-titel.svg", slide())

    # PNG
    png("icons/gildwerk-16.svg", "icons/favicon-16.png", 16, 16)
    png("icons/gildwerk-32.svg", "icons/favicon-32.png", 32, 32)
    png("logo/gildwerk-bildmarke-dark.svg", "icons/favicon-48.png", 48, 48)
    if not NO_PNG:
        write_ico(os.path.join(OUT, "icons", "favicon.ico"), [os.path.join(OUT, "icons", "favicon-%d.png" % s) for s in (16, 32, 48)])
    png("icons/app-icon-randlos.svg", "icons/apple-touch-icon.png", 180, 180)
    png("icons/app-icon.svg", "icons/icon-192.png", 192, 192)
    png("icons/app-icon.svg", "icons/icon-512.png", 512, 512)
    png("icons/app-icon-maskable.svg", "icons/icon-maskable-192.png", 192, 192)
    png("icons/app-icon-maskable.svg", "icons/icon-maskable-512.png", 512, 512)
    png("icons/app-icon.svg", "icons/unraid-icon.png", 512, 512)
    png("icons/app-icon-mint.svg", "icons/app-icon-mint-512.png", 512, 512)
    for v in VARIANTS:
        png("logo/gildwerk-bildmarke-%s.svg" % v, "logo/png/gildwerk-bildmarke-%s-512.png" % v, 512, 512)
        w, h, _ = lockup_h(v)
        png("logo/gildwerk-horizontal-%s.svg" % v, "logo/png/gildwerk-horizontal-%s-1200.png" % v, 1200, round(1200 * h / w))
    for v in ("dark", "light"):
        w, h, _ = lockup_h(v, True)
        png("logo/gildwerk-horizontal-unterzeile-%s.svg" % v, "logo/png/gildwerk-horizontal-unterzeile-%s-1200.png" % v, 1200, round(1200 * h / w))
        w, h, _ = lockup_s(v, True)
        png("logo/gildwerk-gestapelt-unterzeile-%s.svg" % v, "logo/png/gildwerk-gestapelt-unterzeile-%s-800.png" % v, 800, round(800 * h / w))
        png("logo/gildwerk-wortmarke-%s.svg" % v, "logo/png/gildwerk-wortmarke-%s-1200.png" % v, 1200, round(1200 * 40 / WORD_W))
    png("social/og-image-de.svg", "social/og-image-de.png", 1200, 630)
    png("social/og-image-en.svg", "social/og-image-en.png", 1200, 630)
    png("social/github-banner-dark.svg", "social/github-banner-dark.png", 1280, 320)
    png("social/github-banner-light.svg", "social/github-banner-light.png", 1280, 320)
    png("social/github-social-preview.svg", "social/github-social-preview.png", 1280, 640)
    png("vorlagen/visitenkarte-vorne.svg", "vorlagen/visitenkarte-vorne.png", 1004, 650)
    png("vorlagen/visitenkarte-hinten.svg", "vorlagen/visitenkarte-hinten.png", 1004, 650)
    png("vorlagen/praesentation-titel.svg", "vorlagen/praesentation-titel.png", 1920, 1080)

    # Quellen neben die Dateien legen, damit sich die Marke überall neu erzeugen lässt
    q = os.path.join(OUT, "quelle")
    if os.path.abspath(q) != HERE:
        os.makedirs(q, exist_ok=True)
        for fn in ("build.py", "geo.py", "render.py", "brandbook.py"):
            shutil.copyfile(os.path.join(HERE, fn), os.path.join(q, fn))
    import brandbook
    brandbook.build(OUT)
    print("fertig:", OUT)


if __name__ == "__main__":
    main()
