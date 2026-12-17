#!/usr/bin/env python3
"""Gildwerk A.I Memory: Abgleich der Gedaechtnis-Dateien der Agenten mit dem Portal, in beide Richtungen (ohne Zusatzpakete).

Welche Dateien (nur *.md):
  - das Gedaechtnis von Claude Code zu diesem Repo: ~/.claude/projects/<Repo-Pfad>/memory (wenn vorhanden; --ohne-claude schaltet ab)
  - CLAUDE.md und AGENTS.md im Repo (--repo)
  - weitere Ordner mit --ordner NAME=ORDNER, z. B. --ordner Cursor=.cursor/rules

Wie: Je Datei merkt sich das Werkzeug den Stand des letzten Abgleichs (~/.gildwerk/). Nur auf dem Rechner geaendert: geht ins
Portal. Nur im Portal geaendert: wird hier geschrieben (die alte Datei kommt vorher nach ~/.gildwerk/memory-sicherung/). Auf
beiden Seiten geaendert: der Rechner gewinnt, das Portal hebt seine Fassung auf. Im Portal neu angelegte Dateien entstehen hier.

Einstellungen wie bei tools/gildwerk.py: GILDWERK_URL, GILDWERK_KEY (Agenten-Schluessel; das Konto braucht Schreibrecht auf die Seite «A.I Memory», kein Admin), GILDWERK_PROJECT.

  python gildwerk_memory.py --repo .              einmal abgleichen
  python gildwerk_memory.py --repo . --dauernd    jede Minute
  python gildwerk_memory.py --repo . --zeigen     nur anzeigen, welche Dateien dazugehoeren
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import socket
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gildwerk import call  # noqa: E402

HOME = os.path.join(os.path.expanduser("~"), ".gildwerk")
MAX = 400000


def roots(a):
    """Orte: key (Ordnername im Portal), Bezeichnung, Ordner, feste Dateinamen (None = alle *.md)."""
    out = []
    repo = os.path.abspath(a.repo) if a.repo else None
    if repo and not a.ohne_claude:
        d = os.path.join(os.path.expanduser("~"), ".claude", "projects", re.sub(r"[^A-Za-z0-9]", "-", repo), "memory")
        if os.path.isdir(d):
            out.append({"key": "Claude", "label": "Claude · Memory", "dir": d, "files": None})
    if repo:
        out.append({"key": "Repo", "label": "Repo · " + os.path.basename(repo), "dir": repo, "files": ["CLAUDE.md", "AGENTS.md"]})
    for spec in a.ordner or []:
        name, _, path = spec.partition("=")
        if not re.fullmatch(r"[A-Za-z0-9._-]{1,60}", name) or name == "Gildwerk" or not path:
            sys.exit("--ordner NAME=ORDNER (NAME: Buchstaben, Ziffern, . _ -; nicht «Gildwerk»)")
        path = os.path.join(repo or os.getcwd(), path) if not os.path.isabs(path) else path
        out.append({"key": name, "label": name, "dir": os.path.abspath(path), "files": None})
    return out


def local_files(rs):
    """{Pfad im Portal: (Datei auf dem Rechner, Inhalt)}"""
    out = {}
    for r in rs:
        if r["files"] is None:
            names = []
            for base, dirs, files in os.walk(r["dir"]):
                dirs[:] = [x for x in dirs if not x.startswith(".")]
                names += [os.path.relpath(os.path.join(base, f), r["dir"]) for f in files if f.lower().endswith(".md")]
        else:
            names = [f for f in r["files"] if os.path.isfile(os.path.join(r["dir"], f))]
        for rel in names:
            try:
                with open(os.path.join(r["dir"], rel), "rb") as fh:
                    text = fh.read(MAX * 4 + 1).decode("utf-8").replace("\r\n", "\n")
            except (OSError, UnicodeDecodeError):
                continue
            if len(text) <= MAX:
                out[r["key"] + "/" + rel.replace("\\", "/")] = (os.path.join(r["dir"], rel), text)
    return out


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def state_file():
    tag = hashlib.sha256(((os.environ.get("GILDWERK_URL") or "") + "|" + (os.environ.get("GILDWERK_PROJECT") or "")).encode()).hexdigest()[:12]
    return os.path.join(HOME, "memory-%s.json" % tag)


def load_state():
    try:
        with open(state_file(), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def save_state(st):
    os.makedirs(HOME, exist_ok=True)
    tmp = state_file() + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1)
    os.replace(tmp, state_file())


def target(rs, path):
    """Datei auf dem Rechner zu einem Portal-Pfad; None, wenn der Pfad aus dem Ort hinausfuehrt."""
    key, _, rel = path.partition("/")
    r = next((x for x in rs if x["key"] == key), None)
    if not r or not rel or ".." in rel.split("/"):
        return None
    if r["files"] is not None and rel not in r["files"]:
        return None
    full = os.path.normpath(os.path.join(r["dir"], *rel.split("/")))
    return full if full.startswith(os.path.normpath(r["dir"]) + os.sep) else None


def write_file(full, text):
    if os.path.exists(full):  # vorherige Fassung sichern
        backup = os.path.join(HOME, "memory-sicherung")
        os.makedirs(backup, exist_ok=True)
        shutil.copy2(full, os.path.join(backup, "%s_%s" % (time.strftime("%Y%m%d-%H%M%S"), os.path.basename(full))))
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def abgleich(a, quiet=False):
    rs = roots(a)
    st = load_state()
    have = local_files(rs)

    def body(send):
        files = []
        for path, (full, text) in sorted(have.items()):
            s, base = sha(text), st.get(path, "")
            e = {"path": path, "sha": s, "base": base}
            if s != base or path in send:
                e["content"] = text
            files.append(e)
        return {"rechner": socket.gethostname(), "files": files,
                "roots": [{"key": r["key"], "label": r["label"], "ort": r["dir"], "nur": r["files"]} for r in rs]}

    reply = call("POST", "memory/sync", body(set()))
    if reply.get("need"):  # das Portal kennt die Datei nicht (mehr) und braucht den Inhalt
        reply = call("POST", "memory/sync", body(set(reply["need"])))
    for path, (full, text) in have.items():
        st[path] = sha(text)
    done = []
    for p in reply.get("pull") or []:
        full = target(rs, p["path"])
        if not full or not isinstance(p.get("content"), str) or sha(p["content"]) != p.get("sha"):
            continue
        write_file(full, p["content"])
        st[p["path"]] = p["sha"]
        done.append(p["path"])
    for path in list(st):
        if path not in have and path not in done:
            del st[path]
    save_state(st)
    if not quiet or done or reply.get("deleted"):
        print("%s Memory-Abgleich: %d Dateien%s%s" % (time.strftime("%H:%M:%S"), len(have),
              (", aus dem Portal übernommen: " + ", ".join(done)) if done else "",
              (", im Portal als gelöscht vermerkt: " + ", ".join(reply["deleted"])) if reply.get("deleted") else ""))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", help="Ordner des Spiel-Repos (CLAUDE.md, AGENTS.md, Claude-Memory dazu)")
    ap.add_argument("--ordner", action="append", help="weiterer Ordner mit *.md: NAME=ORDNER")
    ap.add_argument("--ohne-claude", action="store_true", help="das Gedaechtnis von Claude Code nicht abgleichen")
    ap.add_argument("--dauernd", action="store_true", help="jede Minute, bis Ctrl+C")
    ap.add_argument("--zeigen", action="store_true", help="nur anzeigen, welche Dateien dazugehoeren")
    a = ap.parse_args()
    if not a.repo and not a.ordner:
        ap.error("--repo oder --ordner angeben")
    if a.zeigen:
        rs = roots(a)
        for r in rs:
            print("%-20s %s" % (r["key"], r["dir"]))
        for path in sorted(local_files(rs)):
            print("  " + path)
        return
    while True:
        abgleich(a, quiet=a.dauernd)
        if not a.dauernd:
            return
        time.sleep(60)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
