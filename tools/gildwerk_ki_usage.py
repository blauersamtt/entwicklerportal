#!/usr/bin/env python3
"""Gildwerk KI-Verbrauch: liest die Protokolle der KI-Werkzeuge auf diesem Rechner und meldet sie der Seite «Statistik».

Was gelesen wird (nur, was lokal liegt; nichts davon verlaesst den Rechner ausser den Zahlen):
  - Claude Code: ~/.claude/projects/**/*.jsonl (bzw. $CLAUDE_CONFIG_DIR/projects). Je Tag und Modell: Anfragen und Tokens
    (Eingabe, Ausgabe, Cache neu, Cache gelesen), dazu die Arbeitszeit je Sitzung und Tag (Luecken ueber 5 Minuten zaehlen nicht).
  - Codex: ~/.codex/sessions und archived_sessions (bzw. $CODEX_HOME). Je Tag und Modell: Anfragen und Tokens, dazu der
    letzte Stand des Kontingents (5-Stunden-Fenster und Woche), wie ihn Codex selbst meldet.
  - Mit --preise DATEI zusaetzlich der API-Gegenwert in USD (Tokens mal Listenpreis; JSON {"modell": [Eingabe, Cache neu,
    Cache gelesen, Ausgabe]} in USD je Million Tokens). Ein Abo kostet einen festen Betrag; das ist nur der Gegenwert.

Jeder Eintrag traegt einen festen Schluessel (ext_key) mit dem Namen des Entwicklers (--wer): Ein zweiter Lauf ersetzt die
Zahlen, statt sie zu verdoppeln, und die Zahlen mehrerer Entwickler kommen sich nicht in die Quere. Quelle im Portal: «ki-log».

Einstellungen wie bei tools/gildwerk.py: GILDWERK_URL, GILDWERK_KEY (der eigene Schluessel reicht; nur aeltere Portale brauchen einen Admin-Schluessel), GILDWERK_PROJECT, sonst
~/.gildwerk/config.json.

  python gildwerk_ki_usage.py --dry-run                 nur rechnen und anzeigen, nichts senden
  python gildwerk_ki_usage.py                           rechnen und ans Portal senden (stuendlich sinnvoll)
  python gildwerk_ki_usage.py --repo C:\\Spiele\\MeinSpiel   nur Sitzungen in diesem Ordner zaehlen (mehrfach moeglich)
  python gildwerk_ki_usage.py --ohne C:\\Spiele\\Alt      Sitzungen in diesem Ordner nicht zaehlen (mehrfach moeglich)
  python gildwerk_ki_usage.py --seit 2026-12-01 --quelle claude
"""
import argparse
import datetime
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gildwerk_config as gc  # noqa: E402
from gildwerk_config import t  # noqa: E402

HELP_EN = """Gildwerk AI usage: reads the logs of the AI tools on this computer and reports them to the «Statistics» page.

What is read (only what is stored locally; nothing but the numbers leaves the computer):
  - Claude Code: ~/.claude/projects/**/*.jsonl (or $CLAUDE_CONFIG_DIR/projects). Per day and model: requests and tokens
    (input, output, cache write, cache read), plus working time per session and day (gaps over 5 minutes do not count).
  - Codex: ~/.codex/sessions and archived_sessions (or $CODEX_HOME). Per day and model: requests and tokens, plus the
    latest state of the quota (5-hour window and week) as Codex reports it.
  - With --preise FILE also the API equivalent in USD (tokens times list price; JSON {"model": [input, cache write,
    cache read, output]} in USD per million tokens). A subscription costs a fixed amount; this is only the equivalent.

Every entry has a fixed key (ext_key) containing the developer name (--wer): a second run replaces the numbers instead of
doubling them, and the numbers of several developers do not collide. Source in the portal: «ki-log».

Settings as for tools/gildwerk.py: GILDWERK_URL, GILDWERK_KEY (your own key is enough; only older portals need an admin key), GILDWERK_PROJECT, else
~/.gildwerk/config.json.

  python gildwerk_ki_usage.py --dry-run                 compute and show only, send nothing
  python gildwerk_ki_usage.py                           compute and send to the portal (hourly makes sense)
  python gildwerk_ki_usage.py --repo C:\\Games\\MyGame     count only sessions in this folder (repeatable)
  python gildwerk_ki_usage.py --ohne C:\\Games\\Old        do not count sessions in this folder (repeatable)
  python gildwerk_ki_usage.py --seit 2026-12-01 --quelle claude
"""
PAUSE = 5  # Minuten
PROMPT_GAP = 10  # Minuten zwischen zwei eigenen Nachrichten, die noch als durchgehendes Prompten gelten
PROMPT_LEAD = 2  # Minuten Vorlauf je Block (die erste Nachricht will geschrieben sein)
BATCH = 500
KINDS_DE = {"in": "Eingabe", "out": "Ausgabe", "cw": "Cache neu", "cr": "Cache gelesen"}


