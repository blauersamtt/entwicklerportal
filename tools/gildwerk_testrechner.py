#!/usr/bin/env python3
"""Gildwerk Testrechner live: startet einen Testlauf und meldet ihn laufend an die Seite «Testrechner» (ohne Zusatzpakete).

  python gildwerk_testrechner.py lauf --cmd "MeinSpiel.exe -benchmark" [--log spiel.log] [--name lauf1] [--soll 300]
        startet den Befehl, liest Messpunkte aus seiner Ausgabe bzw. der Protokolldatei, meldet sie alle 10 Sekunden
        und am Ende Status, Dauer und gezaehlte Fehler. Status: fertig (Code 0, keine «fatal»-Zeilen), fehler, abgebrochen.
  python gildwerk_testrechner.py melden --name lauf1 --status fertig --ergebnis "ok"     einzelne Meldung (fuer eigene Skripte)
  python gildwerk_testrechner.py probe --name lauf1 --t 30 --fps 58.5 --einheiten 120   einen Messpunkt melden
  python gildwerk_testrechner.py liste                                                  letzte Laeufe anzeigen
  python gildwerk_testrechner.py auswerten spiel.log                                    Protokoll auswerten, nichts melden

Messpunkte: Zeilen mit t=, fps=, einheiten= (oder units=), haenger= (oder stalls=), z. B. «PERF t=30 fps=58.5 einheiten=120
haenger=0», oder JSON-Zeilen {"t": 30, "fps": 58.5}. Eigene Form mit --muster und benannten Gruppen (?P<t>…)(?P<fps>…).
Fehler: gezaehlt werden Zeilen mit «fatal», «error» und «warning» (eigene mit --fehler name=Regex, mehrfach).
--dry-run: laeuft wie echt, meldet aber nichts und zeigt die Meldungen an. Ein Fehler beim Melden haelt den Test nie an.

Einstellungen wie bei tools/gildwerk.py: GILDWERK_URL, GILDWERK_KEY (auch Agenten-Schluessel; Konto mit Schreibrecht auf «Testrechner», kein Admin), GILDWERK_PROJECT, sonst
~/.gildwerk/config.json.
"""
import argparse
import datetime
import json
import os
import re
import shlex
import subprocess
import sys
import threading
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gildwerk_config as gc  # noqa: E402
from gildwerk_config import t  # noqa: E402

HELP_EN = """Gildwerk test machine live: starts a test run and reports it continuously to the «Test machine» page (stdlib only).

  python gildwerk_testrechner.py lauf --cmd "MyGame.exe -benchmark" [--log game.log] [--name run1] [--soll 300]
        starts the command, reads measurements from its output or the log file, reports them every 10 seconds and
        at the end status, duration and counted errors. Status: fertig (code 0, no «fatal» lines), fehler, abgebrochen.
  python gildwerk_testrechner.py melden --name run1 --status fertig --ergebnis "ok"      single report (for own scripts)
  python gildwerk_testrechner.py probe --name run1 --t 30 --fps 58.5 --einheiten 120     report one measurement
  python gildwerk_testrechner.py liste                                                   show recent runs
  python gildwerk_testrechner.py auswerten game.log                                      evaluate a log, report nothing

Measurements: lines with t=, fps=, einheiten= (or units=), haenger= (or stalls=), e.g. «PERF t=30 fps=58.5 units=120
stalls=0», or JSON lines {"t": 30, "fps": 58.5}. Own format with --muster and named groups (?P<t>…)(?P<fps>…).
Errors: lines with «fatal», «error» and «warning» are counted (own ones with --fehler name=regex, repeatable).
--dry-run: runs for real but reports nothing and shows the reports instead. A reporting error never stops the test.

Settings as for tools/gildwerk.py: GILDWERK_URL, GILDWERK_KEY (agent key too; account with write access to "Test machine", no admin), GILDWERK_PROJECT, else
~/.gildwerk/config.json.
"""
KV = re.compile(r"\b(t|fps|einheiten|units|haenger|stalls)\s*[=:]\s*(-?\d+(?:\.\d+)?)", re.I)
ALIAS = {"units": "einheiten", "stalls": "haenger"}
DEFAULT_ERRORS = [("fatal", r"\bfatal\b"), ("error", r"\berror\b"), ("warning", r"\bwarning\b")]


