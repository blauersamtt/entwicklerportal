"""Gildwerk-Marke: Geometrie von Bildmarke und Schrift (nur Python-Standardbibliothek).

Bildmarke «Build-Schichten»: drei isometrische Rauten (2:1, 26.57°) übereinander. Raster 96 × 96 Einheiten,
Strich 6, Halbhöhe einer Raute 20, Halbbreite 40, Schichtabstand 20 (= Halbhöhe). Die oberste Schicht ist ganz
sichtbar und trägt den Punkt (r 6) in ihrer Mitte, genau dort, wo die Spitze der Schicht darunter liegt.
Die unteren Schichten sind deckend gedacht: sichtbar bleibt der Winkel unten und je ein kurzer Arm, der mit
einer Fuge von einem halben Strich vor der Schicht darüber endet.

Schrift: eigene geometrische Versalien (gleichmässiger Strich, abgerundete Ecken wie die Bildmarke,
Schrägen werden oben und unten auf Versalhöhe gerade abgeschnitten). Alles als Pfade, keine Schrift nötig.
"""
import math

MINT = "#7dff9a"
MINT_D = "#0f8a4f"     # Mint auf hellem Grund (Kontrast >= 4.5:1 auf Weiss)
MINT_DD = "#0a6b3c"    # dunkler, für kleine Schrift auf Hell
INK = "#111214"        # Seitengrund dunkel (Portal --page)
PAPER = "#eef1f5"      # Seitengrund hell (Portal --page light)
TEXT_D = "#e4e7eb"     # Text auf dunkel
TEXT_L = "#14171b"     # Text auf hell

# ---------------------------------------------------------------- Bildmarke
S = 6.0          # Strich
A = 40.0         # Halbbreite Raute
H = 20.0         # Halbhöhe Raute (2:1)
CX = 48.0
TY = 28.0        # Mitte oberste Raute
DOT = 6.0        # Radius Punkt
GAP = 3.0        # Fuge vor der Schicht darüber


def f(v):
    s = ("%.2f" % v).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def rhomb(cy):
    return [(CX - A, cy), (CX, cy - H), (CX + A, cy), (CX, cy + H)]


def arm_len(stroke=S, gap=GAP, cap_round=True):
    """Wie weit der Arm einer unteren Schicht vom Kreuzungspunkt zurückbleibt.
    Die Kanten schneiden sich unter 2·atan(1/2) = 53.13°. Gemessen wird der kürzeste Abstand vom Armende
    (runde Kappe) zur Mittellinie der Schicht darüber: muss halber Strich + Fuge + halber Strich sein."""
    ang = 2 * math.atan(0.5)
    need = stroke / 2 + gap + (stroke / 2 if cap_round else 0)
    return need / math.sin(ang)


def lower_layer(cy, stroke=S, gap=GAP):
    """Sichtbarer Teil einer unteren Schicht mit Mitte cy: Arm links, Winkel unten, Arm rechts."""
    L, T, R, B = rhomb(cy)
    # Kreuzung mit der Schicht darüber liegt auf halber Kante
    full = math.hypot(A, H) / 2
    keep = full - arm_len(stroke, gap)
    ux, uy = (T[0] - L[0]) / math.hypot(A, H), (T[1] - L[1]) / math.hypot(A, H)
    a1 = (L[0] + ux * keep, L[1] + uy * keep)
    a2 = (R[0] - ux * keep, R[1] + uy * keep)
    return [a1, L, B, R, a2]


def pts(p):
    return " ".join("%s,%s" % (f(x), f(y)) for x, y in p)


