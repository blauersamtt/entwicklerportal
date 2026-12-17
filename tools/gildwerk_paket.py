#!/usr/bin/env python3
"""Gildwerk: Pakete der Werkzeuge zum Herunterladen bauen (ohne Zusatzpakete).

  python tools/gildwerk_paket.py [Zielordner]     (Vorgabe: dist/) -> Gildwerk-Werkzeuge-windows.zip, Gildwerk-Werkzeuge-linux-mac.zip

Inhalt je Paket: der Installer des Systems (installer/windows bzw. installer/linux-mac), die Werkzeuge (tools/gildwerk*.py)
im Unterordner «werkzeuge» und die Anleitungen (DE und EN) im Unterordner «anleitung». Das Portal kann die Pakete mit
build(root, system) auch direkt erzeugen (z. B. fuer einen Download-Knopf auf der Seite «Anbindung»).

Build the downloadable packages of the tools: python tools/gildwerk_paket.py [target folder] (default: dist/).
"""
import io
import os
import sys
import zipfile

SYSTEMS = ("windows", "linux-mac")
GUIDES = ("ANLEITUNG-WERKZEUGE.md", "TOOLS-GUIDE.md")


def files(root, system):
    """(Pfad auf der Platte, Name im Zip, ausfuehrbar)"""
    top = "Gildwerk-Werkzeuge/"
    inst = os.path.join(root, "installer", system)
    out = []
    for f in sorted(os.listdir(inst)):
        out.append((os.path.join(inst, f), top + f, f.endswith(".sh")))
    tools = os.path.join(root, "tools")
    for f in sorted(os.listdir(tools)):
        if f.startswith("gildwerk") and f.endswith(".py"):
            out.append((os.path.join(tools, f), top + "werkzeuge/" + f, False))
    docs = os.path.join(root, "docs")
    for f in GUIDES:
        if os.path.isfile(os.path.join(docs, f)):
            out.append((os.path.join(docs, f), top + "anleitung/" + f, False))
    mod = os.path.join(root, "extras", "handoff-mod")  # <gw-runde4:mod> Empfohlene Erweiterung (Claude Code): Handoff-Mod
    if os.path.isdir(mod):
        for path, rel in handoff_files(root):
            out.append((path, top + "handoff-mod/" + rel, False))
    for sub in ("werkzeuge", "tools"):
        d = os.path.join(docs, sub)
        if os.path.isdir(d):
            for f in sorted(os.listdir(d)):
                if f.endswith(".md"):
                    out.append((os.path.join(d, f), top + "anleitung/%s/%s" % (sub, f), False))
    return out


def handoff_files(root):
    """Dateien der Handoff-Mod (extras/handoff-mod): (Pfad, relativer Name mit /)."""
    mod = os.path.join(root, "extras", "handoff-mod")
    out = []
    for d, dirs, fs in os.walk(mod):
        dirs.sort()
        for f in sorted(fs):
            p = os.path.join(d, f)
            out.append((p, os.path.relpath(p, mod).replace(os.sep, "/")))
    return out


def handoff_zip(root):
    """Handoff-Mod als Zip (Ordner «handoff-mod»), fuer den Download im Portal."""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for path, rel in handoff_files(root):
            info = zipfile.ZipInfo("handoff-mod/" + rel, date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o644 | 0o100000) << 16
            with open(path, "rb") as f:
                z.writestr(info, f.read())
    return buf.getvalue()


def build(root, system):
    """Zip als Bytes."""
    if system not in SYSTEMS:
        raise ValueError(system)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for path, name, exe in files(root, system):
            info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = ((0o755 if exe else 0o644) | 0o100000) << 16
            with open(path, "rb") as f:
                z.writestr(info, f.read())
    return buf.getvalue()


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dest = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("-") else os.path.join(root, "dist")
    if len(sys.argv) > 1 and sys.argv[1] in ("-h", "--help"):
        print(__doc__)
        return
    os.makedirs(dest, exist_ok=True)
    for s in SYSTEMS:
        path = os.path.join(dest, "Gildwerk-Werkzeuge-%s.zip" % s)
        with open(path, "wb") as f:
            f.write(build(root, s))
        print("%s (%d KB)" % (path, os.path.getsize(path) // 1024))


if __name__ == "__main__":
    main()
