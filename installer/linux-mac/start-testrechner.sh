#!/usr/bin/env bash
# Gildwerk - Testrechner: einen Testlauf starten und live melden
# Gildwerk - Test machine: start a test run and report it live
# Einstellungen / settings: ~/.gildwerk/config.json
HERE="$(cd "$(dirname "$0")" && pwd)"
W="$HERE/werkzeuge"
[ -f "$W/gildwerk_start.py" ] || W="$HERE/../../tools"
PY="$(command -v python3 || command -v python)"
[ -n "$PY" ] || { echo "Python 3 fehlt / Python 3 missing (install.sh erklaert es / explains it)"; exit 1; }
exec "$PY" "$W/gildwerk_start.py" testrechner "$@"
