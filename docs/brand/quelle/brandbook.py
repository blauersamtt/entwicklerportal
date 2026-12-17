"""Brandbook von Gildwerk als eine HTML-Datei (offline lesbar, DE/EN, hell/dunkel). Wird von build.py aufgerufen."""
import colorsys
import html
import os

import geo
import build as B
from geo import f, MINT, MINT_D, MINT_DD

VERSION = "1.0"
STAND = ("Dezember 2026", "December 2026")


def L(de, en):
    """Inline-Text in zwei Sprachen."""
    return '<span class="de">%s</span><span class="en" lang="en">%s</span>' % (de, en)


def P(de, en, tag="p", cls=""):
    c = (' class="%s"' % cls) if cls else ""
    return '<%s%s><span class="de">%s</span><span class="en" lang="en">%s</span></%s>' % (tag, c, de, en, tag)


def LB(de, en):
    """Block in zwei Sprachen (eigene div je Sprache)."""
    return '<div class="de">%s</div><div class="en" lang="en">%s</div>' % (de, en)


# ---------------------------------------------------------------- Inline-Logos (Farbe aus CSS)
def cc_mark(x=0.0, y=0.0, size=B.MV, op=(0.7, 0.4)):
    return '<g class="lg-m">%s</g>' % B.mark(dict(top="currentColor", layer="currentColor", op=op), x, y, size)


def cc_word(x, y, cap=40.0):
    return '<g class="lg-w">%s</g>' % geo.word_group("GILDWERK", "currentColor", 6.0, 9.0, x, y, cap / 40.0)[0]


def cc_tag(x, y, width, cap=10.0):
    sc = cap / 40.0
    return '<g class="lg-t">%s</g>' % geo.word_group(B.TAG, "currentColor", 8.0, 0, x, y, sc, width=width / sc)[0]


def inline_h(tag=False, cls="logo", pad=0.0):
    gap = 26.0
    if tag:
        yw = B.MV / 2 - 29.5
        body = cc_mark() + cc_word(B.MV + gap, yw) + cc_tag(B.MV + gap, yw + 49, B.WORD_W)
    else:
        body = cc_mark() + cc_word(B.MV + gap, B.MV / 2 - 20)
    w, h = B.MV + gap + B.WORD_W, B.MV
    return '<svg class="%s" viewBox="%s %s %s %s" role="img" aria-label="Gildwerk">%s</svg>' % (
        cls, f(-pad), f(-pad), f(w + 2 * pad), f(h + 2 * pad), body)


def inline_s(tag=True, cls="logo"):
    ms, w = 120.0, B.WORD_W
    body = cc_mark((w - ms) / 2, 0, ms) + cc_word(0, ms + 24)
    h = ms + 64
    if tag:
        body += cc_tag(0, h + 13, w)
        h += 23
    return '<svg class="%s" viewBox="0 0 %s %s" role="img" aria-label="Gildwerk">%s</svg>' % (cls, f(w), f(h), body)


def inline_mark(cls="mk", size=None, op=(0.7, 0.4)):
    st = ' style="width:%spx;height:%spx"' % (size, size) if size else ""
    return '<svg class="%s"%s viewBox="0 0 86 86" aria-hidden="true">%s</svg>' % (cls, st, cc_mark(op=op))