def local_day(ts):
    try:
        return datetime.datetime.fromisoformat(str(ts).replace("Z", "+00:00")).astimezone().strftime("%Y-%m-%d")
    except ValueError:
        return None


def local_dt(ts):
    try:
        return datetime.datetime.fromisoformat(str(ts).replace("Z", "+00:00")).astimezone()
    except ValueError:
        return None


def slug(text):
    return re.sub(r"[^A-Za-z0-9._@-]+", "-", text).strip("-")[:40] or "x"


def folder_key(path):
    return re.sub(r"[^A-Za-z0-9]", "-", os.path.abspath(os.path.expanduser(path))).lower()


def claude_dirs(repos, skip=()):
    root = os.path.join(os.path.expanduser(os.environ.get("CLAUDE_CONFIG_DIR") or os.path.join("~", ".claude")), "projects")
    if not os.path.isdir(root):
        return root, []
    # Claude Code legt je Arbeitsordner einen Ordner an: Pfad mit «-» statt aller Sonderzeichen.
    inside = lambda d, keys: any(d == k or d.startswith(k + "-") for k in keys)
    want, drop = {folder_key(r) for r in repos}, {folder_key(r) for r in skip}
    return root, [os.path.join(root, d) for d in sorted(os.listdir(root)) if os.path.isdir(os.path.join(root, d))
                  and (not want or inside(d.lower(), want)) and not inside(d.lower(), drop)]


