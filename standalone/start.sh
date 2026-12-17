#!/bin/sh
# Gildwerk auf Linux oder macOS starten. Braucht Python 3.10 oder neuer.
# Adresse hier anpassen (Name, Logo und Farbe stellst du im Portal ein):
export K9_NAME="${K9_NAME:-Mein Projekt}"
export K9_PORT="${K9_PORT:-8090}"
export K9_URL="${K9_URL:-http://localhost:$K9_PORT}"
HERE="$(cd "$(dirname "$0")" && pwd)"
export K9_DATA="${K9_DATA:-$HERE/data}"
# Nur dieser Rechner (kein Zugriff aus dem Netz): K9_HOST=127.0.0.1 setzen.
if ! python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
  echo "Gildwerk braucht Python 3.10 oder neuer. / Gildwerk needs Python 3.10 or newer." >&2
  exit 1
fi
cd "$HERE/.." && exec python3 server.py
