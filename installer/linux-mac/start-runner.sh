#!/usr/bin/env bash
# Gildwerk - Runner: holt Auftraege und laesst sie von deinem Agenten erledigen
# Gildwerk - Runner: fetches jobs and lets your agent do them
# Einstellungen / settings: ~/.gildwerk/config.json
HERE="$(cd "$(dirname "$0")" && pwd)"
W="$HERE/werkzeuge"
[ -f "$W/gildwerk_start.py" ] || W="$HERE/../../tools"
PY="$(command -v python3 || command -v python)"
[ -n "$PY" ] || { echo "Python 3 fehlt / Python 3 missing (install.sh erklaert es / explains it)"; exit 1; }
exec "$PY" "$W/gildwerk_start.py" runner "$@"
