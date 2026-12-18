#!/usr/bin/env python3
"""Gildwerk: gemeinsame Einstellungen der Werkzeuge (ohne Zusatzpakete).

Die Werkzeuge (gildwerk.py, gildwerk_kitest.py, gildwerk_memory.py, gildwerk_ki_usage.py, gildwerk_testrechner.py,
gildwerk_gesamtbild.py) lesen Adresse, Schluessel und Projekt aus der Umgebung (GILDWERK_URL, GILDWERK_KEY,
GILDWERK_PROJECT). Ist dort nichts gesetzt, gilt die Datei ~/.gildwerk/config.json, die der Installer anlegt.
Mehrere Projekte: GILDWERK_PROFILE=name nimmt ~/.gildwerk/config-name.json; GILDWERK_CONFIG=Pfad eine beliebige Datei.

  python gildwerk_config.py einrichten     Fragen beantworten, Datei schreiben (der Schluessel wird verdeckt eingegeben)
  python gildwerk_config.py zeigen         Einstellungen anzeigen (Schluessel nur gekuerzt)
  python gildwerk_config.py pruefen        Verbindung zum Portal testen
  python gildwerk_config.py setzen runner.cmd "claude -p"    einen Wert setzen
  python gildwerk_config.py loeschen       Datei entfernen (z. B. beim Deinstallieren)

Ohne Fragen (Skripte, Testrechner): GILDWERK_URL und GILDWERK_KEY setzen (optional GILDWERK_PROJECT, GILDWERK_NAME,
GILDWERK_SPRACHE) und  python gildwerk_config.py einrichten --ja [--werkzeuge runner,memory]  aufrufen. Der Schluessel
kommt dann aus GILDWERK_KEY oder mit --key-stdin aus der ersten Zeile der Eingabe; verdeckt gefragt wird nur in einem
echten Konsolenfenster.
"""
import argparse
import getpass
import json
import locale
import os
import re
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request

HOME = os.path.join(os.path.expanduser("~"), ".gildwerk")
TOOLS = ("runner", "bruecke", "testspieler", "memory", "ki-verbrauch", "gesamtbild", "testrechner")

HELP_EN = """Gildwerk: shared settings of the tools (standard library only).

The tools (gildwerk.py, gildwerk_kitest.py, gildwerk_memory.py, gildwerk_ki_usage.py, gildwerk_testrechner.py,
gildwerk_gesamtbild.py) read address, key and project from the environment (GILDWERK_URL, GILDWERK_KEY,
GILDWERK_PROJECT). If nothing is set there, the file ~/.gildwerk/config.json written by the installer applies.
Several projects: GILDWERK_PROFILE=name uses ~/.gildwerk/config-name.json; GILDWERK_CONFIG=path any file.

  python gildwerk_config.py einrichten     answer the questions, write the file (the key is typed hidden)
  python gildwerk_config.py zeigen         show the settings (key shortened only)
  python gildwerk_config.py pruefen        test the connection to the portal
  python gildwerk_config.py setzen runner.cmd "claude -p"    set one value
  python gildwerk_config.py loeschen       remove the file (e.g. when uninstalling)
"""


class GildwerkError(Exception):
    """Fehler mit einer Meldung, die man dem Menschen zeigen kann."""


# ---------------------------------------------------------------- Sprache
def _system_lang():
    for var in ("LC_ALL", "LC_MESSAGES", "LANG", "LANGUAGE"):
        v = os.environ.get(var)
        if v:
            return "de" if v.lower().startswith("de") else "en"
    if os.name == "nt":
        try:
            import ctypes
            return "de" if (ctypes.windll.kernel32.GetUserDefaultUILanguage() & 0x3FF) == 0x07 else "en"
        except Exception:
            pass
    try:
        v = locale.getlocale()[0] or ""
    except Exception:
        v = ""
    return "de" if v.lower().startswith(("de", "german")) else "en"