class Portal:
    """Meldet; nach dem ersten Fehler wird fuer diesen Lauf nicht mehr gemeldet (der Test laeuft weiter)."""

    def __init__(self, dry):
        self.dry, self.active = dry, True

    def post(self, path, body):
        if self.dry:
            print("[dry-run] POST %s %s" % (path, json.dumps(body, ensure_ascii=False)[:300]), flush=True)
            return True
        if not self.active:
            return False
        try:
            gc.request("POST", path, body, timeout=30)
            return True
        except gc.GildwerkError as e:
            print(t("Portal: Meldungen fuer diesen Lauf abgeschaltet (%s).", "Portal: reports switched off for this run (%s).") % e, flush=True)
            self.active = False
            return False


class Reader:
    """Sammelt Messpunkte und Fehlerzahlen aus Textzeilen."""

    def __init__(self, muster, fehler):
        self.rx = re.compile(muster) if muster else None
        self.err = [(n, re.compile(r, re.I)) for n, r in fehler]
        self.probes, self.counts, self.lines = {}, {n: 0 for n, _ in self.err}, 0
        self.t0 = time.time()

    def feed(self, line):
        self.lines += 1
        for n, rx in self.err:
            if rx.search(line):
                self.counts[n] += 1
        p = None
        if self.rx:
            m = self.rx.search(line)
            if m:
                p = {k: v for k, v in m.groupdict().items() if v is not None}
        elif line.lstrip().startswith("{") and '"fps"' in line:
            try:
                o = json.loads(line)
                p = {k: o.get(k) for k in ("t", "fps", "einheiten", "units", "haenger", "stalls") if o.get(k) is not None}
            except ValueError:
                p = None
        else:
            found = KV.findall(line)
            if found and any(k.lower() == "fps" for k, _ in found):
                p = {k.lower(): v for k, v in found}
        if not p or p.get("fps") is None:
            return
        try:
            probe = {ALIAS.get(k, k): float(v) for k, v in p.items()}
        except (TypeError, ValueError):
            return
        probe.setdefault("t", round(time.time() - self.t0, 1))
        self.probes[probe["t"]] = probe

    def summary(self):
        fps = [p["fps"] for p in self.probes.values()]
        return {"messpunkte": len(self.probes), "fps_mittel": round(sum(fps) / len(fps), 1) if fps else None,
                "fps_tiefst": min(fps) if fps else None, "fehler": self.counts, "zeilen": self.lines}


def tail(path, reader, stop):
    """Liest eine wachsende Protokolldatei mit, bis stop gesetzt ist (und dann noch den Rest)."""
    pos, waited = 0, 0
    while not os.path.exists(path):
        if stop.is_set() or waited > 600:
            return
        time.sleep(0.5)
        waited += 1
    while True:
        try:
            with open(path, encoding="utf-8", errors="replace") as f:
                if os.path.getsize(path) < pos:
                    pos = 0  # Datei neu angelegt
                f.seek(pos)
                for line in f:
                    reader.feed(line)
                pos = f.tell()
        except OSError:
            pass
        if stop.is_set():
            return
        time.sleep(1)


def run_name(a):
    name = a.name or "lauf_%s" % datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    if not re.fullmatch(r"[0-9A-Za-z][0-9A-Za-z_.-]{0,79}", name):
        sys.exit(t("--name: Buchstaben, Ziffern, _ . - (hoechstens 80 Zeichen).", "--name: letters, digits, _ . - (at most 80 characters)."))
    return name


def errors_arg(specs):
    out = []
    for s in specs or []:
        n, _, rx = s.partition("=")
        if not re.fullmatch(r"[a-z_]{1,20}", n) or not rx:
            sys.exit(t("--fehler name=Regex (name: a-z und _, bis 20 Zeichen)", "--fehler name=regex (name: a-z and _, up to 20 characters)"))
        try:
            re.compile(rx)
        except re.error as e:
            sys.exit(t("--fehler: Regex ungueltig: %s", "--fehler: invalid regex: %s") % e)
        out.append((n, rx))
    return out or DEFAULT_ERRORS


