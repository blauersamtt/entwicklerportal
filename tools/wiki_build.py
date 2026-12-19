#!/usr/bin/env python3
"""Baut das Gildwerk-Wiki als statische Webseiten (nur Python-Standardbibliothek, keine Pakete).

  python tools/wiki_build.py [Zielordner] [--base-url https://wikigw.zerokool.ch]      (Vorgabe: dist/wiki)

Quellen
  docs/wiki/themen.json            Themen (Kacheln auf der Startseite) mit Symbol, Titel und Text je Sprache
  docs/wiki/de/<name>.md           ein Artikel je Datei, Deutsch
  docs/wiki/en/<name>.md           derselbe Artikel auf Englisch (gleicher Dateiname = Gegenstueck)
  docs/wiki/bilder/<de|en>/...     Bildschirmfotos (tools/wiki_screens.py macht sie neu)

Kopf eines Artikels (zwischen zwei Zeilen «---»):
  titel: Bugs melden          thema: rueckmeldungen        reihenfolge: 10
  kurz: Ein Satz fuer Kacheln, Suche und Vorschau
  stichworte: Fehler, Absturz, melden
  gegenstueck: bugs           (freiwillig; Vorgabe: gleicher Dateiname in der anderen Sprache)
  quelle: ../../werkzeuge/WERKZEUG-RUNNER.md   (freiwillig: bestehende Anleitung einbinden; Platz im Text mit {{quelle}})
  ersetzt: KI-ANBINDUNG.md    (freiwillig: Links auf diese Repo-Datei fuehren hierher)
  [Text](feedback:)           Link auf Bugs & Ideen (PHP-Seite <base-url>/feedback/, gehoert zu zerokool.ch)

Zusaetzlich zu gewoehnlichem Markdown:
  ![Bildtext](bild:bugs)      Bild aus docs/wiki/bilder/<sprache>/bugs.webp (sonst .png, sonst die andere Sprache)
  [Text](bugs) / [Text](bugs#abschnitt) / [Text](thema:start)   Links auf Artikel und Themen
  > [!TIPP] / [!HINWEIS] / [!WARNUNG]  (englisch [!TIP] / [!NOTE] / [!WARNING])  Kaesten
  ?? Frage                    FAQ-Eintrag (Akkordeon); die Antwort sind die folgenden Zeilen bis zur naechsten Frage

Ergebnis: <Ziel>/index.html (Sprachwahl), de/ und en/ (Startseite, Themen, Artikel, Suche), assets/ (CSS, JS, Suchindex,
Logo aus static/favicon.svg), assets/rahmen-de|en.tpl (Kopf/Fuss als Vorlage fuer Bugs & Ideen unter /feedback/),
bilder/, 404.html, sitemap.xml, robots.txt, .htaccess. Alle Links sind relativ; das Wiki
laeuft im Unterordner und auf einer eigenen (Sub-)Domain. Hochladen macht dieses Skript bewusst nicht.
"""
import html
import json
import os
import re
import shutil
import struct
import sys
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "docs", "wiki")
LANGS = ("de", "en")
REQUIRED = ("titel", "thema", "reihenfolge", "kurz")
UI = {
    "de": {"home": "Start", "search": "Suche", "ph": "Frage oder Stichwort eingeben, z. B. «Bug melden»", "ph_small": "Wiki durchsuchen …",
           "hero": "Wie können wir helfen?", "hero_sub": "Anleitungen, Antworten und Erklärungen zu Gildwerk – Schritt für Schritt, auch ohne Programmierkenntnisse.",
           "topics": "Themen", "all": "Alle %d Artikel", "faq": "Häufige Fragen", "faq_all": "Alle Fragen ansehen", "toc": "Auf dieser Seite",
           "related": "Verwandte Artikel", "prev": "Zurück", "next": "Weiter", "theme": "Hell oder dunkel", "lang": "English", "lang_code": "en",
           "lang_title": "This page in English", "results": "Treffer für", "none": "Nichts gefunden. Versuch es mit einem anderen Wort oder schau in die Themen.",
           "read": "%d Min. Lesezeit", "popular": "Oft gesucht:", "start_t": "Neu hier?", "start_x": "In wenigen Schritten vom Download zum laufenden Portal.",
           "start_b": "Erste Schritte", "zoom": "Bild vergrössern", "close": "Schliessen", "copy": "Kopieren", "copied": "Kopiert",
           "skip": "Zum Inhalt springen", "menu": "Artikel in diesem Thema", "news": "Neu", "news_chip": "Neu in Version %s", "glossar": "Glossar", "articles": "Artikel",
           "nf_t": "Seite nicht gefunden", "nf_x": "Diese Seite gibt es nicht (mehr). Vielleicht hilft die Suche oder die Startseite.",
           "callout": {"tipp": "Tipp", "hinweis": "Hinweis", "warnung": "Achtung"}, "foot": "Hilfe und Anleitungen zu Gildwerk", "results_n": "%d Treffer",
           "feedback": "Bugs & Ideen", "feedback_t": "Bugs melden, Ideen vorschlagen und abstimmen"},
    "en": {"home": "Home", "search": "Search", "ph": "Type a question or keyword, e.g. «report a bug»", "ph_small": "Search the wiki …",
           "hero": "How can we help?", "hero_sub": "Guides, answers and explanations for Gildwerk – step by step, no programming knowledge needed.",
           "topics": "Topics", "all": "All %d articles", "faq": "Frequently asked questions", "faq_all": "See all questions", "toc": "On this page",
           "related": "Related articles", "prev": "Previous", "next": "Next", "theme": "Light or dark", "lang": "Deutsch", "lang_code": "de",
           "lang_title": "Diese Seite auf Deutsch", "results": "Results for", "none": "Nothing found. Try another word or browse the topics.",
           "read": "%d min read", "popular": "Popular:", "start_t": "New here?", "start_x": "From download to a running portal in a few steps.",
           "start_b": "Getting started", "zoom": "Enlarge image", "close": "Close", "copy": "Copy", "copied": "Copied",
           "skip": "Skip to content", "menu": "Articles in this topic", "news": "New", "news_chip": "New in version %s", "glossar": "Glossary", "articles": "articles",
           "nf_t": "Page not found", "nf_x": "This page does not exist (any more). Try the search or the home page.",
           "callout": {"tipp": "Tip", "hinweis": "Note", "warnung": "Warning"}, "foot": "Help and guides for Gildwerk", "results_n": "%d results",
           "feedback": "Bugs & ideas", "feedback_t": "Report bugs, suggest ideas and vote"},
}
CALLOUTS = {"TIPP": "tipp", "TIP": "tipp", "HINWEIS": "hinweis", "NOTE": "hinweis", "INFO": "hinweis", "WARNUNG": "warnung", "WARNING": "warnung",
            "ACHTUNG": "warnung", "CAUTION": "warnung"}
ICON_FALLBACK = {
    "start": "M5 12l14 0M13 6l6 6-6 6", "rocket": "M12 15l-3-3a10 10 0 0 1 9-9 10 10 0 0 1-9 9zM9 12l-4 1 2-4h4M12 15l-1 4 4-2v-4",
    "question": "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
    "wrench": "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
    "gamepad": "M6 11h4M8 9v4M15 12h.01M18 10h.01M7 6h10a5 5 0 0 1 5 5v2a4 4 0 0 1-7 2.6L13.8 14h-3.6L9 15.6A4 4 0 0 1 2 13v-2a5 5 0 0 1 5-5z",
    "sun": "M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4",
    "moon": "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z", "search": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    "globe": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
    "chev": "M9 5l7 7-7 7", "menu": "M4 7h16M4 12h16M4 17h16", "x": "M6 6l12 12M18 6L6 18",
    "bot": "M12 3v3M7 8h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3zM9.5 13.5h.01M14.5 13.5h.01M9.5 17h5",
}


class Problems:
    def __init__(self):
        self.errors, self.warnings = [], []

    def err(self, msg):
        self.errors.append(msg)

    def warn(self, msg):
        self.warnings.append(msg)


# ---------------------------------------------------------------- Hilfen
def esc(t):
    return html.escape(str(t), quote=True)


def fold(t):
    """Fuer Suche und Kennungen: Kleinbuchstaben ohne Akzente."""
    t = unicodedata.normalize("NFKD", str(t).lower().replace("\u00df", "ss"))
    return "".join(c for c in t if not unicodedata.combining(c))


def slugify(t):
    t = fold(re.sub(r"<[^>]+>", "", t))
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-") or "abschnitt"


