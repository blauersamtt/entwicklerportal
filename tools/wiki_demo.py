#!/usr/bin/env python3
"""Fuellt ein DEMO-Portal mit Beispieldaten fuer die Wiki-Bildschirmfotos (nur Python-Standardbibliothek).

  python tools/wiki_demo.py --url http://127.0.0.1:8120 --data <Datenordner des Demo-Portals> [--user mia] [--pass-file ANMELDUNG.txt] [--lang en]

- --lang en legt dieselben Beispiele mit englischen Inhalten an. Fuer die EN-Bilder ein eigenes Demo-Portal damit fuellen
  und tools/wiki_screens.py --lang en dagegen laufen lassen (DE-Bilder gegen das deutsche Demo-Portal).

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

EN = False  # <gw-runde5:demo-en> --lang en: englische Inhalte (fuer die EN-Bilder und das EN-Video)


def L(de, en):
    return en if EN else de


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


def scene(w, h, sky, sea, sun=(255, 214, 120), fog=0.0, tower=True, seed=1):
    """Gemaltes Platzhalter-Bild eines Hafens (Himmel, Sonne, Meer, Leuchtturm, Nebel) als PNG – nur Demodaten fuer die Wiki-Bilder."""
    horizon, sx, sy, sr = int(h * 0.58), int(w * (0.25 + 0.5 * ((seed * 37) % 10) / 10)), int(h * 0.3), max(6, h // 9)
    tx, tw, ttop = int(w * 0.72), max(6, w // 28), int(h * 0.22)
    mix = lambda a, b, t: tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
    out = []
    for y in range(h):
        row = bytearray(b"\x00")
        for x in range(w):
            if y < horizon:
                c = mix(sky, (min(255, sky[0] + 70), min(255, sky[1] + 60), min(255, sky[2] + 40)), y / horizon)
                if (x - sx) ** 2 + (y - sy) ** 2 < sr * sr:
                    c = sun
            else:
                t = (y - horizon) / max(1, h - horizon)
                c = mix(sea, (sea[0] // 2, sea[1] // 2, sea[2] // 2), t)
                if ((x // 7 + y // 3 + seed) % 11) == 0:
                    c = mix(c, (230, 240, 255), 0.35)
            if tower and tx <= x < tx + tw and ttop <= y < horizon + 6:
                c = (235, 235, 240) if ((y - ttop) // max(4, h // 18)) % 2 == 0 else (200, 60, 60)
            if tower and tx - tw // 2 <= x < tx + tw + tw // 2 and ttop - max(4, h // 20) <= y < ttop:
                c = (255, 230, 140)
            if fog:
                c = mix(c, (205, 210, 218), fog * (0.55 + 0.45 * (1 - abs(y - horizon) / h)))
            row += bytes(c)
        out.append(bytes(row))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(b"".join(out)))
            + chunk(b"IEND", b""))


def claude_cli(data, method, path, body):
    """Wie ein Agent per SSH: server.py --claude METHODE PFAD auf dem Datenordner des Demo-Portals (Konto «claude»)."""
    import subprocess
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    r = subprocess.run([sys.executable, os.path.join(root, "server.py"), "--claude", method, path], input=json.dumps(body).encode("utf-8"),
                       capture_output=True, env=dict(os.environ, K9_DATA=os.path.abspath(data)), timeout=120)
    if r.returncode:
        print("  ! --claude %s %s -> %s" % (method, path, r.stdout.decode("utf-8", "replace")[:200]))
    return r.returncode == 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", required=True)
    ap.add_argument("--data", required=True)
    ap.add_argument("--user", default="mia")
    ap.add_argument("--pass-file")
    ap.add_argument("--lang", default="de", choices=("de", "en"), help="Sprache der Demodaten (en: englische Inhalte)")
    a = ap.parse_args()
    global EN
    EN = a.lang == "en"
    adm = Client(a.url)
    first = os.path.join(a.data, "ERSTER-ADMIN.txt")
    if os.path.isfile(first):
        tok = re.search(r"einladung/([A-Za-z0-9_-]+)", open(first, encoding="utf-8").read()).group(1)
        pw = secrets.token_urlsafe(16)
        adm.call("POST", "register", {"token": tok, "username": a.user, "display_name": "Mia", "password": pw, "country": "CH"})
        with open(os.path.join(a.data, "ANMELDUNG.txt"), "w", encoding="utf-8") as f:
            f.write("Demo-Portal %s\nBenutzer: %s\nPasswort: %s\n(nur Testdaten, nur auf diesem Rechner)\n" % (a.url, a.user, pw))
        print("Admin angelegt; Anmeldung steht in ANMELDUNG.txt im Datenordner.")
    else:
        pw = os.environ.get("GW_PASS") or re.search(r"Passwort:\s*(\S+)", open(a.pass_file or os.path.join(a.data, "ANMELDUNG.txt"), encoding="utf-8").read()).group(1)
        if adm.call("POST", "login", {"username": a.user, "password": pw}) is None:
            sys.exit("Anmeldung fehlgeschlagen.")
    me = adm.call("GET", "me")["user"]
    if EN:  # Agenten-Anweisungen des Demo-Projekts ebenfalls englisch
        adm.call("PATCH", "agents/settings", {"agent_lang": "en"})
    adm.call("PATCH", "settings", {"name": L("Sternenhafen", "Starhaven"), "subtitle": "Gildwerk"})
    adm.call("PATCH", "me", {"first_name": "Mia", "last_name": L("Beispiel", "Example"), "title": L("Projektleitung", "Project lead"), "timezone": "Europe/Zurich",
                              "about": L("Leitet das Demo-Projekt Sternenhafen.", "Leads the demo project Starhaven.")})

    # ---------- Konten mit Teamrollen
    roles = {r["name"]: r["id"] for r in (adm.call("GET", "team-roles") or {}).get("roles", [])}
    users = {u["username"]: u for u in (adm.call("GET", "users") or {}).get("users", [])}
    people = (("lena", "Lena", "Story & Narrative", L("Autorin", "Writer")), ("tom", "Tom", "QA", L("Tester", "Tester")), ("jonas", "Jonas", "Entwicklung", L("Entwickler", "Developer")),
              ("sara", "Sara", "Art & Grafik", L("Grafikerin", "Artist")))
    clients = {}
    for name, disp, role, title in people:
        if name not in users:
            r = adm.call("POST", "users", {"username": name, "display_name": disp, "team_roles": [roles[role]] if role in roles else []})
            if r:
                users[name] = r["user"]
        uid = users[name]["id"]
        adm.call("PATCH", "users/%d" % uid, {"first_name": disp, "last_name": L("Beispiel", "Example"), "title": title, "email": name + L("@beispiel.ch", "@example.com"),
                                              "timezone": "Europe/Zurich", "about": L("Demo-Konto (%s).", "Demo account (%s).") % role})
        upw = secrets.token_urlsafe(16)
        if adm.call("POST", "users/%d/password" % uid, {"password": upw}) is not None:
            c = Client(a.url)
            if c.call("POST", "login", {"username": name, "password": upw}) is not None:
                clients[name] = c
    adm.call("POST", "invites", {"role": "member", "name": L("Audio (Demo)", "Audio (demo)"), "team_roles": [roles["Audio"]] if "Audio" in roles else []})

    # ---------- Builds, Bugs, Ideen
    builds = (adm.call("GET", "builds") or {}).get("builds", [])
    if not any(b["label"] == "0.6-beta" for b in builds):
        # <gw-live:demo> zwei aeltere Builds: Bilder zeigen «Frühere Builds» und die Build-Leiste im Testplan
        for lab, note in (("0.4-alpha", L("Erste spielbare Fassung.", "First playable version.")), ("0.5-beta", L("Markt und Werft, neues Menü.", "Market and shipyard, new menu."))):
            if not any(b["label"] == lab for b in builds):
                adm.call("POST", "builds", {"label": lab, "commit": "9f8e7d6" if lab == "0.4-alpha" else "5c4b3a2", "notes": note})
        adm.call("POST", "builds", {"label": "0.6-beta", "commit": "a1b2c3d", "notes": L("Neue Karte «Hafen», schnellere Ladezeiten.", "New map “Harbour”, faster loading.")})
        builds = (adm.call("GET", "builds") or {}).get("builds", [])
    bid = builds[0]["id"] if builds else None
    bugs = (adm.call("GET", "bugs") or {}).get("bugs", [])
    if not any("[Demo]" in b["title"] for b in bugs):
        tomc = clients.get("tom", adm)
        for t, sev, area in ((L("[Demo] Kamera ruckelt beim Zoomen", "[Demo] Camera stutters when zooming"), "mittel", "Grafik"), (L("[Demo] Speicherstand verschwindet nach Absturz", "[Demo] Save game disappears after a crash"), "blocker", "Absturz")):
            tomc.call("POST", "bugs", {"title": t, "description": L("Tritt im Hafen-Level auf.", "Happens in the harbour level."), "steps": L("1. Spiel starten\n2. Hafen laden\n3. Zoomen", "1. Start the game\n2. Load the harbour\n3. Zoom"),
                                       "expected": L("Flüssiges Bild", "Smooth picture"), "build_id": bid, "severity": sev, "area": area})
    ideas = (adm.call("GET", "ideas") or {}).get("ideas", [])
    if not any(i["category"] == "Story" for i in ideas):
        lc = adm
        lc.call("POST", "ideas", {"title": L("Die Leuchtturmwärterin kennt das Geheimnis", "The lighthouse keeper knows the secret"), "body": L("Sie taucht in Kapitel 2 auf und gibt Hinweise.", "She appears in chapter 2 and gives hints."), "category": "Story"})
        lc.call("POST", "ideas", {"title": L("Rückblende zur Gründung des Hafens", "Flashback to the founding of the harbour"), "body": L("Kurze spielbare Szene.", "Short playable scene."), "category": "Story"})
    if not any(i["title"].startswith(L("Wetter", "Weather")) for i in ideas):  # <gw-live:demo> Sara darf Ideen evtl. nur lesen: dann reicht Mia sie ein
        w = {"title": L("Wetter wechselt im Lauf des Tages", "Weather changes during the day"), "body": L("Nebel am Morgen, Sturm am Abend.", "Fog in the morning, storm in the evening."), "category": "Spielablauf"}
        if "sara" not in clients or clients["sara"].call("POST", "ideas", w) is None:
            adm.call("POST", "ideas", w)

    # ---------- Story und Weltdossier
    story = adm.call("GET", "story") or {}
    chapters = story.get("chapters", []) if isinstance(story, dict) else []
    if len(chapters) < 2:
        adm.call("POST", "story", {"title": L("Kapitel 2: Nebel über dem Hafen", "Chapter 2: Fog over the harbour"), "body": L("Die Fähre legt ab. Am Ufer wartet die Leuchtturmwärterin.", "The ferry casts off. The lighthouse keeper waits on the shore.")})
    welt = adm.call("GET", "story?book=welt") or {}
    if not (welt.get("chapters") if isinstance(welt, dict) else None):
        adm.call("POST", "story", {"book": "welt", "title": L("Der Hafen von Sternenhafen", "The harbour of Starhaven"), "body": L("Orte: Leuchtturm, Markt, Werft.\nFiguren: Wärterin Ilse, Kapitän Brandt.", "Places: lighthouse, market, shipyard.\nCharacters: keeper Ilse, captain Brandt.")})
        adm.call("POST", "story", {"book": "welt", "title": L("Regeln der Welt", "Rules of the world"), "body": L("Magie gibt es nur bei Nebel.", "Magic only exists in fog.")})

    # ---------- Notizen: Changelog, Übergaben, Leistungsheft, Testberichte
    for kind, title, body in (("changelog", "0.6-beta", L("- Neue Karte «Hafen»\n- Ladezeiten halbiert\n- 12 Bugs behoben", "- New map “Harbour”\n- Loading times halved\n- 12 bugs fixed")),
                              ("handover", L("Übergabe an das Grafik-Team", "Handover to the art team"), L("Stand: Figuren fertig, Gebäude offen. Nächster Schritt: Werft.", "Status: characters done, buildings open. Next step: shipyard.")),
                              ("spec", L("Leistungsheft: Hafen-Level", "Specification: harbour level"), L("## Ziel\nSpieler erkunden den Hafen in 20 Minuten.\n## Muss\n- Speichern jederzeit\n- 60 Bilder/s auf Mittelklasse-PC", "## Goal\nPlayers explore the harbour in 20 minutes.\n## Must\n- Save at any time\n- 60 frames/s on a mid-range PC")),
                              ("testbericht", L("Testrunde 0.6-beta", "Test round 0.6-beta"), L("6 Tester, 2 Abstürze, Durchschnitt 4 von 5 Sternen.", "6 testers, 2 crashes, average 4 of 5 stars."))):
        have = (adm.call("GET", "notes?kind=" + kind) or {}).get("notes", [])
        if not any(n["title"] == title for n in have):
            adm.call("POST", "notes", {"kind": kind, "title": title, "body": body})

    # ---------- Umfrage
    polls = (adm.call("GET", "polls") or {}).get("polls", [])
    if not any(p["title"].startswith(L("Welche Karte", "Which map")) for p in polls):
        adm.call("POST", "polls", {"title": L("Welche Karte kommt als Nächstes?", "Which map comes next?"), "body": L("Bitte bis Freitag abstimmen.", "Please vote by Friday."), "options": [L("Werft", "Shipyard"), L("Markt", "Market"), L("Leuchtturm", "Lighthouse")]})

    # ---------- Chat mit @-Erwähnung
    chat = adm.call("GET", "chat") or {}
    chans = chat.get("channels", [])
    if chans:
        cid = chans[0]["id"]
        msgs = (adm.call("GET", "chat/channels/%d/messages" % cid) or {}).get("messages", [])
        if not msgs:
            adm.call("POST", "chat/channels/%d/messages" % cid, {"body": L("Guten Morgen! Build 0.6-beta ist oben.", "Good morning! Build 0.6-beta is up.")})
            if "lena" in clients:
                clients["lena"].call("POST", "chat/channels/%d/messages" % cid, {"body": L("@[Mia](user:%d) kannst du Kapitel 2 gegenlesen?", "@[Mia](user:%d) can you proofread chapter 2?") % me["id"]})
            if "tom" in clients:
                clients["tom"].call("POST", "chat/channels/%d/messages" % cid, {"body": L("Ich teste heute den Hafen. @[Jonas](user:%d) der Absturz ist reproduzierbar.", "I am testing the harbour today. @[Jonas](user:%d) the crash is reproducible.") % users["jonas"]["id"]})

    # <gw-chat2> Direktnachricht fuer das Bild «chat-fenster»
    if "lena" in clients and not any(c.get("dm") for c in (adm.call("GET", "chat/pulse") or {}).get("channels", [])):
        dm = (clients["lena"].call("POST", "chat/direct", {"user": me["id"]}) or {}).get("id")
        if dm:
            clients["lena"].call("POST", "chat/channels/%d/messages" % dm, {"body": L("Hast du kurz Zeit? Ich hänge beim Ende von Kapitel 2.", "Do you have a minute? I am stuck on the end of chapter 2.")})
            adm.call("POST", "chat/channels/%d/messages" % dm, {"body": L("Klar, ich schaue gerade die Bugs durch. Ruf mich einfach an.", "Sure, I am just going through the bugs. Just call me.")})

    # ---------- Aufgaben mit Zuständigen
    tasks = (adm.call("GET", "tasks") or {}).get("tasks", [])
    if not any(t["title"].startswith(L("Soll die Wärterin", "Should the keeper")) for t in tasks):
        adm.call("POST", "tasks", {"title": L("Soll die Wärterin schon in Kapitel 1 auftreten?", "Should the keeper already appear in chapter 1?"), "kind": "entscheid", "body": L("Lena braucht eine Entscheidung.", "Lena needs a decision."),
                                   "options": L("Ja, kurz\nNein, erst in Kapitel 2", "Yes, briefly\nNo, only in chapter 2"), "assignee_user": me["id"]})
        adm.call("POST", "tasks", {"title": L("Dialoge im Hafen prüfen", "Check the harbour dialogues"), "kind": "pruefen", "assignee_role": "story"})
        adm.call("POST", "tasks", {"title": L("Ist der Absturz mit 0.6-beta noch da?", "Is the crash still there with 0.6-beta?"), "kind": "frage", "assignee_role": "qa"})

    # ---------- Agenten je Entwickler und Aufträge
    for who, agents in (("jonas", (("Jonas-Coder", "entwickler", "claude-code", "claude-sonnet"), (L("Jonas-Prüfer", "Jonas-Reviewer"), "pruefer", "codex", "gpt-5"))),
                        ("lena", (("Lena-Story", "story", "claude-code", "claude-opus"),))):
        c = clients.get(who)
        have = {x["name"] for x in ((c.call("GET", "agents") or {}).get("agents", []) if c else [])}
        for n, r, p, mo in agents:
            if c and n not in have:
                c.call("POST", "agents", {"name": n, "role": r, "provider": p, "model": mo})
    jobs = (adm.call("GET", "jobs") or {}).get("jobs", [])
    if not any("[Demo]" in j["title"] for j in jobs):
        for t, r, pr, st in ((L("[Demo] Speicherstand absichern", "[Demo] Make save games safe"), "entwickler", "hoch", "in_arbeit"), (L("[Demo] Kapitel 2 überarbeiten", "[Demo] Revise chapter 2"), "story", "normal", "offen"),
                             (L("[Demo] Code-Prüfung Hafen-Level", "[Demo] Code review harbour level"), "pruefer", "normal", "pruefen"), (L("[Demo] Figuren-Set Hafen", "[Demo] Harbour character set"), "grafik", "niedrig", "erledigt")):
            r2 = adm.call("POST", "jobs", {"title": t, "body": L("Beispiel-Auftrag für das Wiki.", "Example job for the wiki."), "role": r, "priority": pr})
            if r2 and st != "offen":
                adm.call("PATCH", "jobs/%d" % r2["id"], {"status": st, "result": L("Erledigt laut Agent.", "Done according to the agent.") if st != "in_arbeit" else ""})

    # ---------- Statistik
    for e in ({"kind": "zeit", "minutes": 95, "category": L("Programmierung", "Programming"), "note": L("Speicherstand", "Save game")},
              {"kind": "zeit", "minutes": 140, "category": "Story", "note": L("Kapitel 2", "Chapter 2")},
              {"kind": "verbrauch", "amount": 182000, "unit": "Tokens", "who": "Claude", "note": L("Agenten", "Agents")},
              {"kind": "ausgabe", "amount": 20, "unit": "CHF", "who": L("KI-Abo", "AI subscription"), "note": L("Monatsabo", "Monthly plan")}):
        e["ext_key"] = "demo:%s:%s" % (e["kind"], e.get("note"))
        adm.call("POST", "stats/import", {"entries": [dict(e, source="import")]})

    # ---------- Code-Stand und Audit
    if not (adm.call("GET", "code") or {}).get("snapshots"):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("src/hafen.gd", "extends Node\n\nfunc _ready():\n    print(\"Willkommen im Hafen\")\n\nfunc speichern(pfad):\n    var f = FileAccess.open(pfad, FileAccess.WRITE)\n    f.store_string(JSON.stringify(zustand))\n")
            z.writestr("src/kamera.gd", "extends Camera2D\n\nvar zoom_ziel = 1.0\n")
            z.writestr("README.md", L("# Sternenhafen\nDemo-Projekt.\n", "# Starhaven\nDemo project.\n"))
        adm.call("PUT", "code?commit=a1b2c3d&message=" + L("Hafen-Level", "Harbour-level") + "&date=2026-12-17", raw=buf.getvalue(), ctype="application/zip")
    if not (adm.call("GET", "audits") or {}).get("audits"):
        adm.call("POST", "audits", {"title": L("Sicherheit Hafen-Level", "Security harbour level"), "summary": L("Zwei Funde, einer davon wichtig.", "Two findings, one of them important."), "findings": [
            {"id": "F1", "severity": "hoch", "title": L("Speichern ohne Fehlerprüfung", "Saving without error check"), "summary": L("Datei wird nicht geprüft.", "The file is not checked."), "file": "src/hafen.gd", "line": 8},
            {"id": "F2", "severity": "niedrig", "title": L("Unbenutzte Variable", "Unused variable"), "summary": L("zoom_ziel wird nie gelesen.", "zoom_ziel is never read."), "file": "src/kamera.gd", "line": 3}]})

    # ---------- Testrechner, A.I Testspieler, Gesamtbild
    if not (adm.call("GET", "testrechner") or {}).get("laeufe"):
        adm.call("POST", "testrechner/lauf", {"name": "nacht-1", "status": "laeuft", "rechner": L("Testrechner 1", "Test machine 1"), "soll_s": 600, "build": "0.6-beta"})
        adm.call("POST", "testrechner/probe", {"name": "nacht-1", "proben": [{"t": i * 10, "fps": 55 + (i * 7) % 12, "einheiten": 20 + i} for i in range(30)]})
    # <gw-runde3:demo> Testspieler und Gesamtbild-Wache melden sich (sonst sind Neuer Auftrag und Neu analysieren gesperrt)
    adm.call("POST", "kitest/herzschlag", {"rechner": L("Testrechner 1", "Test machine 1")})
    adm.call("POST", "gesamtbild/herzschlag", {"weg": "api", "name": L("Demo-Wache", "Demo watch"), "modell": "claude-sonnet-5-5"})
    adm.call("POST", "gesamtbild/plan", {"modus": "taeglich", "zeit": "07:00", "zone": "Europe/Zurich"})
    if not (adm.call("GET", "kitest") or {}).get("jobs"):
        adm.call("POST", "kitest", {"title": L("Speichern und Laden im Hafen", "Save and load in the harbour"), "goal": L("Speichere dreimal und lade wieder. Achte auf verlorene Gegenstände.", "Save three times and load again. Watch for lost items."),
                                    "status": "offen"})
    gb = adm.call("GET", "gesamtbild") or {}
    if not gb.get("analyse"):  # <gw-live:demo> geschrieben vom Konto «claude» per --claude: zaehlt als eingebaute Verbindung
        claude_cli(a.data, "POST", "gesamtbild", {"analyse": {"modell": "Demo", "lage": L("Das Hafen-Level ist fast fertig. Offen sind der Absturz beim Speichern (B1) und Kapitel 2 (ST:2).", "The harbour level is almost done. Still open: the crash when saving (B1) and chapter 2 (ST:2)."),
                                                    "in_arbeit": [{"text": L("Speicherstand absichern", "Make save games safe"), "refs": ["J1"]}],
                                                    "offen": [{"text": L("Kamera ruckelt beim Zoomen", "Camera stutters when zooming"), "warum": L("Stört beim Testen", "Disturbs testing")}],
                                                    "naechste_schritte": [{"text": L("Testrunde mit 0.6-beta", "Test round with 0.6-beta"), "warum": L("Absturz prüfen", "Check the crash")}],
                                                    "erledigt": [{"text": L("Figuren-Set Hafen", "Harbour character set")}],
                                                    "vergessen": [{"art": "widerspruch", "text": L("Leistungsheft verlangt 60 Bilder/s, Testrechner misst 55.", "The specification asks for 60 frames/s, the test machine measures 55."),
                                                                   "frage": L("Was gilt nun?", "Which one applies?"), "optionen": [L("60 Bilder/s bleibt", "60 frames/s stays"), L("55 genügt", "55 is enough")]}]}})

    # ---------- Assets und Memory
    if not (adm.call("GET", "assets/items") or {}).get("items"):
        for path, col in (("figuren/waerterin.png", (90, 140, 200)), ("figuren/kapitaen.png", (160, 90, 60)), ("gebaeude/leuchtturm.png", (60, 160, 110))):
            adm.call("PUT", "assets/upload?path=%s&category=%s" % (path, path.split("/")[0].capitalize()), raw=png(160, 120, col), ctype="image/png")
        if "sara" in clients:
            clients["sara"].call("PUT", "assets/upload?path=gebaeude/werft.png&category=Gebaeude&review=1", raw=png(160, 120, (120, 120, 40)), ctype="image/png")
    txt = L("# Notizen zum Hafen\n- Speichern immer mit Prüfung.\n- Texte auf Deutsch und Englisch.\n", "# Harbour notes\n- Always save with a check.\n- Texts in German and English.\n")
    import hashlib
    adm.call("POST", "memory/sync", {"rechner": "Demo-PC", "roots": [{"key": "Claude", "label": L("Claude-Notizen", "Claude notes")}],
                                     "files": [{"path": "Claude/hafen-notizen.md", "content": txt, "sha": hashlib.sha256(txt.encode()).hexdigest()}]})
    # <gw-runde3:demo> eigene Punkte im Generator (einer freigegeben, einer wartet), Portal-Assistent abgeschlossen,
    # zweites Projekt ohne verbundene Agenten (fuer die Bilder der Einrichtungs-Karten)
    if not (adm.call("GET", "agents/eigene") or {}).get("items"):
        adm.call("POST", "agents/eigene", {"liste": "p", "t": L("Speicherstände immer mit Versionsnummer", "Save games always with a version number")})
        adm.call("POST", "agents/eigene", {"liste": "entwickler|c", "t": L("Neue Einstellungen im Optionsmenü dokumentieren", "Document new settings in the options menu")})
        if "jonas" in clients:
            clients["jonas"].call("POST", "agents/eigene", {"liste": "tester|f", "t": L("Controller-Steuerung prüfen", "Check controller input")})
    adm.call("POST", "einrichtung", {"genre": "rts"})
    adm.call("POST", "portal/einrichtung", {"status": "fertig", "schritte": {"aussehen": True, "portal": True, "konto": True, "projekt": True, "team": True}})
    if not any(p["slug"] == "neues-spiel" for p in (adm.call("GET", "projects") or {}).get("projects", [])):
        adm.call("POST", "projects", {"name": L("Neues Spiel", "New game"), "slug": "neues-spiel", "engine": "godot"})
    # <gw-runde4:demo> Übergabe mit Herkunft (HANDOFF.md) und ein Wunsch in der Asset-Werkstatt mit Konzeptbildern
    adm.call("POST", "uebergaben", {"datei": "HANDOFF.md", "ordner": "sternenhafen", "branch": "hafen-speichern", "commit": "a1b2c3d",
                                    "rechner": "Demo-PC", "inhalt": L("## Ziel\nSpeichern im Hafen absichern\n\n## Erledigt\n- Prüfsumme beim Speichern\n\n", "## Goal\nMake saving in the harbour safe\n\n## Done\n- Checksum when saving\n\n") +
                                    L("## Offen\n- Laden alter Spielstände\n\n## Entscheide\n- Spielstände bekommen eine Versionsnummer\n\n", "## Open\n- Loading old save games\n\n## Decisions\n- Save games get a version number\n\n") +
                                    L("## Stolpersteine\n- Testrechner braucht neuen Build\n\n## Nächster Schritt\n- Ladefunktion für Version 1 schreiben\n", "## Pitfalls\n- Test machine needs a new build\n\n## Next step\n- Write the load function for version 1\n")})
    ws = (adm.call("GET", "assets/werkstatt") or {}).get("items") or []
    if not ws:
        it = adm.call("POST", "assets/werkstatt", {"name": L("Anker der Werft", "Shipyard anchor"), "beschreibung": L("Schwerer Eisenanker mit Rost, etwa mannshoch, steht vor der Werft.", "Heavy rusty iron anchor, about as tall as a person, stands in front of the shipyard."),
                                                   "category": "Requisite", "ansichten": ["vorne", "seitlich", "hinten", "oben"]}) or {}
        wid = (it.get("item") or it).get("id")
        if wid:
            for view, col in (("vorne", (110, 120, 130)), ("seitlich", (100, 110, 125)), ("hinten", (95, 105, 120)), ("oben", (120, 125, 135))):
                adm.call("PUT", "assets/upload?werkstatt=%d&filename=%s.png&label=%s&review=1" % (wid, view, view), raw=png(160, 160, col), ctype="image/png")
        adm.call("POST", "assets/werkstatt", {"name": L("Laterne am Steg", "Lantern on the jetty"), "beschreibung": L("Alte Öllaterne, warmes Licht.", "Old oil lantern, warm light."), "category": "Requisite"})
    # <gw-live:demo> Bildschirmfotos am Bug, Aufgaben mit Bildern (Medienordner), Verweisen und Mehrfachwahl, Starter,
    # eingebaute Verbindungen (Storybauer-Brücke; Claude-Konto per --claude). Nur Demodaten.
    bugs = (adm.call("GET", "bugs") or {}).get("bugs", [])
    cam = next((b for b in bugs if "[Demo]" in b["title"] and b.get("severity") == "mittel"), bugs[-1] if bugs else None)
    if cam and not (adm.call("GET", "bugs/%d" % cam["id"]) or {}).get("bug", {}).get("files"):
        for n, (sky, sea, fog) in enumerate((((70, 110, 170), (30, 70, 120), 0.0), ((90, 100, 130), (40, 60, 90), 0.35))):
            adm.call("PUT", "bugs/%d/files?name=%s" % (cam["id"], L("zoom-%d.png", "zoom-%d.png") % (n + 1)), raw=scene(480, 300, sky, sea, fog=fog, seed=n + 3), ctype="image/png")
    for name, sky, sea, fog, sun, tower, seed in (("hafen-zoom.jpg", (70, 110, 170), (30, 70, 120), 0.0, (255, 214, 120), True, 2),
                                                 ("hafen-nebel.jpg", (120, 130, 150), (50, 70, 95), 0.6, (240, 230, 200), True, 5),
                                                 ("hafen-sturm.jpg", (45, 50, 75), (20, 35, 55), 0.0, (200, 200, 220), True, 8),
                                                 ("werft-skizze.jpg", (190, 150, 110), (90, 80, 70), 0.0, (255, 200, 140), False, 4)):
        # Der Medienordner nimmt nur .jpg an; der Inhalt ist ein PNG – Browser erkennen das Bild am Inhalt.
        adm.call("PUT", "media/" + name, raw=scene(640, 400, sky, sea, sun=sun, fog=fog, tower=tower, seed=seed), ctype="image/jpeg")
    ideas = (adm.call("GET", "ideas") or {}).get("ideas", [])
    wetter = next((i for i in ideas if i["title"].startswith(L("Wetter", "Weather"))), None)
    if wetter and not (adm.call("GET", "ideas/%d" % wetter["id"]) or {}).get("idea", {}).get("files"):
        adm.call("PUT", "ideas/%d/files?name=wetter.png" % wetter["id"], raw=scene(480, 300, (120, 130, 150), (50, 70, 95), fog=0.5, seed=6), ctype="image/png")
    tasks = (adm.call("GET", "tasks") or {}).get("tasks", [])
    if cam and not any(t.get("ref") == "demo-kamera" for t in tasks):
        claude_cli(a.data, "POST", "tasks/sync", {"tasks": [
            {"ref": "demo-kamera", "grp": L("Bugs – Grafik", "Bugs – Graphics"), "kind": "entscheid", "position": 1, "assignee_user": me["id"],
             "title": L("Bug %d: Kamera ruckelt – wann beheben?", "Bug %d: camera stutters – when to fix?") % cam["id"],
             "body": L("Tom hat das Ruckeln mit zwei Bildschirmfotos gemeldet. Die Ursache ist bekannt (Zoomstufen werden jedes Bild neu geladen).",
                       "Tom reported the stutter with two screenshots. The cause is known (zoom levels are reloaded every frame)."),
             "options": [L("Sofort, vor 0.7", "Right away, before 0.7"), L("Mit dem neuen Kamerasystem", "With the new camera system"), L("Erst nach der Testrunde", "Only after the test round")],
             "images": [{"file": "hafen-zoom.jpg", "caption": L("So soll der Zoom im Hafen aussehen", "This is how the zoom in the harbour should look")}]},
            {"ref": "demo-wetter", "grp": L("Spielideen", "Game ideas"), "kind": "frage", "position": 2, "multi": True, "link": "#/ideen/%d" % wetter["id"] if wetter else "",
             "title": L("Welche Wetterarten soll der Hafen bekommen?", "Which kinds of weather should the harbour get?"),
             "body": L("Sara hat zwei Stimmungen gemalt. Mehrere Antworten sind möglich.", "Sara painted two moods. Several answers are possible."),
             "options": [L("Nebel", "Fog"), L("Regen", "Rain"), L("Sturm", "Storm"), L("Schnee", "Snow")],
             "images": [{"file": "hafen-nebel.jpg", "caption": L("Nebel am Morgen", "Fog in the morning")}, {"file": "hafen-sturm.jpg", "caption": L("Sturm am Abend", "Storm in the evening")}]},
            {"ref": "demo-werft", "grp": L("Leistungsheft", "Specification"), "kind": "pruefen", "position": 3, "assignee_role": "story", "link": "#/leistungsheft",
             "title": L("Skizze der Werft prüfen", "Check the shipyard sketch"),
             "body": L("Passt die Skizze zum Abschnitt «Hafen-Level» im Leistungsheft?", "Does the sketch match the section “harbour level” in the specification?"),
             "images": [{"file": "werft-skizze.jpg", "caption": L("Erste Skizze der Werft", "First sketch of the shipyard")}]}]})
        crash = next((t for t in tasks if t["title"].startswith(L("Ist der Absturz", "Is the crash"))), None)
        if crash:  # eine erledigte Aufgabe: «wartet auf Claude» im Fortschritt und in der Ansicht «Erledigt»
            adm.call("PATCH", "tasks/%d" % crash["id"], {"status": "erledigt", "note": L("Ja, nach dem dritten Speichern stürzt es noch ab.", "Yes, it still crashes after the third save.")})
    # Starter: Platzhalter-Datei im Unterordner starter des Build-Ordners (nur Demo), damit «Starter herunterladen» erscheint.
    sdir = os.path.join(a.data, "builds", "starter")
    os.makedirs(sdir, exist_ok=True)
    if not any(f.lower().endswith("-starter.exe") for f in os.listdir(sdir)):
        with open(os.path.join(sdir, L("Sternenhafen", "Starhaven") + "-Starter.exe"), "wb") as f:
            f.write(b"MZ demo starter placeholder")
    # Storybauer-Brücke meldet sich (eingebaute Verbindung «Storybauer-Brücke»).
    adm.call("POST", "storybauer/bridge/poll", {"models": [{"id": "claude", "label": "Claude"}]})
    print("Demodaten fertig.")


if __name__ == "__main__":
    main()