def lang():
    """de oder en: --lang/--sprache auf der Befehlszeile, GILDWERK_LANG, Einstellung «sprache», sonst die Sprache des Systems."""
    v = (os.environ.get("GILDWERK_LANG") or "").lower()
    if v[:2] in ("de", "en"):
        return v[:2]
    v = str(load().get("sprache") or "").lower()
    if v[:2] in ("de", "en"):
        return v[:2]
    return _system_lang()


def t(de, en):
    return en if lang() == "en" else de


def lang_from_argv(argv=None):
    """--lang en / --sprache=de vor dem Aufbau der Hilfe lesen (die Hilfe soll schon in der richtigen Sprache erscheinen)."""
    argv = sys.argv if argv is None else argv
    i, keep = 0, []
    while i < len(argv):
        a, val, skip = argv[i], None, 0
        if a in ("--lang", "--sprache") and i + 1 < len(argv):
            val, skip = argv[i + 1], 2
        elif a.startswith(("--lang=", "--sprache=")):
            val, skip = a.split("=", 1)[1], 1
        if val and val.lower()[:2] in ("de", "en"):
            os.environ["GILDWERK_LANG"] = val.lower()[:2]
            i += skip  # an jeder Stelle erlaubt (auch nach dem Unterbefehl), argparse sieht es nicht mehr
            continue
        keep.append(a)
        i += 1
    argv[:] = keep
    return lang()


def add_lang_arg(ap):
    ap.add_argument("--lang", "--sprache", dest="lang", choices=("de", "en"), help=t("Sprache der Ausgabe (de/en)", "language of the output (de/en)"))


def utf8_console():
    for s in (sys.stdout, sys.stderr):
        try:
            if s.isatty():
                s.reconfigure(errors="replace")
            else:  # Umleitung in Datei oder an ein anderes Programm: immer UTF-8
                s.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass


# ---------------------------------------------------------------- Datei
def config_path(profile=None):
    if os.environ.get("GILDWERK_CONFIG"):
        return os.path.abspath(os.path.expanduser(os.environ["GILDWERK_CONFIG"]))
    profile = profile if profile is not None else (os.environ.get("GILDWERK_PROFILE") or "")
    profile = re.sub(r"[^A-Za-z0-9_.-]", "", profile)[:40]
    return os.path.join(HOME, "config-%s.json" % profile if profile else "config.json")


def load(path=None):
    path = path or config_path()
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except FileNotFoundError:
        return {}
    except (OSError, ValueError) as e:
        sys.stderr.write("Gildwerk: %s %s (%s)\n" % (path, "nicht lesbar / not readable", e.__class__.__name__))
        return {}


def save(cfg, path=None):
    path = path or config_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)  # nur der eigene Benutzer darf lesen
    with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
    os.replace(tmp, path)
    if os.name != "nt":
        os.chmod(path, 0o600)
    return path


def apply_env(path=None):
    """Setzt GILDWERK_URL/KEY/PROJECT aus der Datei, wenn die Umgebung keine Adresse und keinen Schluessel hat.
    Rueckgabe: "umgebung", "datei" oder None (nichts gefunden)."""
    if os.environ.get("GILDWERK_URL") or os.environ.get("GILDWERK_KEY"):
        return "umgebung"  # Umgebung gewinnt als Ganzes: nie Adresse aus der einen und Schluessel aus der anderen Quelle
    c = load(path)
    if not c.get("url") or not c.get("key"):
        return None
    os.environ["GILDWERK_URL"] = str(c["url"]).rstrip("/")
    os.environ["GILDWERK_KEY"] = str(c["key"])
    if c.get("project") and not os.environ.get("GILDWERK_PROJECT"):
        os.environ["GILDWERK_PROJECT"] = str(c["project"])
    if c.get("sprache") and not os.environ.get("GILDWERK_LANG"):
        os.environ["GILDWERK_LANG"] = str(c["sprache"])
    return "datei"


def tool_settings(name):
    return (load().get("werkzeuge") or {}).get(name) or {}


