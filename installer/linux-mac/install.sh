#!/usr/bin/env bash
# Gildwerk-Werkzeuge installieren (Linux und macOS) / install the Gildwerk tools (Linux and macOS)
#
#   bash install.sh                 normal installieren (fragt alles ab)
#   bash install.sh --lang en       auf Englisch
#   bash install.sh --profil NAME   zweites Projekt mit eigenen Einstellungen
#   bash install.sh --ohne-dienste  keine Dienste einrichten
#   bash install.sh --probelauf     nur zeigen, was passieren wuerde
#
# Es prueft Python, kopiert die Werkzeuge nach ~/.gildwerk/werkzeuge, fragt Adresse, Schluessel und Projekt ab
# (~/.gildwerk/config.json, nur fuer dich lesbar, nie im Repo) und richtet auf Wunsch Dienste ein:
# Linux: systemd --user, macOS: launchd (LaunchAgents). Entfernen: bash uninstall.sh
set -u

LANG_UI=""
PROFIL=""
OHNE_EINRICHTEN=0
OHNE_DIENSTE=0
UNBEAUFSICHTIGT=0
P_URL=""
P_PROJEKT=""
P_NAME=""
P_WERKZEUGE=""
P_DIENSTE=""
PROBE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --lang|--sprache) LANG_UI="${2:-}"; shift ;;
    --profil|--profile) PROFIL="${2:-}"; shift ;;
    --ohne-einrichten) OHNE_EINRICHTEN=1 ;;
    --ohne-dienste) OHNE_DIENSTE=1 ;;
    --unbeaufsichtigt|--unattended|--ja|--yes) UNBEAUFSICHTIGT=1 ;;
    --url) P_URL="${2:-}"; shift ;;
    --projekt|--project) P_PROJEKT="${2:-}"; shift ;;
    --name) P_NAME="${2:-}"; shift ;;
    --werkzeuge|--tools) P_WERKZEUGE="${2:-}"; shift ;;
    --dienste|--services) P_DIENSTE="${2:-}"; shift ;;
    --probelauf|--dry-run) PROBE=1 ;;
    -h|--help|--hilfe) HILFE=1 ;;
    *) echo "Unbekannte Option / unknown option: $1"; exit 2 ;;
  esac
  shift
done
if [ -z "$LANG_UI" ]; then
  case "${LC_ALL:-${LANG:-}}" in de*) LANG_UI=de ;; *) LANG_UI=en ;; esac
fi
t() { if [ "$LANG_UI" = "en" ]; then printf '%s\n' "$2"; else printf '%s\n' "$1"; fi; }
ok() { printf '  OK  %s\n' "$(t "$1" "$2")"; }
warn() { printf '  !!  %s\n' "$(t "$1" "$2")"; }
ask_yes() {
  local a
  if [ "$UNBEAUFSICHTIGT" = 1 ] || [ ! -t 0 ]; then return 1; fi
  read -r -p "$(t "$1 (j/n) " "$2 (y/n) ")" a || a=""
  case "$a" in j*|J*|y*|Y*) return 0 ;; *) return 1 ;; esac
}

if [ "${HILFE:-0}" = 1 ]; then
  t "Gildwerk-Werkzeuge installieren:
  bash install.sh [--lang de|en] [--profil NAME] [--ohne-einrichten] [--ohne-dienste] [--probelauf]
Ohne Fragen (Schluessel vorher in GILDWERK_KEY):
  bash install.sh --unbeaufsichtigt --url https://portal.example.com [--projekt KURZNAME] [--werkzeuge runner,memory] [--dienste runner]
Entfernen: bash uninstall.sh" "Install the Gildwerk tools:
  bash install.sh [--lang de|en] [--profil NAME] [--ohne-einrichten] [--ohne-dienste] [--probelauf]
Without questions (key in GILDWERK_KEY first):
  bash install.sh --unattended --url https://portal.example.com [--project SHORTNAME] [--tools runner,memory] [--services runner]
Remove: bash uninstall.sh"
  exit 0
fi

HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="$HOME/.gildwerk"
ZIEL="$BASE/werkzeuge"
OS="$(uname -s)"
PROF_ARGS=()
SUFFIX=""
if [ -n "$PROFIL" ]; then PROF_ARGS=(--profil "$PROFIL"); SUFFIX="-$PROFIL"; fi

echo
t "=== Gildwerk-Werkzeuge: Installation ===" "=== Gildwerk tools: installation ==="
[ "$PROBE" = 1 ] && warn "Probelauf: es wird nichts veraendert." "Dry run: nothing will be changed."

# ---------------------------------------------------------------- 1. Python
t "1. Python suchen ..." "1. Looking for Python ..."
PY=""
for c in python3 python; do
  if command -v "$c" >/dev/null 2>&1 && "$c" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' >/dev/null 2>&1; then
    PY="$("$c" -c 'import sys; print(sys.executable)')"
    break
  fi
done
if [ -z "$PY" ]; then
  warn "Python 3.9 oder neuer wurde nicht gefunden." "Python 3.9 or newer was not found."
  if [ "$OS" = "Darwin" ]; then
    t "So installierst du Python auf dem Mac:
  - https://www.python.org/downloads/ -> «Download Python» -> Paket oeffnen und installieren
  - oder mit Homebrew: brew install python
Danach install.sh noch einmal starten." "How to install Python on a Mac:
  - https://www.python.org/downloads/ -> «Download Python» -> open the package and install
  - or with Homebrew: brew install python
Then start install.sh again."
  else
    t "So installierst du Python unter Linux:
  - Debian/Ubuntu: sudo apt install python3
  - Fedora: sudo dnf install python3
  - Arch: sudo pacman -S python
Danach install.sh noch einmal starten." "How to install Python on Linux:
  - Debian/Ubuntu: sudo apt install python3
  - Fedora: sudo dnf install python3
  - Arch: sudo pacman -S python
Then start install.sh again."
  fi
  exit 1
fi
ok "Python gefunden: $PY ($("$PY" -c 'import sys; print(sys.version.split()[0])'))" "Python found: $PY ($("$PY" -c 'import sys; print(sys.version.split()[0])'))"

# ---------------------------------------------------------------- 2. Dateien kopieren
t "2. Werkzeuge kopieren ..." "2. Copying the tools ..."
SRC="$HERE/werkzeuge"
[ -f "$SRC/gildwerk.py" ] || SRC="$HERE/../../tools"
if [ ! -f "$SRC/gildwerk.py" ]; then
  warn "Die Werkzeuge (gildwerk.py ...) liegen nicht neben dem Installer. Bitte das ganze Paket entpacken." "The tools (gildwerk.py ...) are not next to the installer. Please unpack the whole package."
  exit 1
fi
SRC="$(cd "$SRC" && pwd)"
N=$(ls "$SRC"/gildwerk*.py | wc -l | tr -d ' ')
if [ "$PROBE" = 1 ]; then
  t "  wuerde $N Werkzeuge nach $ZIEL kopieren und die Startdateien nach $BASE" "  would copy $N tools to $ZIEL and the start files to $BASE"
  CFG_TOOL="$SRC/gildwerk_config.py"; START_TOOL="$SRC/gildwerk_start.py"
else
  mkdir -p "$ZIEL"
  cp "$SRC"/gildwerk*.py "$ZIEL"/
  for f in "$HERE"/start-*.sh "$HERE"/uninstall.sh; do [ -f "$f" ] && cp "$f" "$BASE"/ && chmod +x "$BASE/$(basename "$f")"; done
  ok "$N Werkzeuge in $ZIEL" "$N tools in $ZIEL"
  CFG_TOOL="$ZIEL/gildwerk_config.py"; START_TOOL="$ZIEL/gildwerk_start.py"
fi

# ---------------------------------------------------------------- 3. Einstellungen
t "3. Verbindung zum Portal einrichten ..." "3. Setting up the connection to the portal ..."
if [ "$OHNE_EINRICHTEN" = 1 ] || [ "$PROBE" = 1 ]; then
  t "  uebersprungen" "  skipped"
