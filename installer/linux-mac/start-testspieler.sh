#!/usr/bin/env bash
# Gildwerk - A.I Testspieler-Abholer
# Gildwerk - AI test player pickup
# Einstellungen / settings: ~/.gildwerk/config.json
HERE="$(cd "$(dirname "$0")" && pwd)"
W="$HERE/werkzeuge"
[ -f "$W/gildwerk_start.py" ] || W="$HERE/../../tools"
PY="$(command -v python3 || command -v python)"
[ -n "$PY" ] || { echo "Python 3 fehlt / Python 3 missing (install.sh erklaert es / explains it)"; exit 1; }
exec "$PY" "$W/gildwerk_start.py" testspieler "$@"
