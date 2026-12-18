#!/bin/sh
# Gildwerk auf Linux oder macOS starten. Braucht Python 3.10 oder neuer.
# Adresse hier anpassen (Name, Logo und Farbe stellst du im Portal ein):
export K9_NAME="${K9_NAME:-Mein Projekt}"
export K9_PORT="${K9_PORT:-8090}"
export K9_URL="${K9_URL:-http://localhost:$K9_PORT}"
HERE="$(cd "$(dirname "$0")" && pwd)"
export K9_DATA="${K9_DATA:-$HERE/data}"
# Erreichbar ist das Portal nur auf diesem Rechner. Fuer andere im Netz: K9_URL auf die Adresse dieses Rechners setzen
# (z. B. http://192.168.1.20:8090) oder K9_HOST=0.0.0.0 setzen (bzw. im Portal-Assistenten waehlen).
if ! python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
  echo "Gildwerk braucht Python 3.10 oder neuer. / Gildwerk needs Python 3.10 or newer." >&2
  exit 1
fi
cd "$HERE/.." || exit 1
# Nach einem Update im Portal endet es mit Code 75 und startet hier gleich wieder.
export K9_RESTART_LOOP=1
while :; do
  python3 server.py
  code=$?
  [ "$code" -eq 75 ] || exit "$code"
done
