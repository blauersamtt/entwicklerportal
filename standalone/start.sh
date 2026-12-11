#!/bin/sh
# Entwicklerportal auf Linux oder macOS starten. Braucht Python 3.9 oder neuer.
# Adresse hier anpassen (Name, Logo und Farbe stellst du im Portal ein):
export K9_NAME="${K9_NAME:-Mein Projekt}"
export K9_PORT="${K9_PORT:-8090}"
export K9_URL="${K9_URL:-http://localhost:$K9_PORT}"
HERE="$(cd "$(dirname "$0")" && pwd)"
export K9_DATA="${K9_DATA:-$HERE/data}"
cd "$HERE/.." && exec python3 server.py