def plain(md):
    t = re.sub(r"```.*?```", " ", md, flags=re.S)
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", t)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"[`*#>|_]+|\[!\w+\]|\?\?", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def image_size(path):
    try:
        with open(path, "rb") as f:
            d = f.read(64)
        if d[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", d[16:24])
        if d[:4] == b"RIFF" and d[8:12] == b"WEBP":
            kind = d[12:16]
            if kind == b"VP8X":
                return 1 + int.from_bytes(d[24:27], "little"), 1 + int.from_bytes(d[27:30], "little")
            if kind == b"VP8 ":
                return struct.unpack("<H", d[26:28])[0] & 0x3fff, struct.unpack("<H", d[28:30])[0] & 0x3fff
            if kind == b"VP8L":
                b = int.from_bytes(d[21:25], "little")
                return (b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1
        if d[:2] == b"\xff\xd8":
            with open(path, "rb") as f:
                data = f.read()
            i = 2
            while i < len(data) - 9:
                if data[i] != 0xFF:
                    i += 1
                    continue
                marker, ln = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
                if marker in (0xC0, 0xC1, 0xC2):
                    hh, ww = struct.unpack(">HH", data[i + 5:i + 9])
                    return ww, hh
                i += 2 + ln
    except (OSError, struct.error):
        pass
    return None


def read_icons():
    icons = dict(ICON_FALLBACK)
    try:
        js = open(os.path.join(ROOT, "static", "app.js"), encoding="utf-8").read()
        for m in re.finditer(r"\n\s+(\w+): (?:T\()?'(M[^']+)'\)?,", js):
            icons.setdefault(m.group(1), m.group(2))
    except OSError:
        pass
    return icons


def svg_icon(icons, name, cls="ico"):
    return '<svg class="%s" viewBox="0 0 24 24" aria-hidden="true"><path d="%s"/></svg>' % (cls, esc(icons.get(name) or icons["question"]))


def logo_svg():
    try:
        s = open(os.path.join(ROOT, "static", "favicon.svg"), encoding="utf-8").read()
    except OSError:
        s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#7dff9a"/></svg>'
    s = re.sub(r"<\?xml[^>]*>|<!--.*?-->", "", s, flags=re.S).strip()
    return s


BRAND = os.path.join(ROOT, "docs", "brand")  # Marke (Brandbook, Logos); wird als /marke/ mit ins Wiki kopiert  <gw-wiki2>


def _svg_inline(path, ident):
    """SVG aus docs/brand fuer den Seitenkopf: ohne Kopfzeilen/Titel, Farbe ueber currentColor, eindeutige IDs."""
    try:
        s = open(path, encoding="utf-8").read()
    except OSError:
        return ""
    s = re.sub(r"<\?xml[^>]*>|<!--.*?-->|<title>.*?</title>", "", s, flags=re.S).strip()
    s = re.sub(r'stroke="#[0-9a-fA-F]{3,8}"', 'stroke="currentColor"', s)
    s = re.sub(r'fill="#[0-9a-fA-F]{3,8}"', 'fill="currentColor"', s)
    s = re.sub(r'\s(role|aria-label)="[^"]*"', "", s)
    s = s.replace("<svg ", '<svg aria-hidden="true" focusable="false" ', 1)
    for old in set(re.findall(r'id="([^"]+)"', s)):
        s = s.replace('id="%s"' % old, 'id="%s-%s"' % (old, ident)).replace("url(#%s)" % old, "url(#%s-%s)" % (old, ident))
    return s


def brand_parts(ident):
    """Bildmarke und Wortmarke fuer Kopf/Fuss; ohne docs/brand das Favicon und Text."""
    mark = _svg_inline(os.path.join(BRAND, "logo", "gildwerk-bildmarke-currentcolor.svg"), ident) or logo_svg()
    word = _svg_inline(os.path.join(BRAND, "logo", "gildwerk-wortmarke-dark.svg"), ident)
    return mark, ('<span class="word">%s</span>' % word) if word else "<b>Gildwerk</b>"


# ---------------------------------------------------------------- Artikel lesen
def parse_article(path):
    raw = open(path, encoding="utf-8").read().replace("\r\n", "\n")
    meta, body = {}, raw
    if raw.startswith("---\n"):
        end = raw.find("\n---", 4)
        if end > 0:
            for ln in raw[4:end].split("\n"):
                if ":" in ln and not ln.lstrip().startswith("#"):
                    k, v = ln.split(":", 1)
                    meta[k.strip().lower()] = v.strip()
            body = raw[end + 4:].lstrip("\n")
    return meta, body


def load(problems):
    themes = json.load(open(os.path.join(SRC, "themen.json"), encoding="utf-8"))
    arts = {l: {} for l in LANGS}
    for lang in LANGS:
        d = os.path.join(SRC, lang)
        for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if not fn.endswith(".md"):
                continue
            slug = fn[:-3]
            path = os.path.join(d, fn)
            meta, body = parse_article(path)
            for k in REQUIRED:
                if not meta.get(k):
                    problems.err("%s/%s: Kopfzeile «%s» fehlt" % (lang, fn, k))
            if meta.get("thema") and meta["thema"] not in {t["id"] for t in themes}:
                problems.err("%s/%s: unbekanntes Thema «%s»" % (lang, fn, meta.get("thema")))
            try:
                order = float(meta.get("reihenfolge") or 99)
            except ValueError:
                order = 99
                problems.err("%s/%s: reihenfolge ist keine Zahl" % (lang, fn))
            src = meta.get("quelle")
            if src:
                sp = os.path.normpath(os.path.join(d, src))
                if os.path.isfile(sp):
                    inc = open(sp, encoding="utf-8").read().replace("\r\n", "\n")
                    inc = re.sub(r"\A\s*#\s+[^\n]*\n", "", inc)  # erste Ueberschrift: der Artikel hat seinen Titel
                    body = body.replace("{{quelle}}", inc) if "{{quelle}}" in body else (body.rstrip() + "\n\n" + inc)
                else:
                    problems.err("%s/%s: Quelle %s fehlt" % (lang, fn, src))
            arts[lang][slug] = {"slug": slug, "lang": lang, "meta": meta, "body": body, "order": order, "title": meta.get("titel") or slug,
                                "theme": meta.get("thema") or "", "short": meta.get("kurz") or "",
                                "keywords": [k.strip() for k in (meta.get("stichworte") or "").split(",") if k.strip()],
                                "pair": meta.get("gegenstueck") or slug, "src": src or ""}
    for lang in LANGS:
        other = [l for l in LANGS if l != lang][0]
        for slug, a in arts[lang].items():
            if a["pair"] not in arts[other]:
                problems.err("%s/%s.md: Gegenstück %s/%s.md fehlt" % (lang, slug, other, a["pair"]))
    return themes, arts


def doc_map(arts):
    """Repo-Dokumente (Dateiname) -> (Sprache, Artikel), damit Links in eingebundenen Anleitungen ins Wiki zeigen."""
    m = {}
    for lang in LANGS:
        for slug, a in arts[lang].items():
            for f in [a["src"]] + [x.strip() for x in (a["meta"].get("ersetzt") or "").split(",")]:
                if f:
                    m[os.path.basename(f).lower()] = (lang, slug)
    return m


# ---------------------------------------------------------------- Markdown
class Renderer:
    def __init__(self, ctx, lang, slug, problems):
        self.ctx, self.lang, self.slug, self.p = ctx, lang, slug, problems
        self.toc, self.ids = [], set()

    # ---- Links und Bilder
    def link(self, target):
        t = target.strip()
        if re.match(r"^(https?:|mailto:)", t):
            return t, True
        if t.startswith("#"):
            return t, False
        if t.startswith("marke:"):
            rel = t[6:].lstrip("/")
            chk = "brandbook.html" if rel.split("#")[0] in ("", "index.html") else rel.split("#")[0]
            if not os.path.exists(os.path.join(BRAND, *chk.split("/"))):
                self.p.err("%s/%s: Datei der Marke fehlt: %s" % (self.lang, self.slug, rel))
            return "../marke/" + rel, False
        if t.startswith("feedback:"):  # Bugs & Ideen (PHP-Seite neben dem Wiki): [Text](feedback:) oder [Text](feedback:neu=bug)
            q = t[9:].lstrip("?")
            if self.lang == "en":
                q = (q + "&" if q else "") + "lang=en"
            return self.ctx["base_url"] + "/feedback/" + ("?" + q if q else ""), False
        if t.startswith("thema:"):
            tid = t[6:]
            if tid not in self.ctx["theme_ids"]:
                self.p.err("%s/%s: Link auf unbekanntes Thema %s" % (self.lang, self.slug, tid))
            return "thema-%s.html" % tid, False
        base, _, anchor = t.partition("#")
        anchor = ("#" + anchor) if anchor else ""
        name = base[:-5] if base.endswith(".html") else base
        if name in self.ctx["arts"][self.lang]:
            return name + ".html" + anchor, False
        if name in ("index", "suche"):
            return name + ".html" + anchor, False
        if base.lower().endswith(".md"):
            hit = self.ctx["docs"].get(os.path.basename(base).lower())
            if hit:
                lang, slug = hit
                if lang != self.lang:
                    pair = self.ctx["arts"][lang][slug]["pair"]
                    if pair in self.ctx["arts"][self.lang]:  # gleiche Sprache bevorzugen
                        return pair + ".html" + anchor, False
                    return "../%s/%s.html%s" % (lang, slug, anchor), False
                return slug + ".html" + anchor, False
        self.p.err("%s/%s: Link-Ziel unbekannt: %s" % (self.lang, self.slug, target))
        return None, False

    def image(self, alt, target, block=False):
        if target.startswith("marke:"):
            rel = target[6:].lstrip("/")
            p = os.path.join(BRAND, *rel.split("/"))
            if not os.path.isfile(p):
                self.p.err("%s/%s: Bild der Marke fehlt: %s" % (self.lang, self.slug, rel))
                return '<span class="img-missing">[%s]</span>' % esc(alt or rel)
            img = '<img src="../marke/%s" alt="%s" loading="lazy" decoding="async">' % (esc(rel), esc(alt))
            return ('<figure class="mk"><span class="mk-bg">%s</span>%s</figure>' % (img, "<figcaption>%s</figcaption>" % self.inline(alt) if alt else "")) if block else img
        name = target[5:] if target.startswith("bild:") else target
        found = None
        for lang in (self.lang,) + tuple(l for l in LANGS if l != self.lang) + ("",):
            for ext in ("", ".webp", ".png", ".jpg", ".svg"):
                p = os.path.join(SRC, "bilder", lang, name + ext) if lang else os.path.join(SRC, "bilder", name + ext)
                if os.path.isfile(p) and (ext or os.path.splitext(name)[1]):
                    found = (lang, os.path.basename(p), p)
                    break
            if found:
                break
        if not found:
            self.p.err("%s/%s: Bild fehlt: %s" % (self.lang, self.slug, name))
            return '<span class="img-missing">[%s]</span>' % esc(alt or name)
        lang, fn, p = found
        rel = "bilder/%s%s" % (lang + "/" if lang else "", fn)
        self.ctx["images"].add((p, rel))
        if lang and lang != self.lang:
            self.p.warn("%s/%s: Bild %s nur in %s vorhanden" % (self.lang, self.slug, name, lang))
        size = image_size(p)
        wh = ' width="%d" height="%d"' % size if size else ""
        img = '<img src="../%s" alt="%s"%s loading="lazy" decoding="async">' % (esc(rel), esc(alt), wh)
        if not block:
            return img
        return ('<figure class="shot"><button type="button" class="zoom" data-src="../%s" data-alt="%s" aria-label="%s">%s</button>%s</figure>'
                % (esc(rel), esc(alt), esc(UI[self.lang]["zoom"]), img, "<figcaption>%s</figcaption>" % self.inline(alt) if alt else ""))

    def inline(self, t):
        codes = []

        def keep(m):
            codes.append("<code>%s</code>" % esc(m.group(1)))
            return "\x00%d\x00" % (len(codes) - 1)
        t = re.sub(r"`([^`]+)`", keep, t)
        out, pos = [], 0
        for m in re.finditer(r"(!?)\[([^\]]*)\]\(([^)\s]+)\)", t):
            out.append(self.fmt(t[pos:m.start()]))
            if m.group(1):
                out.append(self.image(m.group(2), m.group(3)))
            else:
                href, ext = self.link(m.group(3))
                label = self.fmt(m.group(2))
                if href is None:
                    out.append('<span class="deadlink">%s</span>' % label)
                else:
                    out.append('<a href="%s"%s>%s</a>' % (esc(href), ' target="_blank" rel="noopener"' if ext else "", label))
            pos = m.end()
        out.append(self.fmt(t[pos:]))
        s = "".join(out)
        s = re.sub(r"(?<![\w\"=/])(https?://[^\s<\"]+[^\s<\".,;:)!?»])", r'<a href="\1" target="_blank" rel="noopener">\1</a>', s)
        return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], s)

    def fmt(self, t):
        t = esc(t).replace("&quot;", '"').replace("&#x27;", "'")
        t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
        t = re.sub(r"(?<![*\w])\*([^*\n]+)\*(?!\w)", r"<em>\1</em>", t)
        t = re.sub(r"\[\[([^\]]+)\]\]", r"<kbd>\1</kbd>", t)
        return t

    def heading(self, n, text):
        m = re.search(r"\s*\{#([a-z0-9-]+)\}\s*$", text)  # feste Sprungmarke: ## Titel {#marke}
        if m:
            text = text[:m.start()]
        hid = m.group(1) if m else slugify(text)
        base, i = hid, 2
        while hid in self.ids:
            hid, i = "%s-%d" % (base, i), i + 1
        self.ids.add(hid)
        inner = self.inline(text)
        if n in (2, 3):
            self.toc.append((n, re.sub(r"<[^>]+>", "", inner), hid))
        return '<h%d id="%s">%s<a class="anchor" href="#%s" aria-hidden="true" tabindex="-1">#</a></h%d>' % (n, hid, inner, hid, n)

    # ---- Bloecke
    def render(self, text):
        lines = text.replace("\r\n", "\n").split("\n")
        out, i = [], 0
        para = []

        def flush():
            if para:
                out.append("<p>%s</p>" % self.inline(" ".join(x.strip() for x in para)))
                para.clear()
        while i < len(lines):
            ln = lines[i]
            st = ln.strip()
            if st.startswith("```"):
                flush()
                lang = st[3:].strip()
                buf, i = [], i + 1
                while i < len(lines) and not lines[i].strip().startswith("```"):
                    buf.append(lines[i])
                    i += 1
                i += 1
                indent = min((len(x) - len(x.lstrip()) for x in buf if x.strip()), default=0)
                code = "\n".join(x[indent:] for x in buf)
                out.append('<div class="code"><pre><code%s>%s</code></pre><button type="button" class="copy">%s</button></div>'
                           % (' data-lang="%s"' % esc(lang) if lang else "", esc(code), esc(UI[self.lang]["copy"])))
                continue
            if not st:
                flush()
                i += 1
                continue
            if st.startswith("?? "):
                flush()
                q, buf, i = st[3:].strip(), [], i + 1
                while i < len(lines) and not lines[i].strip().startswith("?? ") and not re.match(r"^#{1,3}\s", lines[i]):
                    buf.append(lines[i])
                    i += 1
                qid = slugify(q)[:60]
                while qid in self.ids:
                    qid += "-x"
                self.ids.add(qid)
                out.append('<details class="faq" id="%s"><summary>%s</summary><div class="faq-a">%s</div></details>' % (qid, self.inline(q), self.render("\n".join(buf))))
                continue
            m = re.match(r"^(#{1,6})\s+(.*?)\s*#*$", st)
            if m:
                flush()
                n = max(2, len(m.group(1)))  # H1 ist der Titel der Seite
                out.append(self.heading(n, m.group(2)))
                i += 1
                continue
            if re.match(r"^(-{3,}|\*{3,})$", st):
                flush()
                out.append("<hr>")
                i += 1
                continue
            m = re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)$", st)
            if m:
                flush()
                out.append(self.image(m.group(1), m.group(2), block=True))
                i += 1
                continue
            if st.startswith("|") and i + 1 < len(lines) and re.match(r"^\|?[\s:|-]+\|?$", lines[i + 1].strip()) and "-" in lines[i + 1]:
                flush()
                cells = lambda r: [c.strip() for c in re.split(r"(?<!\\)\|", r.strip().strip("|"))]
                head = cells(st)
                body = []
                i += 2
                while i < len(lines) and lines[i].strip().startswith("|"):
                    body.append(cells(lines[i]))
                    i += 1
                out.append('<div class="tbl"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (
                    "".join("<th>%s</th>" % self.inline(c) for c in head),
                    "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % self.inline(c.replace("\\|", "|")) for c in r) for r in body)))
                continue
            if st.startswith(">"):
                flush()
                buf = []
                while i < len(lines) and lines[i].strip().startswith(">"):
                    buf.append(re.sub(r"^\s*>\s?", "", lines[i]))
                    i += 1
                m = re.match(r"^\[!(\w+)\]\s*(.*)$", buf[0].strip()) if buf else None
                if m and m.group(1).upper() in CALLOUTS:
                    kind = CALLOUTS[m.group(1).upper()]
                    title = m.group(2).strip() or UI[self.lang]["callout"][kind]
                    out.append('<div class="callout %s" role="note"><div class="callout-t">%s</div>%s</div>' % (kind, self.inline(title), self.render("\n".join(buf[1:]))))
                else:
                    out.append("<blockquote>%s</blockquote>" % self.render("\n".join(buf)))
                continue
            if re.match(r"^\s*([-*+]|\d+[.)])\s+", ln):
                flush()
                block = []
                while i < len(lines) and (re.match(r"^\s*([-*+]|\d+[.)])\s+", lines[i]) or (lines[i].startswith("  ") and lines[i].strip())
                                          or (not lines[i].strip() and i + 1 < len(lines) and re.match(r"^(\s+\S|\s*([-*+]|\d+[.)])\s+)", lines[i + 1]))):
                    block.append(lines[i])
                    i += 1
                out.append(self.list_html(block))
                continue
            para.append(ln)
            i += 1
        flush()
        return "\n".join(out)

    def list_html(self, block):
        base = min(len(x) - len(x.lstrip()) for x in block if re.match(r"^\s*([-*+]|\d+[.)])\s+", x))
        items, cur = [], None
        ordered = bool(re.match(r"^\s*\d+[.)]\s", block[0]))
        start = re.match(r"^\s*(\d+)", block[0])
        for ln in block:
            ind = len(ln) - len(ln.lstrip())
            m = re.match(r"^\s*([-*+]|\d+[.)])\s+(.*)$", ln)
            if m and ind <= base + 1:
                cur = [m.group(2)]
                items.append(cur)
            elif cur is not None and len(cur) == 1 and ln.strip() and not re.match(r"^\s*([-*+>|!]|\d+[.)]|```)", ln):
                cur[0] += " " + ln.strip()  # Fortsetzungszeile gehoert noch zum ersten Satz des Punkts
            elif cur is not None:
                cur.append(ln[min(len(ln) - len(ln.lstrip()), base + 3):] if ln.strip() else "")
        lis = []
        for it in items:
            first, rest = it[0], "\n".join(it[1:]).strip("\n")
            if rest.strip():
                rest_l = rest.split("\n")
                ind = min((len(x) - len(x.lstrip()) for x in rest_l if x.strip()), default=0)
                inner = self.render("\n".join(x[ind:] for x in rest_l))
                lis.append("<li>%s%s</li>" % (self.inline(first), inner))
            else:
                lis.append("<li>%s</li>" % self.inline(first))
        tag = "ol" if ordered else "ul"
        st = ' start="%s"' % start.group(1) if ordered and start and start.group(1) != "1" else ""
        cls = ' class="steps"' if ordered else ""
        return "<%s%s%s>%s</%s>" % (tag, cls, st, "".join(lis), tag)


# ---------------------------------------------------------------- Seiten
def page(ctx, lang, title, body, desc, depth_prefix="../", page_path="", alt_path=None, kind="art", head_search=True):
    u = UI[lang]
    other = u["lang_code"]
    logo = ctx["logo"]
    alt = alt_path or "index.html"
    canonical = ctx["base_url"] + "/" + lang + "/" + page_path if page_path else ""
    links = ""
    og = "marke/social/og-image-%s.png" % lang
    if os.path.isfile(os.path.join(BRAND, "social", "og-image-%s.png" % lang)):
        links += ('<meta property="og:type" content="website">\n<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n'
                  '<meta property="og:image" content="%s/%s">\n<meta name="twitter:card" content="summary_large_image">\n'
                  % (esc(title), esc(desc), esc(ctx["base_url"]), og))
    if canonical:
        links += ('<link rel="canonical" href="%s">\n<link rel="alternate" hreflang="%s" href="%s">\n<link rel="alternate" hreflang="%s" href="%s">\n'
                 % (esc(canonical), lang, esc(canonical), other, esc(ctx["base_url"] + "/" + other + "/" + alt)))
    search = ('<form class="hsearch" role="search" action="suche.html" data-search><span class="hs-ico">%s</span>'
              '<input type="search" name="q" autocomplete="off" placeholder="%s" aria-label="%s"><div class="sr-pop" hidden></div></form>'
              % (svg_icon(ctx["icons"], "search"), esc(u["ph_small"]), esc(u["search"]))) if head_search else ""
    return """<!DOCTYPE html>
<html lang="%(lang)s" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<meta name="theme-color" content="#0b1118">
%(links)s<link rel="icon" href="%(p)sassets/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="%(p)sassets/wiki.css?v=%(ver)s">
<script>try{var t=localStorage.getItem('gw-wiki-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t;localStorage.setItem('gw-wiki-lang','%(lang)s')}catch(e){}</script>
</head>
<body class="k-%(kind)s">
<a class="skip" href="#inhalt">%(skip)s</a>
<header class="top"><div class="top-in">
<a class="brand" href="index.html" aria-label="Gildwerk Wiki"><span class="logo">%(mark_h)s</span><span class="bt">%(word_h)s<small>Wiki</small></span></a>
%(search)s
<nav class="tnav" aria-label="Wiki">
<a class="tbtn sbtn" href="suche.html" title="%(search_l)s" aria-label="%(search_l)s">%(search_i)s</a>
<a class="tn hide-xxs" href="index.html#themen">%(topics)s</a><a class="tn hide-xs" href="faq.html">FAQ</a><a class="tn hide-s" href="glossar.html">%(glossar)s</a><a class="tn hide-s" href="neuigkeiten.html">%(news)s</a>
<a class="tn fb-nav" href="%(fb_url)s/feedback/%(fb_q)s" title="%(fb_t)s">%(fb)s</a>
<a class="tbtn lang" href="../%(other)s/%(alt)s" hreflang="%(other)s" title="%(lang_title)s">%(other_up)s</a>
<button type="button" class="tbtn theme" title="%(theme)s" aria-label="%(theme)s">%(sun)s%(moon)s</button>
</nav></div></header>
%(body)s
<footer class="foot"><div class="foot-in">
<div><a class="brand small" href="index.html" aria-label="Gildwerk Wiki"><span class="logo">%(mark_f)s</span><span class="bt">%(word_f)s<small>Wiki</small></span></a><p>%(foot)s</p></div>
<p class="made">made with <span class="heart" aria-label="love">&#9829;</span> by <a href="https://zerokool.ch" target="_blank" rel="noopener">zerokool.ch</a> · <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">AGPL 3.0</a></p>
</div></footer>
<div class="lb" hidden><button type="button" class="lb-x" aria-label="%(close)s">%(x)s</button><img alt=""><p></p></div>
<script src="%(p)sassets/suche-%(lang)s.js?v=%(ver)s"></script>
<script src="%(p)sassets/wiki.js?v=%(ver)s"></script>
</body>
</html>
""" % {"lang": lang, "title": esc(title), "desc": esc(desc), "links": links, "p": depth_prefix, "ver": ctx["ver"], "kind": kind, "skip": esc(u["skip"]),
       "logo": logo, "mark_h": ctx["brand_h"][0], "word_h": ctx["brand_h"][1], "mark_f": ctx["brand_f"][0], "word_f": ctx["brand_f"][1], "search": search, "search_l": esc(u["search"]), "search_i": svg_icon(ctx["icons"], "search"), "topics": esc(u["topics"]), "glossar": esc(u["glossar"]), "news": esc(u["news"]), "other": other, "alt": esc(alt),
       "lang_title": esc(u["lang_title"]), "other_up": other.upper(), "theme": esc(u["theme"]), "sun": svg_icon(ctx["icons"], "sun", "ico i-sun"),
       "moon": svg_icon(ctx["icons"], "moon", "ico i-moon"), "body": body, "fb": esc(u["feedback"]), "fb_t": esc(u["feedback_t"]), "fb_q": "?lang=en" if lang == "en" else "", "fb_url": esc(ctx["base_url"]), "foot": esc(u["foot"]), "close": esc(u["close"]), "x": svg_icon(ctx["icons"], "x")}


def frame(ctx, lang):
    """Kopf und Fuss des Wikis als Vorlage fuer Bugs & Ideen (wikigw/feedback/index.php im zerokool-Quellordner).
    Platzhalter: %%TITEL%%, %%BESCHREIBUNG%%, %%INHALT%%, %%ANDERE%% (Seite in der anderen Sprache), %%KONTO%% (Anmelden/Konto).
    Die Seite liegt in /feedback/, also neben /de/ und /en/: Links auf Wiki-Seiten bekommen ../<sprache>/ davor."""
    html_ = page(ctx, lang, "%%TITEL%%", "%%INHALT%%", "%%BESCHREIBUNG%%", alt_path="%%ANDERE%%", kind="feedback", head_search=False)
    other = UI[lang]["lang_code"]
    html_ = html_.replace('href="../%s/%%%%ANDERE%%%%"' % other, 'href="%%ANDERE%%"')
    html_ = re.sub(r'(href|action)="(?!\.\./|https?:|mailto:|#|%%)([^"]*)"', lambda m: '%s="../%s/%s"' % (m.group(1), lang, m.group(2)), html_)
    html_ = html_.replace('<button type="button" class="tbtn theme"', '%%KONTO%%\n<button type="button" class="tbtn theme"', 1)
    return html_


def theme_title(theme, lang):
    return theme[lang]["titel"]


def build(dest, base_url="https://wikigw.zerokool.ch", quiet=False):
    problems = Problems()
    themes, arts = load(problems)
    ctx = {"arts": arts, "docs": doc_map(arts), "images": set(), "theme_ids": {t["id"] for t in themes}, "icons": read_icons(),
           "logo": logo_svg(), "base_url": base_url.rstrip("/"), "brand_h": brand_parts("h"), "brand_f": brand_parts("f")}
    src_stamp = []
    for lang in LANGS:
        for slug in sorted(arts[lang]):
            src_stamp.append(arts[lang][slug]["body"])
    import hashlib
    ctx["ver"] = hashlib.sha1("".join(src_stamp).encode("utf-8") + open(__file__, "rb").read()).hexdigest()[:8]
    if os.path.isdir(dest):
        for name in ("de", "en", "assets", "bilder", "marke"):
            shutil.rmtree(os.path.join(dest, name), ignore_errors=True)
    os.makedirs(os.path.join(dest, "assets"), exist_ok=True)
    pages = []
    for lang in LANGS:
        u = UI[lang]
        other = u["lang_code"]
        os.makedirs(os.path.join(dest, lang), exist_ok=True)
        by_theme = {t["id"]: sorted([a for a in arts[lang].values() if a["theme"] == t["id"]], key=lambda a: (a["order"], a["title"])) for t in themes}
        index = []
        # ---- Artikel
        rendered = {}
        for slug, a in arts[lang].items():
            r = Renderer(ctx, lang, slug, problems)
            rendered[slug] = (r.render(a["body"]), r.toc)
        for slug, a in sorted(arts[lang].items()):
            content, toc = rendered[slug]
            th = next((t for t in themes if t["id"] == a["theme"]), None)
            siblings = by_theme.get(a["theme"], [])
            pos = next((n for n, x in enumerate(siblings) if x["slug"] == slug), 0)
            prev_a = siblings[pos - 1] if pos > 0 else None
            next_a = siblings[pos + 1] if pos + 1 < len(siblings) else None
            kw = {fold(k) for k in a["keywords"]}
            def score(b):
                s = len(kw & {fold(k) for k in b["keywords"]}) * 2 + (1 if b["theme"] == a["theme"] else 0)
                return s
            rel = sorted([b for b in arts[lang].values() if b["slug"] != slug], key=lambda b: (-score(b), b["order"], b["title"]))
            rel = [b for b in rel if score(b) > 0][:4]
            words = len(plain(a["body"]).split())
            tid = th["id"] if th else ""
            crumbs = ('<nav class="crumbs" aria-label="Brotkrumen"><a href="index.html">%s</a><span>›</span><a href="thema-%s.html">%s</a><span>›</span><span aria-current="page">%s</span></nav>'
                      % (esc(u["home"]), tid, esc(theme_title(th, lang) if th else ""), esc(a["title"])))
            side = '<aside class="side"><details class="side-d" open><summary>%s</summary><ul>%s</ul></details></aside>' % (
                esc(u["menu"]), "".join('<li><a href="%s.html"%s>%s</a></li>' % (b["slug"], ' aria-current="page" class="on"' if b["slug"] == slug else "", esc(b["title"])) for b in siblings))
            toc_html = ""
            if len(toc) >= 2:
                toc_html = '<nav class="toc" aria-label="%s"><div class="toc-t">%s</div><ul>%s</ul></nav>' % (esc(u["toc"]), esc(u["toc"]), "".join(
                    '<li class="l%d"><a href="#%s">%s</a></li>' % (n, hid, esc(t)) for n, t, hid in toc))
            rel_html = ""
            if rel:
                rel_html = '<section class="related"><h2>%s</h2><div class="cards">%s</div></section>' % (esc(u["related"]), "".join(
                    '<a class="card" href="%s.html"><b>%s</b><span>%s</span></a>' % (b["slug"], esc(b["title"]), esc(b["short"])) for b in rel))
            pn = '<nav class="pn">%s%s</nav>' % (
                '<a class="prev" href="%s.html"><small>%s</small><b>%s</b></a>' % (prev_a["slug"], esc(u["prev"]), esc(prev_a["title"])) if prev_a else "<span></span>",
                '<a class="next" href="%s.html"><small>%s</small><b>%s</b></a>' % (next_a["slug"], esc(u["next"]), esc(next_a["title"])) if next_a else "<span></span>")
            body = ('<div class="art-wrap" id="inhalt">%s<div class="art-grid">%s<main class="art"><header class="art-h">%s<h1>%s</h1><p class="lead">%s</p>'
                    '<p class="meta">%s<span>%s</span></p></header>%s<div class="prose">%s</div>%s%s</main>%s</div></div>') % (
                "", side, crumbs, esc(a["title"]), esc(a["short"]),
                ('<a class="chip" href="thema-%s.html">%s%s</a>' % (tid, svg_icon(ctx["icons"], th["icon"]), esc(theme_title(th, lang)))) if th else "",
                esc(u["read"] % max(1, round(words / 180))),
                ('<details class="toc-m"><summary>%s</summary>%s</details>' % (esc(u["toc"]), toc_html)) if toc_html else "",
                content, rel_html, pn, toc_html.replace('class="toc"', 'class="toc toc-r"') if toc_html else "<div></div>")
            fn = slug + ".html"
            with open(os.path.join(dest, lang, fn), "w", encoding="utf-8", newline="\n") as f:
                f.write(page(ctx, lang, a["title"] + " – Gildwerk Wiki", body, a["short"], page_path=fn, alt_path=a["pair"] + ".html"))
            pages.append((lang, fn, a["pair"] + ".html"))
            heads = [[t, hid] for n, t, hid in toc]
            index.append({"t": a["title"], "u": fn, "th": theme_title(th, lang) if th else "", "k": " ".join(a["keywords"]), "d": a["short"],
                          "h": heads, "x": plain(a["body"])[:6000]})
        # ---- Themenseiten
        for t in themes:
            items = by_theme[t["id"]]
            body = ('<section class="hero small" id="inhalt"><div class="hero-in"><nav class="crumbs"><a href="index.html">%s</a><span>›</span><span>%s</span></nav>'
                    '<div class="th-h"><span class="th-ic big">%s</span><div><h1>%s</h1><p>%s</p></div></div></div></section>'
                    '<main class="wrap"><div class="list">%s</div></main>') % (
                esc(u["home"]), esc(t[lang]["titel"]), svg_icon(ctx["icons"], t["icon"]), esc(t[lang]["titel"]), esc(t[lang]["text"]),
                "".join('<a class="row-card" href="%s.html"><b>%s</b><span>%s</span>%s</a>' % (a["slug"], esc(a["title"]), esc(a["short"]), svg_icon(ctx["icons"], "chev", "ico chev"))
                        for a in items))
            fn = "thema-%s.html" % t["id"]
            with open(os.path.join(dest, lang, fn), "w", encoding="utf-8", newline="\n") as f:
                f.write(page(ctx, lang, t[lang]["titel"] + " – Gildwerk Wiki", body, t[lang]["text"], page_path=fn, alt_path=fn, kind="theme"))
            pages.append((lang, fn, fn))
        # ---- Startseite
        tiles = []
        for t in themes:
            items = by_theme[t["id"]]
            if not items:
                continue
            tiles.append('<article class="tile"><a class="tile-h" href="thema-%s.html"><span class="th-ic">%s</span><span><b>%s</b><small>%s</small></span></a><ul>%s</ul>'
                         '<a class="more" href="thema-%s.html">%s →</a></article>' % (
                             t["id"], svg_icon(ctx["icons"], t["icon"]), esc(t[lang]["titel"]), esc(t[lang]["text"]),
                             "".join('<li><a href="%s.html">%s</a></li>' % (a["slug"], esc(a["title"])) for a in items[:5]), t["id"], esc(u["all"] % len(items))))
        faq_html = ""
        if "faq" in rendered:
            qs = re.findall(r'<details class="faq".*?</details>', rendered["faq"][0], flags=re.S)[:8]
            faq_html = ('<section class="home-faq wrap"><h2>%s</h2><div class="faqs">%s</div><p><a class="btn ghost" href="faq.html">%s →</a></p></section>'
                        % (esc(u["faq"]), "".join(qs), esc(u["faq_all"])))
        pop = [x for x in (ctx["arts"][lang].get("willkommen", {}).get("meta", {}).get("oft") or "").split(",") if x.strip()]
        chips = "".join('<a class="chip" href="%s.html">%s</a>' % (esc(s.strip()), esc(arts[lang][s.strip()]["title"])) for s in pop if s.strip() in arts[lang])
        news = re.search(r"^## +([0-9][0-9.]*)", arts[lang].get("neuigkeiten", {}).get("body", ""), re.M)  # neuste Version (oberster Abschnitt)
        news_html = '<p class="news"><a class="chip chip-new" href="neuigkeiten.html">%s →</a></p>' % esc(u["news_chip"] % news.group(1)) if news else ""
        body = ('<section class="hero" id="inhalt"><div class="hero-in">%s<h1>%s</h1><p>%s</p>'
                '<form class="bigsearch" role="search" action="suche.html" data-search><span class="hs-ico">%s</span><input type="search" name="q" autocomplete="off" placeholder="%s" aria-label="%s" autofocus>'
                '<button type="submit" class="btn">%s</button><div class="sr-pop" hidden></div></form>%s</div></section>'
                '<main><section class="wrap" id="themen"><h2 class="sec-t">%s</h2><div class="tiles">%s</div></section>'
                '<section class="wrap cta"><div><b>%s</b><span>%s</span></div><a class="btn" href="thema-start.html">%s →</a></section>%s</main>') % (
            news_html, esc(u["hero"]), esc(u["hero_sub"]), svg_icon(ctx["icons"], "search"), esc(u["ph"]), esc(u["search"]), esc(u["search"]),
            ('<p class="pop"><span>%s</span>%s</p>' % (esc(u["popular"]), chips)) if chips else "",
            esc(u["topics"]), "".join(tiles), esc(u["start_t"]), esc(u["start_x"]), esc(u["start_b"]), faq_html)
        with open(os.path.join(dest, lang, "index.html"), "w", encoding="utf-8", newline="\n") as f:
            f.write(page(ctx, lang, "Gildwerk Wiki – " + u["hero"], body, u["hero_sub"], page_path="index.html", alt_path="index.html", kind="home", head_search=False))
        pages.append((lang, "index.html", "index.html"))
        # ---- Suchseite
        body = ('<section class="hero small" id="inhalt"><div class="hero-in"><h1>%s</h1><form class="bigsearch" role="search" action="suche.html" data-search data-page>'
                '<span class="hs-ico">%s</span><input type="search" name="q" autocomplete="off" placeholder="%s" aria-label="%s"><button type="submit" class="btn">%s</button></form></div></section>'
                '<main class="wrap"><p class="sr-count" aria-live="polite"></p><div class="list" id="sr-list" data-none="%s" data-n="%s"></div></main>') % (
            esc(u["search"]), svg_icon(ctx["icons"], "search"), esc(u["ph"]), esc(u["search"]), esc(u["search"]), esc(u["none"]), esc(u["results_n"]))
        with open(os.path.join(dest, lang, "suche.html"), "w", encoding="utf-8", newline="\n") as f:
            f.write(page(ctx, lang, u["search"] + " – Gildwerk Wiki", body, u["hero_sub"], page_path="", alt_path="suche.html", kind="search", head_search=False))
        # ---- Suchindex (als JS, damit er auch ohne Webserver aus Dateien laedt) und als JSON
        data = json.dumps(index, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
        with open(os.path.join(dest, "assets", "suche-%s.js" % lang), "w", encoding="utf-8", newline="\n") as f:
            f.write("window.GW_INDEX=%s;\n" % data)
        with open(os.path.join(dest, "assets", "suche-%s.json" % lang), "w", encoding="utf-8", newline="\n") as f:
            f.write(data)
    # ---- Bilder, Logo, CSS, JS
    for p, rel in sorted(ctx["images"]):
        tgt = os.path.join(dest, rel)
        os.makedirs(os.path.dirname(tgt), exist_ok=True)
        shutil.copyfile(p, tgt)
    if os.path.isdir(BRAND):  # Brandbook samt Logos und Vorlagen unter /marke/ (Startseite = Brandbook)
        shutil.copytree(BRAND, os.path.join(dest, "marke"), ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        shutil.copyfile(os.path.join(dest, "marke", "brandbook.html"), os.path.join(dest, "marke", "index.html"))
    with open(os.path.join(dest, "assets", "logo.svg"), "w", encoding="utf-8", newline="\n") as f:
        f.write(ctx["logo"] + "\n")
    with open(os.path.join(dest, "assets", "wiki.css"), "w", encoding="utf-8", newline="\n") as f:
        f.write(CSS)
    with open(os.path.join(dest, "assets", "wiki.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write(JS)
    for lang in LANGS:
        with open(os.path.join(dest, "assets", "rahmen-%s.tpl" % lang), "w", encoding="utf-8", newline="\n") as f:
            f.write(frame(ctx, lang))
    # ---- Einstieg, 404, Sitemap, robots, .htaccess
    with open(os.path.join(dest, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(ROOT_INDEX.replace("%LOGO%", ctx["logo"]))
    with open(os.path.join(dest, "404.html"), "w", encoding="utf-8", newline="\n") as f:
        bpath = (re.sub(r"^https?://[^/]+", "", ctx["base_url"]) or "") + "/"
        f.write(NOT_FOUND.replace("%LOGO%", ctx["logo"]).replace("%CSS%", CSS_404).replace("%BASE%", bpath).replace('href="/de/', 'href="%sde/' % bpath).replace('href="/en/', 'href="%sen/' % bpath))
    base = ctx["base_url"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for lang, fn, alt in sorted(pages):
        other = UI[lang]["lang_code"]
        sm.append('  <url><loc>%s/%s/%s</loc><xhtml:link rel="alternate" hreflang="%s" href="%s/%s/%s"/><xhtml:link rel="alternate" hreflang="%s" href="%s/%s/%s"/></url>'
                  % (base, lang, fn, lang, base, lang, fn, other, base, other, alt))
    sm.append("</urlset>")
    with open(os.path.join(dest, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(sm) + "\n")
    with open(os.path.join(dest, "robots.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n" % base)
    path = re.sub(r"^https?://[^/]+", "", base) or ""
    with open(os.path.join(dest, ".htaccess"), "w", encoding="utf-8", newline="\n") as f:
        f.write("# Gildwerk-Wiki (Apache). Erzeugt von tools/wiki_build.py\nErrorDocument 404 %s/404.html\nAddDefaultCharset utf-8\n"
                "AddType image/webp .webp\nAddType application/json .json\nDirectoryIndex index.html\n"
                "<IfModule mod_headers.c>\n  <FilesMatch \"\\.(css|js|webp|png|svg)$\">\n    Header set Cache-Control \"max-age=86400\"\n  </FilesMatch>\n</IfModule>\n" % path)
    if not quiet:
        n = sum(len(arts[l]) for l in LANGS)
        print("Wiki gebaut: %s (%d Artikel, %d Bilder)" % (dest, n, len(ctx["images"])))
        for w in problems.warnings:
            print("  Hinweis: " + w)
        for e in problems.errors:
            print("  FEHLER: " + e)
    return problems


# ---------------------------------------------------------------- Aussehen
CSS = r"""/* Gildwerk-Wiki – erzeugt von tools/wiki_build.py. Farben nach Brandbook (docs/brand): dunkel #111214 mit Mint #7dff9a, hell #eef1f5 mit #0f8a4f. */
:root, [data-theme="dark"] {
  --bg: #111214; --bg2: #16171a; --panel: #1c1d21; --panel2: #232529; --line: #2d3035; --line2: #3c4047; --text: #e4e7eb; --mid: #a8aeb7; --low: #777e88;
  --accent: #7dff9a; --accent-t: #7dff9a; --on-accent: #111214; --accent-soft: rgba(125,255,154,.10); --accent-ring: rgba(125,255,154,.28); --cyan: #2fe0c8;
  --tip: #2fe0c8; --note: #7aa8ff; --warn: #f5b83a; --shadow: 0 10px 30px rgba(0,0,0,.35);
  --head: "Geist", "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, sans-serif;
  --body: "Geist", "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
  --mono: "Geist Mono", "Cascadia Mono", "Cascadia Code", "JetBrains Mono", ui-monospace, Consolas, monospace;
  color-scheme: dark;
}
[data-theme="light"] {
  --bg: #eef1f5; --bg2: #fcfdfe; --panel: #ffffff; --panel2: #f4f6f9; --line: #e3e6ea; --line2: #cfd3d9; --text: #14171b; --mid: #4d535b; --low: #7b818a;
  --accent: #0f8a4f; --accent-t: #0a6b3c; --on-accent: #ffffff; --accent-soft: rgba(15,138,79,.08); --accent-ring: rgba(15,138,79,.25); --cyan: #0a8576;
  --tip: #0a8576; --note: #2f5fc4; --warn: #9a6500; --shadow: 0 10px 30px rgba(20,30,45,.10);
  color-scheme: light;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 84px; -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.65 var(--body); }
a { color: var(--accent-t); text-decoration: none; }
a:hover { text-decoration: underline; text-underline-offset: 3px; }
h1, h2, h3, h4 { font-family: var(--head); line-height: 1.25; letter-spacing: -.01em; }
code, kbd, pre { font-family: var(--mono); font-size: .9em; }
.ico { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.skip { position: absolute; left: -999px; top: 8px; background: var(--accent); color: var(--on-accent); padding: 8px 12px; border-radius: 8px; z-index: 99; }
.skip:focus { left: 8px; }
.btn { display: inline-flex; align-items: center; gap: 8px; background: var(--accent); color: var(--on-accent); border: 0; border-radius: 10px; padding: 10px 18px;
  font: 600 15px var(--body); cursor: pointer; text-decoration: none !important; }
.btn:hover { filter: brightness(1.05); }
.btn.ghost { background: transparent; color: var(--text); border: 1px solid var(--line2); }
/* Kopf */
.top { position: sticky; top: 0; z-index: 30; background: color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
.top-in { max-width: 1320px; margin: 0 auto; display: flex; align-items: center; gap: 18px; padding: 10px 24px; min-height: 64px; }
.brand { display: flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none !important; flex: none; }
.brand .logo { color: var(--accent-t); display: flex; }
.brand .logo svg { width: 34px; height: 34px; display: block; }
.brand .word { display: block; color: var(--text); line-height: 0; }
.brand .word svg { height: 15px; width: auto; display: block; }
.brand .bt small { margin-top: 5px; }
.brand.small .word svg { height: 13px; }
figure.mk { margin: 18px 0 22px; }
.mk-bg { display: flex; align-items: center; justify-content: center; padding: 26px; border: 1px solid var(--line); border-radius: 12px;
  background: #111214; background-image: radial-gradient(#2d3035 1px, transparent 1px); background-size: 14px 14px; }  /* Logo auf Tinte (Brandbook-Standard) */
.mk-bg img { max-width: min(100%, 520px); max-height: 160px; height: auto; }
figure.mk figcaption { color: var(--mid); font-size: 14px; text-align: center; margin-top: 8px; }
.brand .bt { display: flex; flex-direction: column; line-height: 1.05; }
.brand b { font: 700 17px var(--head); letter-spacing: .12em; text-transform: uppercase; }
.brand small { color: var(--accent-t); font: 600 11px var(--mono); letter-spacing: .2em; text-transform: uppercase; }
.brand.small .logo svg { width: 28px; height: 28px; }
.hsearch { position: relative; flex: 1; max-width: 460px; margin-left: 12px; }
.hsearch input { width: 100%; height: 40px; border-radius: 10px; border: 1px solid var(--line2); background: var(--panel); color: var(--text); padding: 0 12px 0 38px; font: 15px var(--body); }
.hs-ico { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--low); display: flex; pointer-events: none; }
input[type=search]:focus { outline: none; border-color: var(--accent-t); box-shadow: 0 0 0 3px var(--accent-ring); }
.tnav { margin-left: auto; display: flex; align-items: center; gap: 4px; }
.tbtn.sbtn { display: none; }
.tn { color: var(--mid); padding: 8px 10px; border-radius: 8px; font-weight: 500; font-size: 15px; }
.tn:hover { color: var(--text); background: var(--panel2); text-decoration: none; }
.tbtn { display: inline-flex; align-items: center; justify-content: center; min-width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--line2);
  background: var(--panel); color: var(--text); cursor: pointer; font: 700 13px var(--mono); letter-spacing: .06em; text-decoration: none !important; margin-left: 4px; padding: 0 10px; }
.tbtn:hover { border-color: var(--accent-t); color: var(--accent-t); }
[data-theme="dark"] .i-moon, [data-theme="light"] .i-sun { display: none; }
/* Suche: Vorschau beim Tippen */
.sr-pop { position: absolute; left: 0; right: 0; top: calc(100% + 6px); background: var(--panel); border: 1px solid var(--line2); border-radius: 12px; box-shadow: var(--shadow);
  max-height: min(70vh, 520px); overflow: auto; z-index: 40; padding: 6px; text-align: left; }
.sr-it { display: block; padding: 10px 12px; border-radius: 8px; color: var(--text); text-decoration: none !important; }
.sr-it b { display: block; font-weight: 600; }
.sr-it small { display: block; color: var(--low); font-size: 12.5px; }
.sr-it span { display: block; color: var(--mid); font-size: 14px; line-height: 1.45; }
.sr-it.on, .sr-it:hover { background: var(--accent-soft); }
.sr-it mark, .row-card mark { background: transparent; color: var(--accent-t); font-weight: 700; }
.sr-none { padding: 12px; color: var(--mid); }
/* Startseite */
.hero { position: relative; padding: 72px 24px 64px; text-align: center; z-index: 5; border-bottom: 1px solid var(--line);
  background: radial-gradient(900px 380px at 50% -40%, var(--accent-soft), transparent 70%), radial-gradient(600px 300px at 90% 10%, rgba(47,224,200,.07), transparent 70%), var(--bg2); }
.hero::before { content: ""; position: absolute; inset: 0; background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px);
  background-size: 44px 44px; opacity: .35; mask-image: radial-gradient(ellipse at 50% 0%, #000 0%, transparent 70%); -webkit-mask-image: radial-gradient(ellipse at 50% 0%, #000 0%, transparent 70%); pointer-events: none; }
.hero-in { position: relative; max-width: 820px; margin: 0 auto; }
.hero h1 { font-size: clamp(30px, 5vw, 48px); margin: 0 0 12px; }
.hero p { color: var(--mid); font-size: 18px; margin: 0 auto 28px; max-width: 640px; }
.hero.small { padding: 40px 24px 36px; text-align: left; }
.hero.small h1 { font-size: clamp(26px, 4vw, 36px); margin: 0 0 6px; }
.hero.small p { margin: 0; }
.bigsearch { position: relative; display: flex; gap: 8px; background: var(--panel); border: 1px solid var(--line2); border-radius: 14px; padding: 8px; box-shadow: var(--shadow); max-width: 720px; margin: 0 auto; }
.bigsearch .hs-ico { left: 20px; }
.bigsearch input { flex: 1; border: 0; background: transparent; color: var(--text); font: 17px var(--body); padding: 10px 10px 10px 40px; min-width: 0; }
.bigsearch input:focus { box-shadow: none; }
.bigsearch:focus-within { border-color: var(--accent-t); box-shadow: 0 0 0 3px var(--accent-ring), var(--shadow); }
.pop, .hero .pop { margin: 28px auto 0; max-width: 720px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; color: var(--low); font-size: 14px; }
.chip { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line2); border-radius: 999px; padding: 4px 12px; color: var(--mid); background: var(--panel); font-size: 14px; }
.chip .ico { width: 16px; height: 16px; color: var(--accent-t); }
.hero .news { margin: 0 auto 18px; font-size: 14px; }
.chip-new { border-color: var(--accent-t); color: var(--text); font-weight: 600; }
.chip:hover { border-color: var(--accent-t); color: var(--text); text-decoration: none; }
.wrap { max-width: 1240px; margin: 0 auto; padding: 0 24px; }
.sec-t { font-size: 26px; margin: 56px 0 20px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 18px; }
.tile { background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 22px; display: flex; flex-direction: column; transition: border-color .15s, transform .15s; }
.tile:hover { border-color: var(--line2); transform: translateY(-2px); }
.tile-h { display: flex; gap: 14px; align-items: flex-start; color: var(--text); text-decoration: none !important; margin-bottom: 12px; }
.tile-h b { display: block; font: 600 18px var(--head); }
.tile-h small { display: block; color: var(--mid); font-size: 14px; line-height: 1.45; margin-top: 2px; }
.th-ic { width: 44px; height: 44px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; background: var(--accent-soft); color: var(--accent-t); flex: none;
  border: 1px solid var(--accent-ring); }
.th-ic .ico { width: 22px; height: 22px; }
.th-ic.big { width: 60px; height: 60px; border-radius: 16px; }
.th-ic.big .ico { width: 30px; height: 30px; }
.tile ul { list-style: none; margin: 0 0 12px; padding: 0; flex: 1; }
.tile li { border-top: 1px solid var(--line); }
.tile li a { display: block; padding: 7px 0; color: var(--mid); font-size: 15px; }
.tile li a:hover { color: var(--accent-t); }
.tile .more { font-weight: 600; font-size: 14px; }
.cta { margin-top: 40px; display: flex; align-items: center; justify-content: space-between; gap: 18px; background: linear-gradient(120deg, var(--accent-soft), transparent);
  border: 1px solid var(--accent-ring); border-radius: 16px; padding: 22px 26px; max-width: 1192px; }
.cta b { display: block; font: 600 20px var(--head); }
.cta span { color: var(--mid); }
.home-faq { margin-top: 16px; padding-bottom: 40px; }
.home-faq h2 { font-size: 26px; margin: 48px 0 18px; }
.faqs { display: grid; gap: 10px; }
/* FAQ-Akkordeon */
details.faq { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; margin: 10px 0; }
details.faq > summary { list-style: none; cursor: pointer; padding: 15px 48px 15px 18px; font-weight: 600; position: relative; }
details.faq > summary::-webkit-details-marker { display: none; }
details.faq > summary::after { content: "+"; position: absolute; right: 18px; top: 50%; transform: translateY(-50%); font: 400 24px var(--body); color: var(--accent-t); transition: transform .2s; }
details.faq[open] > summary::after { transform: translateY(-50%) rotate(45deg); }
details.faq[open] { border-color: var(--line2); }
.faq-a { padding: 0 18px 8px; color: var(--mid); }
.faq-a > :first-child { margin-top: 0; }
/* Themenseite */
.th-h { display: flex; gap: 18px; align-items: center; margin-top: 10px; }
.list { display: grid; gap: 10px; margin: 28px 0 56px; }
.row-card { display: grid; grid-template-columns: 1fr auto; grid-template-areas: "t c" "s c"; gap: 2px 16px; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px;
  color: var(--text); text-decoration: none !important; }
.row-card b { grid-area: t; font-size: 17px; }
.row-card span { grid-area: s; color: var(--mid); font-size: 15px; }
.row-card small { color: var(--low); }
.row-card .chev { grid-area: c; align-self: center; color: var(--low); }
.row-card:hover { border-color: var(--accent-t); }
.row-card:hover .chev { color: var(--accent-t); }
/* Artikel */
.crumbs { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 14px; color: var(--low); margin-bottom: 10px; }
.crumbs a { color: var(--mid); }
.art-wrap { max-width: 1320px; margin: 0 auto; padding: 28px 24px 40px; }
.art-grid { display: grid; grid-template-columns: 240px minmax(0, 1fr) 230px; gap: 40px; align-items: start; }
.side, .toc-r { position: sticky; top: 84px; max-height: calc(100vh - 100px); overflow: auto; }
.side-d > summary { list-style: none; font: 600 12px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--low); margin-bottom: 10px; cursor: default; }
.side-d > summary::-webkit-details-marker { display: none; }
.side ul, .toc ul { list-style: none; margin: 0; padding: 0; }
.side li a { display: block; padding: 6px 10px; border-radius: 8px; color: var(--mid); font-size: 14.5px; border-left: 2px solid transparent; }
.side li a:hover { background: var(--panel2); color: var(--text); text-decoration: none; }
.side li a.on { color: var(--accent-t); background: var(--accent-soft); border-left-color: var(--accent-t); font-weight: 600; }
.toc-t { font: 600 12px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--low); margin-bottom: 10px; }
.toc li a { display: block; padding: 4px 0 4px 12px; border-left: 2px solid var(--line); color: var(--mid); font-size: 14px; line-height: 1.4; }
.toc li.l3 a { padding-left: 24px; font-size: 13.5px; }
.toc li a.on { color: var(--accent-t); border-left-color: var(--accent-t); }
.toc li a:hover { color: var(--text); text-decoration: none; }
.toc-m { display: none; }
.art { min-width: 0; }
.art-h h1 { font-size: clamp(28px, 4vw, 40px); margin: 4px 0 10px; }
.lead { font-size: 19px; color: var(--mid); margin: 0 0 14px; }
.meta { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; color: var(--low); font-size: 14px; margin: 0 0 26px; padding-bottom: 22px; border-bottom: 1px solid var(--line); }
.prose { font-size: 16.5px; }
.prose h2 { font-size: 25px; margin: 42px 0 12px; padding-top: 6px; }
.prose h3 { font-size: 19.5px; margin: 30px 0 8px; }
.prose h4 { font-size: 17px; margin: 22px 0 6px; }
.prose .anchor { margin-left: 8px; color: var(--low); opacity: 0; font-weight: 400; text-decoration: none; }
.prose h2:hover .anchor, .prose h3:hover .anchor { opacity: 1; }
.prose p, .prose ul, .prose ol { margin: 0 0 16px; }
.prose li { margin: 4px 0; }
.prose li > p { margin: 6px 0; }
.prose ol.steps { list-style: none; counter-reset: st; padding-left: 0; }
.prose ol.steps > li { counter-increment: st; position: relative; padding: 2px 0 6px 46px; margin: 10px 0; }
.prose ol.steps > li::before { content: counter(st); position: absolute; left: 0; top: 0; width: 30px; height: 30px; border-radius: 50%; background: var(--accent-soft);
  border: 1px solid var(--accent-ring); color: var(--accent-t); font: 700 14px var(--mono); display: flex; align-items: center; justify-content: center; }
.prose ol.steps[start] { counter-reset: none; }
.prose code { background: var(--panel2); border: 1px solid var(--line); padding: 1px 6px; border-radius: 6px; word-break: break-word; }
.prose kbd { background: var(--panel2); border: 1px solid var(--line2); border-bottom-width: 2px; padding: 1px 6px; border-radius: 6px; }
.code { position: relative; margin: 0 0 18px; }
.code pre { background: #070a0e; color: #e6edf3; border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px; overflow: auto; margin: 0; font-size: 14px; line-height: 1.55; }
[data-theme="light"] .code pre { background: #0f141a; border-color: #0f141a; }
.code pre code { background: none; border: 0; padding: 0; white-space: pre; word-break: normal; }
.copy { position: absolute; top: 8px; right: 8px; background: #1b222c; color: #c9d4df; border: 1px solid #2c3644; border-radius: 8px; padding: 4px 10px; font: 600 12px var(--body); cursor: pointer; opacity: .85; }
.copy:hover { opacity: 1; color: #7dff9a; }
.tbl { overflow-x: auto; margin: 0 0 18px; border: 1px solid var(--line); border-radius: 12px; }
.tbl table { border-collapse: collapse; width: 100%; font-size: 15px; }
.tbl th, .tbl td { text-align: left; padding: 10px 14px; border-bottom: 1px solid var(--line); vertical-align: top; }
.tbl th { background: var(--panel2); font-weight: 600; }
.tbl tr:last-child td { border-bottom: 0; }
blockquote { margin: 0 0 18px; padding: 4px 18px; border-left: 3px solid var(--line2); color: var(--mid); }
.callout { border: 1px solid var(--line); border-left: 4px solid var(--note); background: color-mix(in srgb, var(--note) 7%, var(--panel)); border-radius: 12px; padding: 14px 18px 4px; margin: 0 0 20px; }
.callout-t { font-weight: 700; margin-bottom: 4px; color: var(--note); }
.callout-t::before { content: "i"; display: inline-flex; width: 20px; height: 20px; border-radius: 50%; border: 1.6px solid currentColor; align-items: center; justify-content: center; font: 700 12px var(--mono);
  margin-right: 8px; vertical-align: 1px; }
.callout.tipp { border-left-color: var(--tip); background: color-mix(in srgb, var(--tip) 7%, var(--panel)); }
.callout.tipp .callout-t { color: var(--tip); }
.callout.tipp .callout-t::before { content: "★"; font-size: 10px; }
.callout.warnung { border-left-color: var(--warn); background: color-mix(in srgb, var(--warn) 8%, var(--panel)); }
.callout.warnung .callout-t { color: var(--warn); }
.callout.warnung .callout-t::before { content: "!"; }
.callout p { margin: 0 0 10px; }
figure.shot { margin: 8px 0 26px; }
.zoom { display: block; width: 100%; padding: 0; border: 1px solid var(--line2); border-radius: 12px; overflow: hidden; background: var(--panel2); cursor: zoom-in; box-shadow: var(--shadow); }
.zoom img { display: block; width: 100%; height: auto; }
figure.shot figcaption { color: var(--low); font-size: 14px; margin-top: 8px; text-align: center; }
.prose img { max-width: 100%; height: auto; }
.img-missing, .deadlink { color: var(--warn); }
hr { border: 0; border-top: 1px solid var(--line); margin: 32px 0; }
.related { margin-top: 48px; }
.related h2 { font-size: 22px; margin: 0 0 14px; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
.card { display: block; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px; color: var(--text); text-decoration: none !important; }
.card b { display: block; margin-bottom: 4px; }
.card span { color: var(--mid); font-size: 14px; line-height: 1.45; display: block; }
.card:hover { border-color: var(--accent-t); }
.pn { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 36px; }
.pn a { border: 1px solid var(--line); border-radius: 12px; padding: 12px 16px; color: var(--text); text-decoration: none !important; background: var(--panel); }
.pn a:hover { border-color: var(--accent-t); }
.pn small { display: block; color: var(--low); }
.pn .next { text-align: right; }
/* Fuss */
.foot { border-top: 1px solid var(--line); margin-top: 40px; background: var(--bg2); }
.foot-in { max-width: 1320px; margin: 0 auto; padding: 28px 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 18px; flex-wrap: wrap; color: var(--mid); font-size: 14px; }
.foot p { margin: 8px 0 0; }
.heart { color: #e0245e; }
/* Bild gross */
.lb { position: fixed; inset: 0; z-index: 90; background: rgba(4,6,9,.9); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
.lb[hidden] { display: none; }
.lb img { max-width: 100%; max-height: calc(100vh - 90px); border-radius: 10px; box-shadow: 0 20px 60px rgba(0,0,0,.6); }
.lb p { color: #c9d4df; margin: 12px 0 0; text-align: center; }
.lb-x { position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #3a4452; background: #11161d; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.sr-count { color: var(--mid); margin: 24px 0 0; }
/* schmal */
@media (max-width: 1180px) { .art-grid { grid-template-columns: 220px minmax(0, 1fr); } .toc-r { display: none; } .toc-m { display: block; margin: 0 0 22px; border: 1px solid var(--line);
  border-radius: 12px; padding: 10px 14px; background: var(--panel); } .toc-m > summary { cursor: pointer; font-weight: 600; } .toc-m .toc { margin-top: 10px; } .toc-m .toc-t { display: none; } }
@media (max-width: 860px) {
  .art-grid { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .side { position: static; max-height: none; order: 2; margin-top: 36px; }
  .side-d { border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; background: var(--panel); }
  .side-d > summary { cursor: pointer; margin: 0; }
  .side-d[open] > summary { margin-bottom: 8px; }
  .hsearch { display: none; }
  .tbtn.sbtn { display: inline-flex; }
  .hide-s { display: none; }
  .top-in { padding: 8px 14px; gap: 10px; }
  .tn { padding: 8px 8px; font-size: 14px; }
  .brand b { font-size: 15px; }
  .hero { padding: 44px 16px 40px; }
  .hero p { font-size: 16px; }
  .bigsearch button { display: none; }
  .wrap, .art-wrap { padding-left: 16px; padding-right: 16px; }
  .cta { flex-direction: column; align-items: flex-start; margin-left: 16px; margin-right: 16px; }
  .pn { grid-template-columns: 1fr; }
  .prose { font-size: 16px; }
  .code pre { font-size: 13px; }
}
.tn.fb-nav { white-space: nowrap; }
@media (max-width: 560px) { .hide-xs { display: none; } }
@media (max-width: 400px) { .hide-xxs { display: none; } }
@media (max-width: 420px) { .brand .bt { display: none; } .tn { padding: 6px; } }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .tile { transition: none; } }
@media print { .top, .side, .toc, .toc-m, .foot, .related, .pn { display: none !important; } .art-grid { display: block; } body { background: #fff; color: #000; } }
"""

JS = r"""// Gildwerk-Wiki: Suche beim Tippen, Hell/Dunkel, Bild gross, Inhaltsverzeichnis, Code kopieren. Erzeugt von tools/wiki_build.py.
(function () {
  'use strict';
  var root = document.documentElement;
  var btn = document.querySelector('.tbtn.theme');
  if (btn) btn.addEventListener('click', function () {
    var t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t;
    try { localStorage.setItem('gw-wiki-theme', t); } catch (e) { /* ohne Speicher gilt es nur hier */ }
  });
  var lang = root.lang === 'en' ? 'en' : 'de';
  var L = lang === 'en' ? { none: 'Nothing found.', all: 'Show all results', copied: 'Copied' } : { none: 'Nichts gefunden.', all: 'Alle Treffer zeigen', copied: 'Kopiert' };
  // ---- Suche
  var fold = function (s) { return String(s || '').toLowerCase().replace(/\u00df/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var escH = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var IDX = (window.GW_INDEX || []).map(function (a) {
    return { a: a, t: fold(a.t), k: fold(a.k), d: fold(a.d), h: (a.h || []).map(function (x) { return [fold(x[0]), x[0], x[1]]; }), x: fold(a.x) };
  });
  function search(q) {
    var words = fold(q).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1; });
    if (!words.length) return [];
    var out = [];
    IDX.forEach(function (e) {
      var score = 0, head = null, ok = true;
      words.forEach(function (w) {
        var s = 0;
        if (e.t.indexOf(w) >= 0) s += e.t.split(/[^a-z0-9]+/).indexOf(w) >= 0 ? 14 : 9;
        if (e.k.indexOf(w) >= 0) s += 7;
        if (e.d.indexOf(w) >= 0) s += 4;
        e.h.forEach(function (h) { if (h[0].indexOf(w) >= 0) { s += 3; if (!head) head = h; } });
        var n = 0, p = e.x.indexOf(w);
        while (p >= 0 && n < 6) { n++; p = e.x.indexOf(w, p + w.length); }
        s += n;
        if (!s) ok = false;
        score += s;
      });
      if (ok) out.push({ e: e, s: score, head: head });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    return out.map(function (r) { return { r: r, words: words }; });
  }
  function snippet(e, words) {
    var raw = e.a.x, f = e.x, p = -1;
    for (var i = 0; i < words.length && p < 0; i++) p = f.indexOf(words[i]);
    if (p < 0) return escH(e.a.d);
    var s = Math.max(0, p - 60), t = raw.slice(s, p + 110);
    return (s ? '… ' : '') + mark(t, words) + ' …';
  }
  function mark(text, words) {
    var f = fold(text), res = '', i = 0;
    while (i < text.length) {
      var hit = 0;
      for (var j = 0; j < words.length; j++) if (f.substr(i, words[j].length) === words[j]) { hit = words[j].length; break; }
      if (hit) { res += '<mark>' + escH(text.substr(i, hit)) + '</mark>'; i += hit; } else { res += escH(text[i]); i++; }
    }
    return res;
  }
  function item(hit, cls) {
    var e = hit.r.e, url = e.a.u + (hit.r.head ? '#' + hit.r.head[2] : '');
    return '<a class="' + cls + '" href="' + escH(url) + '"><small>' + escH(e.a.th) + (hit.r.head ? ' › ' + escH(hit.r.head[1]) : '') + '</small><b>' + mark(e.a.t, hit.words) + '</b><span>' + snippet(e, hit.words) + '</span></a>';
  }
  document.querySelectorAll('form[data-search]').forEach(function (form) {
    var input = form.querySelector('input'), pop = form.querySelector('.sr-pop'), sel = -1, timer = null;
    if (form.hasAttribute('data-page')) return;
    function close() { if (pop) { pop.hidden = true; sel = -1; } }
    function draw() {
      var q = input.value.trim();
      if (!pop) return;
      if (q.length < 2) { close(); return; }
      var hits = search(q).slice(0, 7);
      pop.innerHTML = hits.length ? hits.map(function (h) { return item(h, 'sr-it'); }).join('') + '<a class="sr-it sr-all" href="suche.html?q=' + encodeURIComponent(q) + '"><b>' + L.all + ' →</b></a>'
        : '<div class="sr-none">' + L.none + '</div>';
      pop.hidden = false; sel = -1;
    }
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(draw, 60); });
    input.addEventListener('focus', draw);
    input.addEventListener('keydown', function (ev) {
      var items = pop ? pop.querySelectorAll('.sr-it') : [];
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        if (!items.length) return;
        ev.preventDefault();
        sel = (sel + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (x, i) { x.classList.toggle('on', i === sel); });
        items[sel].scrollIntoView({ block: 'nearest' });
      } else if (ev.key === 'Enter') {
        if (sel >= 0 && items[sel]) { ev.preventDefault(); location.href = items[sel].getAttribute('href'); }
      } else if (ev.key === 'Escape') { close(); }
    });
    document.addEventListener('click', function (ev) { if (!form.contains(ev.target)) close(); });
  });
  // Suchseite
  var list = document.getElementById('sr-list');
  if (list) {
    var q = (new URLSearchParams(location.search).get('q') || '').trim();
    var inp = document.querySelector('form[data-page] input');
    if (inp) inp.value = q;
    var hits = q ? search(q) : [];
    var cnt = document.querySelector('.sr-count');
    if (cnt && q) cnt.textContent = list.dataset.n.replace('%d', hits.length) + ' – «' + q + '»';
    list.innerHTML = hits.length ? hits.map(function (h) { return item(h, 'row-card'); }).join('') : (q ? '<p class="sr-none">' + escH(list.dataset.none) + '</p>' : '');
    if (inp && !q) inp.focus();
  }
  // Taste «/» oder Strg+K springt ins Suchfeld
  document.addEventListener('keydown', function (ev) {
    var t = ev.target && ev.target.tagName;
    if ((ev.key === '/' && t !== 'INPUT' && t !== 'TEXTAREA') || (ev.key === 'k' && (ev.ctrlKey || ev.metaKey))) {
      var i = document.querySelector('.hsearch input, .bigsearch input');
      if (i && i.offsetParent) { ev.preventDefault(); i.focus(); }
    }
  });
  // ---- Bild gross
  var lb = document.querySelector('.lb');
  function lbClose() { if (lb) { lb.hidden = true; lb.querySelector('img').removeAttribute('src'); } }
  document.querySelectorAll('.zoom').forEach(function (z) {
    z.addEventListener('click', function () {
      lb.querySelector('img').src = z.dataset.src; lb.querySelector('img').alt = z.dataset.alt || '';
      lb.querySelector('p').textContent = z.dataset.alt || ''; lb.hidden = false; lb.querySelector('.lb-x').focus();
    });
  });
  if (lb) {
    lb.addEventListener('click', function (ev) { if (ev.target === lb || ev.target.closest('.lb-x')) lbClose(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') lbClose(); });
  }
  // ---- Code kopieren
  document.querySelectorAll('.code .copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.parentNode.querySelector('code').innerText, old = b.textContent;
      var done = function () { b.textContent = L.copied; setTimeout(function () { b.textContent = old; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {}); else done();
    });
  });
  // ---- Inhaltsverzeichnis: aktuellen Abschnitt hervorheben
  var tocLinks = [].slice.call(document.querySelectorAll('.toc-r a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var heads = tocLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) tocLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    heads.forEach(function (h) { obs.observe(h); });
  }
  // Seitenleiste am Handy zu, am grossen Bildschirm offen
  var sd = document.querySelector('.side-d');
  if (sd && window.matchMedia('(max-width: 860px)').matches) sd.open = false;
  // Sprung auf eine FAQ-Frage: aufklappen
  if (location.hash) { var d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') d.open = true; }
})();
"""

ROOT_INDEX = """<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gildwerk Wiki</title>
<link rel="icon" href="assets/logo.svg" type="image/svg+xml">
<link rel="alternate" hreflang="de" href="de/index.html">
<link rel="alternate" hreflang="en" href="en/index.html">
<script>
(function(){var l=null;try{l=localStorage.getItem('gw-wiki-lang')}catch(e){}
if(!l){l=((navigator.languages&&navigator.languages[0])||navigator.language||'de').toLowerCase().indexOf('de')===0?'de':'en'}
location.replace((l==='en'?'en':'de')+'/index.html'+location.hash)})();
</script>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#111214;color:#e4e7eb;font:16px/1.6 "Segoe UI",system-ui,sans-serif}
a{color:#7dff9a;margin:0 10px}svg{width:56px;height:56px;display:block;margin:0 auto 12px}</style>
</head>
<body><p style="text-align:center">%LOGO%<a href="de/index.html">Deutsch</a> · <a href="en/index.html">English</a></p></body>
</html>
"""

CSS_404 = ("body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#111214;color:#e4e7eb;font:16px/1.6 \"Segoe UI\",system-ui,sans-serif;text-align:center;padding:24px}"
           "a{color:#7dff9a}svg{width:64px;height:64px;display:block;margin:0 auto 18px}h1{font-size:28px;margin:0 0 6px}p{color:#a8aeb7;margin:0 0 18px}"
           ".b{display:inline-block;background:#7dff9a;color:#111214;border-radius:10px;padding:10px 18px;font-weight:600;text-decoration:none;margin:4px}")

NOT_FOUND = """<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>404 – Gildwerk Wiki</title>
<style>%CSS%</style>
</head>
<body>
<main>%LOGO%<h1>404 · Seite nicht gefunden</h1><p>Diese Seite gibt es nicht (mehr). / This page does not exist (any more).</p>
<a class="b" id="de" href="/de/index.html">Zur Startseite</a><a class="b" id="en" href="/en/index.html">Go to the home page</a></main>
<script>
(function(){var p=location.pathname,m=p.match(/^(.*?\\/)(de|en)\\//),base=m?m[1]:'%BASE%';
document.getElementById('de').href=base+'de/index.html';document.getElementById('en').href=base+'en/index.html';})();
</script>
</body>
</html>
"""


def main():
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    args = [a for a in sys.argv[1:]]
    base = "https://wikigw.zerokool.ch"
    if "--base-url" in args:
        i = args.index("--base-url")
        base = args[i + 1]
        del args[i:i + 2]
    dest = os.path.abspath(args[0] if args else os.path.join(ROOT, "dist", "wiki"))
    problems = build(dest, base)
    if problems.errors:
        print("%d Fehler – bitte beheben (python tools/wiki_check.py zeigt Details)." % len(problems.errors))
        sys.exit(1)


if __name__ == "__main__":
    main()
