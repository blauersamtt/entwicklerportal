#!/usr/bin/env python3
"""Prueft das Gildwerk-Wiki gegen das Portal (nur Python-Standardbibliothek).

  python tools/wiki_check.py            # Fehler und Warnungen ausgeben, Rueckgabe 1 bei Fehlern

Geprueft wird:
  * jede Portal-Seite (VIEWS, NAV, NAV_MORE, GW_AGENTS, GW_TABS in static/app.js) hat einen Eintrag in GW_WIKI_MAP,
    und jeder Eintrag zeigt auf einen Artikel, der auf Deutsch UND Englisch existiert (samt Sprungmarke);
  * jeder Artikel hat Kopfzeilen und ein Gegenstueck in der anderen Sprache (macht wiki_build);
  * alle Links, Sprungmarken und Bilder im gebauten Wiki fuehren ins Ziel;
  * die Version aus der Datei VERSION steht zuoberst im Artikel «neuigkeiten» (Was ist neu?), DE und EN gleich;
  * keine scharfen S (Schweizer Rechtschreibung) und keine internen Namen in den Quellen.

Regel: Jede Aenderung am Portal (neu, entfernt, geaendert) aktualisiert im selben Arbeitsgang die betroffenen
Wiki-Artikel DE+EN und Bilder. Danach diese Pruefung und tools/wiki_build.py laufen lassen.
"""
import html.parser
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import wiki_build  # noqa: E402

ROOT = wiki_build.ROOT
APP = os.path.join(ROOT, "static", "app.js")
# Seiten ohne eigenen Hilfeartikel (Anmeldung, Einladung, Unterseiten mit Kennung usw.)
NO_HELP = {"einladung", "login", "anmelden", "passwort", "setup"}
FORBIDDEN = [("\u00df", "scharfes S (bitte «ss»)"), ("Dominion", "interner Projektname")]


def _block(js, name):
    i = js.find("const %s = " % name)
    if i < 0:
        return ""
    ends = [j for j in (js.find("\n  const ", i + 1), js.find("\n  //", i + 1), js.find("\n  Object.assign", i + 1)) if j > 0]
    return js[i:min(ends) if ends else len(js)]


def portal_pages(js):
    """Seiten-Schluessel aus VIEWS/NAV/NAV_MORE/GW_AGENTS/GW_TABS."""
    keys = set()
    m = re.search(r"const VIEWS = \{(.*?)\};\n", js, re.S)
    if m:
        keys |= set(re.findall(r"(?:^|[{,])\s*'?([a-z][a-z0-9_]*|)'?\s*:", m.group(1)))
    for blk in re.findall(r"Object\.assign\(VIEWS, \{([^}]*)\}\)", js):
        keys |= set(re.findall(r"([a-z][a-z0-9_]*)\s*:", blk))
    keys |= set(re.findall(r"VIEWS\.([a-z][a-z0-9_]*)\s*=", js))
    for name in ("NAV", "NAV_MORE", "GW_AGENTS", "GW_TABS"):
        keys |= set(re.findall(r"\[\s*'([a-z0-9_/]*)'\s*,\s*T\(", _block(js, name)))
    return {k for k in keys if k not in NO_HELP}


def wiki_map(js):
    m = re.search(r"// <gw-wiki:map>(.*?)// </gw-wiki:map>", js, re.S)
    if not m:
        return None
    return dict(re.findall(r"'([a-z0-9_/]*)'\s*:\s*'([a-z0-9#-]+)'", m.group(1)))


