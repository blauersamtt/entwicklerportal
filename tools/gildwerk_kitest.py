#!/usr/bin/env python3
"""Gildwerk A.I Testspieler: Abholer fuer den Testrechner (Beispiel, ohne Zusatzpakete).

Holt freigegebene Testauftraege aus dem Portal (Seite «A.I Testspieler»), laesst sie von deinem Spieler-Befehl spielen und
meldet Ergebnis und Auffaelligkeiten zurueck. Den Zeitplan und die Entscheidung, welcher Auftrag dran ist, haelt das Portal;
dieses Werkzeug fragt nur nach und meldet ein Lebenszeichen.

Einstellungen wie bei tools/gildwerk.py: GILDWERK_URL, GILDWERK_KEY (Agenten-Schluessel eines Admins, kein Spielschluessel),
GILDWERK_PROJECT.

  python gildwerk_kitest.py --cmd "python mein_spieler.py"            einmal nachsehen und spielen
  python gildwerk_kitest.py --dauernd --cmd "python mein_spieler.py"  alle 60 s nachsehen (noetig fuer den Zeitplan)
  python gildwerk_kitest.py --liste                                    Auftraege anzeigen, nichts spielen

Der Spieler-Befehl (--cmd) laeuft einmal je Durchlauf. Er bekommt den Auftrag als JSON auf stdin und in der Umgebung
GILDWERK_KITEST (Pfad einer JSON-Datei): title, goal (Ziel in eigenen Worten), setup (ki, modell, denken, dauer, spiel = die
Spiel-Einstellungen des Projekts), record (was aufzeichnen), durchlauf (Nummer). Er schreibt am Ende ein JSON-Objekt auf
stdout, z. B.:
  {"ergebnis": "gewonnen", "sekunden": 412, "grund": "Ziel erreicht", "werte": {"Punkte": 1200},
   "aktionen": {"schritte": 80, "ok": 77, "abgelehnt": 3, "gruende": {"kein Platz": 3}},
   "notizen": [{"t": 95, "text": "Tür lässt sich zweimal öffnen"}], "fehler": {"zaehler": {"error": 1}, "zeilen": ["..."]},
   "auffaelligkeiten": ["Tür lässt sich zweimal öffnen"]}
ergebnis: gewonnen, erfolg, verloren, unentschieden, abgebrochen, abgestuerzt. Ist die Ausgabe kein JSON, gilt sie als Notiz.
"""
import argparse
import json
import os
import shlex
import socket
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gildwerk import call, agent_en  # noqa: E402  <gw-runde5:lang> Texte fuer das Portal in der Sprache des Projekts

DONE_OK = ("gewonnen", "erfolg")
DECIDED = ("gewonnen", "erfolg", "verloren", "unentschieden")


def play(job, cmd, nr):
    s = job["setup"]
    payload = dict(title=job["title"], goal=job["goal"], setup=s, record=job["record"], durchlauf=nr, id=job["id"])
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
        path = f.name
    env = dict(os.environ, GILDWERK_KITEST=path)
    t0 = time.time()
    try:
        p = subprocess.run(shlex.split(cmd, posix=os.name != "nt"), input=json.dumps(payload, ensure_ascii=False), capture_output=True,
                           text=True, encoding="utf-8", env=env, timeout=int(s.get("dauer") or 900) + 120)
        out, err, code = p.stdout.strip(), p.stderr.strip(), p.returncode
    except subprocess.TimeoutExpired:
        out, err, code = "", "Time limit reached" if agent_en() else "Zeit abgelaufen", -1
    finally:
        try:
            os.remove(path)
        except OSError:
            pass
    try:
        partie = json.loads(out[out.index("{"):]) if "{" in out else None
    except ValueError:
        partie = None
    if not isinstance(partie, dict):
        partie = {"ergebnis": "abgestuerzt" if code else "abgebrochen", "notizen": [x for x in (out[-2000:], err[-2000:]) if x]}
    partie.setdefault("nr", nr)
    partie.setdefault("sekunden", round(time.time() - t0))
    if code and not partie.get("grund"):
        partie["grund"] = ("Command ended with code %s" if agent_en() else "Befehl endete mit Code %s") % code
    return partie


def once(cmd):
    r = call("POST", "kitest/abholen", {"rechner": socket.gethostname()})
    job = r.get("job")
    if not job:
        return False
    print("Auftrag #%d: %s" % (job["id"], job["title"]))
    gespielt = erfolge = entschieden = 0
    for nr in range(1, int(job["setup"].get("durchlaeufe") or 1) + 1):
        if nr > 1 and not call("GET", "kitest/%d" % job["id"]).get("job", {}).get("weiter"):
            print("  abgebrochen oder Zeitfenster zu Ende")
            break
        partie = play(job, cmd, nr)
        gespielt += 1
        erfolge += partie.get("ergebnis") in DONE_OK
        entschieden += partie.get("ergebnis") in DECIDED
        flags = [a for a in partie.pop("auffaelligkeiten", []) if isinstance(a, str)]
        call("POST", "kitest/%d/ergebnis" % job["id"], {"gespielt": gespielt, "erfolge": erfolge, "entschieden": entschieden,
                                                         "partie": partie, "auffaelligkeiten": flags})
        print("  Durchlauf %d: %s, %d Auffaelligkeiten" % (nr, partie.get("ergebnis"), len(flags)))
    call("POST", "kitest/%d/ergebnis" % job["id"], {"status": "fertig", "meldung": ("%d of %d runs played." if agent_en() else "%d von %d Durchläufen gespielt.")
                                                     % (gespielt, job["setup"].get("durchlaeufe") or 1)})
    return True


def beat_forever():
    """<gw-runde3:ktbeat> Herzschlag jede Minute, auch waehrend ein Spiel laeuft: Das Portal zeigt «verbunden» und gibt
    «Neuer Auftrag» und «Jetzt spielen» frei."""
    while True:
        try:
            call("POST", "kitest/herzschlag", {"rechner": socket.gethostname()})
        except BaseException:  # call() beendet bei Fehlern mit SystemExit; der Herzschlag darf den Spieler nie stoppen
            pass
        time.sleep(60)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cmd", help="Spieler-Befehl je Durchlauf")
    ap.add_argument("--dauernd", action="store_true", help="alle 60 s nachsehen, bis Ctrl+C")
    ap.add_argument("--liste", action="store_true", help="Auftraege anzeigen")
    a = ap.parse_args()
    if a.liste:
        for j in call("GET", "kitest")["jobs"]:
            print("#%-4d %-12s %s" % (j["id"], j["status"], j["title"]))
        return
    if not a.cmd:
        ap.error("--cmd fehlt")
    if a.dauernd:
        import threading
        threading.Thread(target=beat_forever, daemon=True).start()
    while True:
        if not once(a.cmd) and not a.dauernd:
            print("Nichts freigegeben.")
        if not a.dauernd:
            return
        time.sleep(60)


if __name__ == "__main__":
    main()
