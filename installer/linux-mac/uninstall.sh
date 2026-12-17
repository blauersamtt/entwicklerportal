#!/usr/bin/env bash
# Gildwerk-Werkzeuge entfernen (Linux und macOS) / remove the Gildwerk tools (Linux and macOS)
#   bash uninstall.sh [--alles] [--probelauf] [--lang en]
# Entfernt Dienste (systemd --user bzw. launchd), die kopierten Werkzeuge und Startdateien. Einstellungen (mit Schluessel)
# und Protokolle nur auf Nachfrage oder mit --alles.
set -u
LANG_UI=""; ALLES=0; PROBE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --lang|--sprache) LANG_UI="${2:-}"; shift ;;
    --alles|--all) ALLES=1 ;;
    --probelauf|--dry-run) PROBE=1 ;;
    -h|--help|--hilfe) echo "bash uninstall.sh [--alles] [--probelauf] [--lang de|en]"; exit 0 ;;
    *) echo "Unbekannte Option / unknown option: $1"; exit 2 ;;
  esac
  shift
done
[ -n "$LANG_UI" ] || case "${LC_ALL:-${LANG:-}}" in de*) LANG_UI=de ;; *) LANG_UI=en ;; esac
t() { if [ "$LANG_UI" = "en" ]; then printf '%s\n' "$2"; else printf '%s\n' "$1"; fi; }
do_rm() { if [ "$PROBE" = 1 ]; then t "  wuerde entfernen: $1" "  would remove: $1"; else rm -rf -- "$1" && t "  OK  entfernt: $1" "  OK  removed: $1"; fi; }

BASE="$HOME/.gildwerk"
t "=== Gildwerk-Werkzeuge entfernen ===" "=== Removing the Gildwerk tools ==="

if [ "$(uname -s)" = "Darwin" ]; then
  for p in "$HOME"/Library/LaunchAgents/ch.gildwerk.*.plist; do
    [ -f "$p" ] || continue
    [ "$PROBE" = 1 ] || launchctl bootout "gui/$(id -u)" "$p" >/dev/null 2>&1 || launchctl unload -w "$p" >/dev/null 2>&1 || true
    do_rm "$p"
  done
elif command -v systemctl >/dev/null 2>&1; then
  for p in "$HOME"/.config/systemd/user/gildwerk-*.service "$HOME"/.config/systemd/user/gildwerk-*.timer; do
    [ -f "$p" ] || continue
    [ "$PROBE" = 1 ] || systemctl --user disable --now "$(basename "$p")" >/dev/null 2>&1 || true
    do_rm "$p"
  done
  [ "$PROBE" = 1 ] || systemctl --user daemon-reload >/dev/null 2>&1 || true
fi

[ -d "$BASE/werkzeuge" ] && do_rm "$BASE/werkzeuge"
for f in "$BASE"/start-*.sh "$BASE"/uninstall.sh; do [ -f "$f" ] && do_rm "$f"; done

if ls "$BASE"/config*.json >/dev/null 2>&1 || [ -d "$BASE/logs" ]; then
  del=$ALLES
  if [ "$del" = 0 ] && [ "$PROBE" = 0 ]; then
    read -r -p "$(t "Einstellungen (mit Schluessel) und Protokolle auch loeschen? (j/n) " "Also delete settings (with key) and logs? (y/n) ")" a || a=""
    case "$a" in j*|J*|y*|Y*) del=1 ;; esac
  fi
  if [ "$del" = 1 ] || [ "$PROBE" = 1 ]; then
    for f in "$BASE"/config*.json; do [ -f "$f" ] && do_rm "$f"; done
    [ -d "$BASE/logs" ] && do_rm "$BASE/logs"
    [ "$PROBE" = 1 ] || t "  Tipp: den Schluessel im Portal zuruecknehmen (Team -> KI-Zugaenge bzw. Anbindung)." "  Tip: revoke the key in the portal (Team -> AI access or Connection)."
  else
    t "  Einstellungen bleiben: $BASE" "  Settings kept: $BASE"
  fi
fi
t "=== Fertig ===" "=== Done ==="
