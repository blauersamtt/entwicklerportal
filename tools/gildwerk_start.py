#!/usr/bin/env python3
"""Gildwerk-Starter: startet ein Werkzeug mit den gespeicherten Einstellungen (~/.gildwerk/config.json).

Die Startskripte des Installers (start-runner.cmd, start-runner.sh …) und die geplanten Aufgaben rufen nur dieses
Skript auf. So stehen Befehle mit Anfuehrungszeichen (z. B. «claude -p») nur in der Einstellungsdatei und nicht in
Skripten, und der Schluessel steht nie in einer Befehlszeile.

  python gildwerk_start.py runner                Runner: Auftraege holen, vom Agenten erledigen lassen
  python gildwerk_start.py bruecke               Storybauer-Bruecke
  python gildwerk_start.py testspieler           A.I Testspieler-Abholer
  python gildwerk_start.py memory                Memory-Abgleich (jede Minute)
  python gildwerk_start.py ki-verbrauch          KI-Verbrauch einmal melden
  python gildwerk_start.py gesamtbild            Gesamtbild-Wache
  python gildwerk_start.py testrechner           einen Testlauf starten und live melden
  python gildwerk_start.py status                Lagebild des Projekts anzeigen

  --waechter        nach einem Absturz oder Verbindungsfehler neu starten (fuer geplante Aufgaben und Dienste)
  --protokoll DATEI Ausgabe in eine Datei schreiben (Vorgabe fuer Dienste: ~/.gildwerk/logs/<werkzeug>.log)
  --dry-run         nur zeigen, welcher Befehl laufen wuerde
  Alles nach «--» geht unveraendert an das Werkzeug, z. B.: python gildwerk_start.py runner -- --once
"""
import argparse
import datetime
import os
import shlex
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gildwerk_config as gc  # noqa: E402
from gildwerk_config import t  # noqa: E402

HELP_EN = """Gildwerk starter: starts a tool with the saved settings (~/.gildwerk/config.json).

The start scripts of the installer (start-runner.cmd, start-runner.sh …) and the scheduled tasks only call this
script. Commands with quotes (e.g. «claude -p») live in the settings file, not in scripts, and the key never appears
on a command line.

  python gildwerk_start.py runner                runner: fetch jobs, let the agent do them
  python gildwerk_start.py bruecke               story builder bridge
  python gildwerk_start.py testspieler           AI test player pickup
  python gildwerk_start.py memory                memory sync (every minute)
  python gildwerk_start.py ki-verbrauch          report AI usage once
  python gildwerk_start.py gesamtbild            overview watcher
  python gildwerk_start.py testrechner           start one test run and report it live
  python gildwerk_start.py status                show the project status

  --waechter        restart after a crash or connection error (for scheduled tasks and services)
  --protokoll FILE  write the output to a file (default for services: ~/.gildwerk/logs/<tool>.log)
  --dry-run         only show which command would run
  Everything after «--» goes to the tool unchanged, e.g.: python gildwerk_start.py runner -- --once
"""
ONE_SHOT = ("ki-verbrauch", "testrechner", "status")
MAX_LOG = 5 << 20


def need(s, field, tool):
    v = s.get(field)
    if v in (None, "", []):
        raise gc.GildwerkError(t("Fuer «%s» fehlt die Einstellung «%s». Setzen: python gildwerk_config.py setzen %s.%s \"…\" (oder neu einrichten)",
                                 "Setting «%s» is missing «%s». Set it: python gildwerk_config.py setzen %s.%s \"…\" (or set up again)")
                               % (tool, field, tool, field))
    return v


def as_list(v):
    if isinstance(v, list):
        return [str(x) for x in v if str(x).strip()]
    return [x.strip() for x in str(v or "").split(";") if x.strip()]


def build(tool):
    """(Programm-Argumente, Arbeitsordner) aus den Einstellungen."""
    s = gc.tool_settings(tool)
    py = [sys.executable, "-u"]
    w = lambda n: os.path.join(HERE, n)
    name = gc.worker_name()
    if tool == "status":
        return py + [w("gildwerk.py"), "status"], None
    if tool == "runner":
        argv = py + [w("gildwerk.py"), "run", "--cmd", need(s, "cmd", tool), "--worker", s.get("worker") or name]
        if s.get("role"):
            argv += ["--role", s["role"]]
        for k in ("interval", "timeout"):
            if s.get(k):
                argv += ["--" + k, str(s[k])]
        return argv, s.get("ordner")
    if tool == "bruecke":
        argv = py + [w("gildwerk.py"), "storybauer"]
        for b in as_list(need(s, "bots", tool)):
            argv += ["--bot", b]
        return argv, s.get("ordner")
    if tool == "testspieler":
        return py + [w("gildwerk_kitest.py"), "--dauernd", "--cmd", need(s, "cmd", tool)], s.get("ordner")
    if tool == "memory":
        argv = py + [w("gildwerk_memory.py"), "--dauernd", "--repo", need(s, "repo", tool)]
        for o in as_list(s.get("ordner_extra")):
            argv += ["--ordner", o]
        if s.get("ohne_claude"):
            argv.append("--ohne-claude")
        return argv, None
    if tool == "ki-verbrauch":
        argv = py + [w("gildwerk_ki_usage.py"), "--wer", s.get("wer") or name]
        for r in as_list(s.get("repo")):
            argv += ["--repo", r]
        for r in as_list(s.get("ohne")):
            argv += ["--ohne", r]
        if s.get("quelle") in ("claude", "codex"):
            argv += ["--quelle", s["quelle"]]
        if s.get("preise"):
            argv += ["--preise", s["preise"]]
        return argv, None
    if tool == "gesamtbild":
        argv = py + [w("gildwerk_gesamtbild.py"), "--dauernd", "--cmd", need(s, "cmd", tool), "--worker", name]
        return argv, s.get("ordner")
    if tool == "testrechner":
        argv = py + [w("gildwerk_testrechner.py"), "lauf", "--cmd", need(s, "cmd", tool), "--rechner", s.get("rechner") or name]
        for k in ("log", "muster", "soll", "zeit", "paket", "build"):
            if s.get(k):
                argv += ["--" + k, str(s[k])]
        return argv, s.get("ordner")
    raise gc.GildwerkError(t("Unbekanntes Werkzeug: %s", "Unknown tool: %s") % tool)