# ---------------------------------------------------------------- Farben
def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(h):
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = hex_rgb(h)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contrast(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def grade(c):
    return "AAA" if c >= 7 else "AA" if c >= 4.5 else "AA+" if c >= 3 else "–"


def hsl(h):
    r, g, b = (x / 255 for x in hex_rgb(h))
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    return "%d° %d%% %d%%" % (round(hh * 360) % 360, round(s * 100), round(l * 100))


PRIMARY = [
    ("Mint", "Mint", "#7DFF9A", "Signalfarbe auf dunkel: Logo, aktive Elemente, Hauptknopf.", "Signal colour on dark: logo, active elements, primary button."),
    ("Mint dunkel", "Mint dark", "#0F8A4F", "Akzent auf hell: Logo, Symbole, Rahmen.", "Accent on light: logo, icons, borders."),
    ("Mint tief", "Mint deep", "#0A6B3C", "Schrift und Links auf hell, Unterzeile auf hell.", "Text and links on light, tagline on light."),
    ("Mint hell", "Mint light", "#AEFFC0", "Links und Hover auf dunkel.", "Links and hover on dark."),
    ("Tinte", "Ink", "#111214", "Grund dunkel, Schrift auf Mint.", "Dark ground, text on mint."),
]
NEUTRAL_D = [("Seite", "Page", "#111214"), ("Tiefe", "Deep", "#16171A"), ("Fläche", "Panel", "#1C1D21"), ("Fläche 2", "Panel 2", "#232529"),
             ("Linie", "Line", "#2D3035"), ("Linie 2", "Line 2", "#3C4047"), ("Text leise", "Text low", "#777E88"),
             ("Text mittel", "Text mid", "#A8AEB7"), ("Text", "Text", "#E4E7EB")]
NEUTRAL_L = [("Seite", "Page", "#EEF1F5"), ("Tiefe", "Deep", "#FCFDFE"), ("Fläche", "Panel", "#FFFFFF"), ("Fläche 2", "Panel 2", "#F4F6F9"),
             ("Linie", "Line", "#E3E6EA"), ("Linie 2", "Line 2", "#CFD3D9"), ("Text leise", "Text low", "#7B818A"),
             ("Text mittel", "Text mid", "#4D535B"), ("Text", "Text", "#14171B")]
STATUS = [("Gut", "Good", "#6FDC95", "#12803E"), ("Warnung", "Warning", "#FFC65C", "#8A6300"),
          ("Fehler", "Error", "#FF6B5E", "#C42B1F"), ("Herz (Credit)", "Heart (credit)", "#E0245E", "#E0245E")]


def swatch(name_de, name_en, hx, note_de="", note_en="", big=False):
    on = "#111214" if lum(hx) > 0.25 else "#ffffff"
    cd, cl = contrast(hx, "#111214"), contrast(hx, "#FFFFFF")
    r, g, b = hex_rgb(hx)
    return ('<div class="sw%s"><button class="chip" style="background:%s;color:%s" data-copy="%s" title="HEX kopieren">'
            '<b>%s</b><span>%s</span></button><dl>'
            '<dt>HEX</dt><dd><code>%s</code></dd><dt>RGB</dt><dd><code>%d %d %d</code></dd><dt>HSL</dt><dd><code>%s</code></dd>'
            '<dt>%s</dt><dd><code>%.1f:1</code> <i class="g">%s</i></dd><dt>%s</dt><dd><code>%.1f:1</code> <i class="g">%s</i></dd></dl>%s</div>') % (
        " big" if big else "", hx, on, hx, L(name_de, name_en), hx, hx, r, g, b, hsl(hx),
        L("auf #111214", "on #111214"), cd, grade(cd), L("auf Weiss", "on white"), cl, grade(cl),
        P(note_de, note_en, "p", "note") if note_de else "")


# ---------------------------------------------------------------- Symbole aus dem Portal (24er-Raster, Strich 1.7)
ICONS = {
    "home": "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10",
    "bug": "M9 7a3 3 0 0 1 6 0M7 10h10v5a5 5 0 0 1-10 0zM12 10v10M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2",
    "layers": "M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5",
    "bulb": "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z",
    "book": "M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 1h13v-3",
    "box": "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    "chat": "M4 5h16v11H9l-5 4z",
    "team": "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c2 .7 3.2 2.5 3.5 5.2",
    "search": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    "bell": "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4",
    "flask": "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9",
    "spark": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
    "check": "M5 12.5l4.5 4.5L19 7.5",
    "globe": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9z",
}
ICON_NAMES = {"home": ("Start", "Home"), "bug": ("Fehler", "Bugs"), "layers": ("Builds", "Builds"), "bulb": ("Ideen", "Ideas"),
              "book": ("Geschichte", "Story"), "box": ("Assets", "Assets"), "chat": ("Chat", "Chat"), "team": ("Team", "Team"),
              "search": ("Suche", "Search"), "bell": ("Meldungen", "Alerts"), "flask": ("Tests", "Tests"), "spark": ("Agenten", "Agents"),
              "check": ("Erledigt", "Done"), "globe": ("Sprache", "Language")}


def ico(name, cls="ic"):
    return '<svg class="%s" viewBox="0 0 24 24" aria-hidden="true"><path d="%s"/></svg>' % (cls, ICONS[name])


# ---------------------------------------------------------------- Grafiken
def construction_svg():
    """Konstruktion der Bildmarke im 96er-Raster."""
    o = ['<svg class="constr" viewBox="-26 -16 150 128" role="img" aria-label="Konstruktion">']
    o.append('<g class="c-grid">')
    for i in range(0, 97, 4):
        o.append('<line x1="%d" y1="0" x2="%d" y2="96"/><line x1="0" y1="%d" x2="96" y2="%d"/>' % (i, i, i, i))
    o.append('</g><g class="c-mod">')
    for i in (8, 28, 48, 68, 88):
        o.append('<line x1="%d" y1="-6" x2="%d" y2="102"/><line x1="-6" y1="%d" x2="102" y2="%d"/>' % (i, i, i, i))
    o.append('</g><g class="c-iso">')
    for cy in (28, 48, 68):
        for k in (-0.5, 0.5):
            o.append('<line x1="-6" y1="%s" x2="102" y2="%s"/>' % (f(cy + k * (-6 - 8)), f(cy + k * (102 - 8))))
    o.append("</g>")
    o.append('<rect class="c-box" x="0" y="0" width="96" height="96"/>')
    o.append('<g class="lg-m c-mark">%s</g>' % geo.mark_svg_body("currentColor", "currentColor", "currentColor", 0.7, 0.4))
    # Mittellinien der Rauten
    o.append('<g class="c-center">')
    for cy in (28, 48, 68):
        o.append('<polygon points="%s"/>' % geo.pts(geo.rhomb(cy)))
    o.append('</g>')
    o.append('<g class="c-dim">'
             '<line x1="8" y1="-8" x2="88" y2="-8"/><text x="48" y="-10">2a = 80</text>'
             '<line x1="100" y1="8" x2="100" y2="48"/><text x="102" y="30" class="v">2u = 40</text>'
             '<line x1="100" y1="48" x2="100" y2="68"/><text x="102" y="60" class="v">u</text>'
             '<line x1="-8" y1="28" x2="-8" y2="48"/><text x="-10" y="40" class="vl">u = 20</text>'
             '<text x="58" y="25" class="lab">r 6</text><text x="2" y="105" class="lab">26.57° · 2:1</text>'
             '<text x="62" y="105" class="lab">s = 6 · g = 3</text></g>')
    o.append("</svg>")
    return "".join(o)


def clearzone_svg():
    w, h = B.MV + 26 + B.WORD_W, B.MV
    u = 20 * B.MV / 86  # Schichtabstand im sichtbaren Massstab
    x = 20.0
    body = ('<rect class="cz-zone" x="%s" y="%s" width="%s" height="%s"/>' % (f(-x), f(-x), f(w + 2 * x), f(h + 2 * x)) +
            '<rect class="cz-box" x="0" y="0" width="%s" height="%s"/>' % (f(w), f(h)) + cc_mark() + cc_word(B.MV + 26, B.MV / 2 - 20))
    for (px, py) in ((-x, -x), (w, -x), (-x, h), (w, h)):
        body += '<rect class="cz-x" x="%s" y="%s" width="%s" height="%s"/><text class="cz-t" x="%s" y="%s">x</text>' % (
            f(px), f(py), f(x), f(x), f(px + x / 2), f(py + x / 2 + 4))
    return '<svg class="clear" viewBox="%s %s %s %s" role="img" aria-label="Schutzzone">%s</svg>' % (
        f(-x - 6), f(-x - 6), f(w + 2 * x + 12), f(h + 2 * x + 12), body)


def entity_svg(seed=7):
    """«Entität»: Partikel-Figur als Maskottchen der Agenten (statische Annäherung an die Figur im Portal)."""
    import math
    import random
    rnd = random.Random(seed)
    pts = []
    for _ in range(420):          # Kopf
        t, p = rnd.uniform(0, 2 * math.pi), math.acos(rnd.uniform(-1, 1))
        r = 34 * (0.92 + rnd.random() * 0.08)
        x, y, z = r * math.sin(p) * math.cos(t), r * math.cos(p), r * math.sin(p) * math.sin(t)
        if z > -6:
            pts.append((100 + x, 70 + y * 1.05, z))
    for _ in range(520):          # Schultern / Körper
        t = rnd.uniform(0, math.pi)
        yy = rnd.uniform(0, 1)
        wdt = 42 + 32 * yy ** 0.6
        x = math.cos(t) * wdt
        y = 118 + yy * 70
        z = math.sin(t) * 30
        pts.append((100 + x, y, z))
    out = ['<svg class="entity" viewBox="0 0 200 200" role="img" aria-label="Entität"><defs><radialGradient id="eglow" cx=".5" cy=".42" r=".5">'
           '<stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>'
           '<linearGradient id="efade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
           '<mask id="emask"><rect width="200" height="200" fill="url(#efade)"/></mask></defs>'
           '<rect width="200" height="200" fill="url(#eglow)"/><g fill="currentColor" mask="url(#emask)">']
    for x, y, z in sorted(pts, key=lambda p: p[2]):
        a = 0.25 + 0.75 * (z + 34) / 68
        out.append('<circle cx="%s" cy="%s" r="%s" opacity="%s"/>' % (f(x), f(y), f(0.7 + 0.6 * max(0, z) / 34), f(max(0.12, min(1, a)))))
    out.append('</g><g class="eye"><rect x="84" y="66" width="9" height="4" rx="2"/><rect x="107" y="66" width="9" height="4" rx="2"/></g></svg>')
    return "".join(out)


def wrong(kind):
    """Falsch-Beispiele der Bildmarke/Kombination."""
    lk = cc_mark() + cc_word(112, 23)
    vb = '0 -20 412 126'
    if kind == "stretch":
        g = '<g transform="translate(0 10) scale(1.35 .75)">%s</g>' % lk
        vb = '0 -10 560 100'
    elif kind == "rotate":
        g = '<g transform="rotate(-12 206 43)">%s</g>' % lk
    elif kind == "color":
        g = '<g style="--lg-top:#ff8a1e;--lg-word:#ff8a1e">%s</g>' % lk
    elif kind == "layers":
        g = '<g class="lg-m">%s</g>%s' % (B.mark(dict(top="currentColor", layer="currentColor", op=(1, 1)), 0, 0).replace(
            '<polygon', '<polygon opacity=".35"', 1), cc_word(112, 23))
    elif kind == "effects":
        g = ('<defs><filter id="wsh" x="-20%%" y="-20%%" width="140%%" height="160%%"><feDropShadow dx="6" dy="8" stdDeviation="4" flood-color="#000" flood-opacity=".8"/></filter>'
             '<linearGradient id="wgr" x1="0" x2="1"><stop offset="0" stop-color="#ff4fd8"/><stop offset="1" stop-color="#3fd0ff"/></linearGradient></defs>'
             '<g filter="url(#wsh)">%s%s</g>') % (B.mark(dict(top="url(#wgr)", layer="url(#wgr)", op=(0.7, 0.4)), 0, 0), cc_word(112, 23))
    elif kind == "font":
        g = cc_mark() + '<text x="112" y="62" class="wfont">Gildwerk</text>'
    elif kind == "contrast":
        g = '<rect x="-20" y="-20" width="452" height="126" fill="#ffffff"/><g style="--lg-top:#7dff9a;--lg-word:#c8ffd4">%s</g>' % lk
    elif kind == "order":
        g = cc_word(0, 23) + cc_mark(326, 0)
    else:
        raise KeyError(kind)
    return '<svg viewBox="%s" class="wrongsvg" aria-hidden="true">%s</svg>' % (vb, g)


# ---------------------------------------------------------------- CSS
CSS = r"""
:root, html[data-theme="dark"] {
  color-scheme: dark;
  --page:#111214; --deep:#16171a; --panel:#1c1d21; --panel2:#232529; --line:#2d3035; --line2:#3c4047;
  --text:#e4e7eb; --mid:#a8aeb7; --low:#777e88; --accent:#7dff9a; --accent-hi:#aeffc0; --on-accent:#111214;
  --good:#6fdc95; --warn:#ffc65c; --bad:#ff6b5e; --heart:#e0245e; --dot:#ffffff0d;
  --lg-top:#7dff9a; --lg-word:#e4e7eb; --lg-tag:#7dff9a;
  --shadow:0 1px 2px #0006, 0 0 0 1px #ffffff06; --glow:0 0 18px color-mix(in srgb, var(--accent) 25%, transparent);
  --btn:var(--accent); --btn-hover:color-mix(in srgb, var(--accent) 82%, #fff); --btn-line:var(--accent);
}
html[data-theme="light"] {
  color-scheme: light;
  --page:#eef1f5; --deep:#fcfdfe; --panel:#ffffff; --panel2:#f4f6f9; --line:#e3e6ea; --line2:#cfd3d9;
  --text:#14171b; --mid:#4d535b; --low:#7b818a; --accent:#0f8a4f; --accent-hi:#0a6b3c; --on-accent:#ffffff;
  --good:#12803e; --warn:#8a6300; --bad:#c42b1f; --dot:transparent;
  --lg-top:#0f8a4f; --lg-word:#14171b; --lg-tag:#0a6b3c;
  --shadow:0 1px 2px #0a0d110f, 0 0 0 1px #0a0d1108; --glow:none;
  --btn:#d6f5df; --btn-hover:#c4efd1; --btn-line:#8fd9a6;
}
:root {
  --sans:"Geist","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;
  --display:"Geist","Segoe UI Variable Display","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;
  --mono:"Geist Mono","Cascadia Mono","JetBrains Mono",ui-monospace,Consolas,monospace;
}
html[data-lang="de"] .en, html[data-lang="en"] .de { display:none !important; }
* { box-sizing:border-box; }
html { scroll-behavior:smooth; scroll-padding-top:76px; }
body { margin:0; background:var(--page); color:var(--text); font:15px/1.6 var(--sans); -webkit-font-smoothing:antialiased; }
a { color:var(--accent-hi); text-underline-offset:3px; }
code, kbd { font-family:var(--mono); font-size:.92em; }
h1,h2,h3,h4 { margin:0; font-family:var(--display); color:var(--text); }
h2 { font-size:30px; font-weight:560; letter-spacing:-.025em; line-height:1.15; }
h3 { font-size:18px; font-weight:600; letter-spacing:-.01em; margin:34px 0 10px; }
h4 { font-size:14px; font-weight:600; margin:0 0 6px; }
p { margin:0 0 12px; max-width:72ch; }
.muted { color:var(--mid); } .small { font-size:13px; }
.lbl { font:500 11px var(--mono); letter-spacing:.1em; text-transform:uppercase; color:var(--low); }
.lbl::before { content:"// "; color:var(--accent); }

/* Aufbau wie im Portal: Seitenleiste + Inhaltsfeld */
.layout { display:grid; grid-template-columns:250px minmax(0,1fr); min-height:100vh;
  background-image:radial-gradient(var(--dot) 1px, transparent 1.2px); background-size:18px 18px; background-attachment:fixed; }
.side { position:sticky; top:0; height:100vh; overflow:auto; padding:0 12px 16px; display:flex; flex-direction:column; scrollbar-width:thin; }
.side .brandrow { display:flex; align-items:center; gap:11px; height:65px; padding:0 10px; margin:0 -12px 12px; border-bottom:1px solid var(--line); text-decoration:none; color:inherit; }
.side .brandrow svg { width:30px; height:30px; flex:none; }
.side .brandrow b { font:600 15px var(--mono); letter-spacing:.16em; display:block; line-height:1.1; }
.side .brandrow span { font:500 10px var(--mono); letter-spacing:.14em; color:var(--accent); text-transform:uppercase; }
.toc a { display:flex; gap:10px; align-items:baseline; padding:6px 10px; border-radius:8px; color:var(--mid); text-decoration:none; font-size:13.5px; }
.toc a i { font:500 11px var(--mono); color:var(--low); font-style:normal; width:18px; }
.toc a:hover { background:var(--panel2); color:var(--text); }
.toc a.on { background:var(--panel); color:var(--text); box-shadow:var(--shadow); font-weight:550; }
.toc a.on i { color:var(--accent); }
.side .credit { margin-top:auto; padding:14px 10px 0; font-size:11.5px; color:var(--low); }
.col { margin:8px 8px 8px 0; background:var(--deep); border:1px solid var(--line); border-radius:14px; box-shadow:var(--shadow); min-width:0; overflow:clip; }
.topbar { position:sticky; top:0; z-index:5; height:56px; display:flex; align-items:center; gap:10px; padding:0 22px 0 26px;
  background:color-mix(in srgb, var(--deep) 86%, transparent); backdrop-filter:blur(10px); border-bottom:1px solid var(--line); }
.crumb { font:500 12.5px var(--mono); color:var(--low); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.crumb::before { content:">_ "; color:var(--accent); }
.crumb b { color:var(--text); font-weight:500; }
.topbar .r { margin-left:auto; display:flex; gap:8px; align-items:center; }
.seg { display:inline-flex; border:1px solid var(--line2); border-radius:8px; background:var(--panel2); padding:2px; gap:2px; }
.seg button { font:500 12.5px var(--sans); border:0; background:transparent; color:var(--mid); padding:4px 10px; border-radius:6px; cursor:pointer; }
.seg button.on { background:var(--panel); color:var(--text); box-shadow:var(--shadow); }
.tbic { width:32px; height:32px; display:inline-grid; place-items:center; border:1px solid var(--line2); border-radius:8px; background:var(--panel); color:var(--mid); cursor:pointer; }
.tbic:hover { color:var(--text); background:var(--panel2); }
.tbic svg { width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
main { padding:0 44px 60px; max-width:1180px; }
section { padding:64px 0 26px; border-bottom:1px solid var(--line); }
section:last-of-type { border-bottom:0; }
.shead { display:grid; gap:10px; margin-bottom:26px; }
.shead p { color:var(--mid); font-size:16px; }

/* Titel */
.hero { padding:56px 0 46px; display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); gap:30px; align-items:center; border-bottom:1px solid var(--line); }
.hero .logo { width:min(100%,520px); height:auto; display:block; }
.hero .claim { font:560 clamp(30px,4vw,44px)/1.12 var(--display); letter-spacing:-.03em; margin:34px 0 14px; max-width:20ch; }
.hero .claim em { font-style:normal; color:var(--accent); }
.hero .meta { display:flex; gap:18px; flex-wrap:wrap; font:500 12px var(--mono); color:var(--low); }
.hero .art svg { width:100%; height:auto; display:block; }

/* Raster und Karten */
.grid { display:grid; gap:14px; }
.g2 { grid-template-columns:repeat(2,minmax(0,1fr)); } .g3 { grid-template-columns:repeat(3,minmax(0,1fr)); } .g4 { grid-template-columns:repeat(4,minmax(0,1fr)); }
.card { background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:18px 18px 14px; min-width:0; }
.card > .lbl { display:block; margin-bottom:8px; }
.card p:last-child { margin-bottom:0; }
.val b { display:block; font-size:16px; margin:4px 0 6px; }
.val .n { font:500 12px var(--mono); color:var(--accent); }
.quote { border-left:3px solid var(--accent); padding:4px 0 4px 18px; font:500 19px/1.45 var(--display); letter-spacing:-.01em; max-width:62ch; margin:0 0 8px; }
.tags { display:flex; flex-wrap:wrap; gap:8px; margin:4px 0 0; padding:0; list-style:none; }
.tags li { font:500 12px var(--mono); padding:3px 9px; border:1px solid var(--line2); border-radius:6px; background:var(--panel2); color:var(--mid); }
.isnot { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.isnot ul { margin:0; padding-left:18px; } .isnot li { margin:3px 0; }
.ok, .no { font:600 12px var(--mono); letter-spacing:.06em; }
.ok { color:var(--good); } .no { color:var(--bad); }
.tone { display:grid; grid-template-columns:150px 1fr 1fr; border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--panel); }
.tone > div { padding:12px 14px; border-top:1px solid var(--line); font-size:14px; }
.tone > div:nth-child(-n+3) { border-top:0; background:var(--panel2); font:500 11px var(--mono); letter-spacing:.08em; text-transform:uppercase; color:var(--low); }
.tone .k { font-weight:600; color:var(--mid); font-size:13px; }

/* Logo */
.stage { border-radius:12px; border:1px solid var(--line); display:grid; place-items:center; padding:34px 24px; min-height:180px; position:relative; }
.stage.dk { background:#111214; --lg-top:#7dff9a; --lg-word:#e4e7eb; --lg-tag:#7dff9a; }
.stage.lt { background:#ffffff; --lg-top:#0f8a4f; --lg-word:#14171b; --lg-tag:#0a6b3c; border-color:#e3e6ea; }
.stage.mt { background:#7dff9a; --lg-top:#111214; --lg-word:#111214; --lg-tag:#111214; border-color:transparent; }
.stage.ph { background:radial-gradient(circle at 20% 30%, #3b2a6b, transparent 55%), radial-gradient(circle at 80% 70%, #0f5e5a, transparent 50%), linear-gradient(135deg,#1a1033,#08262b);
  --lg-top:#fff; --lg-word:#fff; --lg-tag:#fff; }
.stage.gr { background:#777e88; --lg-top:#7dff9a; --lg-word:#e4e7eb; }
.stage.busy { background:repeating-linear-gradient(45deg,#7dff9a 0 12px,#2fe0c8 12px 24px,#ffc65c 24px 36px); --lg-top:#0f8a4f; --lg-word:#14171b; }
.stage img, .stage svg.logo { max-width:100%; height:auto; display:block; }
.stage .cap { position:absolute; left:12px; bottom:9px; font:500 11px var(--mono); color:#777e88; }
.stage.lt .cap, .stage.mt .cap { color:#4d535b; }
.stage .verdict { position:absolute; right:10px; top:9px; font:700 12px var(--mono); padding:2px 8px; border-radius:6px; }
.verdict.y { background:#12803e; color:#fff; } .verdict.n { background:#c42b1f; color:#fff; }
.lg-m { color:var(--lg-top); } .lg-w { color:var(--lg-word); } .lg-t { color:var(--lg-tag); }
.constrwrap { display:grid; grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); gap:24px; align-items:start; }
.constr { width:100%; height:auto; background:var(--panel); border:1px solid var(--line); border-radius:12px; }
.constr .c-grid line { stroke:var(--line); stroke-width:.25; }
.constr .c-mod line { stroke:var(--line2); stroke-width:.4; stroke-dasharray:1.5 1.5; }
.constr .c-iso line { stroke:var(--accent); stroke-width:.3; stroke-opacity:.35; stroke-dasharray:2 1.2; }
.constr .c-box { fill:none; stroke:var(--low); stroke-width:.35; stroke-dasharray:2 1.5; }
.constr .c-mark { opacity:.55; }
.constr .c-center polygon { fill:none; stroke:var(--text); stroke-width:.35; stroke-dasharray:.8 .8; }
.constr .c-dim line { stroke:var(--accent); stroke-width:.4; }
.constr .c-dim text { font:500 3.4px var(--mono); fill:var(--mid); text-anchor:middle; }
.constr .c-dim text.v { text-anchor:start; } .constr .c-dim text.vl { text-anchor:end; } .constr .c-dim text.lab { text-anchor:start; fill:var(--low); }
.specs { width:100%; border-collapse:collapse; font-size:14px; }
.specs th, .specs td { text-align:left; padding:7px 10px; border-bottom:1px solid var(--line); vertical-align:top; }
.specs th { font:500 11px var(--mono); letter-spacing:.07em; text-transform:uppercase; color:var(--low); }
.specs td code { color:var(--accent-hi); }
.clear { width:100%; max-width:640px; height:auto; display:block; margin:0 auto; }
.clear .cz-zone { fill:color-mix(in srgb, var(--accent) 8%, transparent); stroke:var(--accent); stroke-width:.8; stroke-dasharray:3 2; }
.clear .cz-box { fill:none; stroke:var(--low); stroke-width:.5; stroke-dasharray:2 2; }
.clear .cz-x { fill:color-mix(in srgb, var(--accent) 20%, transparent); }
.clear .cz-t { font:600 9px var(--mono); fill:var(--accent); text-anchor:middle; }
.sizes { display:flex; flex-wrap:wrap; gap:26px; align-items:flex-end; }
.sizes figure { margin:0; display:grid; gap:8px; justify-items:start; }
.sizes figcaption { font:500 11.5px var(--mono); color:var(--low); }
.pix { image-rendering:pixelated; }
.wrongsvg { width:100%; height:auto; display:block; }
.wrongsvg .wfont { font:italic 400 46px Georgia,"Times New Roman",serif; fill:var(--lg-word); }
.vargrid .stage { min-height:150px; padding:28px 22px 34px; }
.vargrid img { max-height:110px; }

/* Farben */
.sws { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:14px; }
.sw { background:var(--panel); border:1px solid var(--line); border-radius:12px; overflow:hidden; }
.sw .chip { all:unset; box-sizing:border-box; display:flex; flex-direction:column; justify-content:flex-end; width:100%; height:96px; padding:12px 14px; cursor:copy; }
.sw.big .chip { height:140px; }
.sw .chip b { font-size:15px; font-weight:600; } .sw .chip span { font:500 12px var(--mono); opacity:.85; }
.sw .chip:focus-visible { outline:2px solid var(--accent); outline-offset:-4px; }
.sw dl { display:grid; grid-template-columns:auto 1fr; gap:2px 10px; margin:0; padding:10px 14px 4px; font-size:12.5px; }
.sw dt { color:var(--low); font:500 11px var(--mono); padding-top:2px; } .sw dd { margin:0; }
.sw .g { font:600 10.5px var(--mono); font-style:normal; color:var(--mid); border:1px solid var(--line2); border-radius:5px; padding:0 5px; margin-left:4px; }
.sw .note { font-size:12.5px; color:var(--mid); padding:0 14px 12px; margin:6px 0 0; }
.mini { display:grid; grid-template-columns:repeat(9,minmax(0,1fr)); border-radius:10px; overflow:hidden; border:1px solid var(--line); }
.mini button { all:unset; cursor:copy; height:74px; padding:8px; display:flex; flex-direction:column; justify-content:flex-end; font:500 10.5px var(--mono); }
.mini button b { font:600 11.5px var(--sans); }
.ratio { display:flex; height:56px; border-radius:10px; overflow:hidden; border:1px solid var(--line); }
.ratio div { display:flex; align-items:flex-end; padding:8px 8px; font:500 11px var(--mono); overflow:hidden; white-space:nowrap; min-width:0; }
.ctab { width:100%; border-collapse:collapse; font-size:13.5px; }
.ctab td, .ctab th { padding:8px 10px; border-bottom:1px solid var(--line); text-align:left; }
.ctab th { font:500 11px var(--mono); letter-spacing:.07em; text-transform:uppercase; color:var(--low); }
.ctab .s { display:inline-block; padding:3px 10px; border-radius:6px; font-weight:600; }
.ctab .r { font-family:var(--mono); }
.copied { position:fixed; left:50%; bottom:24px; transform:translateX(-50%); background:var(--panel); border:1px solid var(--line2); border-radius:10px; padding:8px 14px; font:500 13px var(--mono); box-shadow:var(--shadow); z-index:30; }

/* Typografie */
.spec { background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:22px; overflow:hidden; }
.spec .big { font:500 76px/1 var(--display); letter-spacing:-.04em; }
.spec .abc { font-size:18px; color:var(--mid); word-break:break-all; margin-top:10px; }
.spec.mono .big { font-family:var(--mono); letter-spacing:-.02em; font-weight:500; }
.spec.mono .abc { font-family:var(--mono); }
.scale { border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--panel); }
.scale > div { display:grid; grid-template-columns:130px minmax(0,1fr) 190px; gap:14px; align-items:baseline; padding:14px 18px; border-top:1px solid var(--line); }
.scale > div:first-child { border-top:0; }
.scale .m { font:500 11.5px var(--mono); color:var(--low); }
.scale .x { min-width:0; overflow-wrap:anywhere; }
.wm-show svg { width:100%; max-width:560px; height:auto; display:block; }
.tnum { font-variant-numeric:tabular-nums; }

/* Symbole */
.icons { display:grid; grid-template-columns:repeat(auto-fill,minmax(104px,1fr)); gap:10px; }
.icons figure { margin:0; background:var(--panel); border:1px solid var(--line); border-radius:10px; padding:16px 8px 10px; display:grid; justify-items:center; gap:8px; }
.icons figcaption { font:500 11px var(--mono); color:var(--low); }
.ic { width:24px; height:24px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; color:var(--text); }
.icgrid { width:100%; max-width:260px; height:auto; background:var(--panel); border:1px solid var(--line); border-radius:12px; }
.icgrid .gl { stroke:var(--line); stroke-width:.06; } .icgrid .safe { fill:none; stroke:var(--accent); stroke-width:.08; stroke-dasharray:.3 .3; }
.icgrid .p { fill:none; stroke:var(--text); stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }

/* Bildsprache */
.art { background:var(--panel); border:1px solid var(--line); border-radius:12px; overflow:hidden; }
.art svg, .art img { display:block; width:100%; height:auto; }
.entity { color:var(--accent); width:100%; max-width:260px; height:auto; display:block; margin:0 auto; }
.entity .eye rect { fill:var(--text); }
.motifs { display:flex; flex-wrap:wrap; gap:10px; }
.motif { font:500 14px var(--mono); padding:8px 12px; border:1px solid var(--line2); border-radius:8px; background:var(--panel2); }
.motif .a { color:var(--accent); }

/* UI */
.ui { background:var(--deep); border:1px solid var(--line); border-radius:12px; padding:20px; }
.ui .row { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
.ui .row + .row { margin-top:14px; }
.btn { font:500 13px var(--sans); border-radius:8px; padding:6px 13px; background:var(--panel); border:1px solid var(--line2); color:var(--text); cursor:pointer; display:inline-flex; gap:6px; align-items:center; }
.btn:hover { background:var(--panel2); }
.btn.primary { background:var(--btn); border-color:var(--btn-line); color:var(--on-accent); font-weight:600; }
html[data-theme="light"] .btn.primary { color:#0a3d22; }
.btn.primary:hover { background:var(--btn-hover); box-shadow:var(--glow); }
.btn.ghost { background:transparent; border-color:transparent; color:var(--mid); }
.btn.danger { background:transparent; border-color:color-mix(in srgb, var(--bad) 45%, transparent); color:var(--bad); }
.btn.small { padding:4px 10px; font-size:12.5px; }
.btn svg { width:15px; height:15px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.badge { font:500 11.5px/1.5 var(--mono); border-radius:6px; padding:1px 7px; border:1px solid var(--line2); background:var(--panel2); color:var(--mid); }
.badge.good { color:var(--good); border-color:color-mix(in srgb, var(--good) 40%, transparent); background:color-mix(in srgb, var(--good) 9%, transparent); }
.badge.warn { color:var(--warn); border-color:color-mix(in srgb, var(--warn) 40%, transparent); background:color-mix(in srgb, var(--warn) 9%, transparent); }
.badge.bad { color:var(--bad); border-color:color-mix(in srgb, var(--bad) 40%, transparent); background:color-mix(in srgb, var(--bad) 8%, transparent); }
.badge.acc { color:var(--accent); border-color:color-mix(in srgb, var(--accent) 40%, transparent); background:color-mix(in srgb, var(--accent) 9%, transparent); }
.field { display:grid; gap:5px; } .field span { font:500 12.5px var(--sans); color:var(--mid); }
.field input { font:14px var(--sans); background:var(--panel); border:1px solid var(--line2); border-radius:8px; color:var(--text); padding:7px 10px; width:100%; }
.field input:focus, .field input.focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent); }
.uicard { background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:16px; }
.uicard h4 { font-size:15px; font-weight:550; margin-bottom:4px; }
.navdemo { display:grid; gap:2px; width:220px; }
.navdemo a { display:flex; gap:10px; align-items:center; padding:6px 10px; border-radius:8px; color:var(--mid); text-decoration:none; font-size:13.5px; }
.navdemo a .ic { width:16px; height:16px; color:inherit; opacity:.8; }
.navdemo a.on { background:var(--panel); color:var(--text); font-weight:550; box-shadow:var(--shadow); }
.navdemo a.on .ic { color:var(--accent); opacity:1; }
.navdemo .grp { font:500 10.5px var(--mono); letter-spacing:.1em; text-transform:uppercase; color:var(--low); padding:8px 10px 4px; }
.navdemo .grp::before { content:"// "; color:var(--accent); }
.navdemo .cnt { margin-left:auto; font:600 10.5px var(--mono); background:var(--accent); color:var(--on-accent); border-radius:6px; padding:1px 6px; }
.toastdemo { display:inline-flex; gap:10px; align-items:center; background:var(--panel); border:1px solid var(--line2); border-left:3px solid var(--good); border-radius:10px; padding:10px 14px; box-shadow:var(--shadow); font-size:13.5px; }

/* Anwendungen */
.mock { border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--page); }
.mock .mtop { display:flex; align-items:center; height:56px; border-bottom:1px solid var(--line); background:var(--deep); }
.mock .mbrand { display:flex; align-items:center; gap:11px; width:240px; height:100%; padding:0 18px; border-right:1px solid var(--line); background:var(--page); }
.mock .mbrand svg { width:30px; height:30px; }
.mock .mbrand b { font:600 15px var(--mono); letter-spacing:.16em; display:block; line-height:1.1; }
.mock .mbrand span { font:500 10px var(--mono); letter-spacing:.14em; color:var(--accent); }
.mock .mcrumb { padding:0 20px; font:500 12.5px var(--mono); color:var(--low); }
.mock .mcrumb::before { content:">_ "; color:var(--accent); }
.mock .mcrumb b { color:var(--text); font-weight:500; font-family:var(--sans); font-size:14px; margin-left:6px; }
.mock .mr { margin-left:auto; padding-right:16px; display:flex; gap:8px; }
.mock .mbody { display:grid; grid-template-columns:240px 1fr; min-height:150px; }
.mock .mbody .navdemo { width:auto; padding:10px; }
.mock .mbody .mc { padding:18px; background:var(--deep); }
.wiki .mtop { padding:0 18px; gap:12px; }
.wiki .wb { display:flex; align-items:center; gap:10px; }
.wiki .wb svg { width:32px; height:32px; }
.wiki .wb b { font:700 16px var(--sans); letter-spacing:.12em; display:block; line-height:1.05; }
.wiki .wb small { font:600 10.5px var(--mono); letter-spacing:.2em; color:var(--accent); }
.wiki .ws { margin-left:auto; display:flex; align-items:center; gap:8px; border:1px solid var(--line2); background:var(--panel); border-radius:8px; padding:6px 10px; color:var(--low); font-size:13px; width:min(320px,40%); }
.wiki .ws svg { width:15px; height:15px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; }
.phone { width:250px; height:500px; border-radius:38px; background:#000; padding:10px; box-shadow:0 0 0 2px #3c4047, 0 20px 50px #0008; margin:0 auto; }
.phone .scr { height:100%; border-radius:29px; overflow:hidden; background:linear-gradient(160deg,#1d3b4f,#2c1d4a 55%,#0f2a2a); padding:48px 12px 16px; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px 6px; align-content:start; }
.phone .app { display:grid; justify-items:center; gap:5px; font:500 9.5px var(--sans); color:#fff; text-shadow:0 1px 2px #0008; }
.phone .app i { width:42px; height:42px; border-radius:11px; background:#ffffff2a; display:block; }
.phone .app img { width:42px; height:42px; border-radius:11px; display:block; }
.dock { display:flex; align-items:center; gap:12px; padding:12px 14px; border-bottom:1px solid var(--line); font-size:13.5px; }
.dock img { width:36px; height:36px; border-radius:8px; }
.dock .nm b { display:block; } .dock .nm span { font:500 11.5px var(--mono); color:var(--low); }
.dock .st { margin-left:auto; display:flex; gap:8px; align-items:center; }
.credit-demo { display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
.heart { color:var(--heart); }
.files { width:100%; border-collapse:collapse; font-size:13.5px; }
.files td, .files th { text-align:left; padding:7px 10px; border-bottom:1px solid var(--line); vertical-align:middle; }
.files th { font:500 11px var(--mono); letter-spacing:.07em; text-transform:uppercase; color:var(--low); position:sticky; top:56px; background:var(--deep); }
.files td.sz { font-family:var(--mono); color:var(--low); white-space:nowrap; text-align:right; }
.files td.pv { width:64px; } .files td.pv img.dkp { background:#111214; } .files td.pv img { max-width:56px; max-height:34px; display:block; background:repeating-conic-gradient(var(--panel2) 0 25%, var(--panel) 0 50%) 0 0/10px 10px; border-radius:4px; }
.files .grp td { background:var(--panel2); font:600 12px var(--mono); letter-spacing:.06em; text-transform:uppercase; color:var(--mid); }
.files a { word-break:break-all; }
footer.foot { padding:28px 44px 34px; border-top:1px solid var(--line); color:var(--low); font-size:13px; display:flex; flex-wrap:wrap; gap:10px 20px; }
footer.foot a { color:inherit; }
.skip { position:absolute; left:-999px; } .skip:focus { left:12px; top:12px; z-index:50; background:var(--panel); padding:8px 12px; border-radius:8px; }

/* Handy und Tablet */
@media (max-width: 1100px) {
  .g4 { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .constrwrap { grid-template-columns:1fr; }
}
@media (max-width: 900px) {
  .layout { grid-template-columns:minmax(0,1fr); background-image:none; }
  .side, .col { min-width:0; }
  .hero .art { max-width:340px; }
  .side { position:sticky; top:0; z-index:20; height:auto; padding:0; background:var(--deep); border-bottom:1px solid var(--line); overflow:visible; }
  .side .brandrow { height:52px; margin:0; padding:0 14px; border:0; }
  .side .credit { display:none; }
  .toc { display:flex; overflow-x:auto; gap:4px; padding:0 10px 8px; scrollbar-width:none; }
  .toc a { white-space:nowrap; padding:5px 10px; font-size:13px; flex:none; }
  .col { margin:0; border:0; border-radius:0; box-shadow:none; }
  .topbar { position:fixed; top:6px; right:8px; height:auto; padding:0; border:0; background:transparent; backdrop-filter:none; z-index:25; }
  .topbar .crumb { display:none; }
  html { scroll-padding-top:110px; }
  main { padding:0 18px 40px; }
  section { padding:44px 0 18px; }
  h2 { font-size:25px; }
  .hero { grid-template-columns:1fr; padding:30px 0; }
  .g2, .g3, .g4, .isnot { grid-template-columns:1fr; }
  .tone { grid-template-columns:1fr; } .tone > div:nth-child(-n+3) { display:none; }
  .tone .k { background:var(--panel2); }
  .scale > div { grid-template-columns:1fr; gap:4px; }
  .mini { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .mock .mbrand { width:auto; border-right:0; } .mock .mbody { grid-template-columns:1fr; } .mock .mbody .navdemo { display:none; }
  .mock .mcrumb { display:none; }
  .files td.pv { display:none; }
  .files th { top:94px; }
  footer.foot { padding:24px 18px; }
}
@media (max-width: 480px) { .wiki .ws { display:none; } .seg button { padding:4px 8px; } }
@media print { .side, .topbar { display:none; } .layout { display:block; } .col { border:0; margin:0; } section { break-inside:avoid-page; } }
"""


JS = r"""
(function () {
  var root = document.documentElement;
  function setLang(l) { root.setAttribute('data-lang', l); root.lang = l; try { localStorage.setItem('gw-bb-lang', l); } catch (e) {}
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang-btn') === l); }); }
  function setTheme(t) { root.setAttribute('data-theme', t); try { localStorage.setItem('gw-bb-theme', t); } catch (e) {}
    var b = document.getElementById('themebtn'); if (b) { b.innerHTML = t === 'light' ? MOON : SUN; b.title = t === 'light' ? (root.lang === 'en' ? 'Dark mode' : 'Dunkles Design') : (root.lang === 'en' ? 'Light mode' : 'Helles Design'); } }
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  setLang(root.getAttribute('data-lang'));
  setTheme(root.getAttribute('data-theme'));
  document.querySelectorAll('[data-lang-btn]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang-btn')); setTheme(root.getAttribute('data-theme')); }); });
  document.getElementById('themebtn').addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); });
  // HEX kopieren
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return;
    var v = b.getAttribute('data-copy');
    var done = function () { var t = document.createElement('div'); t.className = 'copied'; t.textContent = v + (root.lang === 'en' ? ' copied' : ' kopiert'); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1400); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, done); else {
      var ta = document.createElement('textarea'); ta.value = v; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) {} ta.remove(); done(); }
  });
  // Inhaltsverzeichnis: aktiver Abschnitt
  var links = {}; document.querySelectorAll('.toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) {
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('on', k === en.target.id); });
      var a = links[en.target.id]; if (a && window.innerWidth <= 900) a.scrollIntoView({ block: 'nearest', inline: 'center' }); } }); }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }
})();
"""

HEAD_JS = ("(function(){var r=document.documentElement,l,t;try{l=localStorage.getItem('gw-bb-lang');t=localStorage.getItem('gw-bb-theme');}catch(e){}"
           "if(!l){l=(navigator.language||'de').toLowerCase().indexOf('de')===0?'de':'en';}"
           "if(!t){t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}"
           "r.setAttribute('data-lang',l);r.lang=l;r.setAttribute('data-theme',t);})();")


# ---------------------------------------------------------------- Abschnitte
SECTIONS = [("kern", "Markenkern", "Brand core"), ("logo", "Logo", "Logo"), ("farben", "Farben", "Colours"),
            ("schrift", "Typografie", "Typography"), ("symbole", "Symbole", "Icons"), ("bild", "Bildsprache", "Imagery"),
            ("ui", "UI-Elemente", "UI elements"), ("anwendung", "Anwendungen", "Applications"), ("credit", "Fusszeile", "Footer credit"),
            ("dateien", "Dateien", "Files"), ("kontakt", "Kontakt", "Contact")]


def shead(i, sid, de, en, lead_de, lead_en):
    return ('<div class="shead"><span class="lbl">%02d · %s</span><h2>%s</h2>%s</div>' % (
        i, L(de, en), L(de, en), P(lead_de, lead_en)))


def sec_kern():
    o = ['<section id="kern">', shead(1, "kern", "Markenkern", "Brand core",
         "Wofür Gildwerk steht, für wen es gebaut ist und wie es klingt.",
         "What Gildwerk stands for, who it is built for and how it sounds.")]
    o.append('<div class="grid g2"><div class="card"><span class="lbl">%s</span>%s%s</div><div class="card"><span class="lbl">%s</span>%s%s</div></div>' % (
        L("Der Name", "The name"),
        P("<b>Gilde</b> – ein Zusammenschluss von Leuten, die ein Handwerk teilen. <b>Werk</b> – die Werkstatt und das, was dort entsteht.",
          "<b>Gilde</b> (guild) – people who share a craft. <b>Werk</b> – the workshop and the work that comes out of it."),
        P("Gildwerk ist die Werkstatt, in der ein Game-Team und seine KI-Agenten gemeinsam an einem Spiel bauen.",
          "Gildwerk is the workshop where a game team and its AI agents build a game together."),
        L("Wofür wir stehen", "What we stand for"),
        P("Ein selbst gehostetes Entwicklerportal: Fehler, Ideen, Geschichte, Builds, Testrunden und ein Auftragsbrett für Agenten an einem Ort. "
          "Der Mensch entscheidet, die Agenten erledigen die Arbeit – sichtbar und nachvollziehbar.",
          "A self-hosted developer portal: bugs, ideas, story, builds, test rounds and a job board for agents in one place. "
          "People decide, agents do the work – visibly and traceably."),
        P("<b>Claim:</b> Agentic Game Development", "<b>Claim:</b> Agentic Game Development")))
    o.append('<h3>%s</h3>' % L("Leitsatz", "Statement"))
    o.append(P("«Wo Team und Agenten gemeinsam Spiele bauen.»", "“Where teams and agents build games together.”", "p", "quote"))
    o.append(P("Der Claim «Agentic Game Development» bleibt in allen Sprachen englisch. Der Leitsatz wird übersetzt.",
               "The claim “Agentic Game Development” stays in English in every language. The statement is translated.", "p", "muted small"))
    o.append('<h3>%s</h3><div class="grid g4">' % L("Werte", "Values"))
    vals = [("Selbst gehostet, offen", "Self-hosted, open", "Läuft auf eigener Hardware, Quellcode unter AGPL 3.0. Die Daten bleiben beim Team.",
             "Runs on your own hardware, source code under AGPL 3.0. The data stays with the team."),
            ("Mensch entscheidet", "People decide", "Agenten übernehmen Arbeit, nicht Verantwortung. Freigaben bleiben beim Menschen.",
             "Agents take on work, not responsibility. Approvals stay with people."),
            ("Schicht für Schicht", "Layer by layer", "Kleine Schritte, klare Builds, alles nachvollziehbar – wie die Schichten im Logo.",
             "Small steps, clear builds, everything traceable – like the layers in the logo."),
            ("Für das ganze Team", "For the whole team", "Auch ohne Programmierkenntnisse bedienbar: Testerinnen, Story-Leute, Projektleitung.",
             "Usable without coding skills: testers, story people, project leads.")]
    for i, (a, b, c, d) in enumerate(vals, 1):
        o.append('<div class="card val"><span class="n">0%d</span><b>%s</b>%s</div>' % (i, L(a, b), P(c, d)))
    o.append('</div>')
    o.append('<h3>%s</h3>' % L("Positionierung", "Positioning"))
    o.append(P("Für kleine Game-Teams, die mit KI-Agenten arbeiten wollen, ist Gildwerk das selbst gehostete Portal, in dem Rückmeldungen, Builds und Agenten-Aufträge "
               "zusammenlaufen. Anders als verstreute Cloud-Werkzeuge bleibt alles an einem Ort, zweisprachig und unter eigener Kontrolle.",
               "For small game teams who want to work with AI agents, Gildwerk is the self-hosted portal where feedback, builds and agent jobs come together. "
               "Unlike scattered cloud tools, everything stays in one place, bilingual and under your own control."))
    o.append('<h3>%s</h3><div class="grid g3">' % L("Zielgruppen", "Audiences"))
    aud = [("Indie- und Hobby-Teams", "Indie and hobby teams", "2 bis 20 Leute, oft verteilt, mit einem gemeinsamen Spiel.", "2 to 20 people, often remote, sharing one game."),
           ("Projektleitung ohne Code", "Leads without code", "Will den Überblick, Entscheidungen und klare Sprache statt Fachjargon.", "Wants the overview, decisions and plain language instead of jargon."),
           ("Entwickler und Agenten-Betreiber", "Developers and agent operators", "Binden Spiel, Builds und KI-Agenten an (MCP, Schlüssel, Auftragsbrett).", "Connect game, builds and AI agents (MCP, keys, job board).")]
    for a, b, c, d in aud:
        o.append('<div class="card"><h4>%s</h4>%s</div>' % (L(a, b), P(c, d)))
    o.append('</div>')
    o.append('<h3>%s</h3><div class="isnot"><div class="card"><span class="ok">%s</span><ul>%s</ul></div><div class="card"><span class="no">%s</span><ul>%s</ul></div></div>' % (
        L("Persönlichkeit", "Personality"), L("SO SIND WIR", "WE ARE"),
        "".join("<li>%s</li>" % L(a, b) for a, b in [("klar und ruhig", "clear and calm"), ("handwerklich, präzise", "crafted, precise"),
                                                     ("hilfsbereit, auf Augenhöhe", "helpful, on eye level"), ("verspielt im Detail (Pixel, Schichten)", "playful in the details (pixels, layers)")]),
        L("SO NICHT", "WE ARE NOT"),
        "".join("<li>%s</li>" % L(a, b) for a, b in [("laut, marktschreierisch", "loud, hype-driven"), ("technisch abgehoben", "technically aloof"),
                                                     ("KI als Magie verkaufen", "selling AI as magic"), ("verspielt auf Kosten der Klarheit", "playful at the cost of clarity")])))
    o.append('<h3>%s</h3>' % L("Tonalität", "Tone of voice"))
    o.append('<ul class="tags"><li>%s</li><li>%s</li><li>%s</li><li>%s</li><li>%s</li></ul>' % (
        L("Du-Form", "Friendly “you”"), L("kurze Sätze", "short sentences"), L("aktiv statt passiv", "active voice"),
        L("Schweizer Rechtschreibung: «ss», nie das scharfe S (U+00DF)", "Swiss German spelling: “ss”, never the sharp s (U+00DF)"), L("Fachwörter einmal erklären", "explain jargon once")))
    rows = [("Bestätigung", "Confirmation", "Build 1.4.2 ist bereit. Drei Testerinnen sind eingeladen.", "Build 1.4.2 is ready. Three testers are invited.",
             "WOW!!! Neuer Build ist da 🚀🚀🚀", "WOW!!! New build is here 🚀🚀🚀"),
            ("Fehler", "Error", "Das hat nicht geklappt: Die Datei ist grösser als 1 MB. Wähle eine kleinere.",
             "That didn't work: the file is larger than 1 MB. Pick a smaller one.", "Error 413: Payload Too Large", "Error 413: Payload Too Large"),
            ("Agent", "Agent", "Agent «Tester» hat zwei Fehler gefunden und wartet auf deine Freigabe.",
             "Agent “Tester” found two bugs and is waiting for your approval.", "Die KI hat das Problem automatisch gelöst.", "The AI magically solved the problem."),
            ("Leerer Zustand", "Empty state", "Noch keine Ideen. Schreib die erste – kurz reicht.", "No ideas yet. Write the first one – short is fine.",
             "Keine Datensätze vorhanden.", "No records found."),
            ("Einladung", "Invitation", "Du bist eingeladen, am Spiel mitzuarbeiten. Lege dein Konto an.",
             "You are invited to work on the game. Create your account.", "Registrieren Sie sich jetzt!", "Sign up now!")]
    o.append('<div class="tone"><div>%s</div><div>%s</div><div>%s</div>' % (L("Lage", "Situation"), L("So", "Do"), L("Nicht so", "Don't")))
    for a, b, c, d, e, g in rows:
        o.append('<div class="k">%s</div><div><span class="ok">✓</span> %s</div><div class="muted"><span class="no">✕</span> %s</div>' % (L(a, b), L(c, d), L(e, g)))
    o.append('</div></section>')
    return "".join(o)


def sec_logo():
    o = ['<section id="logo">', shead(2, "logo", "Logo", "Logo",
         "Die Bildmarke «Build-Schichten»: drei isometrische Ebenen übereinander. Oben das, woran das Team gerade arbeitet – mit dem Punkt als Mitte; darunter die Builds, auf denen es aufbaut.",
         "The “build layers” mark: three isometric planes stacked. On top what the team is working on now – with the dot as its centre; below, the builds it stands on.")]
    o.append('<div class="grid g2"><div class="stage dk">%s<span class="cap">%s</span></div><div class="stage lt">%s<span class="cap">%s</span></div></div>' % (
        inline_h(True, "logo"), L("Hauptlogo auf dunkel", "Primary logo on dark"), inline_h(True, "logo"), L("Hauptlogo auf hell", "Primary logo on light")))
    o.append('<h3>%s</h3><div class="grid g3">' % L("Bedeutung", "Meaning"))
    for a, b, c, d in [("Drei Schichten", "Three layers", "Builds und Arbeitsstände, die aufeinander aufbauen. Team, Agenten, Spiel.", "Builds and work that stack up. Team, agents, game."),
                       ("Der Punkt", "The dot", "Der Mensch in der Mitte: der aktuelle Stand, den jemand entscheidet.", "The person in the middle: the current state someone decides on."),
                       ("Isometrie 2:1", "2:1 isometry", "Die Perspektive klassischer Spielwelten und isometrischer Pixel-Art.", "The perspective of classic game worlds and isometric pixel art.")]:
        o.append('<div class="card"><h4>%s</h4>%s</div>' % (L(a, b), P(c, d)))
    o.append('</div>')
    # Konstruktion
    o.append('<h3>%s</h3><div class="constrwrap">%s<div>' % (L("Konstruktion", "Construction"), construction_svg()))
    o.append(P("Raster 96 × 96. Alle Masse leiten sich von <b>u = 20</b> ab (halbe Höhe einer Raute und zugleich Abstand der Schichten).",
               "Grid 96 × 96. All measures derive from <b>u = 20</b> (half the height of a rhombus, also the layer spacing)."))
    o.append('<table class="specs"><tr><th>%s</th><th>%s</th></tr>' % (L("Element", "Element"), L("Mass", "Measure")))
    for a, b, c in [("Raute", "Rhombus", "2a × 2u = 80 × 40, Steigung 1:2 (26.57°)"), ("Schichtabstand", "Layer spacing", "u = 20"),
                    ("Strich", "Stroke", "s = 6 (0.3 u), runde Ecken und Enden / round joins and caps"),
                    ("Punkt", "Dot", "r = 6 = s, Mitte der obersten Raute / centre of the top rhombus"),
                    ("Fuge", "Gap", "g = 3 (s/2) zwischen Arm und Schicht darüber / between arm and the layer above"),
                    ("Deckkraft", "Opacity", "100 % · 70 % · 40 % (einfarbig: 100 % / one colour: 100 %)"),
                    ("Sichtbare Fläche", "Visible area", "86 × 86 (Rand 5) / (margin 5)")]:
        o.append('<tr><td>%s</td><td><code>%s</code></td></tr>' % (L(a, b), c))
    o.append('</table>')
    o.append(P("Die unteren Schichten sind deckend gedacht: Sichtbar bleibt der Winkel unten und ein kurzer Arm, der vor der Schicht darüber endet. "
               "So gibt es keine Überschneidungen – das Zeichen funktioniert auch einfarbig, gestickt oder gestanzt.",
               "The lower layers are treated as opaque: you see the bottom angle and a short arm that stops before the layer above. "
               "There are no overlaps – the mark also works in one colour, embroidered or die-cut.", "p", "muted small"))
    o.append('</div></div>')
    # Wortmarke
    o.append('<h3>%s</h3><div class="grid g2"><div class="stage dk wm-show">%s<span class="cap">%s</span></div><div>%s%s</div></div>' % (
        L("Wortmarke", "Wordmark"),
        '<svg class="logo" viewBox="0 0 %s 40">%s</svg>' % (f(B.WORD_W), cc_word(0, 0)), L("Werk-Versalien, Strich 6 bei Versalhöhe 40", "Werk capitals, stroke 6 at cap height 40"),
        P("Eigene geometrische Versalien mit gleichmässigem Strich – derselbe Strich wie in der Bildmarke. Ecken mit Radius wie die Rauten-Ecken, Schrägen oben und unten gerade abgeschnitten.",
          "Custom geometric capitals with an even stroke – the same stroke as in the mark. Rounded corners like the rhombus corners, diagonals cut straight at top and bottom."),
        P("Die Wortmarke liegt nur als Pfad vor und wird nie mit einer Schrift nachgesetzt. Im Fliesstext heisst es «Gildwerk» (nur G gross).",
          "The wordmark exists only as paths and is never retyped in a font. In running text write “Gildwerk” (only the G capitalised).")))
    # Varianten
    o.append('<h3>%s</h3><div class="grid g3 vargrid">' % L("Varianten", "Variants"))
    var = [("gildwerk-horizontal-dark.svg", "dk", "Horizontal · dunkel", "Horizontal · dark"),
           ("gildwerk-horizontal-light.svg", "lt", "Horizontal · hell", "Horizontal · light"),
           ("gildwerk-horizontal-unterzeile-dark.svg", "dk", "Mit Unterzeile", "With tagline"),
           ("gildwerk-gestapelt-unterzeile-dark.svg", "dk", "Gestapelt", "Stacked"),
           ("gildwerk-gestapelt-light.svg", "lt", "Gestapelt · hell", "Stacked · light"),
           ("gildwerk-bildmarke-dark.svg", "dk", "Bildmarke", "Mark"),
           ("gildwerk-wortmarke-dark.svg", "dk", "Wortmarke", "Wordmark"),
           ("gildwerk-horizontal-white.svg", "ph", "Einfarbig weiss", "One colour white"),
           ("gildwerk-horizontal-black.svg", "mt", "Einfarbig schwarz", "One colour black")]
    for fn, bg, a, b in var:
        o.append('<div class="stage %s"><img src="logo/%s" alt="%s" loading="lazy"><span class="cap">%s</span></div>' % (bg, fn, html.escape(a), L(a, b)))
    o.append('<div class="stage dk"><img src="icons/app-icon.svg" alt="App" style="width:96px"><span class="cap">%s</span></div>' % L("App-Symbol", "App icon"))
    o.append('<div class="stage lt"><img src="icons/app-icon-mint.svg" alt="App mint" style="width:96px"><span class="cap">%s</span></div>' % L("App-Symbol Mint", "App icon mint"))
    o.append('<div class="stage dk"><img class="pix" src="icons/gildwerk-16.svg" alt="16 px" style="width:64px"><span class="cap">%s</span></div>' % L("Favicon 16 px (Pixel-Fassung, 4×)", "Favicon 16 px (pixel version, 4×)"))
    o.append('</div>')
    # Schutzzone & Mindestgrösse
    o.append('<h3>%s</h3>%s%s' % (L("Schutzzone", "Clear space"), clearzone_svg(),
             P("Rund um das Logo bleibt mindestens <b>x</b> frei. <b>x</b> entspricht dem Schichtabstand u (bei der horizontalen Kombination ≈ 23 % der Logohöhe). Kein Text, kein Rand, kein Bild in dieser Zone.",
               "Keep at least <b>x</b> free around the logo. <b>x</b> equals the layer spacing u (about 23 % of the logo height in the horizontal lockup). No text, edge or image inside this zone.")))
    o.append('<h3>%s</h3><div class="sizes">' % L("Mindestgrössen", "Minimum sizes"))
    o.append('<figure><svg class="lg-m" width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges">%s</svg><figcaption>16 px · %s</figcaption></figure>' % (geo.mark16_body("currentColor"), L("Pixel", "pixel")))
    for px in (24, 32):
        o.append('<figure><svg class="lg-m" width="%d" height="%d" viewBox="0 0 32 32">%s</svg><figcaption>%d px</figcaption></figure>' % (px, px, geo.mark32_body("currentColor"), px))
    o.append('<figure>%s<figcaption>48 px</figcaption></figure>' % inline_mark("mk", 48))
    o.append('<figure>%s<figcaption>120 px · %s</figcaption></figure>' % (inline_h(False, "logo").replace('class="logo"', 'class="logo" style="width:120px;height:auto"'), L("horizontal", "horizontal")))
    o.append('<figure>%s<figcaption>200 px · %s</figcaption></figure>' % (inline_h(True, "logo").replace('class="logo"', 'class="logo" style="width:200px;height:auto"'), L("mit Unterzeile", "with tagline")))
    o.append('</div>')
    o.append('<table class="specs" style="margin-top:16px"><tr><th>%s</th><th>%s</th><th>%s</th></tr>' % (L("Fassung", "Version"), L("Bildschirm", "Screen"), L("Druck", "Print")))
    for a, b, c, d in [("Bildmarke", "Mark", "24 px (darunter: 16-px-Pixelfassung)", "6 mm"), ("Horizontal", "Horizontal", "120 px breit", "30 mm"),
                       ("Mit Unterzeile", "With tagline", "200 px breit", "50 mm"), ("Gestapelt", "Stacked", "96 px breit", "25 mm")]:
        o.append('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (L(a, b), c.replace("breit", L("breit", "wide")).replace("darunter: 16-px-Pixelfassung", L("darunter: 16-px-Pixelfassung", "below: 16 px pixel version")), d))
    o.append('</table>')
    # Hintergründe
    o.append('<h3>%s</h3><div class="grid g3">' % L("Hintergründe", "Backgrounds"))
    for cls, ok, a, b in [("dk", True, "Tinte #111214 – Standard", "Ink #111214 – default"), ("lt", True, "Weiss / hell – dunkle Grüntöne", "White / light – dark greens"),
                          ("mt", True, "Mint – einfarbig Tinte", "Mint – one colour ink"), ("ph", True, "Bild – einfarbig weiss", "Image – one colour white"),
                          ("gr", False, "Mittelgrau – zu wenig Kontrast", "Mid grey – too little contrast"), ("busy", False, "Unruhiger Grund", "Busy background")]:
        o.append('<div class="stage %s"><span class="verdict %s">%s</span>%s<span class="cap">%s</span></div>' % (
            cls, "y" if ok else "n", "✓" if ok else "✕", inline_h(False, "logo").replace('class="logo"', 'class="logo" style="width:78%"'), L(a, b)))
    o.append('</div>')
    # Falsch
    o.append('<h3>%s</h3><div class="grid g4">' % L("So nicht", "Don'ts"))
    for k, a, b in [("stretch", "Nicht verzerren", "Don't distort"), ("rotate", "Nicht drehen", "Don't rotate"), ("color", "Keine fremden Farben", "No other colours"),
                    ("layers", "Schichten nicht umgewichten", "Don't reweight the layers"), ("effects", "Keine Effekte, Verläufe, Schatten", "No effects, gradients, shadows"),
                    ("font", "Wortmarke nicht neu setzen", "Don't retype the wordmark"), ("contrast", "Nicht zu wenig Kontrast", "No low contrast"),
                    ("order", "Anordnung nicht ändern", "Don't rearrange")]:
        o.append('<div class="stage dk" style="min-height:120px;padding:24px 16px 34px"><span class="verdict n">✕</span>%s<span class="cap">%s</span></div>' % (wrong(k), L(a, b)))
    o.append('</div></section>')
    return "".join(o)


def sec_farben():
    o = ['<section id="farben">', shead(3, "farben", "Farben", "Colours",
         "Mint ist das Signal – sparsam eingesetzt auf ruhigen, fast schwarzen oder fast weissen Flächen. Klick auf eine Farbe kopiert den HEX-Wert.",
         "Mint is the signal – used sparingly on calm, near-black or near-white surfaces. Click a colour to copy its HEX value.")]
    o.append('<h3>%s</h3><div class="sws">' % L("Primärfarben", "Primary colours"))
    for i, (a, b, hx, c, d) in enumerate(PRIMARY):
        o.append(swatch(a, b, hx, c, d, big=(i == 0)))
    o.append('</div>')
    o.append(P("Im Portal ist die Akzentfarbe einstellbar (Erscheinungsbild). Die Marke Gildwerk selbst verwendet immer Mint.",
               "The accent colour can be changed in the portal (Appearance). The Gildwerk brand itself always uses mint.", "p", "muted small"))
    for title, data in ((("Neutral dunkel", "Neutral dark"), NEUTRAL_D), (("Neutral hell", "Neutral light"), NEUTRAL_L)):
        o.append('<h3>%s</h3><div class="mini">' % L(*title))
        for a, b, hx in data:
            on = "#111214" if lum(hx) > 0.25 else "#ffffff"
            o.append('<button style="background:%s;color:%s" data-copy="%s" title="%s"><b>%s</b>%s</button>' % (hx, on, hx, hx, L(a, b), hx))
        o.append('</div>')
    o.append('<h3>%s</h3><div class="sws">' % L("Status", "Status"))
    for a, b, d, li in STATUS:
        o.append(swatch(a + L(" · dunkel", " · dark") if d != li else a, b + " · dark" if d != li else b, d))
        if d != li:
            o.append(swatch(a + L(" · hell", " · light"), b + " · light", li))
    o.append('</div>')
    # Kontrast
    o.append('<h3>%s</h3><table class="ctab"><tr><th>%s</th><th>%s</th><th>%s</th><th>WCAG 2.2</th></tr>' % (
        L("Kontrast (WCAG)", "Contrast (WCAG)"), L("Beispiel", "Sample"), L("Vordergrund / Grund", "Foreground / ground"), L("Verhältnis", "Ratio")))
    pairs = [("#7DFF9A", "#111214"), ("#E4E7EB", "#111214"), ("#A8AEB7", "#111214"), ("#777E88", "#111214"), ("#111214", "#7DFF9A"),
             ("#0F8A4F", "#FFFFFF"), ("#0A6B3C", "#FFFFFF"), ("#14171B", "#EEF1F5"), ("#4D535B", "#FFFFFF"), ("#7DFF9A", "#FFFFFF")]
    for fg, bg in pairs:
        c = contrast(fg, bg)
        o.append('<tr><td><span class="s" style="color:%s;background:%s">Gildwerk Aa</span></td><td class="r">%s / %s</td><td class="r">%.2f:1</td><td>%s</td></tr>' % (
            fg, bg, fg, bg, c, {"AAA": "AAA", "AA": "AA", "AA+": L("AA nur gross / Grafik", "AA large / graphics only"), "–": L("✕ nicht für Text", "✕ not for text")}[grade(c)]))
    o.append('</table>')
    o.append(P("Mint auf Weiss erreicht nur 1.2:1 – auf hellem Grund deshalb immer Mint dunkel (#0F8A4F) oder Mint tief (#0A6B3C).",
               "Mint on white only reaches 1.2:1 – on light grounds always use mint dark (#0F8A4F) or mint deep (#0A6B3C).", "p", "muted small"))
    o.append('<h3>%s</h3><div class="ratio"><div style="flex:62;background:#111214;color:#a8aeb7"><span>%s 62 %%</span></div><div style="flex:22;background:#232529;color:#e4e7eb"><span>%s 22 %%</span></div>'
             '<div style="flex:8;background:#e4e7eb;color:#111214"><span>%s 8 %%</span></div><div style="flex:6;background:#7dff9a;color:#111214"><span>Mint 6 %%</span></div>'
             '<div style="flex:2;background:#ff6b5e"></div></div>' % (L("Verhältnisse", "Proportions"), L("Grund", "Ground"), L("Flächen", "Panels"), L("Text", "Text")))
    o.append(P("Faustregel: viel ruhiger Grund, Mint nur für das Wichtigste auf einer Seite (aktiver Eintrag, Hauptknopf, Logo). Statusfarben nur für Status.",
               "Rule of thumb: lots of calm ground, mint only for the most important thing on a page (active item, primary button, logo). Status colours only for status.", "p", "muted small"))
    o.append('</section>')
    return "".join(o)


def sec_schrift():
    o = ['<section id="schrift">', shead(4, "schrift", "Typografie", "Typography",
         "Zwei Schriftfamilien, beide frei und ohne Download: eine ruhige Grotesk für Text und eine Mono für Etiketten, Zahlen und Code.",
         "Two families, both free and with no download: a calm grotesque for text and a mono for labels, numbers and code.")]
    o.append('<div class="grid g2"><div class="spec"><span class="lbl">%s</span><div class="big">Aa Gg 1234</div><div class="abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz äöü ÄÖÜ 0123456789 «» – ·</div>%s</div>'
             '<div class="spec mono"><span class="lbl">%s</span><div class="big">Aa 0O1l</div><div class="abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 #128 v1.4.2 &gt;_ //</div>%s</div></div>' % (
                 L("Text · Grotesk", "Text · grotesque"),
                 P("<code>Geist</code> (SIL OFL, optional installiert) → <code>Segoe UI Variable</code> → <code>system-ui</code>. Das Portal liefert keine Webschrift aus; es nimmt, was das Gerät hat.",
                   "<code>Geist</code> (SIL OFL, optional if installed) → <code>Segoe UI Variable</code> → <code>system-ui</code>. The portal ships no web font; it uses what the device has.", "p", "muted small"),
                 L("Etiketten, Zahlen, Code · Mono", "Labels, numbers, code · mono"),
                 P("<code>Geist Mono</code> → <code>Cascadia Mono</code> (OFL, unter Windows vorhanden) → <code>JetBrains Mono</code> → <code>ui-monospace</code>.",
                   "<code>Geist Mono</code> → <code>Cascadia Mono</code> (OFL, ships with Windows) → <code>JetBrains Mono</code> → <code>ui-monospace</code>.", "p", "muted small")))
    o.append('<h3>%s</h3><div class="scale">' % L("Hierarchie", "Hierarchy"))
    rows = [("Display", "font:560 44px/1.1 var(--display);letter-spacing:-.03em", "44 / 560 / −3 %", "Spiele gemeinsam bauen", "Build games together"),
            ("H1", "font:500 26px/1.2 var(--sans);letter-spacing:-.022em", "26 / 500 / −2.2 %", "Fehler und Rückmeldungen", "Bugs and feedback"),
            ("H2", "font:550 15.5px/1.3 var(--sans);letter-spacing:-.008em", "15.5 / 550", "Offene Aufträge", "Open jobs"),
            ("Text", "font:400 14.5px/1.55 var(--sans)", "14.5 / 400 / 1.55", "Der Agent hat den Build geprüft und zwei Fehler gemeldet.", "The agent checked the build and reported two bugs."),
            ("Klein", "font:400 13px/1.5 var(--sans);color:var(--mid)", "13 / 400", "Zuletzt geändert vor 3 Minuten", "Last changed 3 minutes ago"),
            ("Etikett", "font:500 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--low)", "Mono 10.5 / +10 % / VERSAL", "<span style='color:var(--accent)'>// </span>Entwicklung", "<span style='color:var(--accent)'>// </span>Development"),
            ("Marke im Portal", "font:600 16px var(--mono);letter-spacing:.16em", "Mono 16 / 600 / +16 %", "GILDWERK", "GILDWERK"),
            ("Code", "font:400 13px var(--mono);color:var(--accent-hi)", "Mono 13", "python server.py --port 8080", "python server.py --port 8080")]
    for name, st, m, de, en in rows:
        o.append('<div><span class="m">%s</span><span class="x" style="%s">%s</span><span class="m">%s</span></div>' % (
            L(name, {"Klein": "Small", "Etikett": "Label", "Marke im Portal": "Brand in portal"}.get(name, name)), st, L(de, en), m))
    o.append('</div>')
    o.append('<h3>%s</h3><div class="grid g2"><div class="card">%s<p class="tnum" style="font:500 22px var(--mono)">12:04 · 1.4.2 · #0128 · 99.9 %%</p></div><div class="card">%s<ul class="tags"><li>#128</li><li>v1.4.2</li><li>2026-12-17</li><li>8080</li><li>&gt;_ gildwerk</li></ul></div></div>' % (
        L("Ziffern und Code", "Figures and code"),
        P("Zahlen in Tabellen, Zeiten und Zählern immer mit gleich breiten Ziffern (<code>font-variant-numeric: tabular-nums</code>), damit nichts springt.",
          "Numbers in tables, timers and counters always use tabular figures (<code>font-variant-numeric: tabular-nums</code>) so nothing jumps."),
        P("Kennungen, Versionen, Ports, Pfade und Befehle stehen in Mono.", "IDs, versions, ports, paths and commands are set in mono.")))
    o.append(P("Gross- und Kleinschreibung: Überschriften im Satzbau (nur erstes Wort gross, Deutsch nach Regeln), keine Versalien im Fliesstext. Versalien nur für Etiketten in Mono mit Sperrung.",
               "Capitalisation: sentence case for headings, no all-caps in running text. All caps only for tracked mono labels.", "p", "muted small"))
    o.append('</section>')
    return "".join(o)


def sec_symbole():
    o = ['<section id="symbole">', shead(5, "symbole", "Symbole", "Icons",
         "Schlichte Linien-Symbole im 24er-Raster, gleiche Strichstärke wie die Schrift, Farbe vom Text. Aus dem Portal übernommen.",
         "Simple line icons on a 24 grid, stroke weight matching the text, colour taken from the text. Taken from the portal.")]
    grid = ['<svg class="icgrid" viewBox="-1 -1 26 26">']
    for i in range(25):
        grid.append('<line class="gl" x1="%d" y1="0" x2="%d" y2="24"/><line class="gl" x1="0" y1="%d" x2="24" y2="%d"/>' % (i, i, i, i))
    grid.append('<rect class="safe" x="2" y="2" width="20" height="20" rx="1"/><path class="p" d="%s"/></svg>' % ICONS["layers"])
    o.append('<div class="grid g2" style="align-items:start"><div>%s</div><div><table class="specs">%s</table></div></div>' % ("".join(grid), "".join(
        '<tr><td>%s</td><td><code>%s</code></td></tr>' % (L(a, b), c) for a, b, c in [
            ("Raster", "Grid", "24 × 24, Inhalt 20 × 20 / content 20 × 20"), ("Strich", "Stroke", "1.7 (bei 16–24 px) / (at 16–24 px)"),
            ("Enden, Ecken", "Caps, joins", "round / round"), ("Füllung", "Fill", "keine / none"),
            ("Farbe", "Colour", "currentColor · aktiv: Akzent / active: accent"), ("Deckkraft", "Opacity", "75 % ruhend, 100 % aktiv / idle, active")])))
    o.append('<h3>%s</h3><div class="icons">' % L("Auswahl", "Selection"))
    for k in ICONS:
        o.append('<figure>%s<figcaption>%s</figcaption></figure>' % (ico(k), L(*ICON_NAMES[k])))
    o.append('</div>')
    o.append(P("Neue Symbole im selben Stil zeichnen: eine Idee pro Symbol, keine Füllungen, keine Details unter 2 Einheiten. Die Bildmarke ist kein Menü-Symbol.",
               "Draw new icons in the same style: one idea per icon, no fills, no details below 2 units. The logo mark is not a menu icon.", "p", "muted small"))
    o.append('</section>')
    return "".join(o)


def sec_bild():
    o = ['<section id="bild">', shead(6, "bild", "Bildsprache", "Imagery",
         "Isometrische Schichten, ein feines Punktraster und Etiketten wie im Code. Dazu die «Entität» – das Maskottchen der Agenten.",
         "Isometric layers, a fine dot grid and code-like labels. Plus the “Entity” – the agents’ mascot.")]
    stack = '<svg viewBox="0 0 600 340" role="img" aria-label="Schichten" style="color:var(--accent)">%s</svg>' % (
        B.iso_stack(230, 80, 110, 4, "currentColor", 8, [1, 0.7, 0.45, 0.25], True,
                    ["// idee", "// build", "// test", "// release"], "#8b939d", B.MONO, label_size=20))
    o.append('<div class="grid g2"><div class="art">%s</div><div><h4>%s</h4>%s%s</div></div>' % (
        stack, L("Schichten als Gestaltungselement", "Layers as a design element"),
        P("Die Rauten der Bildmarke lassen sich zu grösseren Stapeln erweitern: für Titelbilder, Abschnittsbilder, leere Zustände. Immer 2:1, deckend, die oberste Schicht mit Punkt, darunter abnehmende Deckkraft.",
          "The rhombi of the mark extend into larger stacks: for hero images, section art and empty states. Always 2:1, opaque, the top layer with a dot, decreasing opacity below."),
        P("Etiketten in Mono mit «// » davor benennen Schichten (Idee, Build, Test, Release).", "Mono labels prefixed with “// ” name the layers (idea, build, test, release).")))
    o.append('<h3>%s</h3><div class="grid g3">' % L("Motive", "Motifs"))
    o.append('<div class="card"><h4>%s</h4><div style="height:120px;border-radius:8px;border:1px solid var(--line);background:var(--page) radial-gradient(color-mix(in srgb, var(--text) 18%%, transparent) 1px, transparent 1.2px) 0 0/18px 18px"></div>%s</div>' % (
        L("Punktraster", "Dot grid"), P("18 px Abstand, 1 px Punkte, sehr leise. Hintergrund für grosse Flächen.", "18 px spacing, 1 px dots, very quiet. Background for large areas.", "p", "muted small")))
    o.append('<div class="card"><h4>%s</h4><div class="motifs"><span class="motif"><span class="a">// </span>%s</span><span class="motif"><span class="a">&gt;_ </span>gildwerk</span>'
             '<span class="motif"><span class="a">#</span>128</span><span class="motif">v1.4.2</span></div>%s</div>' % (
                 L("Zeichen aus dem Code", "Code characters"), L("entwicklung", "development"),
                 P("«// » für Gruppen, «&gt;_ » für den Ort, «#» für Nummern – sparsam, als Würze.", "“// ” for groups, “&gt;_ ” for location, “#” for numbers – sparingly, as seasoning.", "p", "muted small")))
    o.append('<div class="card"><h4>%s</h4><div style="display:flex;gap:10px;align-items:center"><img class="pix" src="icons/gildwerk-16.svg" alt="" style="width:96px;height:96px"></div>%s</div>' % (
        L("Pixel-Art", "Pixel art"), P("Die 16-px-Fassung zeigt: 2:1-Treppen wie in isometrischer Pixel-Art. Darf als Spielerei vergrössert werden – immer ganzzahlig und scharf.",
                                       "The 16 px version shows 2:1 steps like isometric pixel art. It may be enlarged playfully – always by whole numbers and crisp.", "p", "muted small")))
    o.append('</div>')
    o.append('<h3>%s</h3><div class="grid g2" style="align-items:center"><div class="art" style="padding:18px">%s</div><div>%s%s%s</div></div>' % (
        L("Maskottchen: die Entität", "Mascot: the Entity"), entity_svg(),
        P("Die <b>Entität</b> ist eine Figur aus leuchtenden Partikeln, die im Portal unten in der Seitenleiste lebt. Sie zeigt, was gerade läuft: Sie hört zu, denkt nach, schläft – und steht für die Agenten im Team.",
          "The <b>Entity</b> is a figure made of glowing particles that lives at the bottom of the portal sidebar. It shows what is happening: it listens, thinks, sleeps – and stands for the agents in the team."),
        P("Sie bleibt abstrakt (kein Gesicht ausser zwei Augen-Strichen), in Akzentfarbe, ruhig animiert. Nicht vermenschlichen, nicht als Logo verwenden.",
          "It stays abstract (no face apart from two eye strokes), in accent colour, calmly animated. Don't humanise it, don't use it as a logo."),
        P("Admins können sie im Erscheinungsbild ausschalten.", "Admins can switch it off under Appearance.", "p", "muted small")))
    o.append('<h3>%s</h3>%s' % (L("Fotos und Screenshots", "Photos and screenshots"),
             P("Keine Stockfotos. Gezeigt wird das echte Produkt (Screenshots des Portals, hell oder dunkel) und – mit Erlaubnis der Teams – Szenen aus deren Spielen. Personen nur mit Einverständnis.",
               "No stock photos. Show the real product (portal screenshots, light or dark) and – with the teams' permission – scenes from their games. People only with consent.")))
    o.append('</section>')
    return "".join(o)


def sec_ui():
    o = ['<section id="ui">', shead(7, "ui", "UI-Elemente", "UI elements",
         "Bausteine aus dem Portal (style.css) in Markenfarben. Schalte oben auf hell/dunkel, um beide Fassungen zu sehen.",
         "Building blocks from the portal (style.css) in brand colours. Switch light/dark at the top to see both.")]
    plus = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'
    o.append('<div class="ui"><div class="row"><button class="btn primary">%s%s</button><button class="btn">%s</button><button class="btn ghost">%s</button><button class="btn danger">%s</button><button class="btn small">%s</button></div>' % (
        plus, L("Neuer Auftrag", "New job"), L("Bearbeiten", "Edit"), L("Abbrechen", "Cancel"), L("Löschen", "Delete"), L("Klein", "Small")))
    o.append('<div class="row"><span class="badge">%s</span><span class="badge acc">%s</span><span class="badge good">%s</span><span class="badge warn">%s</span><span class="badge bad">%s</span><span class="badge">#128</span></div>' % (
        L("offen", "open"), L("in Arbeit", "in progress"), L("erledigt", "done"), L("wartet", "waiting"), L("blockiert", "blocked")))
    o.append('<div class="row" style="align-items:start"><label class="field" style="width:260px"><span>%s</span><input class="focus" value="Build 1.4.2"></label>'
             '<div class="seg" role="group"><button class="on">%s</button><button>%s</button><button>%s</button></div>'
             '<div class="toastdemo"><span class="ok">✓</span> %s</div></div></div>' % (
                 L("Titel", "Title"), L("Alle", "All"), L("Offen", "Open"), L("Erledigt", "Done"), L("Gespeichert.", "Saved.")))
    o.append('<div class="grid g2" style="margin-top:14px"><div class="uicard"><span class="lbl">%s</span><h4 style="margin-top:6px">%s</h4><p class="muted small">%s</p><div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><span class="badge good">%s</span><span class="badge">%s</span></div></div>' % (
        L("Karte", "Card"), L("Absturz beim Speichern im Level 3", "Crash when saving in level 3"),
        L("Gemeldet von Tester-Agent · vor 12 Minuten · 2 Bilder", "Reported by tester agent · 12 minutes ago · 2 images"), L("bestätigt", "confirmed"), "Windows"))
    o.append('<div class="uicard"><span class="lbl">%s</span><div class="navdemo" style="margin-top:6px"><div class="grp">%s</div><a class="on" href="#ui">%s%s<span class="cnt">3</span></a><a href="#ui">%s%s</a><a href="#ui">%s%s</a></div></div></div>' % (
        L("Navigation", "Navigation"), L("Rückmeldungen", "Feedback"), ico("bug"), L("Fehler", "Bugs"), ico("bulb"), L("Ideen", "Ideas"), ico("flask"), L("Testrunden", "Test rounds")))
    o.append('<h3>%s</h3><table class="specs">' % L("Regeln", "Rules"))
    for a, b in [("Ein Hauptknopf (Mint) pro Ansicht; alles andere neutral.", "One primary button (mint) per view; everything else neutral."),
                 ("Radien: Knöpfe und Felder 8 px, Karten 12 px, Inhaltsfeld 14 px, Etiketten 6 px.", "Radii: buttons and fields 8 px, cards 12 px, content panel 14 px, badges 6 px."),
                 ("Abstände im 4er-Raster (4, 8, 12, 16, 24, 32).", "Spacing on a 4 grid (4, 8, 12, 16, 24, 32)."),
                 ("Fokus immer sichtbar: Akzent-Rahmen + 3 px Ring.", "Focus always visible: accent border + 3 px ring."),
                 ("Status nie nur über Farbe: immer mit Wort oder Symbol.", "Never show status by colour alone: always with a word or icon.")]:
        o.append('<tr><td>%s</td></tr>' % L(a, b))
    o.append('</table></section>')
    return "".join(o)


def sec_anwendung():
    o = ['<section id="anwendung">', shead(8, "anwendung", "Anwendungen", "Applications",
         "So erscheint die Marke im Produkt und darum herum.", "How the brand appears in the product and around it.")]
    o.append('<h3>%s</h3><div class="mock"><div class="mtop"><div class="mbrand">%s<div><b>MEIN SPIEL</b><span>GILDWERK</span></div></div><div class="mcrumb">%s / <b>%s</b></div>'
             '<div class="mr"><span class="tbic">%s</span><button class="btn primary small">+ %s</button></div></div>'
             '<div class="mbody"><div class="navdemo"><div class="grp">%s</div><a class="on" href="#anwendung">%s%s</a><a href="#anwendung">%s%s</a><a href="#anwendung">%s%s</a></div>'
             '<div class="mc"><span class="lbl">%s</span><p style="margin-top:8px">%s</p></div></div></div>' % (
                 L("Portal: Seitenleiste und Kopfzeile", "Portal: sidebar and header"), inline_mark("mk"),
                 L("Mein Spiel", "My game"), L("Lagebild", "Overview"), ico("search", "ic"), L("Melden", "Report"),
                 L("Projekt", "Project"), ico("home"), L("Lagebild", "Overview"), ico("layers"), L("Builds", "Builds"), ico("spark"), L("Agenten", "Agents"),
                 L("Hinweis", "Note"), L("Das Logo im Portal folgt der eingestellten Akzentfarbe (CSS <code>currentColor</code>); Name und Untertitel sind Text und einstellbar. Das Favicon bleibt immer Mint.",
                                         "The logo in the portal follows the configured accent colour (CSS <code>currentColor</code>); name and subtitle are text and configurable. The favicon always stays mint.")))
    o.append('<h3>%s</h3><div class="mock wiki"><div class="mtop">%s<div class="ws"><svg viewBox="0 0 24 24"><path d="%s"/></svg>%s</div></div></div>' % (
        L("Wiki-Kopf", "Wiki header"), '<div class="wb">%s<div><b>GILDWERK</b><small>WIKI</small></div></div>' % inline_mark("mk"), ICONS["search"], L("Im Wiki suchen …", "Search the wiki …")))
    o.append('<h3>%s</h3><div class="grid g2"><div><div class="art"><img class="de" src="social/og-image-de.png" alt="Social-Media-Bild" loading="lazy"><img class="en" src="social/og-image-en.png" alt="Social media image" loading="lazy"></div><p class="muted small" style="margin-top:8px">%s</p></div>'
             '<div><div class="art"><img src="social/github-social-preview.png" alt="GitHub Social Preview" loading="lazy"></div><p class="muted small" style="margin-top:8px">%s</p></div></div>' % (
                 L("Social Media", "Social media"), L("Link-Vorschau 1200 × 630 (og:image), DE und EN", "Link preview 1200 × 630 (og:image), DE and EN"),
                 L("GitHub Social Preview 1280 × 640", "GitHub social preview 1280 × 640")))
    o.append('<h3>%s</h3><div class="art"><img src="social/github-banner-dark.png" alt="GitHub-Banner" loading="lazy"></div><p class="muted small" style="margin-top:8px">%s</p>' % (
        L("GitHub-Banner (README)", "GitHub banner (README)"),
        L("1280 × 320, je eine Fassung für helles und dunkles GitHub. In der README mit <code>#gh-dark-mode-only</code> / <code>#gh-light-mode-only</code> einbinden.",
          "1280 × 320, one version each for light and dark GitHub. Embed in the README with <code>#gh-dark-mode-only</code> / <code>#gh-light-mode-only</code>.")))
    apps = "".join('<div class="app"><i></i>%s</div>' % n for n in ("Mail", "Kalender", "Fotos", "Karten", "Wetter", "Notizen", "Musik"))
    o.append('<h3>%s</h3><div class="grid g2" style="align-items:center"><div class="phone"><div class="scr">%s<div class="app"><img src="icons/apple-touch-icon.png" alt="">Gildwerk</div></div></div><div>%s%s</div></div>' % (
        L("App-Symbol auf dem Handy", "App icon on the phone"), apps,
        P("Über «Zum Home-Bildschirm» wird das Portal zur App. iOS nimmt <code>apple-touch-icon.png</code> (180 px, randlos), Android das Manifest mit <code>icon-192/512</code> und der maskierbaren Fassung.",
          "“Add to Home Screen” turns the portal into an app. iOS uses <code>apple-touch-icon.png</code> (180 px, full bleed), Android the manifest with <code>icon-192/512</code> and the maskable version."),
        P("Hat ein Team ein eigenes Logo hochgeladen, erscheint dieses statt des Gildwerk-Symbols.", "If a team uploads its own logo, it replaces the Gildwerk icon.", "p", "muted small")))
    o.append('<h3>%s</h3><div class="grid g2"><div class="art"><img src="vorlagen/visitenkarte-vorne.png" alt="" loading="lazy"></div><div class="art"><img src="vorlagen/visitenkarte-hinten.png" alt="" loading="lazy"></div></div>'
             '<p class="muted small" style="margin-top:8px">%s</p>' % (L("Visitenkarte", "Business card"), L("85 × 55 mm, vorne dunkel, hinten hell. Platzhalter statt echter Namen.", "85 × 55 mm, dark front, light back. Placeholders instead of real names.")))
    o.append('<h3>%s</h3><div class="art"><img src="vorlagen/praesentation-titel.png" alt="" loading="lazy"></div>' % L("Präsentationsfolie", "Presentation slide"))
    o.append('<h3>%s</h3><div class="mock"><div class="dock"><img src="icons/unraid-icon.png" alt=""><div class="nm"><b>gildwerk</b><span>ghcr.io/…/gildwerk:latest</span></div><div class="st"><span class="badge good">%s</span><span class="badge">8080/tcp</span></div></div>'
             '<div class="dock" style="border:0;opacity:.55"><i style="width:36px;height:36px;border-radius:8px;background:var(--panel2);display:block"></i><div class="nm"><b>%s</b><span>…</span></div></div></div><p class="muted small" style="margin-top:8px">%s</p>' % (
                 L("Docker und Unraid", "Docker and Unraid"), L("läuft", "running"), L("anderer Container", "other container"),
                 L("<code>icons/unraid-icon.png</code> (512 px, transparent, abgerundet) für die Unraid-Vorlage (<code>&lt;Icon&gt;</code>) und Docker Hub.",
                   "<code>icons/unraid-icon.png</code> (512 px, transparent, rounded) for the Unraid template (<code>&lt;Icon&gt;</code>) and Docker Hub.")))
    o.append('</section>')
    return "".join(o)


def sec_credit():
    o = ['<section id="credit">', shead(9, "credit", "Fusszeile", "Footer credit",
         "Jede Gildwerk-Oberfläche trägt denselben Herkunftshinweis.", "Every Gildwerk surface carries the same credit line.")]
    o.append('<div class="ui"><div class="credit-demo" style="font-size:13px;color:var(--low)"><span>made with <span class="heart">♥</span> by <a href="https://zerokool.ch" style="color:inherit">zerokool.ch</a></span> · <span>AGPL 3.0</span> · <span>%s</span></div></div>' % L("Quellcode", "Source code"))
    o.append('<table class="specs" style="margin-top:14px">')
    for a, b in [("Wortlaut immer englisch und klein: «made with ♥ by zerokool.ch» – auch in der deutschen Oberfläche.", "Always in English and lower case: “made with ♥ by zerokool.ch” – also in the German interface."),
                 ("Das Herz ist das Zeichen ♥ (U+2665) in #E0245E, kein Emoji.", "The heart is the character ♥ (U+2665) in #E0245E, not an emoji."),
                 ("«zerokool.ch» verlinkt auf https://zerokool.ch.", "“zerokool.ch” links to https://zerokool.ch."),
                 ("Position: Fusszeile bzw. unten in der Seitenleiste, klein (11–13 px), leise Textfarbe.", "Position: footer or bottom of the sidebar, small (11–13 px), quiet text colour."),
                 ("Fest eingebaut und nicht einstellbar; gehört zum Lizenzhinweis (AGPL 3.0).", "Built in, not configurable; part of the licence notice (AGPL 3.0)."),
                 ("Nicht übersetzen, nicht umformulieren («Made with love …»), nicht entfernen.", "Don't translate, rephrase (“Made with love …”) or remove it.")]:
        o.append('<tr><td>%s</td></tr>' % L(a, b))
    o.append('</table></section>')
    return "".join(o)


FILE_NOTES = {
    "logo/gildwerk-bildmarke-": ("Bildmarke", "Mark"), "logo/gildwerk-wortmarke-": ("Wortmarke", "Wordmark"),
    "logo/gildwerk-horizontal-unterzeile-": ("Horizontal mit Unterzeile", "Horizontal with tagline"), "logo/gildwerk-horizontal-": ("Horizontal", "Horizontal"),
    "logo/gildwerk-gestapelt-unterzeile-": ("Gestapelt mit Unterzeile", "Stacked with tagline"), "logo/gildwerk-gestapelt-": ("Gestapelt", "Stacked"),
    "logo/png/": ("PNG-Export", "PNG export"),
    "icons/favicon": ("Favicon", "Favicon"), "icons/gildwerk-16": ("16-px-Pixelfassung", "16 px pixel version"), "icons/gildwerk-32": ("32-px-Fassung", "32 px version"),
    "icons/apple-touch": ("iOS-Symbol 180 px", "iOS icon 180 px"), "icons/icon-maskable": ("Android maskierbar", "Android maskable"), "icons/icon-": ("App-Symbol (Manifest)", "App icon (manifest)"),
    "icons/app-icon": ("App-Symbol (Quelle)", "App icon (source)"), "icons/unraid": ("Unraid / Docker", "Unraid / Docker"),
    "social/og-image": ("Link-Vorschau 1200 × 630", "Link preview 1200 × 630"), "social/github-banner": ("GitHub-Banner 1280 × 320", "GitHub banner 1280 × 320"),
    "social/github-social": ("GitHub Social Preview", "GitHub social preview"), "vorlagen/visitenkarte": ("Visitenkarte 85 × 55 mm", "Business card 85 × 55 mm"),
    "vorlagen/praesentation": ("Präsentation 16:9", "Presentation 16:9"),
    "quelle/build": ("Erzeugt alle Dateien", "Generates all files"), "quelle/geo": ("Geometrie Bildmarke und Schrift", "Mark and lettering geometry"),
    "quelle/render": ("PNG über Edge headless", "PNG via headless Edge"), "quelle/brandbook": ("Dieses Brandbook", "This brand book"),
}


def sec_dateien(out):
    o = ['<section id="dateien">', shead(10, "dateien", "Dateien", "Files",
         "Alle Dateien liegen neben diesem Brandbook. SVG ist das Hauptformat; PNG für Orte, die kein SVG können.",
         "All files sit next to this brand book. SVG is the main format; PNG for places that can't use SVG.")]
    o.append('<table class="files"><tr><th></th><th>%s</th><th>%s</th><th style="text-align:right">%s</th></tr>' % (L("Datei", "File"), L("Zweck", "Purpose"), L("Grösse", "Size")))
    groups = [("logo", "Logo"), ("icons", "Symbole / Icons"), ("social", "Social"), ("vorlagen", "Vorlagen / Templates"), ("quelle", "Quelle / Source")]
    for g, title in groups:
        o.append('<tr class="grp"><td colspan="4">%s</td></tr>' % title)
        files = []
        for dp, dn, fns in os.walk(os.path.join(out, g)):
            dn[:] = [d for d in dn if d != "__pycache__"]
            for fn in fns:
                files.append(os.path.relpath(os.path.join(dp, fn), out).replace("\\", "/"))
        for rel in sorted(files, key=lambda r: (r.count("/"), r)):
            note = next((v for k, v in FILE_NOTES.items() if rel.startswith(k)), ("", ""))
            ext = rel.rsplit(".", 1)[-1]
            dk = any(k in rel for k in ("-dark", "-white", "app-icon", "og-image", "github-social", "gildwerk-16.svg", "gildwerk-32.svg", "favicon", "icon-", "unraid", "vorne", "praesentation"))
            pv = '<img src="%s" alt="" loading="lazy"%s>' % (rel, ' class="dkp"' if dk else "") if ext in ("svg", "png") else ""
            sz = os.path.getsize(os.path.join(out, rel))
            o.append('<tr><td class="pv">%s</td><td><a href="%s" download>%s</a></td><td>%s</td><td class="sz">%s</td></tr>' % (
                pv, rel, rel, L(*note) if note[0] else "", "%.1f KB" % (sz / 1024) if sz >= 1024 else "%d B" % sz))
    o.append('</table>')
    o.append(P("Neu erzeugen: <code>python -I quelle/build.py</code> (nur Python-Standardbibliothek und Microsoft Edge für die PNG). Die Geometrie von Bildmarke und Schrift steht in <code>quelle/geo.py</code>.",
               "Regenerate: <code>python -I quelle/build.py</code> (Python standard library only, plus Microsoft Edge for the PNGs). Mark and lettering geometry live in <code>quelle/geo.py</code>.", "p", "muted small"))
    o.append('</section>')
    return "".join(o)


def sec_kontakt():
    o = ['<section id="kontakt">', shead(11, "kontakt", "Kontakt", "Contact",
         "Fragen zur Marke, Freigaben und neue Anwendungen.", "Questions about the brand, approvals and new applications.")]
    o.append('<div class="grid g2"><div class="card"><span class="lbl">%s</span><p style="font-size:20px;margin:6px 0 4px"><a href="https://zerokool.ch">zerokool.ch</a></p>%s</div>'
             '<div class="card"><span class="lbl">%s</span>%s</div></div>' % (
                 L("Marke und Produkt", "Brand and product"), P("Gildwerk wird von zerokool.ch entwickelt und gepflegt.", "Gildwerk is developed and maintained by zerokool.ch.", "p", "muted"),
                 L("Lizenz", "Licence"), P("Quellcode unter AGPL 3.0. Name und Logo «Gildwerk» kennzeichnen das Original; abgewandelte Fassungen verwenden einen eigenen Namen und ein eigenes Logo (im Portal einstellbar).",
                                           "Source code under AGPL 3.0. The name and logo “Gildwerk” identify the original; modified versions use their own name and logo (configurable in the portal).", "p", "muted")))
    o.append('</section>')
    return "".join(o)


def hero():
    art = '<svg viewBox="0 0 460 400" aria-hidden="true">%s</svg>' % B.iso_stack(230, 86, 150, 4, "currentColor", 9, [1, 0.7, 0.45, 0.25], True)
    return ('<div class="hero"><div>%s<p class="claim">%s</p><div class="meta"><span>%s %s</span><span>%s</span><span>made with <span class="heart">♥</span> by zerokool.ch</span></div></div>'
            '<div class="art" style="background:transparent;border:0;color:var(--accent)">%s</div></div>') % (
        inline_h(True, "logo"), L("Wo Team und Agenten <em>gemeinsam Spiele bauen.</em>", "Where teams and agents <em>build games together.</em>"),
        L("Marke", "Brand"), "v" + VERSION, L(*STAND), art)


def build(out):
    toc = "".join('<a href="#%s"><i>%02d</i>%s</a>' % (sid, i, L(de, en)) for i, (sid, de, en) in enumerate(SECTIONS, 1))
    page = ['<!doctype html><html lang="de" data-lang="de" data-theme="dark"><head><meta charset="utf-8">',
            '<meta name="viewport" content="width=device-width, initial-scale=1">',
            '<title>Gildwerk – Brandbook</title><meta name="description" content="Gildwerk – Agentic Game Development: Markenhandbuch / brand book">',
            '<link rel="icon" href="icons/favicon.svg" type="image/svg+xml"><link rel="alternate icon" href="icons/favicon.ico">',
            '<meta name="theme-color" content="#111214">',
            '<script>%s</script><style>%s</style></head><body>' % (HEAD_JS, CSS),
            '<a class="skip" href="#inhalt">%s</a>' % L("Zum Inhalt", "Skip to content"),
            '<div class="layout"><aside class="side"><a class="brandrow" href="#top">%s<div><b>GILDWERK</b><span>Brandbook</span></div></a><nav class="toc" aria-label="Inhalt">%s</nav>'
            '<div class="credit">made with <span class="heart">♥</span> by <a href="https://zerokool.ch" style="color:inherit">zerokool.ch</a></div></aside>' % (inline_mark("mk"), toc),
            '<div class="col" id="top"><div class="topbar"><span class="crumb">gildwerk / <b>brandbook</b></span><div class="r">'
            '<div class="seg" role="group" aria-label="Sprache / Language"><button data-lang-btn="de">DE</button><button data-lang-btn="en">EN</button></div>'
            '<button class="tbic" id="themebtn" type="button" aria-label="Hell/Dunkel"></button></div></div>',
            '<main id="inhalt">', hero(), sec_kern(), sec_logo(), sec_farben(), sec_schrift(), sec_symbole(), sec_bild(), sec_ui(), sec_anwendung(),
            sec_credit(), sec_dateien(out), sec_kontakt(), '</main>',
            '<footer class="foot"><span>Gildwerk – Agentic Game Development</span><span>%s v%s · %s</span><span>made with <span class="heart">♥</span> by <a href="https://zerokool.ch">zerokool.ch</a></span><span>AGPL 3.0</span></footer>' % (
                L("Marke", "Brand"), VERSION, L(*STAND)),
            '</div></div><script>%s</script></body></html>' % JS]
    with open(os.path.join(out, "brandbook.html"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(page))