def worker_name():
    """Name dieses Rechners bzw. Entwicklers im Portal (Einstellung «name», sonst Benutzer@Rechner)."""
    n = str(load().get("name") or "").strip()
    if n:
        return n[:60]
    try:
        user = getpass.getuser()
    except Exception:
        user = "?"
    return ("%s@%s" % (user, socket.gethostname()))[:60]


def mask(key):
    key = str(key or "")
    return (key[:6] + "…" + "(%d)" % len(key)) if key else "-"


# ---------------------------------------------------------------- Portal
def settings():
    apply_env()
    url = (os.environ.get("GILDWERK_URL") or "").rstrip("/")
    key = os.environ.get("GILDWERK_KEY") or ""
    if not url or not key:
        raise GildwerkError(t("Keine Verbindung eingerichtet: GILDWERK_URL und GILDWERK_KEY setzen oder «python gildwerk_config.py einrichten» ausfuehren.",
                              "No connection set up: set GILDWERK_URL and GILDWERK_KEY or run «python gildwerk_config.py einrichten»."))
    if not re.match(r"^https?://", url):
        raise GildwerkError(t("Die Adresse muss mit http:// oder https:// beginnen: %s", "The address must start with http:// or https://: %s") % url)
    host = urllib.parse.urlsplit(url).hostname or ""
    if url.startswith("http://") and host not in ("localhost", "127.0.0.1", "::1"):
        sys.stderr.write(t("Achtung: Verbindung ohne https, der Schluessel geht unverschluesselt uebers Netz.\n",
                           "Warning: connection without https, the key travels unencrypted.\n"))
    return url, key, os.environ.get("GILDWERK_PROJECT") or ""