class Log:
    def __init__(self, path):
        self.path = path
        self.fh = None
        if path:
            os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
            if os.path.exists(path) and os.path.getsize(path) > MAX_LOG:
                os.replace(path, path + ".1")
            self.fh = open(path, "a", encoding="utf-8", errors="replace")

    def say(self, text):
        line = "%s %s" % (datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), text)
        if self.fh:
            self.fh.write(line + "\n")
            self.fh.flush()
        else:
            print(line, flush=True)


def main():
    gc.utf8_console()
    gc.lang_from_argv()
    extra = []
    if "--" in sys.argv:
        i = sys.argv.index("--")
        sys.argv, extra = sys.argv[:i], sys.argv[i + 1:]
    ap = argparse.ArgumentParser(prog="gildwerk_start", description=HELP_EN if gc.lang() == "en" else __doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("werkzeug", choices=gc.TOOLS + ("status",))
    ap.add_argument("--waechter", "--watchdog", dest="waechter", action="store_true", help=t("nach Absturz neu starten", "restart after a crash"))
    ap.add_argument("--protokoll", "--log", dest="protokoll", default=None, help=t("Ausgabe in diese Datei", "write output to this file"))
    ap.add_argument("--dry-run", action="store_true", help=t("nur zeigen, was laufen wuerde", "only show what would run"))
    ap.add_argument("--profil", "--profile", dest="profil", default=None, help=t("Name der Einstellungen (mehrere Projekte)", "name of the settings (several projects)"))
    gc.add_lang_arg(ap)
    a = ap.parse_args()
    if a.profil is not None:
        os.environ["GILDWERK_PROFILE"] = a.profil
    if a.protokoll == "auto":
        a.protokoll = os.path.join(gc.HOME, "logs", "%s%s.log" % (a.werkzeug, "-" + a.profil if a.profil else ""))
    log = Log(a.protokoll)
    try:
        if not gc.apply_env():
            raise gc.GildwerkError(t("Keine Verbindung eingerichtet. Zuerst: python gildwerk_config.py einrichten",
                                     "No connection set up. First: python gildwerk_config.py einrichten"))
        argv, cwd = build(a.werkzeug)
        argv += extra
        cwd = os.path.abspath(os.path.expanduser(cwd)) if cwd else None
        if cwd and not os.path.isdir(cwd):
            raise gc.GildwerkError(t("Arbeitsordner nicht gefunden: %s", "Working folder not found: %s") % cwd)
    except gc.GildwerkError as e:
        log.say(str(e))
        sys.exit(2)
    shown = subprocess.list2cmdline(argv[2:]) if os.name == "nt" else " ".join(shlex.quote(x) for x in argv[2:])
    if a.dry_run:
        print(t("Wuerde starten: ", "Would start: ") + shown)
        print(t("Arbeitsordner: ", "Working folder: ") + (cwd or os.getcwd()))
        return
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUNBUFFERED="1")
    wait = 30
    while True:
        log.say(t("Start: ", "Start: ") + shown)
        t0 = time.time()
        try:
            p = subprocess.run(argv, cwd=cwd, env=env, stdout=log.fh, stderr=subprocess.STDOUT if log.fh else None)
            code = p.returncode
        except KeyboardInterrupt:
            log.say(t("Beendet.", "Stopped."))
            return
        except OSError as e:
            log.say(t("Konnte nicht starten: %s", "Could not start: %s") % e)
            code = 127
        log.say(t("Ende mit Code %d", "Exit with code %d") % code)
        if not a.waechter or a.werkzeug in ONE_SHOT:
            sys.exit(code)
        if time.time() - t0 > 600:
            wait = 30  # lief lange: kein Dauerfehler
        log.say(t("Neustart in %d Sekunden.", "Restart in %d seconds.") % wait)
        try:
            time.sleep(wait)
        except KeyboardInterrupt:
            return
        wait = min(wait * 2, 900)


if __name__ == "__main__":
    main()