else
  t "  Den Schluessel bekommst du im Portal unter «Anbindung» -> «Schluessel fuer Agenten erzeugen». Jeder Entwickler nimmt seinen eigenen." \
    "  You get the key in the portal under «Connection» -> «Create key for agents». Every developer uses their own."
  EIN_ARGS=()
  if [ "$UNBEAUFSICHTIGT" = 1 ]; then
    if [ -z "$P_URL" ] && [ -z "${GILDWERK_URL:-}" ]; then warn "Ohne Fragen braucht es --url (oder GILDWERK_URL)." "Without questions --url (or GILDWERK_URL) is needed."; exit 1; fi
    if [ -z "${GILDWERK_KEY:-}" ]; then warn "Ohne Fragen braucht es den Schluessel in GILDWERK_KEY." "Without questions the key is needed in GILDWERK_KEY."; exit 1; fi
    EIN_ARGS+=(--ja)
  fi
  [ -n "$P_URL" ] && EIN_ARGS+=(--url "$P_URL")
  [ -n "$P_PROJEKT" ] && EIN_ARGS+=(--project "$P_PROJEKT")
  [ -n "$P_NAME" ] && EIN_ARGS+=(--name "$P_NAME")
  [ -n "$P_WERKZEUGE" ] && EIN_ARGS+=(--werkzeuge "$P_WERKZEUGE")
  "$PY" "$CFG_TOOL" --lang "$LANG_UI" "${PROF_ARGS[@]+"${PROF_ARGS[@]}"}" einrichten "${EIN_ARGS[@]+"${EIN_ARGS[@]}"}" || { warn "Einrichten fehlgeschlagen." "Setup failed."; exit 1; }
  "$PY" "$CFG_TOOL" --lang "$LANG_UI" "${PROF_ARGS[@]+"${PROF_ARGS[@]}"}" pruefen || warn "Verbindungstest fehlgeschlagen: Adresse und Schluessel pruefen." "Connection test failed: check address and key."
fi

# ---------------------------------------------------------------- 4. Dienste
t "4. Automatisch starten ..." "4. Start automatically ..."
CONFIGURED="$(GILDWERK_PROFILE="$PROFIL" "$PY" -c 'import sys; sys.path.insert(0, sys.argv[1]); import gildwerk_config as g; print(" ".join((g.load().get("werkzeuge") or {}).keys()))' "$(dirname "$CFG_TOOL")" 2>/dev/null || true)"
LOGS="$BASE/logs"

make_systemd() {  # $1 Werkzeug, $2 einmalig (1) oder dauernd (0)
  local tool="$1" once="$2" unit="gildwerk-$1$SUFFIX" dir="$HOME/.config/systemd/user"
  local exec_line="$PY $START_TOOL $tool --protokoll auto${PROFIL:+ --profil $PROFIL}"
  if [ "$PROBE" = 1 ]; then t "  wuerde $dir/$unit.service anlegen: $exec_line" "  would create $dir/$unit.service: $exec_line"; return; fi
  mkdir -p "$dir"
  if [ "$once" = 1 ]; then
    printf '[Unit]\nDescription=Gildwerk %s\n\n[Service]\nType=oneshot\nExecStart=%s\n' "$tool" "$exec_line" > "$dir/$unit.service"
    printf '[Unit]\nDescription=Gildwerk %s (stuendlich/hourly)\n\n[Timer]\nOnBootSec=5min\nOnUnitActiveSec=1h\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n' "$tool" > "$dir/$unit.timer"
    systemctl --user daemon-reload && systemctl --user enable --now "$unit.timer"
  else
    printf '[Unit]\nDescription=Gildwerk %s\nAfter=network-online.target\n\n[Service]\nExecStart=%s --waechter\nRestart=on-failure\nRestartSec=60\n\n[Install]\nWantedBy=default.target\n' "$tool" "$exec_line" > "$dir/$unit.service"
    systemctl --user daemon-reload && systemctl --user enable --now "$unit.service"
  fi
}