class Links(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        for k in ("href", "src"):
            v = a.get(k)
            if v and not re.match(r"^(https?:|mailto:|data:|javascript:|#$)", v):
                self.refs.append(v)


def scan_output(dest, problems):
    ids, refs = {}, []
    for dp, _, files in os.walk(dest):
        for fn in files:
            if not fn.endswith(".html"):
                continue
            path = os.path.join(dp, fn)
            p = Links()
            p.feed(open(path, encoding="utf-8").read())
            ids[os.path.normcase(os.path.abspath(path))] = p.ids
            refs += [(path, r) for r in p.refs]
    for path, ref in refs:
        if os.path.basename(path) == "404.html":
            continue  # 404 nutzt absolute Pfade der Wiki-Adresse
        target, _, anchor = ref.partition("#")
        tp = os.path.abspath(os.path.join(os.path.dirname(path), target.split("?")[0])) if target else os.path.abspath(path)
        if os.path.isdir(tp):
            tp = os.path.join(tp, "index.html")
        rel = os.path.relpath(path, dest)
        if not os.path.exists(tp):
            problems.err("%s: Ziel fehlt: %s" % (rel, ref))
        elif anchor and tp.endswith(".html") and anchor not in ids.get(os.path.normcase(tp), set()):
            problems.err("%s: Sprungmarke fehlt: %s" % (rel, ref))
    return len(refs)


def main():
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    dest = tempfile.mkdtemp(prefix="gw-wiki-check-")
    problems = wiki_build.build(dest, quiet=True)
    js = open(APP, encoding="utf-8").read()
    pages = portal_pages(js)
    mapping = wiki_map(js)
    arts = {l: set(f[:-3] for f in os.listdir(os.path.join(wiki_build.SRC, l)) if f.endswith(".md")) for l in wiki_build.LANGS}
    if mapping is None:
        problems.err("static/app.js: Tabelle GW_WIKI_MAP (// <gw-wiki:map>) fehlt")
        mapping = {}
    for page in sorted(pages):
        if page not in mapping and page.split("/")[0] not in mapping:
            problems.err("Portal-Seite «%s» hat keinen Wiki-Artikel (GW_WIKI_MAP in static/app.js ergaenzen)" % page)
    for page, target in sorted(mapping.items()):
        slug, _, anchor = target.partition("#")
        for lang in wiki_build.LANGS:
            if slug not in arts[lang]:
                problems.err("GW_WIKI_MAP «%s» -> %s: Artikel %s/%s.md fehlt" % (page, target, lang, slug))
            elif anchor:
                f = os.path.join(dest, lang, slug + ".html")
                if os.path.exists(f) and ('id="%s"' % anchor) not in open(f, encoding="utf-8").read():
                    problems.err("GW_WIKI_MAP «%s» -> %s: Sprungmarke fehlt in %s" % (page, target, lang))
        if page and page.split("/")[0] not in pages and page not in pages:
            problems.warn("GW_WIKI_MAP «%s»: diese Seite gibt es im Portal nicht (mehr)" % page)
    # Was ist neu: jede veroeffentlichte Version braucht einen Eintrag, in beiden Sprachen
    version = open(os.path.join(ROOT, "VERSION"), encoding="utf-8").read().strip()
    news = {}
    for lang in wiki_build.LANGS:
        f = os.path.join(wiki_build.SRC, lang, "neuigkeiten.md")
        news[lang] = re.findall(r"^## .*\{#([a-z0-9-]+)\}\s*$", open(f, encoding="utf-8").read(), re.M) if os.path.exists(f) else []
        want = "v" + version.replace(".", "-")
        if news[lang][:1] != [want]:
            problems.err("%s/neuigkeiten.md: zuoberst fehlt der Abschnitt fuer Version %s  (## %s – Datum {#%s})" % (lang, version, version, want))
    if news["de"] != news["en"]:
        problems.err("neuigkeiten.md: DE und EN haben nicht dieselben Versionen")
    nrefs = scan_output(dest, problems)
    for lang in wiki_build.LANGS:
        for fn in os.listdir(os.path.join(wiki_build.SRC, lang)):
            if fn.endswith(".md"):
                txt = open(os.path.join(wiki_build.SRC, lang, fn), encoding="utf-8").read()
                for bad, why in FORBIDDEN:
                    if bad in txt:
                        problems.err("%s/%s: %s" % (lang, fn, why))
    import shutil
    shutil.rmtree(dest, ignore_errors=True)
    for w in problems.warnings:
        print("  Warnung: " + w)
    for e in problems.errors:
        print("  FEHLER: " + e)
    print("Wiki-Pruefung: %d Portal-Seiten, %d Artikel je Sprache, %d Links geprueft – %d Fehler, %d Warnungen" % (
        len(pages), len(arts["de"]), nrefs, len(problems.errors), len(problems.warnings)))
    sys.exit(1 if problems.errors else 0)


if __name__ == "__main__":
    main()
