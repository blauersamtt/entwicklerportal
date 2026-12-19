#!/usr/bin/env python3
"""Massen-Demodaten fuer Last- und Darstellungstests (nur Python-Standardbibliothek, fester Seed, wiederholbar).

  python tools/last_demo.py --data <Datenordner eines TEST-Portals> --stufe S|M|L [--seed 42] --testportal

Stufen (Gildwerk-Begriffe in Klammern):
  S: 100 Kunden (Konten), 1'000 Beitraege (Bugs, Ideen, Kommentare, Chat), 5'000 Buchungen (Statistik-Buch «ledger»)
  M: 10'000 / 100'000 / 500'000
  L: 100'000 / 1'000'000 / 5'000'000

- Schreibt direkt in <Datenordner>/portal.db (Hauptprojekt). Das Portal muss die Datenbank vorher einmal angelegt haben
  (einmal mit leerem K9_DATA starten) und sollte waehrend des Fuellens gestoppt sein.
- Verteilung: wenige sehr grosse Kunden, viele kleine (Zipf), Historie ueber 4 Jahre (2023-01-01 bis 2026-12-17).
- Randfaelle: Umlaute, Emojis, sehr lange Texte, leere Felder, Duplikate, Storno (geloeschte Buchung),
  Rueckerstattung (negativer Betrag), Rundung (x.xx5, 1/3), Waehrungen (CHF, EUR, USD, JPY), Zeitzonen je Konto.
- Demo-Konten heissen demo00001 ...; alle teilen ein zufaelliges, nirgends ausgegebenes Passwort (nicht anmeldbar).
  Zum Anmelden die normalen Testkonten verwenden.
- Am Ende schreibt das Skript <Datenordner>/last_demo_summen.json: Soll-Summen je Waehrung (in ganzen Rappen gerechnet)
  und Anzahlen, damit sich spaeter pruefen laesst, ob etwas verloren ging oder doppelt ist.
Nie gegen ein echtes Portal laufen lassen: ohne --testportal bricht das Skript ab, ebenso wenn schon mehr als
20 Konten ohne Demo-Namen vorhanden sind.
"""
import argparse
import bisect
import hashlib
import json
import os
import random
import secrets
import sqlite3
import sys
import time
from datetime import datetime, timedelta, timezone

STUFEN = {"S": (100, 1_000, 5_000), "M": (10_000, 100_000, 500_000), "L": (100_000, 1_000_000, 5_000_000)}
START = datetime(2023, 1, 1, tzinfo=timezone.utc)
SPAN = (datetime(2026, 12, 17, tzinfo=timezone.utc) - START).total_seconds()
VORNAMEN = ["Mia", "Noah", "Léa", "Jürg", "Zoë", "Björn", "Ané", "Søren", "Çelik", "Łukasz", "Ольга", "李", "Ömer", "Märta", "Élodie", "Kai"]
NACHNAMEN = ["Müller", "Meier", "Schärer", "Brändli", "Nguyễn", "O'Brien", "Gößwein", "Zürcher", "Dvořák", "García", "Ström", "Øster"]
EMOJI = ["🐉", "🔥", "✨", "🎮", "🐞", "💡", "👍🏽", "🇨🇭", "😅", "👨‍👩‍👧"]
ZONEN = ["Europe/Zurich", "America/Los_Angeles", "Asia/Tokyo", "Pacific/Kiritimati", "America/St_Johns", "UTC", ""]
WAEHRUNG = [("CHF", 0.6), ("EUR", 0.25), ("USD", 0.12), ("JPY", 0.03)]
WOERTER = ("Drache Schwert Level Absturz Menü Speicherstand Kamera Boss Inventar Händler Brücke Nebel Quest Sprung Grafik "
           "Ton Steuerung Übersetzung Höhle Schlüssel Gegner Truhe Karte").split()


def ts(r, lo=0.0, hi=1.0):
    """Zeitpunkt in der Historie, haeufiger in juengerer Zeit."""
    x = lo + (hi - lo) * (r.random() ** 0.6)
    return (START + timedelta(seconds=SPAN * x)).strftime("%Y-%m-%dT%H:%M:%SZ")


def satz(r, n=None):
    n = n or r.randint(3, 12)
    s = " ".join(r.choice(WOERTER) for _ in range(n))
    if r.random() < 0.15:
        s += " " + r.choice(EMOJI)
    return s[0].upper() + s[1:]


def text(r):
    p = r.random()
    if p < 0.05:
        return ""  # leeres Feld
    if p < 0.07:
        return ("Sehr langer Text mit Umlauten äöü ÄÖÜ und Emoji 🐉. " * 400)[:20000]
    return "\n".join(satz(r) for _ in range(r.randint(1, 4)))