make_launchd() {
  local tool="$1" once="$2" label="ch.gildwerk.$1$SUFFIX" dir="$HOME/Library/LaunchAgents"
  local plist="$dir/$label.plist" extra=""
  if [ "$PROBE" = 1 ]; then t "  wuerde $plist anlegen" "  would create $plist"; return; fi
  mkdir -p "$dir" "$LOGS"
  local args="<string>$PY</string><string>$START_TOOL</string><string>$tool</string><string>--protokoll</string><string>auto</string>"
  [ -n "$PROFIL" ] && args="$args<string>--profil</string><string>$PROFIL</string>"
  if [ "$once" = 1 ]; then extra="<key>StartInterval</key><integer>3600</integer>"
  else args="$args<string>--waechter</string>"; extra="<key>KeepAlive</key><true/>"; fi
  cat > "$plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$label</string>
<key>ProgramArguments</key><array>$args</array>
<key>RunAtLoad</key><true/>$extra
<key>StandardOutPath</key><string>$LOGS/launchd-$tool.log</string>
<key>StandardErrorPath</key><string>$LOGS/launchd-$tool.log</string>
</dict></plist>
PLIST
  launchctl bootout "gui/$(id -u)" "$plist" >/dev/null 2>&1 || true
  launchctl bootstrap "gui/$(id -u)" "$plist" 2>/dev/null || launchctl load -w "$plist"
}

if [ "$OHNE_DIENSTE" = 1 ]; then
  t "  uebersprungen" "  skipped"
elif [ -z "$CONFIGURED" ]; then
  t "  Keine Werkzeuge eingerichtet; spaeter mit install.sh oder den start-*.sh Dateien." "  No tools set up; later with install.sh or the start-*.sh files."
else
  for tool in runner bruecke testspieler memory gesamtbild ki-verbrauch; do
    case " $CONFIGURED " in *" $tool "*) ;; *) continue ;; esac
    once=0; when="$(t "beim Anmelden, dauernd" "at login, continuously")"
    [ "$tool" = "ki-verbrauch" ] && { once=1; when="$(t "stuendlich" "hourly")"; }
    if [ "$UNBEAUFSICHTIGT" = 1 ]; then
      case ",$P_DIENSTE," in *",$tool,"*) ;; *) continue ;; esac
    else
      ask_yes "  «$tool» automatisch starten ($when)?" "  Start «$tool» automatically ($when)?" || continue
    fi
    if [ "$OS" = "Darwin" ]; then make_launchd "$tool" "$once"
    elif command -v systemctl >/dev/null 2>&1; then make_systemd "$tool" "$once"
    else warn "Weder systemd noch launchd gefunden: bitte $BASE/start-$tool.sh selbst beim Start ausfuehren." "Neither systemd nor launchd found: please run $BASE/start-$tool.sh at startup yourself."; continue; fi
    [ "$PROBE" = 1 ] || ok "«$tool» eingerichtet" "«$tool» set up"
  done
  if [ "$OS" != "Darwin" ] && command -v loginctl >/dev/null 2>&1 && [ "$PROBE" = 0 ]; then
    t "  Tipp: damit die Dienste auch ohne Anmeldung laufen: loginctl enable-linger $USER" "  Tip: to keep the services running without login: loginctl enable-linger $USER"
  fi
fi

echo
t "=== Fertig ===" "=== Done ==="
t "So siehst du, dass es laeuft:
  - Verbindung:       $BASE/start-pruefen.sh   (zeigt je Werkzeug OK oder was fehlt)
  - Von Hand starten: $BASE/start-runner.sh (usw.)
  - Dienste Linux:    systemctl --user status 'gildwerk-*'
  - Dienste macOS:    launchctl list | grep gildwerk
  - Protokolle:       $LOGS/<werkzeug>.log
Entfernen: bash $BASE/uninstall.sh" "How to see that it runs:
  - Connection:       $BASE/start-pruefen.sh   (shows OK per tool or what is missing)
  - Start by hand:    $BASE/start-runner.sh (etc.)
  - Services Linux:   systemctl --user status 'gildwerk-*'
  - Services macOS:   launchctl list | grep gildwerk
  - Logs:             $LOGS/<tool>.log
Remove: bash $BASE/uninstall.sh"
exit 0