def scan_claude(repos, since, prices, skip=()):
    """{(Tag, Modell): {req, in, out, cw, cr, usd}}, {(Sitzung, Tag): [Zeitpunkte]}, Anzahl Dateien, [Zeitpunkte eigener Nachrichten]."""
    root, dirs = claude_dirs(repos, skip)
    files = [f for d in dirs for f in glob.glob(os.path.join(d, "**", "*.jsonl"), recursive=True)]
    usage, stamps, seen_ev, seen_msg, typed = {}, {}, set(), set(), []
    for path in files:
        try:
            fh = open(path, encoding="utf-8", errors="replace")
        except OSError:
            continue
        with fh:
            for line in fh:
                if '"timestamp"' not in line:
                    continue
                try:
                    o = json.loads(line)
                except ValueError:
                    continue
                if not isinstance(o, dict) or o.get("type") not in ("user", "assistant") or not o.get("timestamp"):
                    continue
                key = o.get("uuid") or (o.get("sessionId"), o["timestamp"])
                if key in seen_ev:
                    continue
                seen_ev.add(key)
                dt = local_dt(o["timestamp"])
                if not dt or dt.strftime("%Y-%m-%d") < since:
                    continue
                day = dt.strftime("%Y-%m-%d")
                stamps.setdefault((str(o.get("sessionId") or os.path.basename(path))[:36], day), []).append(dt)
                msg = o.get("message") if isinstance(o.get("message"), dict) else {}
                if o["type"] != "assistant":
                    # Was der Mensch selbst getippt hat (keine Werkzeug-Antworten, keine Meldungen des Systems oder anderer Sitzungen)
                    content = msg.get("content")
                    if not o.get("isSidechain") and not o.get("isMeta"):
                        text = content if isinstance(content, str) else " ".join(c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text") \
                            if isinstance(content, list) else ""
                        if text.strip() and not text.lstrip().startswith(("<", "[")) and "cross-session-message" not in text and "task-notification" not in text:
                            typed.append(dt)
                    continue
                mid = msg.get("id") or o.get("requestId") or key
                if mid in seen_msg:
                    continue  # eine Antwort steht oft mehrfach im Protokoll (je Inhaltsblock, abgezweigte Sitzungen)
                seen_msg.add(mid)
                model = str(msg.get("model") or "?")
                if model == "<synthetic>":
                    continue
                u = msg.get("usage") or {}
                s = usage.setdefault((day, model), dict.fromkeys(("req", "in", "out", "cw", "cr", "usd"), 0))
                s["req"] += 1
                for k, field in (("in", "input_tokens"), ("out", "output_tokens"), ("cw", "cache_creation_input_tokens"), ("cr", "cache_read_input_tokens")):
                    try:
                        s[k] += int(u.get(field) or 0)
                    except (TypeError, ValueError):
                        pass
    add_cost(usage, prices)
    return usage, stamps, len(files), typed


def codex_home():
    return os.path.expanduser(os.environ.get("CODEX_HOME") or os.path.join("~", ".codex"))


def scan_codex(repos, since, prices):
    """{(Tag, Modell): {...}}, letzter Stand des Kontingents (Zeitpunkt, rate_limits), Anzahl Dateien."""
    root = codex_home()
    files = sorted(set(glob.glob(os.path.join(root, "sessions", "**", "*.jsonl"), recursive=True)
                       + glob.glob(os.path.join(root, "archived_sessions", "**", "*.jsonl"), recursive=True)))
    want = [os.path.normcase(os.path.abspath(r)) for r in repos]
    usage, limits, seen = {}, None, set()
    for path in files:
        sid = os.path.basename(path)
        if sid in seen:
            continue  # dieselbe Sitzung unter sessions und archived_sessions
        seen.add(sid)
        model, prev, cwd_ok = "Codex", None, not want
        try:
            fh = open(path, encoding="utf-8", errors="replace")
        except OSError:
            continue
        with fh:
            for line in fh:
                if '"token_count"' not in line and '"turn_context"' not in line and '"session_meta"' not in line:
                    continue
                try:
                    o = json.loads(line)
                except ValueError:
                    continue
                p = o.get("payload") if isinstance(o.get("payload"), dict) else {}
                if o.get("type") in ("session_meta", "turn_context"):
                    if p.get("model"):
                        model = str(p["model"])
                    if want and p.get("cwd"):
                        cwd = os.path.normcase(os.path.abspath(str(p["cwd"])))
                        cwd_ok = any(cwd == w or cwd.startswith(w + os.sep) for w in want)
                    continue
                if p.get("type") != "token_count" or not o.get("timestamp"):
                    continue
                if p.get("rate_limits") and (limits is None or o["timestamp"] > limits[0]):
                    limits = (o["timestamp"], p["rate_limits"])
                tot = (p.get("info") or {}).get("total_token_usage")
                if not isinstance(tot, dict):
                    continue
                cur = {k: int(tot.get(k) or 0) for k in ("input_tokens", "cached_input_tokens", "output_tokens")}
                base = prev or dict.fromkeys(cur, 0)
                delta = {k: max(0, cur[k] - base[k]) for k in cur}  # die Summe waechst: nur der Zuwachs zaehlt
                prev = cur
                day = local_day(o["timestamp"])
                if not cwd_ok or not day or day < since or not any(delta.values()):
                    continue
                s = usage.setdefault((day, model), dict.fromkeys(("req", "in", "out", "cw", "cr", "usd"), 0))
                s["req"] += 1
                s["in"] += max(0, delta["input_tokens"] - delta["cached_input_tokens"])
                s["cr"] += delta["cached_input_tokens"]
                s["out"] += delta["output_tokens"]
    add_cost(usage, prices)
    return usage, limits, len(files)


def add_cost(usage, prices):
    for (_day, model), s in usage.items():
        p = prices.get(model)
        if p:
            s["usd"] = (s["in"] * p[0] + s["cw"] * p[1] + s["cr"] * p[2] + s["out"] * p[3]) / 1e6


def load_prices(path):
    if not path:
        return {}
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return {str(k): [float(x) for x in v][:4] for k, v in data.items() if isinstance(v, list) and len(v) >= 4}
    except (OSError, ValueError, TypeError) as e:
        raise gc.GildwerkError(t("Preisdatei nicht lesbar (%s): %s", "Price file not readable (%s): %s") % (path, e))


def entries(wer, tool_label, prefix, usage, note):
    out, w = [], slug(wer)
    for (day, model), s in sorted(usage.items()):
        who = "%s · %s · %s" % (tool_label, model, wer)
        base = {"kind": "verbrauch", "actor": "ki", "who": who[:60], "category": "tokens", "day": day, "source": "ki-log", "note": note}
        if s["req"]:
            out.append(dict(base, category="anfragen", amount=s["req"], unit="Anfragen", ext_key="ki-log:%s:%s:anfragen:%s:%s" % (w, prefix, model, day)))
        for k, name in KINDS_DE.items():
            if s[k]:
                out.append(dict(base, amount=s[k], unit="Tokens " + name, ext_key="ki-log:%s:%s:tok-%s:%s:%s" % (w, prefix, k, model, day)))
        if s["usd"] >= 0.005:
            out.append(dict(base, category="kosten", amount=round(s["usd"], 2), unit="USD API-Gegenwert",
                            ext_key="ki-log:%s:%s:usd:%s:%s" % (w, prefix, model, day), note=note + " · Tokens mal Listenpreis (--preise)"))
    for e in out:
        e["ext_key"] = e["ext_key"][:160]
    return out


def time_entries(wer, stamps):
    out, w = [], slug(wer)
    for (session, day), ts in sorted(stamps.items(), key=lambda x: (x[0][1], x[0][0])):
        ts.sort()
        minutes = sum((b - a).total_seconds() for a, b in zip(ts, ts[1:]) if (b - a).total_seconds() <= PAUSE * 60) / 60
        if minutes < 0.5:
            continue
        out.append({"kind": "zeit", "actor": "agent", "who": ("Claude Code · %s" % wer)[:60], "category": "entwickeln", "day": day,
                    "minutes": round(min(minutes, 24 * 60), 1), "source": "ki-log", "ext_key": ("ki-log:%s:claude-zeit:%s:%s" % (w, session, day))[:160],
                    "note": "Sitzung %s, %s–%s Uhr (Pausen ueber %d Min. nicht gezaehlt)" % (session[:8], ts[0].strftime("%H:%M"), ts[-1].strftime("%H:%M"), PAUSE)})
    return out


def prompt_entries(wer, typed):
    """Zeit, in der der Mensch Claude Anweisungen schreibt: Bloecke aus seinen Nachrichten ueber alle Sitzungen (er ist nur einmal da).
    Im Portal zaehlt das als Zeit dieser Person (Kategorie «prompten») und zeigt, wie viel Arbeit sie an die KI delegiert."""
    out, w, blocks = [], slug(wer), []
    for t0 in sorted(typed):
        if blocks and (t0 - blocks[-1][1]).total_seconds() <= PROMPT_GAP * 60:
            blocks[-1][1] = t0
            blocks[-1][2] += 1
        else:
            blocks.append([t0, t0, 1])
    for a, b, count in blocks:
        start = a - datetime.timedelta(minutes=PROMPT_LEAD)
        out.append({"kind": "zeit", "actor": "entwickler", "who": wer[:60], "category": "prompten", "day": start.strftime("%Y-%m-%d"),
                    "minutes": round((b - start).total_seconds() / 60, 1), "source": "ki-log",
                    "ext_key": ("ki-log:%s:prompt:%s" % (w, a.strftime("%Y-%m-%dT%H:%M:%S")))[:160],
                    "note": "geschaetzt aus %d Nachrichten an Claude, %s–%s Uhr (Abstaende bis %d Min. zaehlen, %d Min. Vorlauf)"
                            % (count, start.strftime("%H:%M"), b.strftime("%H:%M"), PROMPT_GAP, PROMPT_LEAD)})
    return out


def quota_entries(wer, limits):
    if not limits:
        return []
    stamp, rl = limits
    out, w = [], slug(wer)
    for key, name in (("primary", "5 Stunden"), ("secondary", "Woche")):
        win = rl.get(key) if isinstance(rl, dict) else None
        if not isinstance(win, dict) or win.get("used_percent") is None:
            continue
        try:
            until = datetime.datetime.fromtimestamp(float(win["resets_at"])).strftime("%Y-%m-%d") if win.get("resets_at") else local_day(stamp)
            pct = float(win["used_percent"])
        except (TypeError, ValueError, OverflowError, OSError):
            continue
        out.append({"kind": "verbrauch", "actor": "ki", "who": ("Codex-Abo · %s bis %s · %s" % (name, until, wer))[:60], "category": "kontingent",
                    "day": local_day(stamp), "amount": pct, "unit": "% Kontingent", "source": "ki-log",
                    "ext_key": ("ki-log:%s:codex:kontingent:%s:%s" % (w, name, until))[:160],
                    "note": "Stand vom %s, wie ihn Codex selbst meldet" % local_dt(stamp).strftime("%d.%m.%Y %H:%M")})
    return out


def collect(a):
    since = a.seit or (datetime.date.today() - datetime.timedelta(days=a.tage)).isoformat()
    prices = load_prices(a.preise)
    out, info = [], []
    if a.quelle in ("alle", "claude"):
        usage, stamps, n, typed = scan_claude(a.repo, since, prices, a.ohne)
        out += entries(a.wer, "Claude Code", "claude", usage, "aus den Sitzungsprotokollen von Claude Code auf %s" % a.wer)
        if not a.ohne_zeit:
            out += time_entries(a.wer, stamps)
            out += prompt_entries(a.wer, typed)
        info.append(("Claude Code", n, usage))
    if a.quelle in ("alle", "codex"):
        usage, limits, n = scan_codex(a.repo, since, prices)
        out += entries(a.wer, "Codex", "codex", usage, "aus den Sitzungsprotokollen von Codex auf %s" % a.wer)
        out += quota_entries(a.wer, limits)
        info.append(("Codex", n, usage))
    return since, out, info


def main():
    gc.utf8_console()
    gc.lang_from_argv()
    ap = argparse.ArgumentParser(prog="gildwerk_ki_usage", description=HELP_EN if gc.lang() == "en" else __doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true", help=t("nur anzeigen, nichts senden", "show only, send nothing"))
    ap.add_argument("--repo", action="append", default=[], help=t("nur Sitzungen in diesem Ordner (mehrfach moeglich)", "only sessions in this folder (repeatable)"))
    ap.add_argument("--ohne", "--skip", dest="ohne", action="append", default=[],
                    help=t("Sitzungen in diesem Ordner NICHT zaehlen, z. B. weil ein anderes Werkzeug sie schon meldet (mehrfach moeglich)",
                           "do NOT count sessions in this folder, e.g. because another tool already reports them (repeatable)"))
    ap.add_argument("--wer", default=None, help=t("Name des Entwicklers/Rechners in der Statistik (Vorgabe: Einstellung «name» oder Benutzer@Rechner)",
                                                   "name of the developer/computer in the statistics (default: setting «name» or user@host)"))
    ap.add_argument("--quelle", "--source", dest="quelle", choices=("alle", "claude", "codex"), default="alle", help=t("welche Protokolle", "which logs"))
    ap.add_argument("--seit", "--since", dest="seit", default=None, help=t("ab diesem Tag (JJJJ-MM-TT)", "from this day (YYYY-MM-DD)"))
    ap.add_argument("--tage", "--days", dest="tage", type=int, default=90, help=t("so viele Tage zurueck, wenn --seit fehlt (Vorgabe 90)", "this many days back if --seit is missing (default 90)"))
    ap.add_argument("--preise", "--prices", dest="preise", default=None, help=t("JSON-Datei mit Listenpreisen je Modell", "JSON file with list prices per model"))
    ap.add_argument("--ohne-zeit", action="store_true", help=t("keine Arbeitszeit aus Claude-Sitzungen", "no working time from Claude sessions"))
    ap.add_argument("--json", action="store_true", help=t("Eintraege als JSON ausgeben", "print the entries as JSON"))
    ap.add_argument("--abrechnung", "--billing", dest="abrechnung", choices=("abo", "api"), default=None,  # <gw-statistik2:arg>
                    help=t("Abo (fester Preis) oder API (Kosten nach Verbrauch; zaehlt als Ausgabe)", "subscription (flat price) or API (pay per use; counts as expense)"))
    gc.add_lang_arg(ap)
    a = ap.parse_args()
    if a.seit and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", a.seit):
        ap.error(t("--seit im Format JJJJ-MM-TT", "--seit as YYYY-MM-DD"))
    for r in a.repo:
        if not os.path.isdir(os.path.expanduser(r)):
            print(t("Hinweis: Ordner gibt es nicht: %s", "Note: folder does not exist: %s") % r)
    gc.apply_env()
    if not a.dry_run:
        try:
            gc.settings()  # Verbindung vor dem Rechnen pruefen: klare Meldung statt Arbeit fuer nichts
        except gc.GildwerkError as e:
            sys.exit(str(e))
    a.wer = (a.wer or gc.tool_settings("ki-verbrauch").get("wer") or gc.worker_name()).strip()[:40]
    try:
        since, out, info = collect(a)
    except gc.GildwerkError as e:
        sys.exit(str(e))
    print(t("KI-Verbrauch von «%s» seit %s%s:", "AI usage of «%s» since %s%s:") % (a.wer, since, (" (" + ", ".join(a.repo) + ")") if a.repo else t(" (alle Ordner)", " (all folders)")))
    for name, n, usage in info:
        tok = sum(s["in"] + s["out"] + s["cw"] + s["cr"] for s in usage.values())
        req = sum(s["req"] for s in usage.values())
        print("  %-12s %s" % (name, t("%d Protokolle, %d Tage, %d Anfragen, %s Tokens", "%d logs, %d days, %d requests, %s tokens")
                                % (n, len({d for d, _ in usage}), req, "{:,}".format(tok).replace(",", "'"))))
    print(t("  %d Eintraege fuer die Statistik", "  %d entries for the statistics") % len(out))
    if a.json:
        print(json.dumps(out, ensure_ascii=False, indent=1))
    if a.dry_run:
        print(t("Probelauf: nichts gesendet.", "Dry run: nothing sent."))
        return
    if not out:
        print(t("Nichts zu melden.", "Nothing to report."))
        return
    for e in out:  # <gw-statistik2:send> Anbieter, Modell, Werkzeug und Abrechnung je Eintrag (Statistik › KI-Nutzung)
        part = (e.get("who") or "").split(" · ")
        e["tool"] = part[0].split(" bis ")[0][:40]
        e["provider"] = "codex" if part[0].lower().startswith("codex") else "claude-code"
        if e.get("category") == "prompten":
            e["tool"] = "Claude Code"
        if e["kind"] == "verbrauch" and len(part) >= 3 and e.get("category") != "kontingent":
            e["model"] = part[1][:80]
        if a.abrechnung:
            e["billing"] = a.abrechnung
        e["person"] = True  # <gw-runde4:f5> Verbrauch dieser Person, nicht ihres Agenten (auch mit Agenten-Schluessel)
    made = changed = 0
    path = "stats/ki"  # neuere Portale: jedes Konto meldet fuer sich; aeltere: stats/import (Admin)
    try:
        for i in range(0, len(out), BATCH):
            try:
                r = gc.request("POST", path, {"entries": out[i:i + BATCH]}, timeout=120)
            except gc.GildwerkError as err:
                if path != "stats/ki" or " 404:" not in str(err):
                    raise
                path = "stats/import"
                r = gc.request("POST", path, {"entries": out[i:i + BATCH]}, timeout=120)
            made += int(r.get("created") or 0)
            changed += int(r.get("changed") or 0)
    except gc.GildwerkError as e:
        sys.exit(str(e))
    print(t("Gemeldet: %d neu, %d aktualisiert.", "Reported: %d new, %d updated.") % (made, changed))


if __name__ == "__main__":
    main()