def request(method, path, body=None, timeout=60):
    """Ruft api/<path> auf und gibt das JSON zurueck; Fehler als GildwerkError mit verstaendlicher Meldung."""
    url, key, project = settings()
    req = urllib.request.Request(url + "/api/" + path.lstrip("/"), method=method,
                                 data=json.dumps(body).encode("utf-8") if body is not None else None)
    req.add_header("X-Api-Key", key)
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "gildwerk-tools")
    if project:
        req.add_header("X-K9-Project", project)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return json.loads(res.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error") or ""
        except Exception:
            msg = ""
        hint = {401: t("Schluessel ungueltig oder abgelaufen.", "Key invalid or expired."),
                403: t("Der Schluessel hat dafuer keine Rechte (Admin-Schluessel bzw. Agenten-Schluessel noetig, kein Spielschluessel).",
                       "The key lacks the rights for this (admin or agent key needed, not a game key)."),
                404: t("Weg nicht gefunden: Portal zu alt oder Projekt falsch?", "Not found: portal too old or wrong project?")}.get(e.code, "")
        raise GildwerkError("%s %d: %s %s" % (t("Fehler", "Error"), e.code, msg or e.reason, hint))
    except urllib.error.URLError as e:
        raise GildwerkError(t("Portal nicht erreichbar (%s): %s", "Portal not reachable (%s): %s") % (url, e.reason))
    except (TimeoutError, socket.timeout):
        raise GildwerkError(t("Portal antwortet nicht (Zeitlimit).", "Portal does not answer (timeout)."))
    except ValueError:
        raise GildwerkError(t("Antwort des Portals ist kein JSON – stimmt die Adresse?", "Portal answer is not JSON – is the address right?"))


# ---------------------------------------------------------------- Befehle
UNATTENDED = False  # <gw-runde4:f4> --ja oder keine Konsole: keine Fragen, Vorgaben bzw. Umgebung gelten


def interactive():
    """Nur in einem echten Konsolenfenster fragen. Unter Windows meldet auch NUL isatty(); dort zaehlt der Konsolenmodus."""
    try:
        if UNATTENDED or sys.stdin is None or not sys.stdin.isatty():
            return False
        if os.name == "nt":
            import ctypes
            import msvcrt
            mode = ctypes.c_uint32()
            return bool(ctypes.windll.kernel32.GetConsoleMode(msvcrt.get_osfhandle(sys.stdin.fileno()), ctypes.byref(mode)))
        return True
    except (AttributeError, ValueError, OSError):
        return False


def ask(prompt, default=""):
    if not interactive():
        return default
    shown = " [%s]" % default if default else ""
    try:
        v = input("%s%s: " % (prompt, shown)).strip()
    except EOFError:
        v = ""
    return v or default


def yes(prompt, default=False):
    v = ask(prompt + (t(" (j/n)", " (y/n)")), t("j", "y") if default else t("n", "n")).lower()
    return v[:1] in ("j", "y")


TOOL_QUESTIONS = {
    # Werkzeug: [(Feld, Frage DE, Frage EN, Vorgabe)]
    "runner": [("ordner", "Ordner deines Spiel-Repos (dort arbeitet der Agent)", "Folder of your game repo (the agent works there)", ""),
               ("role", "Rolle der Auftraege (z. B. entwickler, leer = alle)", "Role of the jobs (e.g. entwickler, empty = all)", "entwickler"),
               ("cmd", "KI-Befehl (bekommt den Auftrag als Eingabe)", "AI command (gets the job as input)", "claude -p")],
    "bruecke": [("ordner", "Arbeitsordner (leer = Benutzerordner)", "Working folder (empty = home)", ""),
                ("bots", "Modelle als kennung=Befehl, mehrere mit ; trennen", "Models as id=command, separate several with ;", "claude=claude -p")],
    "testspieler": [("ordner", "Ordner deines Spiel-Repos", "Folder of your game repo", ""),
                    ("cmd", "Spieler-Befehl (spielt einen Durchlauf)", "Player command (plays one run)", "python mein_spieler.py")],
    "memory": [("repo", "Ordner deines Spiel-Repos (CLAUDE.md, AGENTS.md, Claude-Memory)", "Folder of your game repo (CLAUDE.md, AGENTS.md, Claude memory)", "")],
    "ki-verbrauch": [("repo", "Nur diese Repo-Ordner zaehlen, mit ; trennen (leer = alles auf diesem Rechner)",
                      "Count only these repo folders, separate with ; (empty = everything on this computer)", ""),
                     ("ohne", "Diese Ordner NICHT zaehlen (meldet schon ein anderes Werkzeug), mit ; trennen",
                      "Do NOT count these folders (another tool already reports them), separate with ;", ""),
                     ("quelle", "Welche Protokolle: alle, claude oder codex", "Which logs: alle, claude or codex", "alle")],
    "gesamtbild": [("ordner", "Arbeitsordner (leer = Benutzerordner)", "Working folder (empty = home)", ""),
                   ("cmd", "KI-Befehl fuer das Lagebild", "AI command for the overview", "claude -p")],
    "testrechner": [("ordner", "Ordner, in dem der Test laeuft", "Folder the test runs in", ""),
                    ("cmd", "Befehl, der einen Testlauf startet (z. B. das Spiel mit Testoptionen)", "Command that starts a test run (e.g. the game with test options)", ""),
                    ("log", "Protokolldatei des Spiels mit Messpunkten (leer = Ausgabe des Befehls)", "Log file of the game with measurements (empty = command output)", "")],
}
TOOL_LABEL = {"runner": ("Runner (Agent erledigt Auftraege)", "Runner (agent works on jobs)"),
              "bruecke": ("Storybauer-Bruecke", "Story builder bridge"),
              "testspieler": ("A.I Testspieler-Abholer", "A.I test player pickup"),
              "memory": ("Memory-Abgleich", "Memory sync"),
              "ki-verbrauch": ("KI-Verbrauch melden", "Report AI usage"),
              "gesamtbild": ("Gesamtbild-Wache", "Overall picture watcher"),
              "testrechner": ("Testrechner live", "Test rig live")}


def cmd_einrichten(a):
    global UNATTENDED
    UNATTENDED = bool(getattr(a, "ja", False))
    c = load()
    env = lambda k: (os.environ.get(k) or "").strip()
    if not a.url and env("GILDWERK_URL"):
        a.url = env("GILDWERK_URL")
    if a.project is None and os.environ.get("GILDWERK_PROJECT") is not None:
        a.project = env("GILDWERK_PROJECT")
    if a.name is None and env("GILDWERK_NAME"):
        a.name = env("GILDWERK_NAME")
    if not a.sprache and env("GILDWERK_SPRACHE"):
        a.sprache = env("GILDWERK_SPRACHE")
    print(t("Gildwerk-Werkzeuge einrichten. Enter uebernimmt den Wert in [Klammern].",
            "Set up the Gildwerk tools. Enter keeps the value in [brackets]."))
    print(t("Datei: ", "File: ") + config_path())
    c["url"] = (a.url or ask(t("Adresse des Portals (z. B. https://portal.example.com)", "Portal address (e.g. https://portal.example.com)"), c.get("url", ""))).rstrip("/")
    if a.key_stdin:
        key = sys.stdin.readline().strip()
    elif env("GILDWERK_KEY"):
        key = env("GILDWERK_KEY")  # aus der Umgebung, nie angezeigt
    elif not interactive():
        key = ""  # ohne Konsole nie verdeckt fragen (wuerde haengen); vorhandener Schluessel bleibt
    else:
        try:
            key = getpass.getpass(t("API-Schluessel (Anbindung › Schluessel fuer Agenten; Eingabe bleibt unsichtbar, Enter = behalten): ",
                                    "API key (Connection › key for agents; input stays hidden, Enter = keep): ")).strip()
        except (EOFError, KeyboardInterrupt):
            key = ""
    if key:
        c["key"] = key
    c["project"] = a.project if a.project is not None else ask(t("Kurzname des Projekts (leer = Projekt des Schluessels)", "Project short name (empty = project of the key)"), c.get("project", ""))
    c["name"] = a.name if a.name is not None else ask(t("Dein Name bzw. Name dieses Rechners im Portal", "Your name or the name of this computer in the portal"), c.get("name", "") or worker_name())
    c["sprache"] = a.sprache or ask(t("Sprache der Werkzeuge (de/en)", "Language of the tools (de/en)"), c.get("sprache", "") or lang())
    if not c.get("url") or not c.get("key"):
        raise GildwerkError(t("Adresse und Schluessel sind noetig.", "Address and key are required."))
    chosen = [x.strip() for x in (getattr(a, "werkzeuge", None) or "").split(",") if x.strip()]
    bad = [x for x in chosen if x not in TOOLS]
    if bad:
        raise GildwerkError(t("Unbekannte Werkzeuge: %s (moeglich: %s)", "Unknown tools: %s (possible: %s)") % (", ".join(bad), ", ".join(TOOLS)))
    if not a.ohne_werkzeuge:
        tools = c.setdefault("werkzeuge", {})
        for name in TOOLS:
            label = TOOL_LABEL[name][1 if lang() == "en" else 0]
            if chosen or not interactive():
                if name not in chosen and name not in tools:
                    continue
            elif not yes(t("%s einrichten?", "Set up %s?") % label, name in tools):
                continue
            s = tools.setdefault(name, {})
            for field, de, en, default in TOOL_QUESTIONS[name]:
                old = s.get(field)
                if isinstance(old, list):
                    old = ";".join(old)
                val = ask(t(de, en), old if old not in (None, "") else default)
                s[field] = [x.strip() for x in val.split(";") if x.strip()] if field in ("bots", "repo", "ohne") and name in ("bruecke", "ki-verbrauch") else val
    print(t("Gespeichert: ", "Saved: ") + save(c))
    print(t("Schluessel: ", "Key: ") + mask(c.get("key")))


def cmd_zeigen(_a):
    c = load()
    path = config_path()
    if not c:
        print(t("Keine Einstellungen in %s. Einrichten: python gildwerk_config.py einrichten", "No settings in %s. Set up: python gildwerk_config.py einrichten") % path)
        return
    shown = dict(c, key=mask(c.get("key")))
    print(t("Datei: ", "File: ") + path)
    print(json.dumps(shown, ensure_ascii=False, indent=2))
    src = "umgebung" if (os.environ.get("GILDWERK_URL") or os.environ.get("GILDWERK_KEY")) else "datei"
    if src == "umgebung":
        print(t("Hinweis: GILDWERK_URL/GILDWERK_KEY sind in der Umgebung gesetzt und gelten vor dieser Datei.",
                "Note: GILDWERK_URL/GILDWERK_KEY are set in the environment and win over this file."))


def cmd_pruefen(_a):
    src = apply_env()
    if not src:
        raise GildwerkError(t("Nichts eingerichtet. Zuerst: python gildwerk_config.py einrichten", "Nothing set up. First: python gildwerk_config.py einrichten"))
    url, key, project = settings()
    print(t("Quelle: %s · Adresse: %s · Projekt: %s · Schluessel: %s", "Source: %s · address: %s · project: %s · key: %s")
          % ({"umgebung": t("Umgebung", "environment"), "datei": config_path()}[src], url, project or t("(des Schluessels)", "(of the key)"), mask(key)))
    me = request("GET", "me").get("user") or {}
    if not me.get("role"):
        raise GildwerkError(t("Der Schluessel wird nicht angenommen (ungueltig, geloescht oder fuer ein anderes Portal).",
                              "The key is not accepted (invalid, deleted or for another portal)."))
    print("OK  " + t("Angemeldet als %s (%s)", "Signed in as %s (%s)") % (me.get("display_name") or me.get("username"), me.get("role")))
    try:
        jobs = request("GET", "jobs?status=offen").get("jobs") or []
        print("OK  " + t("KI-Auftraege lesbar: %d offen", "AI jobs readable: %d open") % len(jobs))
    except GildwerkError as e:
        print("--  " + t("KI-Auftraege nicht lesbar: %s", "AI jobs not readable: %s") % e)
    info = request("GET", "me").get("schluessel") or {}  # <gw-runde4:f1> ehrlich: was geht mit diesem Schluessel?
    missing = []
    if info:
        ag = info.get("agent") or {}
        if ag:
            print("OK  " + t("Agenten-Schluessel fuer «%s» (Rolle %s)%s", "Agent key for «%s» (role %s)%s")
                  % (ag.get("name"), ag.get("rolle"), "" if ag.get("aktiv", True) else t(" – PAUSIERT", " – PAUSED")))
            if not ag.get("freigegeben", True):
                print("--  " + t("Der Agent wartet auf die Freigabe eines Admins (erscheint bis dahin nicht in CLAUDE.md/AGENTS.md).",
                                 "The agent waits for an admin's approval (until then it is not listed in CLAUDE.md/AGENTS.md)."))
            print("    " + t("Agenten-Schluessel haben nie Admin-Rechte; es gelten die Seitenrechte deines Kontos.",
                             "Agent keys never have admin rights; the page rights of your account apply."))
        mine = set(TOOLS) & set((load().get("werkzeuge") or {}).keys())
        for w in info.get("werkzeuge") or []:
            mark = "OK  " if w.get("ok") else "--  "
            used = w.get("werkzeug") in mine or (w.get("werkzeug") in ("runner", "assets", "bugs") and "runner" in mine)
            print(mark + "%-13s %s%s" % (w.get("werkzeug"), w.get("was"), "" if w.get("ok") else " – " + t("geht nicht: ", "not possible: ") + (w.get("grund") or "")))
            if not w.get("ok") and used:
                missing.append(w.get("werkzeug"))
    elif me.get("role") != "admin":
        print("--  " + t("Aelteres Portal: welche Werkzeuge mit diesem Schluessel gehen, ist unbekannt.", "Older portal: unknown which tools work with this key."))
    if missing:
        print(t("Nicht alles bereit: eingerichtete Werkzeuge ohne Recht: %s. Ein Admin gibt deinem Konto die Seite frei (Team › Rollen & Rechte).",
                "Not everything is ready: set-up tools without permission: %s. An admin grants your account the page (Team › Roles & rights).") % ", ".join(missing))
        sys.exit(2)
    print(t("Bereit fuer die eingerichteten Werkzeuge.", "Ready for the tools that are set up."))


def cmd_setzen(a):
    c = load()
    parts = a.feld.split(".")
    if parts[0] in TOOLS:
        target = c.setdefault("werkzeuge", {}).setdefault(parts[0], {})
        field = ".".join(parts[1:])
    else:
        target, field = c, a.feld
    if not field or field == "key":
        raise GildwerkError(t("Den Schluessel bitte mit «einrichten» setzen (dort bleibt er unsichtbar).", "Please set the key with «einrichten» (it stays hidden there)."))
    value = a.wert
    if field in ("bots", "repo", "ordner_extra"):
        value = [x.strip() for x in value.split(";") if x.strip()]
    if value in ("", []):
        target.pop(field, None)
    else:
        target[field] = value
    save(c)
    print(t("Gesetzt: %s", "Set: %s") % a.feld)


def cmd_loeschen(_a):
    path = config_path()
    if os.path.exists(path):
        os.remove(path)
        print(t("Entfernt: ", "Removed: ") + path)
    else:
        print(t("Keine Datei: ", "No file: ") + path)


def main():
    utf8_console()
    lang_from_argv()
    ap = argparse.ArgumentParser(prog="gildwerk_config", description=HELP_EN if lang() == "en" else __doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    add_lang_arg(ap)
    ap.add_argument("--profil", "--profile", dest="profil", default=None, help=t("Name der Einstellungen (mehrere Projekte)", "name of the settings (several projects)"))
    sub = ap.add_subparsers(dest="action", required=True)
    p = sub.add_parser("einrichten", help=t("Einstellungen abfragen und speichern", "ask for settings and save them"))
    p.add_argument("--url"); p.add_argument("--project", default=None); p.add_argument("--name", default=None); p.add_argument("--sprache", default=None)
    p.add_argument("--key-stdin", action="store_true", help=t("Schluessel aus der ersten Zeile der Eingabe lesen (fuer Skripte)", "read the key from the first input line (for scripts)"))
    p.add_argument("--ohne-werkzeuge", action="store_true", help=t("nur Verbindung, keine Fragen zu den Werkzeugen", "connection only, no questions about the tools"))
    p.add_argument("--ja", "--yes", "--unbeaufsichtigt", dest="ja", action="store_true",
                   help=t("keine Fragen: Werte aus Optionen bzw. GILDWERK_URL, GILDWERK_KEY, GILDWERK_PROJECT, GILDWERK_NAME, sonst Vorgaben",
                          "no questions: values from options or GILDWERK_URL, GILDWERK_KEY, GILDWERK_PROJECT, GILDWERK_NAME, else defaults"))
    p.add_argument("--werkzeuge", "--tools", dest="werkzeuge", default=None,
                   help=t("diese Werkzeuge einrichten, z. B. runner,memory (mit Vorgaben, ohne Fragen)", "set up these tools, e.g. runner,memory (with defaults, no questions)"))
    sub.add_parser("zeigen", help=t("Einstellungen anzeigen", "show settings"))
    sub.add_parser("pruefen", help=t("Verbindung testen", "test connection"))
    p = sub.add_parser("setzen", help=t("einen Wert setzen, z. B. runner.cmd", "set one value, e.g. runner.cmd"))
    p.add_argument("feld"); p.add_argument("wert")
    sub.add_parser("loeschen", help=t("Einstellungsdatei entfernen", "remove the settings file"))
    a = ap.parse_args()
    if a.profil is not None:
        os.environ["GILDWERK_PROFILE"] = a.profil
    try:
        {"einrichten": cmd_einrichten, "zeigen": cmd_zeigen, "pruefen": cmd_pruefen, "setzen": cmd_setzen, "loeschen": cmd_loeschen}[a.action](a)
    except GildwerkError as e:
        sys.exit(str(e))
    except KeyboardInterrupt:
        sys.exit(t("Abgebrochen.", "Cancelled."))


if __name__ == "__main__":
    main()