def mark_svg_body(top, mid, low, op_mid=0.7, op_low=0.4, dot=None, stroke=S):
    """Pfade der Bildmarke im 96er-Raster. Farben als SVG-Farbwert (auch currentColor)."""
    dot = dot or top
    up = rhomb(TY)
    out = ['<g fill="none" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round">' % f(stroke)]
    out.append('<polyline points="%s" stroke="%s"%s/>' % (pts(lower_layer(TY + 2 * H, stroke)), low,
                                                           ' opacity="%s"' % op_low if op_low < 1 else ""))
    out.append('<polyline points="%s" stroke="%s"%s/>' % (pts(lower_layer(TY + H, stroke)), mid,
                                                           ' opacity="%s"' % op_mid if op_mid < 1 else ""))
    out.append('<polygon points="%s" stroke="%s"/>' % (pts(up), top))
    out.append('</g>')
    out.append('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (f(CX), f(TY), f(DOT), dot))
    return "".join(out)


# Vereinfachte Fassungen für das Pixelraster (eigene Zeichnung, kein Verkleinern)
def mark16_body(c, op_mid=0.7, op_low=0.4):
    """16 × 16 px als Pixelgrafik (2:1-Treppen wie in isometrischer Pixel-Art): oberste Raute gefüllt mit
    ausgespartem Punkt, darunter zwei Winkel. Nur für 16 px (und ganzzahlige Vielfache) gedacht."""
    y0 = 2
    top = [(7, 8, 0), (5, 10, 1), (3, 12, 2), (1, 6, 3), (9, 14, 3), (3, 12, 4), (5, 10, 5), (7, 8, 6)]
    chev = [(1, 2, 0), (13, 14, 0), (3, 4, 1), (11, 12, 1), (5, 6, 2), (9, 10, 2), (7, 8, 3)]
    rows = [(a, b, y, 1) for a, b, y in top]
    for base, op in ((6, op_mid), (9, op_low)):
        rows += [(a, b, base + dy, op) for a, b, dy in chev]
    out = ['<g fill="%s" shape-rendering="crispEdges">' % c]
    for a, b, y, op in rows:
        out.append('<rect x="%d" y="%d" width="%d" height="1"%s/>' % (a, y + y0 - 1, b - a + 1, "" if op >= 1 else ' opacity="%s"' % op))
    out.append("</g>")
    return "".join(out)


def mark32_body(c, op_mid=0.7, op_low=0.4):
    """32 × 32 px, Strich 2 px, Arme verkürzt."""
    return ('<g fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
            '<polyline points="5.5,20.25 3,21.5 16,28 29,21.5 26.5,20.25" stroke="%s" opacity="%s"/>'
            '<polyline points="5.5,13.75 3,15 16,21.5 29,15 26.5,13.75" stroke="%s" opacity="%s"/>'
            '<polygon points="3,8.5 16,2 29,8.5 16,15" stroke="%s"/></g>'
            '<circle cx="16" cy="8.5" r="2.25" fill="%s"/>') % (c, op_low, c, op_mid, c, c)


# ---------------------------------------------------------------- Schrift
CAP = 40.0


class Glyphs:
    """Versalien mit Versalhöhe 40 und frei wählbarer Strichstärke sw. Gibt Pfade (Mittellinien) und Breite zurück.
    Gezeichnet wird mit stroke, butt-Kappen, miter-Ecken; ein Beschnitt auf 0..40 macht Schrägen oben/unten gerade."""

    def __init__(self, sw=6.0, r=None):
        self.sw = sw
        self.k = sw / 2
        self.r = r if r is not None else max(sw * 1.35, 4.0)   # Radius der Mittellinie an runden Ecken

    def g(self, ch):
        k, r, sw = self.k, self.r, self.sw
        t, b = k, CAP - k            # obere und untere Mittellinie
        m = CAP * 0.49               # optische Mitte
        X = 9.0                      # Überstand für den Beschnitt
        w = {"G": 34, "C": 32, "O": 34, "D": 34, "I": 0, "L": 27, "E": 28, "R": 33, "K": 32, "P": 31,
             "T": 32, "N": 33, "M": 42, "V": 36, "A": 36, "W": 50, " ": 14}[ch]
        if ch == "I":
            return ["M%s,%s V%s" % (f(k), f(-X), f(CAP + X))], sw
        if ch == " ":
            return [], w
        R = w - k                    # rechte Mittellinie
        if ch in "GCO":
            p = "M%s,%s H%s A%s,%s 0 0 0 %s,%s V%s A%s,%s 0 0 0 %s,%s H%s" % (
                f(R if ch != "O" else R - r), f(t), f(k + r), f(r), f(r), f(k), f(t + r), f(b - r), f(r), f(r), f(k + r), f(b), f(R - r if ch != "C" else R))
            if ch == "C":
                return [p], w
            p += " A%s,%s 0 0 0 %s,%s V%s" % (f(r), f(r), f(R), f(b - r), f(m + 1 if ch == "G" else t + r))
            if ch == "G":
                p += " H%s" % f(w * 0.56)
            else:
                p += " A%s,%s 0 0 0 %s,%s" % (f(r), f(r), f(R - r), f(t))
            return [p], w
        if ch == "D":
            return ["M%s,%s V%s H%s A%s,%s 0 0 0 %s,%s V%s A%s,%s 0 0 0 %s,%s H0" % (
                f(k), f(-X), f(b), f(R - r), f(r), f(r), f(R), f(b - r), f(t + r), f(r), f(r), f(R - r), f(t))], w
        if ch == "L":
            return ["M%s,%s V%s H%s" % (f(k), f(-X), f(b), f(w))], w
        if ch == "E":
            return ["M%s,%s H%s V%s H%s" % (f(w), f(t), f(k), f(b), f(w)), "M%s,%s H%s" % (f(k), f(m), f(w - 3))], w
        if ch in "RP":
            bb = m + (0 if ch == "R" else 1.5)      # Unterkante des Bauchs
            rr = min(r, (bb - t) / 2)
            p = "M%s,%s V%s H%s A%s,%s 0 0 1 %s,%s V%s A%s,%s 0 0 1 %s,%s H%s" % (
                f(k), f(CAP + X), f(t), f(R - rr), f(rr), f(rr), f(R), f(t + rr), f(bb - rr), f(rr), f(rr), f(R - rr), f(bb), f(k))
            out = [p]
            if ch == "R":
                x0 = w * 0.50
                dx, dy = (w - k * 1.2) - x0, CAP - bb
                out.append("M%s,%s L%s,%s" % (f(x0), f(bb), f(x0 + dx * (1 + X / dy)), f(CAP + X)))
            return out, w
        if ch == "T":
            return ["M0,%s H%s" % (f(t), f(w)), "M%s,%s V%s" % (f(w / 2), f(t), f(CAP + X))], w
        if ch == "K":
            # oberer Arm vom Stamm (Mitte) nach rechts oben, unteres Bein zweigt vom Arm ab
            y0 = CAP * 0.62
            x1 = w - k * 1.3
            ax = lambda y: k + (x1 - k) * (y0 - y) / y0      # x auf dem Arm
            p1 = "M%s,%s L%s,%s" % (f(k), f(y0), f(ax(-X)), f(-X))
            yj = CAP * 0.40
            xj = ax(yj)
            dx, dy = x1 - xj, CAP - yj
            p2 = "M%s,%s L%s,%s" % (f(xj), f(yj), f(xj + dx * (1 + X / dy)), f(CAP + X))
            return ["M%s,%s V%s" % (f(k), f(-X), f(CAP + X)), p1, p2], w
        if ch == "N":
            dx = (R - k)
            return ["M%s,%s V%s" % (f(k), f(CAP + X), f(-X)), "M%s,%s V%s" % (f(R), f(-X), f(CAP + X)),
                    "M%s,%s L%s,%s" % (f(k - dx * X / CAP), f(-X), f(R + dx * X / CAP), f(CAP + X))], w
        if ch == "M":
            mid = w / 2
            ym = CAP * 0.62
            return ["M%s,%s V%s" % (f(k), f(CAP + X), f(-X)), "M%s,%s V%s" % (f(R), f(-X), f(CAP + X)),
                    "M%s,%s L%s,%s L%s,%s" % (f(k - (mid - k) * X / ym), f(-X), f(mid), f(ym), f(R + (mid - k) * X / ym), f(-X))], w
        if ch in "VA":
            # zwei Schrägen; die Spitze (unten bei V, oben bei A) wird beschnitten
            x0 = k * 1.15
            ytip, ybase = (CAP + k * 1.2, 0) if ch == "V" else (-k * 1.2, CAP)
            sx = (w / 2 - x0) / (ytip - ybase)
            yb2 = ybase - X if ch == "V" else ybase + X
            xa = x0 + sx * (yb2 - ybase)
            p = "M%s,%s L%s,%s L%s,%s" % (f(xa), f(yb2), f(w / 2), f(ytip), f(w - xa), f(yb2))
            out = [p]
            if ch == "A":
                yc = CAP * 0.70
                xl = x0 + sx * (yc - ybase)
                out.append("M%s,%s H%s" % (f(xl), f(yc), f(w - xl)))
            return out, w
        if ch == "W":
            # vier Schrägen, mittlere Spitze auf Versalhöhe
            xs, x1 = k * 1.1, w * 0.265
            xa = xs - (x1 - xs) * X / CAP
            pts_ = [(xa, -X), (x1, CAP), (w / 2, k * 0.9), (w - x1, CAP), (w - xa, -X)]
            return ["M" + " L".join("%s,%s" % (f(x), f(y)) for x, y in pts_)], w
        raise KeyError(ch)

    KERN = {"LD": -4.0, "LW": -3.0, "WE": -1.5, "DW": -1.0, "RK": -0.5, "TA": -3.0, "AT": -3.0, "LO": -3.0,
            "PM": -1.0, "LT": -5.0, "AV": -3.0, "VA": -3.0, "EV": -0.5, "LA": -2.0}

    def word(self, text, track=9.0):
        """Pfade eines Worts (Versalien) und Breite. track = Abstand zwischen den Buchstaben (Aussenkanten),
        dazu Unterschneidung für Paare mit offenem Innenraum (L, W, T, A, V)."""
        text = text.upper()
        x, out = 0.0, []
        for i, ch in enumerate(text):
            paths, w = self.g(ch)
            for p in paths:
                out.append((x, p))
            if i < len(text) - 1:
                x += w + track + self.KERN.get(text[i:i + 2], 0.0) * self.sw / 6.0
            else:
                x += w
        return out, x

    def fit_track(self, text, width):
        """Laufweite so wählen, dass das Wort genau width breit ist (für die Unterzeile unter der Wortmarke)."""
        lo, hi = -5.0, 60.0
        for _ in range(60):
            mid = (lo + hi) / 2
            if self.word(text, mid)[1] > width:
                hi = mid
            else:
                lo = mid
        return lo


_ids = [0]


def uid(prefix="gw"):
    _ids[0] += 1
    return "%s%d" % (prefix, _ids[0])


def word_paths(text, sw=6.0, track=9.0):
    gl = Glyphs(sw)
    paths, width = gl.word(text, track)
    return " ".join(_shift(p, dx) for dx, p in paths), width


def word_group(text, color, sw=6.0, track=9.0, x=0.0, y=0.0, scale=1.0, width=None):
    """<g> mit der Schrift als Pfad. Höhe = 40·scale. width: auf diese Breite (in Schrift-Einheiten) ausgleichen."""
    gl = Glyphs(sw)
    if width:
        track = gl.fit_track(text, width)
    d, w = word_paths(text, sw, track)
    cid = uid("gwcap")
    g = ('<g transform="translate(%s %s) scale(%s)"><clipPath id="%s"><rect x="-4" y="0" width="%s" height="%s"/></clipPath>'
         '<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#%s)"/></g>') % (
        f(x), f(y), f(scale), cid, f(w + 8), f(CAP), d, color, f(sw), cid)
    return g, w * scale


def _shift(d, dx):
    """Verschiebt einen Pfad aus M/L/H/V/A-Befehlen mit absoluten Koordinaten um dx."""
    if not dx:
        return d
    out, toks = [], d.replace(",", " ").split()
    i, cmd = 0, None
    res = []
    while i < len(toks):
        t = toks[i]
        if t[0].isalpha():
            cmd = t[0]
            rest = t[1:]
            res.append(cmd)
            if rest:
                toks[i] = rest
            else:
                i += 1
                continue
        if cmd in "ML":
            res.append("%s,%s" % (f(float(toks[i]) + dx), toks[i + 1])); i += 2
        elif cmd == "H":
            res.append(f(float(toks[i]) + dx)); i += 1
        elif cmd == "V":
            res.append(toks[i]); i += 1
        elif cmd == "A":
            rx, ry, rot, la, sw_, x, y = toks[i:i + 7]
            res.append("%s,%s %s %s %s %s,%s" % (rx, ry, rot, la, sw_, f(float(x) + dx), y)); i += 7
        else:
            raise ValueError(cmd)
    s = ""
    for part in res:
        if len(part) == 1 and part.isalpha():
            s += (" " if s else "") + part
        else:
            s += part if s.endswith(tuple("MLHVA")) else " " + part
    return s
