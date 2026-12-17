#!/usr/bin/env python3
"""Baut das Gildwerk-Wiki als statische Webseiten aus den Dokumenten im Repo (ohne Zusatzpakete).

  python tools/wiki_build.py [Zielordner]      (Vorgabe: dist/wiki)

Quellen: README.md, docs/*.md (ohne interne Planungsdokumente), integrations/README.md und die Hilfe der Chef-CLI.
Das Wiki aktualisiert sich, indem dieses Skript bei jeder neuen Fassung laeuft (z. B. in der Veroeffentlichungs-Pipeline)
und der Ordner auf den Webserver kopiert wird. Hochladen macht dieses Skript bewusst nicht.
"""
import html
import os
import re
import subprocess
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INTERNAL = {"PRODUKT-GILDWERK.md", "ABGLEICH.md", "UMSTIEG-DOMINION.md"}


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*([^*\n]+)\*(?!\w)", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: '<a href="%s">%s</a>' % (link(m.group(2)), m.group(1)), t)
    return t


def link(target):
    if re.match(r"^[a-z]+:", target) or target.startswith("#"):
        return target
    base = os.path.basename(target.split("#")[0])
    return slug(base) + ".html" if base.lower().endswith(".md") else target


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", os.path.splitext(name)[0].lower()).strip("-") or "start"


def md_to_html(text):
    out, lines, i = [], text.replace("\r\n", "\n").split("\n"), 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith("```"):
            buf, i = [], i + 1
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i]); i += 1
            out.append("<pre><code>%s</code></pre>" % html.escape("\n".join(buf)))
            i += 1
            continue
        m = re.match(r"^(#{1,6})\s+(.*)", ln)
        if m:
            n = len(m.group(1))
            out.append('<h%d id="%s">%s</h%d>' % (n, slug(m.group(2)), inline(m.group(2)), n))
            i += 1
            continue
        if ln.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[\s:|-]+\|$", lines[i + 1].strip()):
            cells = lambda r: [c.strip() for c in r.strip().strip("|").split("|")]
            rows = ["<tr>%s</tr>" % "".join("<th>%s</th>" % inline(c) for c in cells(ln))]
            i += 2
            while i < len(lines) and lines[i].startswith("|"):
                rows.append("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) for c in cells(lines[i]))); i += 1
            out.append("<table>%s</table>" % "".join(rows))
            continue
        if re.match(r"^\s*([-*]|\d+\.)\s+", ln):
            tag = "ol" if re.match(r"^\s*\d+\.", ln) else "ul"
            items = []
            while i < len(lines) and re.match(r"^\s*([-*]|\d+\.)\s+", lines[i]):
                items.append("<li>%s</li>" % inline(re.sub(r"^\s*([-*]|\d+\.)\s+", "", lines[i]))); i += 1
            out.append("<%s>%s</%s>" % (tag, "".join(items), tag))
            continue
        if ln.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i].lstrip("> ")); i += 1
            out.append("<blockquote>%s</blockquote>" % inline(" ".join(buf)))
            continue
        if not ln.strip():
            i += 1
            continue
        buf = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|```|\||>|\s*([-*]|\d+\.)\s)", lines[i]):
            buf.append(lines[i]); i += 1
        out.append("<p>%s</p>" % inline(" ".join(buf)))
    return "\n".join(out)


CSS = """body{margin:0;font:16px/1.6 system-ui,Segoe UI,sans-serif;color:#1b2430;background:#f7f5f2;display:flex;min-height:100vh}
nav{width:250px;flex:none;background:#0b1118;color:#dfe6ee;padding:20px 16px}nav a{color:#dfe6ee;text-decoration:none;display:block;padding:5px 8px;border-radius:6px}
nav a.on,nav a:hover{background:#ff8a1e;color:#0b1118}nav .brand{display:flex;gap:10px;align-items:center;margin-bottom:18px;font-weight:700;letter-spacing:.06em}
nav img{width:34px}main{flex:1;max-width:900px;padding:28px 40px}pre{background:#0b1118;color:#e6edf3;padding:12px;border-radius:8px;overflow:auto}
code{font-family:Consolas,ui-monospace,monospace;font-size:.92em}table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #d8d2ca;padding:6px 10px;text-align:left}
blockquote{border-left:3px solid #ff8a1e;margin:0;padding:4px 14px;color:#4a5562}footer{margin-top:40px;font-size:13px;color:#7a838d}
@media(max-width:760px){body{display:block}nav{width:auto}main{padding:18px}}"""


def page(title, body, nav):
    return ("<!DOCTYPE html><html lang=\"de\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            "<title>%s – Gildwerk Wiki</title><link rel=\"icon\" href=\"favicon.svg\"><style>%s</style></head><body><nav>"
            "<div class=\"brand\"><img src=\"favicon.svg\" alt=\"\">GILDWERK WIKI</div>%s</nav><main>%s"
            "<footer>Gildwerk – Agentic Game Development · Stand %s · made by zerokool.ch · AGPL 3.0</footer></main></body></html>"
            % (html.escape(title), CSS, nav, body, date.today().strftime("%d.%m.%Y")))


def sources():
    yield "start", "Übersicht", open(os.path.join(ROOT, "README.md"), encoding="utf-8").read()
    docs = os.path.join(ROOT, "docs")
    for fn in sorted(os.listdir(docs)):
        if fn.endswith(".md") and fn not in INTERNAL:
            text = open(os.path.join(docs, fn), encoding="utf-8").read()
            m = re.search(r"^#\s+(.+)$", text, re.M)
            yield slug(fn), m.group(1) if m else fn, text
    integ = os.path.join(ROOT, "integrations", "README.md")
    if os.path.isfile(integ):
        yield "spiel-anbinden", "Spiel anbinden", open(integ, encoding="utf-8").read()
    cli = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "gildwerk.py"), "--help"], capture_output=True, text=True, encoding="utf-8").stdout
    yield "chef-cli", "Chef-CLI", "# Chef-CLI\n\n```\n%s\n```\n" % cli.strip()


def main():
    dest = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist", "wiki")
    os.makedirs(dest, exist_ok=True)
    pages = list(sources())
    for name, title, text in pages:
        nav = "".join('<a href="%s.html"%s>%s</a>' % (n, ' class="on"' if n == name else "", html.escape(t)) for n, t, _ in pages)
        with open(os.path.join(dest, name + ".html"), "w", encoding="utf-8") as f:
            f.write(page(title, md_to_html(text), nav))
    with open(os.path.join(ROOT, "static", "favicon.svg"), encoding="utf-8") as src, open(os.path.join(dest, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(src.read())
    with open(os.path.join(dest, "index.html"), "w", encoding="utf-8") as f:
        f.write('<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=start.html"><a href="start.html">Gildwerk Wiki</a>')
    print("Wiki mit %d Seiten in %s" % (len(pages), dest))


if __name__ == "__main__":
    main()
