#!/usr/bin/env python3
"""Fuellt ein DEMO-Portal mit Beispieldaten fuer die Wiki-Bildschirmfotos (nur Python-Standardbibliothek).

  python tools/wiki_demo.py --url http://127.0.0.1:8120 --data <Datenordner des Demo-Portals> [--user mia] [--pass-file ANMELDUNG.txt]

- Ist im Datenordner noch ERSTER-ADMIN.txt (frisches Portal), legt das Skript den Admin «mia» an und schreibt das zufaellige
  Passwort in <Datenordner>/ANMELDUNG.txt (nur fuer dieses lokale Demo-Portal). Sonst meldet es sich mit --user/--pass-file an.
- Danach legt es Beispiel-Konten (mit Teamrollen), Agenten, Auftraege, Chat mit @-Erwaehnung, Aufgaben, Story, Notizen,
  Statistik, Code-Stand, Audit, Testrechner-Lauf, A.I Testspieler, Assets, Memory und Gesamtbild an. Ein zweiter Lauf legt
  nichts doppelt an (erkennt die Marke «[Demo]» bzw. vorhandene Namen).
Nie gegen ein echtes Portal laufen lassen. Ausgaben enthalten keine Passwoerter oder Schluessel.
"""
import argparse
import http.cookiejar
import io
import json
import os
import re
import secrets
import struct
import sys
import urllib.error
import urllib.request
import zipfile
import zlib


class Client:
    def __init__(self, base, project=""):
        self.base = base.rstrip("/") + "/api/"
        self.jar = http.cookiejar.CookieJar()
        self.op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))
        self.project = project

    def call(self, m, path, body=None, raw=None, ctype=None):
        hdr = {"X-K9": "1"}
        if self.project:
            hdr["X-K9-Project"] = self.project
        data = None
        if raw is not None:
            data, hdr["Content-Type"] = raw, ctype or "application/octet-stream"
        elif body is not None:
            data, hdr["Content-Type"] = json.dumps(body).encode(), "application/json"
        req = urllib.request.Request(self.base + path, data=data, method=m, headers=hdr)
        try:
            with self.op.open(req) as r:
                txt = r.read()
                return json.loads(txt) if txt[:1] in (b"{", b"[") else {}
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace")[:200]
            print("  ! %s %s -> %s %s" % (m, path.split("?")[0], e.code, msg))
            return None