def cmd_lauf(a):
    name = run_name(a)
    if a.muster:
        try:
            re.compile(a.muster)
        except re.error as e:
            sys.exit(t("--muster ungueltig: %s", "--muster invalid: %s") % e)
    reader = Reader(a.muster, errors_arg(a.fehler))
    portal = Portal(a.dry_run)
    body = {"name": name, "status": "laeuft", "rechner": a.rechner or gc.worker_name(), "optionen": a.cmd[:300],
            "start": datetime.datetime.now().strftime("%Y-%m-%d %H:%M")}
    for k in ("paket", "build", "karte", "hinweis"):
        if getattr(a, k):
            body[k] = getattr(a, k)
    if a.soll:
        body["soll_s"] = a.soll
    if portal.post("testrechner/lauf", body):
        print(t("Lauf «%s» gemeldet.", "Run «%s» reported.") % name, flush=True)
    sent = set()

    def push():
        new = [reader.probes[k] for k in sorted(reader.probes) if k not in sent]
        for i in range(0, len(new), 200):
            chunk = new[i:i + 200]
            if portal.post("testrechner/probe", {"name": name, "proben": chunk}):
                sent.update(p["t"] for p in chunk)

    t0 = time.time()
    limit = a.zeit or ((a.soll + 180) if a.soll else 0)
    try:
        argv = a.cmd if os.name == "nt" else shlex.split(a.cmd)
        proc = subprocess.Popen(argv, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace", bufsize=1)
    except OSError as e:
        portal.post("testrechner/lauf", {"name": name, "status": "fehler", "ergebnis": "Start fehlgeschlagen", "hinweis": str(e)[:300]})
        sys.exit(t("Befehl konnte nicht gestartet werden: %s", "Command could not be started: %s") % e)
    stop = threading.Event()
    log_thread = threading.Thread(target=tail, args=(a.log, reader, stop), daemon=True) if a.log else None
    if log_thread:
        log_thread.start()

    def pump():
        for line in proc.stdout:
            if not a.still:
                sys.stdout.write(line)
            if not a.log:
                reader.feed(line)

    out_thread = threading.Thread(target=pump, daemon=True)
    out_thread.start()
    status, last = None, time.time()
    try:
        while proc.poll() is None:
            time.sleep(0.5)
            if limit and time.time() - t0 > limit:
                proc.kill()
                status = "abgebrochen"
                print(t("Zeitlimit von %d s erreicht, Lauf beendet.", "Time limit of %d s reached, run stopped.") % limit, flush=True)
                break
            if time.time() - last >= a.intervall:
                push()
                last = time.time()
    except KeyboardInterrupt:
        proc.kill()
        status = "abgebrochen"
    proc.wait()
    out_thread.join(5)
    stop.set()
    if log_thread:
        log_thread.join(10)
    push()
    s = reader.summary()
    code = proc.returncode
    if status is None:
        status = "fertig" if code == 0 and not s["fehler"].get("fatal") else "fehler"
    dauer = round(time.time() - t0)
    final = {"name": name, "status": status, "dauer_s": dauer, "ergebnis": ("code %s" % code) if status != "abgebrochen" else "abgebrochen",
             "fehler": s["fehler"]}
    if s["fps_mittel"] is not None:
        final["werte"] = {"FPS Mittel": s["fps_mittel"], "FPS tiefst": s["fps_tiefst"]}
    portal.post("testrechner/lauf", final)
    print(t("Lauf «%s»: %s nach %d s, %d Messpunkte, Fehler %s", "Run «%s»: %s after %d s, %d measurements, errors %s")
          % (name, status, dauer, s["messpunkte"], ", ".join("%s=%d" % kv for kv in s["fehler"].items())), flush=True)
    sys.exit(0 if status == "fertig" else 1)


def cmd_melden(a):
    body = {"name": run_name(a)}
    for k in ("status", "ergebnis", "hinweis", "paket", "build", "karte", "rechner", "optionen"):
        if getattr(a, k, None) is not None:
            body[k] = getattr(a, k)
    if a.dauer is not None:
        body["dauer_s"] = a.dauer
    if a.soll:
        body["soll_s"] = a.soll
    if a.wert:
        body["werte"] = {}
        for w in a.wert:
            k, _, v = w.partition("=")
            try:
                body["werte"][k.strip()] = float(v)
            except ValueError:
                sys.exit(t("--wert name=Zahl", "--wert name=number"))
    if a.dry_run:
        print("[dry-run] POST testrechner/lauf " + json.dumps(body, ensure_ascii=False))
        return
    r = gc.request("POST", "testrechner/lauf", body)
    print(t("Gemeldet: %s ist %s", "Reported: %s is %s") % (r.get("name"), r.get("status")))


def cmd_probe(a):
    p = {k: getattr(a, k) for k in ("t", "fps", "einheiten", "haenger") if getattr(a, k) is not None}
    body = {"name": run_name(a), "proben": [p]}
    if a.dry_run:
        print("[dry-run] POST testrechner/probe " + json.dumps(body, ensure_ascii=False))
        return
    r = gc.request("POST", "testrechner/probe", body)
    print(t("Messpunkt gemeldet (%d im Lauf).", "Measurement reported (%d in the run).") % r.get("samples", 0))


def cmd_liste(_a):
    runs = gc.request("GET", "testrechner").get("runs") or []
    if not runs:
        print(t("Noch keine Laeufe.", "No runs yet."))
    for r in runs:
        fps = (r.get("fps") or {}).get("avg")
        print("%-30s %-11s %-17s %s" % (r["name"], r["status"], (r.get("started_at") or "")[:16], ("%s fps" % fps) if fps is not None else ""))


def cmd_auswerten(a):
    if not os.path.isfile(a.datei):
        sys.exit(t("Datei nicht gefunden: %s", "File not found: %s") % a.datei)
    reader = Reader(a.muster, errors_arg(a.fehler))
    with open(a.datei, encoding="utf-8", errors="replace") as f:
        for line in f:
            reader.feed(line)
    print(json.dumps(reader.summary(), ensure_ascii=False, indent=1))


def main():
    gc.utf8_console()
    gc.lang_from_argv()
    ap = argparse.ArgumentParser(prog="gildwerk_testrechner", description=HELP_EN if gc.lang() == "en" else __doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    gc.add_lang_arg(ap)
    sub = ap.add_subparsers(dest="action", required=True)

    def common(p, name_required=False):
        p.add_argument("--name", required=name_required, help=t("Name des Laufs (Buchstaben, Ziffern, _ . -)", "name of the run (letters, digits, _ . -)"))
        p.add_argument("--dry-run", action="store_true", help=t("nichts melden, nur anzeigen", "report nothing, show only"))

    p = sub.add_parser("lauf", help=t("Testlauf starten und live melden", "start a test run and report it live"))
    common(p)
    p.add_argument("--cmd", required=True, help=t("Befehl des Testlaufs", "command of the test run"))
    p.add_argument("--log", help=t("Protokolldatei mitlesen statt der Ausgabe", "follow this log file instead of the output"))
    p.add_argument("--muster", help=t("Regex mit Gruppen t, fps, einheiten, haenger", "regex with groups t, fps, einheiten, haenger"))
    p.add_argument("--fehler", action="append", help=t("name=Regex zum Zaehlen (mehrfach)", "name=regex to count (repeatable)"))
    p.add_argument("--soll", type=int, default=0, help=t("geplante Dauer in Sekunden", "planned duration in seconds"))
    p.add_argument("--zeit", type=int, default=0, help=t("hoechstens so viele Sekunden, dann abbrechen", "at most this many seconds, then stop"))
    p.add_argument("--intervall", type=int, default=10, help=t("Sekunden zwischen Meldungen", "seconds between reports"))
    for k in ("rechner", "paket", "build", "karte", "hinweis"):
        p.add_argument("--" + k)
    p.add_argument("--still", action="store_true", help=t("Ausgabe des Befehls nicht anzeigen", "do not show the command output"))
    p = sub.add_parser("melden", help=t("eine Meldung zu einem Lauf", "one report for a run"))
    common(p, True)
    p.add_argument("--status", choices=("laeuft", "fertig", "fehler", "abgebrochen"))
    for k in ("ergebnis", "hinweis", "paket", "build", "karte", "rechner", "optionen"):
        p.add_argument("--" + k)
    p.add_argument("--dauer", type=int); p.add_argument("--soll", type=int, default=0)
    p.add_argument("--wert", action="append", help=t("name=Zahl (mehrfach)", "name=number (repeatable)"))
    p = sub.add_parser("probe", help=t("einen Messpunkt melden", "report one measurement"))
    common(p, True)
    p.add_argument("--t", type=float, required=True); p.add_argument("--fps", type=float)
    p.add_argument("--einheiten", "--units", dest="einheiten", type=float); p.add_argument("--haenger", "--stalls", dest="haenger", type=float)
    sub.add_parser("liste", help=t("letzte Laeufe", "recent runs"))
    p = sub.add_parser("auswerten", help=t("Protokoll auswerten (nichts melden)", "evaluate a log (report nothing)"))
    p.add_argument("datei"); p.add_argument("--muster"); p.add_argument("--fehler", action="append")
    a = ap.parse_args()
    try:
        {"lauf": cmd_lauf, "melden": cmd_melden, "probe": cmd_probe, "liste": cmd_liste, "auswerten": cmd_auswerten}[a.action](a)
    except gc.GildwerkError as e:
        sys.exit(str(e))


if __name__ == "__main__":
    main()