class Zipf:
    """Wenige sehr grosse Kunden, viele kleine: Ziehen mit Gewicht 1/rang^s."""

    def __init__(self, n, s=1.1):
        acc, self.cum = 0.0, []
        for k in range(1, n + 1):
            acc += 1.0 / k ** s
            self.cum.append(acc)
        self.total = acc

    def pick(self, r):
        return min(bisect.bisect_left(self.cum, r.random() * self.total), len(self.cum) - 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--data", required=True)
    ap.add_argument("--stufe", required=True, choices=sorted(STUFEN))
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--testportal", action="store_true", help="bestaetigt: das ist ein Testportal ohne echte Daten")
    a = ap.parse_args()
    if not a.testportal:
        sys.exit("Abbruch: nur fuer Testportale. Mit --testportal bestaetigen.")
    path = os.path.join(a.data, "portal.db")
    if not os.path.isfile(path):
        sys.exit("Keine portal.db in %s: Portal einmal mit diesem Datenordner starten." % a.data)
    n_kunden, n_beitraege, n_buchungen = STUFEN[a.stufe]
    r = random.Random(a.seed)
    con = sqlite3.connect(path, isolation_level=None)
    con.execute("PRAGMA synchronous=OFF")
    fremde = con.execute("SELECT COUNT(*) FROM users WHERE username NOT LIKE 'demo%'").fetchone()[0]
    if fremde > 20:
        sys.exit("Abbruch: %d Konten ohne Demo-Namen gefunden, das sieht nicht nach einem Testportal aus." % fremde)
    if con.execute("SELECT COUNT(*) FROM users WHERE username LIKE 'demo%'").fetchone()[0]:
        sys.exit("Abbruch: Demo-Daten sind schon da. Fuer einen neuen Lauf einen leeren Datenordner nehmen.")
    t0 = time.time()
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", secrets.token_bytes(24), bytes.fromhex(salt), 1000).hex()  # nicht anmeldbar
    con.execute("BEGIN")
    first_uid = con.execute("SELECT COALESCE(MAX(id),0) FROM users").fetchone()[0] + 1
    users = []
    for i in range(n_kunden):
        vn, nn = r.choice(VORNAMEN), r.choice(NACHNAMEN)
        disp = "%s %s" % (vn, nn)
        if i % 97 == 5:
            disp = (disp + " von und zu Hohenzollern-Sigmaringen-Überlänge ") * 3  # sehr lang (wird auf 40 gekuerzt wie im Portal)
        if i % 89 == 7:
            disp = disp + " " + r.choice(EMOJI)
        if i % 113 == 9:
            disp = "Mia Müller"  # doppelter Anzeigename
        users.append(("demo%06d" % (i + 1), disp[:40].strip() or "Demo", salt, digest, "member", ts(r, 0, 0.3), "*",
                      r.choice(ZONEN), "%s.%d@demo.invalid" % (vn.lower(), i)))
    con.executemany("INSERT INTO users (username, display_name, salt, pw_hash, role, created_at, pages, timezone, email) VALUES (?,?,?,?,?,?,?,?,?)", users)
    uids = list(range(first_uid, first_uid + n_kunden))
    z = Zipf(n_kunden)
    build = con.execute("SELECT id FROM builds ORDER BY id LIMIT 1").fetchone()
    build_id = build[0] if build else con.execute("INSERT INTO builds (label, created_at) VALUES ('demo-1', ?)", (ts(r),)).lastrowid
    chan = con.execute("SELECT id FROM channels ORDER BY id LIMIT 1").fetchone()[0]
    # Beitraege: 30 % Bugs, 15 % Ideen, 35 % Kommentare, 20 % Chat
    n_bugs, n_ideen, n_chat = int(n_beitraege * 0.30), int(n_beitraege * 0.15), int(n_beitraege * 0.20)
    n_komm = n_beitraege - n_bugs - n_ideen - n_chat
    sev = ("blocker", "hoch", "mittel", "niedrig")
    bst = ("neu", "bestaetigt", "in_arbeit", "behoben", "geschlossen")
    ist = ("neu", "diskussion", "geplant", "umgesetzt")
    first_bug = con.execute("SELECT COALESCE(MAX(id),0) FROM bugs").fetchone()[0] + 1
    first_idea = con.execute("SELECT COALESCE(MAX(id),0) FROM ideas").fetchone()[0] + 1

    def batch(sql, gen, total, size=20000):
        buf = []
        for row in gen(total):
            buf.append(row)
            if len(buf) >= size:
                con.executemany(sql, buf)
                buf.clear()
        if buf:
            con.executemany(sql, buf)

    def bugs(n):
        for i in range(n):
            c = ts(r)
            dup = first_bug if (i % 50 == 0 and i) else None  # Duplikate: gleicher Titel, als duplikat markiert
            title = "Absturz beim Speichern" if i % 50 == 0 else satz(r)
            yield (title[:120], text(r), text(r), "", build_id, r.choice(sev), "", "duplikat" if dup else r.choice(bst), uids[z.pick(r)], c, c, dup)

    def ideen(n):
        for _ in range(n):
            c = ts(r)
            yield (satz(r)[:120], text(r), r.choice(["", "Gameplay", "Grafik", "Story 🐉"]), r.choice(ist), uids[z.pick(r)], c, c)

    def komm(n):
        for _ in range(n):
            if r.random() < 0.7:
                yield ("bug", first_bug + int(r.random() ** 2 * n_bugs), uids[z.pick(r)], text(r) or "👍", ts(r))
            else:
                yield ("idea", first_idea + int(r.random() ** 2 * n_ideen), uids[z.pick(r)], text(r) or "👍", ts(r))

    def chat(n):
        for _ in range(n):
            yield (chan, uids[z.pick(r)], text(r) or "…", ts(r))

    batch("INSERT INTO bugs (title, description, steps, expected, build_id, severity, area, status, user_id, created_at, updated_at, dup_of) "
          "VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", bugs, n_bugs)
    batch("INSERT INTO ideas (title, body, category, status, user_id, created_at, updated_at) VALUES (?,?,?,?,?,?,?)", ideen, n_ideen)
    batch("INSERT INTO comments (kind, ref_id, user_id, body, created_at) VALUES (?,?,?,?,?)", komm, n_komm)
    batch("INSERT INTO messages (channel_id, user_id, body, created_at) VALUES (?,?,?,?)", chat, n_chat)
    # Buchungen: 70 % Zeit, 15 % Verbrauch, 15 % Ausgaben (davon Storno und Rueckerstattung)
    soll = {"zeit_minuten_hundertstel": 0, "ausgaben_rappen": {}, "verbrauch_rappen": {}, "storniert": 0, "rueckerstattungen": 0}
    first_led = con.execute("SELECT COALESCE(MAX(id),0) FROM ledger").fetchone()[0] + 1

    def buchungen(n):
        for i in range(n):
            c = ts(r)
            uid = uids[z.pick(r)]
            p = r.random()
            if p < 0.70:
                mins = r.choice([1 / 3, 0.005, 0.015, 59.995]) if i % 211 == 0 else r.expovariate(1 / 45)
                mins = min(round(mins, 2), 1440.0)
                soll["zeit_minuten_hundertstel"] += int(round(mins * 100))
                yield ("zeit", "mitarbeiter", "", uid, r.choice(["testen", "entwickeln", "story"]), c[:10], c, "", mins, 0.0, "", "manuell", "", None, "", c)
                continue
            kind = "verbrauch" if p < 0.85 else "ausgabe"
            unit = r.choices([w for w, _ in WAEHRUNG], [g for _, g in WAEHRUNG])[0]
            raw = "%.3f" % (r.paretovariate(1.3) * (300 if unit == "JPY" else 3))
            if i % 197 == 0:
                raw = r.choice(["0.005", "0.015", "2.675", "1000000", "0.333"])  # Rundungs-Randfaelle, sehr gross
            amt = round(float(raw), 2)  # wie ledger_fields
            note, deleted = "", None
            if kind == "ausgabe" and i % 53 == 0:
                amt, note = -amt, "Rückerstattung"
                soll["rueckerstattungen"] += 1
            if kind == "ausgabe" and i % 71 == 0:
                deleted, note = c, "Storno"
                soll["storniert"] += 1
            bucket = soll["ausgaben_rappen" if kind == "ausgabe" else "verbrauch_rappen"]
            if not deleted:
                bucket[unit] = bucket.get(unit, 0) + int(round(amt * 100))
            who = r.choice(["Claude", "Anbieter AG", "Ünicode GmbH 🐉", "OpenAI"])
            yield (kind, "ki", who, uid, "", c[:10], "", "", 0.0, amt, unit, "manuell", "", deleted, note, c)

    batch("INSERT INTO ledger (kind, actor, who, user_id, category, day, started_at, ended_at, minutes, amount, unit, source, ext_key, deleted_at, note, created_at) "
          "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", buchungen, n_buchungen)
    con.execute("COMMIT")
    soll.update({"stufe": a.stufe, "seed": a.seed, "kunden": n_kunden, "bugs": n_bugs, "ideen": n_ideen, "kommentare": n_komm, "chat": n_chat,
                 "buchungen": n_buchungen, "erste_buchung_id": first_led, "erstes_konto_id": first_uid, "sekunden": round(time.time() - t0, 1)})
    with open(os.path.join(a.data, "last_demo_summen.json"), "w", encoding="utf-8") as f:
        json.dump(soll, f, ensure_ascii=False, indent=1)
    print("Stufe %s fertig in %.1f s: %d Kunden, %d Beitraege, %d Buchungen" % (a.stufe, time.time() - t0, n_kunden, n_beitraege, n_buchungen))


if __name__ == "__main__":
    main()