def png(w, h, rgb):
    """Kleines einfarbiges PNG mit Verlauf (Platzhalter-Asset)."""
    rows = b"".join(b"\x00" + bytes(c for x in range(w) for c in (min(255, rgb[0] + x // 3), rgb[1], min(255, rgb[2] + y // 3))) for y in range(h))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", required=True)
    ap.add_argument("--data", required=True)
    ap.add_argument("--user", default="mia")
    ap.add_argument("--pass-file")
    a = ap.parse_args()
    adm = Client(a.url)
    first = os.path.join(a.data, "ERSTER-ADMIN.txt")
    if os.path.isfile(first):
        tok = re.search(r"einladung/([A-Za-z0-9_-]+)", open(first, encoding="utf-8").read()).group(1)
        pw = secrets.token_urlsafe(16)
        adm.call("POST", "register", {"token": tok, "username": a.user, "display_name": "Mia", "password": pw})
        with open(os.path.join(a.data, "ANMELDUNG.txt"), "w", encoding="utf-8") as f:
            f.write("Demo-Portal %s\nBenutzer: %s\nPasswort: %s\n(nur Testdaten, nur auf diesem Rechner)\n" % (a.url, a.user, pw))
        print("Admin angelegt; Anmeldung steht in ANMELDUNG.txt im Datenordner.")
    else:
        pw = os.environ.get("GW_PASS") or re.search(r"Passwort:\s*(\S+)", open(a.pass_file or os.path.join(a.data, "ANMELDUNG.txt"), encoding="utf-8").read()).group(1)
        if adm.call("POST", "login", {"username": a.user, "password": pw}) is None:
            sys.exit("Anmeldung fehlgeschlagen.")
    me = adm.call("GET", "me")["user"]
    adm.call("PATCH", "settings", {"name": "Sternenhafen", "subtitle": "Gildwerk"})
    adm.call("PATCH", "me", {"first_name": "Mia", "last_name": "Beispiel", "title": "Projektleitung", "timezone": "Europe/Zurich",
                              "about": "Leitet das Demo-Projekt Sternenhafen."})

    # ---------- Konten mit Teamrollen
    roles = {r["name"]: r["id"] for r in (adm.call("GET", "team-roles") or {}).get("roles", [])}
    users = {u["username"]: u for u in (adm.call("GET", "users") or {}).get("users", [])}
    people = (("lena", "Lena", "Story & Narrative", "Autorin"), ("tom", "Tom", "QA", "Tester"), ("jonas", "Jonas", "Entwicklung", "Entwickler"),
              ("sara", "Sara", "Art & Grafik", "Grafikerin"))
    clients = {}
    for name, disp, role, title in people:
        if name not in users:
            r = adm.call("POST", "users", {"username": name, "display_name": disp, "team_roles": [roles[role]] if role in roles else []})
            if r:
                users[name] = r["user"]
        uid = users[name]["id"]
        adm.call("PATCH", "users/%d" % uid, {"first_name": disp, "last_name": "Beispiel", "title": title, "email": name + "@beispiel.ch",
                                              "timezone": "Europe/Zurich", "about": "Demo-Konto (%s)." % role})
        upw = secrets.token_urlsafe(16)
        if adm.call("POST", "users/%d/password" % uid, {"password": upw}) is not None:
            c = Client(a.url)
            if c.call("POST", "login", {"username": name, "password": upw}) is not None:
                clients[name] = c
    adm.call("POST", "invites", {"role": "member", "name": "Audio (Demo)", "team_roles": [roles["Audio"]] if "Audio" in roles else []})

    # ---------- Builds, Bugs, Ideen
    builds = (adm.call("GET", "builds") or {}).get("builds", [])
    if not any(b["label"] == "0.6-beta" for b in builds):
        adm.call("POST", "builds", {"label": "0.6-beta", "commit": "a1b2c3d", "notes": "Neue Karte «Hafen», schnellere Ladezeiten."})
        builds = (adm.call("GET", "builds") or {}).get("builds", [])
    bid = builds[0]["id"] if builds else None
    bugs = (adm.call("GET", "bugs") or {}).get("bugs", [])
    if not any("[Demo]" in b["title"] for b in bugs):
        tomc = clients.get("tom", adm)
        for t, sev, area in (("[Demo] Kamera ruckelt beim Zoomen", "mittel", "Grafik"), ("[Demo] Speicherstand verschwindet nach Absturz", "blocker", "Absturz")):
            tomc.call("POST", "bugs", {"title": t, "description": "Tritt im Hafen-Level auf.", "steps": "1. Spiel starten\n2. Hafen laden\n3. Zoomen",
                                       "expected": "Flüssiges Bild", "build_id": bid, "severity": sev, "area": area})
    ideas = (adm.call("GET", "ideas") or {}).get("ideas", [])
    if not any(i["category"] == "Story" for i in ideas):
        lc = adm
        lc.call("POST", "ideas", {"title": "Die Leuchtturmwärterin kennt das Geheimnis", "body": "Sie taucht in Kapitel 2 auf und gibt Hinweise.", "category": "Story"})
        lc.call("POST", "ideas", {"title": "Rückblende zur Gründung des Hafens", "body": "Kurze spielbare Szene.", "category": "Story"})
        clients.get("sara", adm).call("POST", "ideas", {"title": "Wetter wechselt im Lauf des Tages", "body": "Nebel am Morgen, Sturm am Abend.", "category": "Spielablauf"})

    # ---------- Story und Weltdossier
    story = adm.call("GET", "story") or {}
    chapters = story.get("chapters", []) if isinstance(story, dict) else []
    if len(chapters) < 2:
        adm.call("POST", "story", {"title": "Kapitel 2: Nebel über dem Hafen", "body": "Die Fähre legt ab. Am Ufer wartet die Leuchtturmwärterin."})
    welt = adm.call("GET", "story?book=welt") or {}
    if not (welt.get("chapters") if isinstance(welt, dict) else None):
        adm.call("POST", "story", {"book": "welt", "title": "Der Hafen von Sternenhafen", "body": "Orte: Leuchtturm, Markt, Werft.\nFiguren: Wärterin Ilse, Kapitän Brandt."})
        adm.call("POST", "story", {"book": "welt", "title": "Regeln der Welt", "body": "Magie gibt es nur bei Nebel."})

    # ---------- Notizen: Changelog, Übergaben, Leistungsheft, Testberichte
    for kind, title, body in (("changelog", "0.6-beta", "- Neue Karte «Hafen»\n- Ladezeiten halbiert\n- 12 Bugs behoben"),
                              ("handover", "Übergabe an das Grafik-Team", "Stand: Figuren fertig, Gebäude offen. Nächster Schritt: Werft."),
                              ("spec", "Leistungsheft: Hafen-Level", "## Ziel\nSpieler erkunden den Hafen in 20 Minuten.\n## Muss\n- Speichern jederzeit\n- 60 Bilder/s auf Mittelklasse-PC"),
                              ("testbericht", "Testrunde 0.6-beta", "6 Tester, 2 Abstürze, Durchschnitt 4 von 5 Sternen.")):
        have = (adm.call("GET", "notes?kind=" + kind) or {}).get("notes", [])
        if not any(n["title"] == title for n in have):
            adm.call("POST", "notes", {"kind": kind, "title": title, "body": body})

    # ---------- Umfrage
    polls = (adm.call("GET", "polls") or {}).get("polls", [])
    if not any(p["title"].startswith("Welche Karte") for p in polls):
        adm.call("POST", "polls", {"title": "Welche Karte kommt als Nächstes?", "body": "Bitte bis Freitag abstimmen.", "options": ["Werft", "Markt", "Leuchtturm"]})

    # ---------- Chat mit @-Erwähnung
    chat = adm.call("GET", "chat") or {}
    chans = chat.get("channels", [])
    if chans:
        cid = chans[0]["id"]
        msgs = (adm.call("GET", "chat/channels/%d/messages" % cid) or {}).get("messages", [])
        if not msgs:
            adm.call("POST", "chat/channels/%d/messages" % cid, {"body": "Guten Morgen! Build 0.6-beta ist oben."})
            if "lena" in clients:
                clients["lena"].call("POST", "chat/channels/%d/messages" % cid, {"body": "@[Mia](user:%d) kannst du Kapitel 2 gegenlesen?" % me["id"]})
            if "tom" in clients:
                clients["tom"].call("POST", "chat/channels/%d/messages" % cid, {"body": "Ich teste heute den Hafen. @[Jonas](user:%d) der Absturz ist reproduzierbar." % users["jonas"]["id"]})

    # ---------- Aufgaben mit Zuständigen
    tasks = (adm.call("GET", "tasks") or {}).get("tasks", [])
    if not any(t["title"].startswith("Soll die Wärterin") for t in tasks):
        adm.call("POST", "tasks", {"title": "Soll die Wärterin schon in Kapitel 1 auftreten?", "kind": "entscheid", "body": "Lena braucht eine Entscheidung.",
                                   "options": "Ja, kurz\nNein, erst in Kapitel 2", "assignee_user": me["id"]})
        adm.call("POST", "tasks", {"title": "Dialoge im Hafen prüfen", "kind": "pruefen", "assignee_role": "story"})
        adm.call("POST", "tasks", {"title": "Ist der Absturz mit 0.6-beta noch da?", "kind": "frage", "assignee_role": "qa"})

    # ---------- Agenten je Entwickler und Aufträge
    for who, agents in (("jonas", (("Jonas-Coder", "entwickler", "claude-code", "claude-sonnet"), ("Jonas-Prüfer", "pruefer", "codex", "gpt-5"))),
                        ("lena", (("Lena-Story", "story", "claude-code", "claude-opus"),))):
        c = clients.get(who)
        have = {x["name"] for x in ((c.call("GET", "agents") or {}).get("agents", []) if c else [])}
        for n, r, p, mo in agents:
            if c and n not in have:
                c.call("POST", "agents", {"name": n, "role": r, "provider": p, "model": mo})
    jobs = (adm.call("GET", "jobs") or {}).get("jobs", [])
    if not any("[Demo]" in j["title"] for j in jobs):
        for t, r, pr, st in (("[Demo] Speicherstand absichern", "entwickler", "hoch", "in_arbeit"), ("[Demo] Kapitel 2 überarbeiten", "story", "normal", "offen"),
                             ("[Demo] Code-Prüfung Hafen-Level", "pruefer", "normal", "pruefen"), ("[Demo] Figuren-Set Hafen", "grafik", "niedrig", "erledigt")):
            r2 = adm.call("POST", "jobs", {"title": t, "body": "Beispiel-Auftrag für das Wiki.", "role": r, "priority": pr})
            if r2 and st != "offen":
                adm.call("PATCH", "jobs/%d" % r2["id"], {"status": st, "result": "Erledigt laut Agent." if st != "in_arbeit" else ""})

    # ---------- Statistik
    for e in ({"kind": "zeit", "minutes": 95, "category": "Programmierung", "note": "Speicherstand"},
              {"kind": "zeit", "minutes": 140, "category": "Story", "note": "Kapitel 2"},
              {"kind": "verbrauch", "amount": 182000, "unit": "Tokens", "who": "Claude", "note": "Agenten"},
              {"kind": "ausgabe", "amount": 20, "unit": "CHF", "who": "KI-Abo", "note": "Monatsabo"}):
        e["ext_key"] = "demo:%s:%s" % (e["kind"], e.get("note"))
        adm.call("POST", "stats/import", {"entries": [dict(e, source="import")]})

    # ---------- Code-Stand und Audit
    if not (adm.call("GET", "code") or {}).get("snapshots"):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("src/hafen.gd", "extends Node\n\nfunc _ready():\n    print(\"Willkommen im Hafen\")\n\nfunc speichern(pfad):\n    var f = FileAccess.open(pfad, FileAccess.WRITE)\n    f.store_string(JSON.stringify(zustand))\n")
            z.writestr("src/kamera.gd", "extends Camera2D\n\nvar zoom_ziel = 1.0\n")
            z.writestr("README.md", "# Sternenhafen\nDemo-Projekt.\n")
        adm.call("PUT", "code?commit=a1b2c3d&message=Hafen-Level&date=2026-12-17", raw=buf.getvalue(), ctype="application/zip")
    if not (adm.call("GET", "audits") or {}).get("audits"):
        adm.call("POST", "audits", {"title": "Sicherheit Hafen-Level", "summary": "Zwei Funde, einer davon wichtig.", "findings": [
            {"id": "F1", "severity": "hoch", "title": "Speichern ohne Fehlerprüfung", "summary": "Datei wird nicht geprüft.", "file": "src/hafen.gd", "line": 8},
            {"id": "F2", "severity": "niedrig", "title": "Unbenutzte Variable", "summary": "zoom_ziel wird nie gelesen.", "file": "src/kamera.gd", "line": 3}]})

    # ---------- Testrechner, A.I Testspieler, Gesamtbild
    if not (adm.call("GET", "testrechner") or {}).get("laeufe"):
        adm.call("POST", "testrechner/lauf", {"name": "nacht-1", "status": "laeuft", "rechner": "Testrechner 1", "soll_s": 600, "build": "0.6-beta"})
        adm.call("POST", "testrechner/probe", {"name": "nacht-1", "proben": [{"t": i * 10, "fps": 55 + (i * 7) % 12, "einheiten": 20 + i} for i in range(30)]})
    # <gw-runde3:demo> Testspieler und Gesamtbild-Wache melden sich (sonst sind Neuer Auftrag und Neu analysieren gesperrt)
    adm.call("POST", "kitest/herzschlag", {"rechner": "Testrechner 1"})
    adm.call("POST", "gesamtbild/herzschlag", {"weg": "api", "name": "Demo-Wache", "modell": "claude-sonnet-5-5"})
    adm.call("POST", "gesamtbild/plan", {"modus": "taeglich", "zeit": "07:00", "zone": "Europe/Zurich"})
    if not (adm.call("GET", "kitest") or {}).get("jobs"):
        adm.call("POST", "kitest", {"title": "Speichern und Laden im Hafen", "goal": "Speichere dreimal und lade wieder. Achte auf verlorene Gegenstände.",
                                    "status": "offen"})
    gb = adm.call("GET", "gesamtbild") or {}
    if not gb.get("analyse"):
        adm.call("POST", "gesamtbild", {"analyse": {"modell": "Demo", "lage": "Das Hafen-Level ist fast fertig. Offen sind der Absturz beim Speichern (B1) und Kapitel 2 (ST:2).",
                                                    "in_arbeit": [{"text": "Speicherstand absichern", "refs": ["J1"]}],
                                                    "offen": [{"text": "Kamera ruckelt beim Zoomen", "warum": "Stört beim Testen"}],
                                                    "naechste_schritte": [{"text": "Testrunde mit 0.6-beta", "warum": "Absturz prüfen"}],
                                                    "erledigt": [{"text": "Figuren-Set Hafen"}],
                                                    "vergessen": [{"art": "widerspruch", "text": "Leistungsheft verlangt 60 Bilder/s, Testrechner misst 55.",
                                                                   "frage": "Was gilt nun?", "optionen": ["60 Bilder/s bleibt", "55 genügt"]}]}})

    # ---------- Assets und Memory
    if not (adm.call("GET", "assets/items") or {}).get("items"):
        for path, col in (("figuren/waerterin.png", (90, 140, 200)), ("figuren/kapitaen.png", (160, 90, 60)), ("gebaeude/leuchtturm.png", (60, 160, 110))):
            adm.call("PUT", "assets/upload?path=%s&category=%s" % (path, path.split("/")[0].capitalize()), raw=png(160, 120, col), ctype="image/png")
        if "sara" in clients:
            clients["sara"].call("PUT", "assets/upload?path=gebaeude/werft.png&category=Gebaeude&review=1", raw=png(160, 120, (120, 120, 40)), ctype="image/png")
    txt = "# Notizen zum Hafen\n- Speichern immer mit Prüfung.\n- Texte auf Deutsch und Englisch.\n"
    import hashlib
    adm.call("POST", "memory/sync", {"rechner": "Demo-PC", "roots": [{"key": "Claude", "label": "Claude-Notizen"}],
                                     "files": [{"path": "Claude/hafen-notizen.md", "content": txt, "sha": hashlib.sha256(txt.encode()).hexdigest()}]})
    # <gw-runde3:demo> eigene Punkte im Generator (einer freigegeben, einer wartet), Portal-Assistent abgeschlossen,
    # zweites Projekt ohne verbundene Agenten (fuer die Bilder der Einrichtungs-Karten)
    if not (adm.call("GET", "agents/eigene") or {}).get("items"):
        adm.call("POST", "agents/eigene", {"liste": "p", "t": "Speicherstände immer mit Versionsnummer"})
        adm.call("POST", "agents/eigene", {"liste": "entwickler|c", "t": "Neue Einstellungen im Optionsmenü dokumentieren"})
        if "jonas" in clients:
            clients["jonas"].call("POST", "agents/eigene", {"liste": "tester|f", "t": "Controller-Steuerung prüfen"})
    adm.call("POST", "einrichtung", {"genre": "rts"})
    adm.call("POST", "portal/einrichtung", {"status": "fertig", "schritte": {"aussehen": True, "portal": True, "konto": True, "projekt": True, "team": True}})
    if not any(p["slug"] == "neues-spiel" for p in (adm.call("GET", "projects") or {}).get("projects", [])):
        adm.call("POST", "projects", {"name": "Neues Spiel", "slug": "neues-spiel", "engine": "godot"})
    # <gw-runde4:demo> Übergabe mit Herkunft (HANDOFF.md) und ein Wunsch in der Asset-Werkstatt mit Konzeptbildern
    adm.call("POST", "uebergaben", {"datei": "HANDOFF.md", "ordner": "sternenhafen", "branch": "hafen-speichern", "commit": "a1b2c3d",
                                    "rechner": "Demo-PC", "inhalt": "## Ziel\nSpeichern im Hafen absichern\n\n## Erledigt\n- Prüfsumme beim Speichern\n\n"
                                    "## Offen\n- Laden alter Spielstände\n\n## Entscheide\n- Spielstände bekommen eine Versionsnummer\n\n"
                                    "## Stolpersteine\n- Testrechner braucht neuen Build\n\n## Nächster Schritt\n- Ladefunktion für Version 1 schreiben\n"})
    ws = (adm.call("GET", "assets/werkstatt") or {}).get("items") or []
    if not ws:
        it = adm.call("POST", "assets/werkstatt", {"name": "Anker der Werft", "beschreibung": "Schwerer Eisenanker mit Rost, etwa mannshoch, steht vor der Werft.",
                                                   "category": "Requisite", "ansichten": ["vorne", "seitlich", "hinten", "oben"]}) or {}
        wid = (it.get("item") or it).get("id")
        if wid:
            for view, col in (("vorne", (110, 120, 130)), ("seitlich", (100, 110, 125)), ("hinten", (95, 105, 120)), ("oben", (120, 125, 135))):
                adm.call("PUT", "assets/upload?werkstatt=%d&filename=%s.png&label=%s&review=1" % (wid, view, view), raw=png(160, 160, col), ctype="image/png")
        adm.call("POST", "assets/werkstatt", {"name": "Laterne am Steg", "beschreibung": "Alte Öllaterne, warmes Licht.", "category": "Requisite"})
    print("Demodaten fertig.")


if __name__ == "__main__":
    main()
